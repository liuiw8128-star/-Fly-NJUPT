import * as T from '../vendor/three.js'
export async function softwareRenderer(canvas) {
  const url = './assets/raster.wasm'
  const bytes = url.startsWith('data:')
    ? Uint8Array.from(atob(url.split(',')[1]), (c) => c.charCodeAt(0))
    : await (await fetch(url)).arrayBuffer()
  const wasm = (await WebAssembly.instantiate(bytes, {})).instance.exports
  const mem = wasm.memory,
    ctx = canvas.getContext('2d', { alpha: false })
  let ptr = wasm.__heap_base.value,
    ratio = 1,
    ready = false,
    texID = 0,
    sky = 0,
    skyMaterial
  const versions = new WeakMap(),
    geoCache = new Map(),
    texCache = new Map()
  const transform = new T.Matrix4(),
    identity = new T.Matrix4(),
    p = new T.Vector3()
  function alloc(bytes) {
    const start = ptr
    ptr += Math.ceil(bytes / 16) * 16
    if (ptr > mem.buffer.byteLength) mem.grow(Math.ceil((ptr - mem.buffer.byteLength) / 65536) + 8)
    return start
  }
  const matrix = alloc(64),
    world = alloc(64)
  function setMatrix(ptr, m) {
    new Float32Array(mem.buffer, ptr, 16).set(m.elements)
  }
  function upload(arr) {
    if (!arr) return 0
    let addr = alloc(arr.byteLength)
    new Uint8Array(mem.buffer, addr, arr.byteLength).set(
      new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength),
    )
    return addr
  }
  function texture(t, isSky = false) {
    if (!t) return 0
    const cached = texCache.get(t)
    if (cached && cached.version === t.version) return cached.id
    let id = cached?.id || ++texID,
      img = t.image,
      w = img.width,
      h = img.height
    const levels = cached?.levels || []
    for (let i = 0; i < 8; i++) {
      let el = document.createElement('canvas')
      el.width = w
      el.height = h
      let g = el.getContext('2d', { willReadFrequently: true })
      g.drawImage(img, 0, 0, w, h)
      let data = g.getImageData(0, 0, w, h).data
      if (!levels[i] || levels[i].length !== data.length)
        levels[i] = { address: alloc(data.byteLength), length: data.length }
      const addr = levels[i].address
      new Uint8Array(mem.buffer, addr, data.length).set(data)
      wasm.texture(id, i, addr, w, h)
      if (isSky || w <= 4 || h <= 4) break
      img = el
      w = Math.max(1, Math.floor(w / 2))
      h = Math.max(1, Math.floor(h / 2))
    }
    texCache.set(t, { id, version: t.version, levels })
    return id
  }
  function getGeo(b) {
    let a = b.attributes,
      m = geoCache.get(b)
    if (!m) {
      m = [
        upload(a.position.array),
        upload(a.normal?.array),
        upload(a.color?.array),
        upload(a.uv?.array),
        b.index ? upload(new Uint32Array(b.index.array)) : 0,
        b.index ? b.index.count : a.position.count,
      ]
      geoCache.set(b, m)
      versions.set(b, [a.position.version, a.color?.version])
    } else {
      const old = versions.get(b)
      for (const [attr, index, slot] of [
        [a.position, 0, 0],
        [a.color, 2, 1],
      ]) {
        if (!attr || old[slot] === attr.version) continue
        const n = Math.min(attr.array.length, b.drawRange.count * 3)
        new Float32Array(mem.buffer, m[index], n).set(attr.array.subarray(0, n))
        old[slot] = attr.version
      }
    }
    if (!b.index) m[5] = Math.min(a.position.count, b.drawRange.count)
    return m
  }
  let frustum = new T.Frustum(),
    queue = []
  function priority(o) {
    if (o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width > 1000) return 5000
    if (o.userData.part === 'city') return 2200
    return o.geometry.boundingSphere?.center.distanceTo(eye) || 0
  }
  let eye
  function draw(obj, cam, bake) {
    const m = obj.material
    if (!obj.isMesh || m.uniforms?.power) return
    if (m.uniforms?.cloud) {
      sky = texture(m.uniforms.cloud.value, true)
      skyMaterial = m
      return
    }
    if (bake && !obj.castShadow) return
    if (!bake) {
      let part = obj.userData.part
      if (part) {
        let d =
          obj.geometry.boundingSphere.center.distanceTo(cam.position) -
          obj.geometry.boundingSphere.radius
        if (
          d > 1200 ||
          (part === 'treeDetail' && d > 173) ||
          (part === 'tree' && d > 570) ||
          (part === 'detail' && d > 310)
        )
          return
      }
    }
    let info = getGeo(obj.geometry),
      tex = texture(m.map)
    let flags =
      (m.side === T.DoubleSide ? 1 : 0) |
      (obj.receiveShadow ? 2 : 0) |
      (m.isMeshBasicMaterial ? 4 : 0) |
      (m.uniforms?.mirror ? 8 : 0)
    transform.multiplyMatrices(cam.matrixWorldInverse, obj.matrixWorld)
    setMatrix(matrix, transform)
    let wp = 0
    if (!identity.equals(obj.matrixWorld)) {
      setMatrix(world, obj.matrixWorld)
      wp = world
    }
    let c = m.color || { r: 1, g: 1, b: 1 }
    wasm.draw(...info, matrix, wp, tex, flags, bake ? 1 : 0, c.r, c.g, c.b)
  }
  function trails(obj, cam) {
    if (!obj.material?.uniforms?.power) return
    const at = obj.geometry.attributes.position
    ctx.beginPath()
    for (let i = 0; i < at.count; i += 2) {
      p.set(
        (at.getX(i) + at.getX(i + 1)) * 0.5,
        (at.getY(i) + at.getY(i + 1)) * 0.5,
        (at.getZ(i) + at.getZ(i + 1)) * 0.5,
      ).project(cam)
      if (p.z >= 1 || p.z < 0) break
      let x = ((1 + p.x) * canvas.width) / 2,
        y = ((1 - p.y) * canvas.height) / 2
      ctx.lineTo(x, y)
    }
    const { power, rush } = obj.material.uniforms
    ctx.lineCap = 'round'
    for (const [width, alpha, color] of [
      [0.018, 0.19, '0,139,255'],
      [0.009, 0.55, '34,225,255'],
      [0.003, 0.92, '242,253,255'],
    ]) {
      ctx.lineWidth = canvas.height * width * (0.64 + 0.8 * rush.value)
      ctx.strokeStyle = 'rgba(' + color + ',' + alpha * power.value + ')'
      ctx.stroke()
    }
  }
  return {
    software: true,
    shadowMap: {},
    setPixelRatio(n) {
      ratio = n
    },
    setSize(w, h) {
      let k = Math.min(ratio, 1920 / w, 1920 / h, Math.sqrt(1650000 / (w * h)))
      canvas.width = Math.round(w * k)
      canvas.height = Math.round(h * k)
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
    },
    render(scene, cam) {
      cam.updateMatrixWorld()
      scene.updateMatrixWorld()
      frustum.setFromProjectionMatrix(
        transform.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
      )
      if (!ready) {
        scene.traverseVisible((o) => draw(o, cam, true))
        ready = true
      }
      const w = canvas.width,
        h = canvas.height
      setMatrix(matrix, cam.matrixWorld)
      let base = wasm.begin(
        w,
        h,
        cam.projectionMatrix.elements[5] * h * 0.5,
        matrix,
        sky,
        skyMaterial.uniforms.time.value,
        skyMaterial.uniforms.sunset.value,
        scene.userData.winter ? 1 : 0,
      )
      eye = cam.position
      queue.length = 0
      scene.traverseVisible((o) => {
        if (o.isMesh && o.material.uniforms?.cloud === undefined && frustum.intersectsObject(o)) {
          o.userData.dist = priority(o)
          queue.push(o)
        }
      })
      queue.sort((a, b) => a.userData.dist - b.userData.dist)
      for (let o of queue) draw(o, cam, false)
      setMatrix(matrix, cam.matrixWorld)
      wasm.finish(matrix, w * h < 400000 ? 0 : 1)
      ctx.putImageData(new ImageData(new Uint8ClampedArray(mem.buffer, base, w * h * 4), w, h), 0, 0)
      scene.traverseVisible((o) => trails(o, cam))
    },
  }
}
