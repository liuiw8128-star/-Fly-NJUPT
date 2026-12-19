// Landscape layers use a separate seed so edits never move a student or tree.
import {
  CanvasTexture,
  SRGBColorSpace,
  RepeatWrapping,
  BufferGeometry,
  Float32BufferAttribute,
  DoubleSide,
  PlaneGeometry,
  MeshLambertMaterial,
  Mesh,
} from '../vendor/three.js'
function stream(s) {
  return () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296
}
const { sin, cos, PI } = Math

// A mipmapped, tileable patch of grass. Frequency bands represent ground
// moisture, clumps of different growth and the blades themselves.
function turf(canvas) {
  const ctx = canvas(512, 512),
    rand = stream(9137)
  const src = ctx.createImageData(512, 512),
    p = src.data
  const tone = new Float32Array(512 * 512)
  for (const [n, amp] of [
    [4, 34],
    [8, 26],
    [16, 18],
    [32, 13],
    [64, 12],
    [128, 11],
  ]) {
    const a = Float32Array.from({ length: n * n }, () => amp * (rand() - 0.5))
    for (let y = 0; y < 512; y++) {
      const v = (y * n) / 512,
        b = v | 0,
        t = v - b,
        k = t * t * (3 - 2 * t),
        j = b * n,
        h = ((b + 1) % n) * n
      for (let x = 0; x < 512; x++) {
        const u = (x * n) / 512,
          l = u | 0,
          r = (l + 1) % n,
          f = u - l,
          w = f * f * (3 - 2 * f)
        tone[y * 512 + x] +=
          ((1 - w) * a[j + l] + w * a[j + r]) * (1 - k) + ((1 - w) * a[h + l] + w * a[h + r]) * k
      }
    }
  }
  for (let i = 0; i < tone.length; i++) {
    const v = tone[i] + (rand() - 0.5) * 23
    p[i * 4] = 121 + v * 1.19
    p[i * 4 + 1] = 156 + v
    p[i * 4 + 2] = 91 + v * 0.58
    p[i * 4 + 3] = 255
  }
  ctx.putImageData(src, 0, 0)
  for (let i = 0; i < 18000; i++) {
    ctx.fillStyle = i % 2 ? '#35472738' : '#d4cc823e'
    ctx.fillRect(512 * rand(), 512 * rand(), 0.65 + rand(), 1.4 + rand() * 2.1)
  }
  return ctx
}
export function fieldSurface(g, canvas) {
  const t = turf(canvas)
  g.save()
  g.scale(0.113, 0.113)
  g.fillStyle = g.createPattern(t.canvas, 'repeat')
  g.fillRect(-580, 0, 9600, 12750)
  g.restore()
  const c = canvas(512, 512),
    rng = stream(82911)
  for (let i = 0; i < 1420; i++) {
    c.fillStyle = ['#72813b19', '#2c573918', '#edd88915', '#3e70331b'][i % 4]
    c.beginPath()
    c.ellipse(512 * rng(), 512 * rng(), rng() * 34, 3 + rng() * 14, rng() * 0.7, 0, 2 * PI)
    c.fill()
  }
  g.save()
  g.scale(0.482, 0.482)
  g.fillStyle = g.createPattern(c.canvas, 'repeat')
  g.fillRect(-136, 0, 2250, 3000)
  g.restore()
  return t
}
export function repeat(ctx, n) {
  const t = new CanvasTexture(ctx.canvas)
  t.wrapS = t.wrapT = RepeatWrapping
  t.repeat.set(n, n)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}
// Granite setts along Dingxin Avenue, leaving all crosswalks open.
export function avenue(group, canvas) {
  const ctx = canvas(768, 768),
    rnd = stream(41)
  ctx.fillStyle = '#88867c'
  ctx.fillRect(0, 0, 768, 768)
  for (let j = 0; j < 16; j++)
    for (let i = -1; i < 8; i++) {
      const x = i * 96 + (j % 2) * 48,
        y = j * 48,
        c = 187 + Math.round(rnd() * 17)
      ctx.fillStyle = 'rgb(' + (c + 6) + ',' + (c + 1) + ',' + (c - 11) + ')'
      ctx.fillRect(x, y, 95, 47)
      ctx.fillStyle = '#fffbea70'
      ctx.fillRect(x, y, 95, 1)
    }
  for (const s of [0, 1]) {
    const x = s * 728
    ctx.fillStyle = '#777b75'
    ctx.fillRect(x, 0, 40, 768)
    for (let j = 0; j < 12; j++) {
      ctx.fillStyle = '#a09f95'
      ctx.fillRect(x + 1, j * 64, 38, 63)
      ctx.fillStyle = '#e7d9b9'
      ctx.fillRect(x + 17, j * 64, 6, 63)
    }
  }
  const px = ctx.getImageData(0, 0, 768, 768),
    p = px.data
  for (let k = 0; k < p.length; k += 4) {
    const n = (rnd() + rnd() - 1) * 22
    p[k] += n
    p[k + 1] += n
    p[k + 2] += n
  }
  ctx.putImageData(px, 0, 0)
  const mat = new MeshLambertMaterial({ map: repeat(ctx, 1) })
  const a = -Math.atan(3 / 254),
    w = 12.46
  for (const [lo, hi] of [
    [937, 979],
    [987, 1036],
    [1044, 1095],
    [1103, 1163],
    [1171, 1189],
  ]) {
    const geo = new PlaneGeometry(w, hi - lo, 2, Math.ceil((hi - lo) / 3)).rotateX(-PI / 2)
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) * (hi - lo)) / w)
    const tile = new Mesh(geo, mat),
      z = (lo + hi) / 2
    tile.rotation.y = a
    tile.position.set(480 + ((1190 - z) * 3) / 254, 0.026, z)
    tile.receiveShadow = true
    group.add(tile)
  }
  return mat
}
export function planting({ emit, ico, materials }) {
  const rand = stream(9773)
  const v = [],
    uv = []
  for (let j = 0; j < 13; j++) {
    const a = j * 2.4,
      r = 0.06 + rand() * 0.37,
      x = r * cos(a),
      z = r * sin(a),
      w = 0.022 + 0.024 * rand(),
      y = 0.51 + 0.65 * rand()
    const u = -sin(a) * w,
      t = cos(a) * w
    v.push(x - u, 0, z - t, x + u, 0, z + t, x * 1.97, y, z * 1.97)
    uv.push(0, 0, 1, 0, 0.5, 1)
  }
  const blades = new BufferGeometry()
  blades.setAttribute('position', new Float32BufferAttribute(v, 3))
  blades.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  blades.computeVertexNormals()
  materials.sedge = materials.flat.clone()
  materials.sedge.side = DoubleSide
  const tuft = (x, y, z, r, h, c) => emit(blades, x, y, z, r, h, r, c, rand() * PI, 'sedge')
  function shore(x, z, a, i) {
    if (sin(i * 0.31) + 0.46 * sin(i * 0.77) < 0.15) return
    for (let j = 0; j < 8; j++) {
      const along = (rand() - 0.5) * 2.2,
        d = 0.49 + rand() * 0.91
      const X = x + along * cos(a) + d * sin(a),
        Z = z - along * sin(a) + d * cos(a)
      tuft(
        X,
        0.14,
        Z,
        0.33 + 0.32 * rand(),
        0.58 + 0.83 * rand(),
        ['#80924c', '#99aa5d', '#597847', '#b3ad69'][j % 4],
      )
      if (j % 3 === 0)
        emit(
          ico,
          X,
          0.22,
          Z,
          0.27 + rand() * 0.37,
          0.17 + rand() * 0.21,
          0.26 + rand() * 0.21,
          j ? '#87877c' : '#afa795',
          a + j,
        )
      if (j === 4) {
        emit(blades, X, 0.14, Z, 0.135, 1.38, 0.135, '#8a874d', a, 'sedge')
        emit(ico, X, 1.49, Z, 0.054, 0.2, 0.054, '#8e6035', a, 'sedge')
      }
    }
  }
  function verge(x, y, z, r) {
    for (let k = 0; k < 5; k++) {
      const a = k * 2.4 + x,
        r0 = (0.65 + rand() * 0.63) * Math.min(1.27, r * 0.52)
      tuft(
        x + r0 * cos(a),
        y - 0.015,
        z + r0 * sin(a),
        0.65,
        0.28 + rand() * 0.37,
        k % 2 ? '#648341' : '#86a656',
      )
    }
  }
  return { shore, verge }
}

// Extra detail near the ground. The shader modulates existing painted colour,
// keeping the same road network and the same snow coverage.
export function finishSurfaces({ disk, materials, turf, time, frost }) {
  const detail = repeat(turf, 1)
  disk.material.onBeforeCompile = (shader) => {
    shader.uniforms.groundGrain = { value: detail }
    shader.uniforms.firstSnow = frost
    shader.fragmentShader =
      'uniform sampler2D groundGrain; uniform float firstSnow;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
   #include <map_fragment>
   vec2 pointOnMap=vMapUv*vec2(1080.,1440.);
   float distanceFade=1.-smoothstep(12.,94.,length(vViewPosition));
   float plantMask=smoothstep(.01,.065,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
   float grain=texture2D(groundGrain,pointOnMap*.137).g-.34;
   float micro=texture2D(groundGrain,pointOnMap*.82).r-.2;
   diffuseColor.rgb*=1.+distanceFade*mix(.38,1.17,plantMask)*(grain+.76*micro)*(1.-.69*firstSnow);
  `,
      )
  }
  for (const [mat, sway] of [
    [materials.crown, 0.115],
    [materials.sedge, 0.068],
  ]) {
    mat.customProgramCacheKey = () => 'foliage' + sway
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.windClock = time
      shader.vertexShader =
        'uniform float windClock;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
    #include <begin_vertex>
    float gust=sin(windClock*1.54+position.x*.31+position.z*.22);
    float bend=gust+.39*sin(windClock*3.33+position.z*.7+position.y*.93);
    transformed.xz+=vec2(1.,.38)*bend*${sway}*clamp(${mat === materials.sedge ? 'position.y-.13' : 'uv.y+.15'},0.,1.);
   `,
        )
    }
  }
}

// The fallback renderer has nearest-neighbour ground sampling. Give the
// walkable lawn a small independent tile rather than enlarging the campus atlas.
export function lawnDetail(group, canvas, ground) {
  const c = canvas(1536, 960),
    k = ground.canvas.width / 1080
  c.imageSmoothingQuality = 'high'
  c.drawImage(ground.canvas, 413 * k, 805 * k, 116 * k, 72 * k, 0, 0, 1536, 960)
  c.globalAlpha = 0.35
  c.fillStyle = c.createPattern(ground.turf.canvas, 'repeat')
  c.fillRect(0, 0, 1536, 960)
  const mesh = new Mesh(
    new PlaneGeometry(116, 72, 10, 6).rotateX(-PI / 2),
    new MeshLambertMaterial({ map: repeat(c, 1) }),
  )
  mesh.receiveShadow = true
  mesh.position.set(407, 0.025, 841)
  group.add(mesh)
  return mesh
}
