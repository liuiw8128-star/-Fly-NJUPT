import { drawAtlas } from './facade-art.js'
import * as T from '../vendor/three.js'
import { uv } from './uv.js'
import { project } from './project.js'
const $ = (id) => document.getElementById(id)
const canvas = (w, h) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
const load = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
export const views = [
  ['图书馆正面', 446, 843, -Math.PI / 2, 14, -0.015, 51],
  ['圆楼南侧', 516, 1231, 0, 12, 0, 58],
]
export async function facades(scene, software) {
  const original = drawAtlas(canvas(1536, 1024))
  const sheet = canvas(1536, 1024),
    ctx = sheet.getContext('2d')
  ctx.drawImage(original, 0, 0)
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  const material = new T.MeshLambertMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: 0xffffff,
    emissiveIntensity: 0.18,
  })
  const groups = views.map(() => new T.Group())
  scene.add(...groups)
  const slots = ['glass', 'curve']
  const key = (i) => 'njupt-photo-' + slots[i]
  const custom = [false, false]
  function patch(i, img) {
    const [x, y, w, h] = uv[slots[i]]
    if (img) ctx.drawImage(img, x, y, w, h)
    else ctx.drawImage(original, x, y, w, h, x, y, w, h)
    tex.needsUpdate = true
    custom[i] = !!img
  }
  for (let i = 0; i < 2; i++)
    try {
      const data = localStorage.getItem(key(i))
      if (data?.startsWith('data:image/jpeg;base64,')) patch(i, await load(data))
    } catch {}
  // Batch each building's photographic faces into one draw.
  const batches = views.map(() => ({ position: [], normal: [], uv: [] }))
  function piece(group, geo, tile, x, y, z, a = 0, flip = false, v0 = 0, v1 = 1) {
    const [u, v, w, h] = uv[tile],
      coords = geo.attributes.uv
    for (let j = 0; j < coords.count; j++) {
      const s = coords.getX(j),
        t = 1 - coords.getY(j)
      coords.setXY(
        j,
        (u + 2 + (flip ? 1 - s : s) * (w - 4)) / 1536,
        1 - (v + 2 + (v0 + (v1 - v0) * t) * (h - 4)) / 1024,
      )
    }
    const data = geo.toNonIndexed().rotateY(a).translate(x, y, z)
    for (const name of ['position', 'normal', 'uv'])
      batches[group][name].push(...data.attributes[name].array)
    data.dispose()
    geo.dispose()
  }
  function west(tile, x, y, offset, w, h, flip = false, v0, v1) {
    piece(0, new T.PlaneGeometry(w, h), tile, x, y, 843 + offset, -Math.PI / 2, flip, v0, v1)
  }
  west('glass', 502.74, 17.64, 0, 16.74, 11.84)
  west('title', 502.75, 25.02, 0, 16.92, 2.85)
  const stone = new T.MeshLambertMaterial({ color: 0xf4f2e9 })
  function ledge(x, y, z, w, h, d) {
    const mesh = new T.Mesh(new T.BoxGeometry(d, h, w), stone)
    mesh.position.set(x, y, 843 + z)
    mesh.receiveShadow = true
    groups[0].add(mesh)
  }
  for (const s of [-1, 1]) {
    west('pillar', 501.91, 13.27, s * 10.18, 3.41, 26.28, s > 0)
    west('upper', 501.28, 19.95, s * 23.86, 23.7, 4.45, s > 0)
    west('inner', 501.28, 9.02, s * 15.52, 6.92, 17.5, s > 0)
    west('wing', 501.28, 15.72, s * 27.29, 16.8, 4.03, s > 0, 0.34, 0.78)
    west('wing', 500.72, 6.88, s * 27.24, 16.94, 13.17, s > 0)
    ledge(503.36, 20, s * 23.86, 23.69, 4.46, 4.04)
    ledge(502.05, 9.02, s * 23.86, 23.69, 17.5, 1.42)
    ledge(501.55, 6.86, s * 27.24, 17.04, 13.23, 1.56)
    ledge(501.3, 13.54, s * 27.22, 17.78, 0.38, 2.95)
    ledge(501.27, 6.86, s * 18.75, 0.42, 13.32, 1.54)
    ledge(501.34, 22.28, s * 23.86, 24.36, 0.42, 2.02)
  }
  // Alternating sections meet on the same window edge, leaving floor slabs in relief.
  const span = Math.PI / 4
  for (let n = 0; n < 8; n++) {
    for (let floor = 0; floor < 5; floor++) {
      const y = 2.75 + floor * 3.86
      const geo = new T.CylinderGeometry(15.56, 15.56, 2.94, 12, 1, true, -span / 2, span)
      const middle = floor > 0 && floor < 4
      piece(
        1,
        geo,
        middle ? 'curve' : floor ? 'top' : 'base',
        516,
        y,
        1186,
        n * span,
        !!(n % 2),
        middle ? (3 - floor) / 3 : 0,
        middle ? (4 - floor) / 3 : 1,
      )
    }
  }
  groups.forEach((group, i) => {
    const geo = new T.BufferGeometry()
    for (const [name, values] of Object.entries(batches[i]))
      geo.setAttribute(name, new T.Float32BufferAttribute(values, name === 'uv' ? 2 : 3))
    const mesh = new T.Mesh(geo, material)
    mesh.receiveShadow = true
    group.add(mesh)
  })
  let enabled = true
  try {
    enabled = localStorage.getItem('njupt-photo-on') !== '0'
  } catch {}
  function toggle(on) {
    enabled = on
    groups.forEach((g) => (g.visible = on))
    try {
      localStorage.setItem('njupt-photo-on', on ? '1' : '0')
    } catch {}
  }
  toggle(enabled)
  return {
    get enabled() {
      return enabled
    },
    custom,
    toggle,
    sheet,
    slots,
    update(light, snow) {
      material.color.setRGB(1.13 + light * 0.14, 1.09 - light * 0.035, 1.04 - light * 0.085)
      if (!software) material.emissiveIntensity = 0.16 + light * 0.18 + (snow ? 0.07 : 0)
    },
    save(i, img) {
      patch(i, img)
      toggle(true)
      try {
        if (img) localStorage.setItem(key(i), img.toDataURL('image/jpeg', 0.92))
        else localStorage.removeItem(key(i))
        return true
      } catch {
        return false
      }
    },
  }
}

export function photoEditor(photos, open, visit, refresh, toast) {
  const tabs = [$('libraryTab'), $('roundTab')],
    crop = $('crop'),
    sample = $('sample')
  const input = $('photoInput'),
    go = $('photoGo'),
    info = $('photoInfo'),
    toggle = $('photoToggle')
  const hints = [
    '换图时请框选「图书馆」题字下方、英文上方的蓝色玻璃。',
    '换图时请框选正对镜头的连续三层窗户，避开柱子。',
  ]
  let i = 0,
    src = null,
    pts = [],
    drag = -1,
    serial = 0
  function draw() {
    const g = crop.getContext('2d'),
      r = Math.max(crop.width, crop.height) * 0.024
    g.drawImage(src, 0, 0, crop.width, crop.height)
    g.beginPath()
    g.rect(0, 0, crop.width, crop.height)
    pts.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.closePath()
    g.fillStyle = 'rgba(4,19,42,.58)'
    g.fill('evenodd')
    g.strokeStyle = '#71ffea'
    g.lineWidth = r * 0.22
    g.stroke()
    for (let [x, y] of pts) {
      g.beginPath()
      g.arc(x, y, r, 0, 2 * Math.PI)
      g.fillStyle = '#1274ee'
      g.fill()
      g.strokeStyle = 'white'
      g.stroke()
    }
  }
  function sync() {
    tabs.forEach((el, j) => el.setAttribute('aria-pressed', String(i === j)))
    $('texturePane').hidden = !!src
    $('editPane').hidden = !src
    const [x, y, w, h] = uv[photos.slots[i]]
    const g = sample.getContext('2d')
    sample.height = Math.round((sample.width * h) / w)
    g.drawImage(photos.sheet, x, y, w, h, 0, 0, sample.width, sample.height)
    $('textureType').textContent =
      (photos.custom[i] ? '我的照片' : '程序绘制') + (i ? ' · 环形窗带' : ' · 中庭玻璃')
    $('photoRestore').hidden = !!src || !photos.custom[i]
    $('photoCredit').textContent = '默认窗墙由代码绘制。自选照片在本机处理。'
    info.textContent = (photos.enabled || src ? '' : '当前为原画风。') + hints[i]
    go.textContent = src ? '应用并飞到楼前' : '飞到' + views[i][0]
    toggle.textContent = src ? '取消选择' : photos.enabled ? '切回原画风' : '启用建筑贴图'
    $('photoFile').textContent = src ? '重新选图' : '选择实拍照片'
  }
  function clear() {
    serial++
    src = null
    drag = -1
    input.value = ''
    crop.width = 1
    crop.height = 1
  }
  tabs.forEach(
    (tab, j) =>
      (tab.onclick = () => {
        clear()
        i = j
        sync()
      }),
  )
  $('photoMenu').onclick = $('photoStart').onclick = () => {
    if (!photos) {
      toast('建筑贴图未加载，请刷新后重试')
      return
    }
    open('photos')
    clear()
    sync()
  }
  $('photoFile').onclick = () => input.click()
  toggle.onclick = () => {
    if (src) clear()
    else {
      photos.toggle(!photos.enabled)
      refresh()
    }
    sync()
  }
  $('photoRestore').onclick = () => {
    const ok = photos.save(i, null)
    refresh()
    sync()
    if (!ok) info.textContent = '本次已恢复，浏览器未能保存更改。'
  }
  input.onchange = async () => {
    const file = input.files?.[0]
    if (!file) return
    input.value = ''
    const id = ++serial,
      url = URL.createObjectURL(file)
    try {
      const img = await load(url)
      if (id !== serial) return
      const scale = Math.min(1, 1800 / Math.max(img.width, img.height))
      if (Math.min(img.width, img.height) * scale < 64) throw Error('size')
      src = canvas(Math.round(img.width * scale), Math.round(img.height * scale))
      src.getContext('2d').drawImage(img, 0, 0, src.width, src.height)
      const k = 900 / Math.max(src.width, src.height)
      crop.width = Math.round(src.width * k)
      crop.height = Math.round(src.height * k)
      pts = [
        [0.1, 0.22],
        [0.9, 0.22],
        [0.9, 0.78],
        [0.1, 0.78],
      ].map(([x, y]) => [x * crop.width, y * crop.height])
      drag = -1
      sync()
      draw()
    } catch {
      if (id === serial) info.textContent = '图片太小或无法读取，请换一张 JPG 或 PNG。'
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  function pointer(e) {
    const b = crop.getBoundingClientRect()
    return [
      Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * crop.width,
      Math.max(0, Math.min(1, (e.clientY - b.top) / b.height)) * crop.height,
    ]
  }
  crop.onpointerdown = (e) => {
    if (!src || drag >= 0) return
    const [x, y] = pointer(e),
      ds = pts.map(([a, b]) => Math.hypot(a - x, b - y))
    drag = ds.indexOf(Math.min(...ds))
    crop.setPointerCapture(e.pointerId)
  }
  crop.onpointermove = (e) => {
    if (drag < 0 || !src || !crop.hasPointerCapture(e.pointerId)) return
    const next = pts.slice()
    next[drag] = pointer(e)
    if (
      next.every(([x, y], j) => {
        const [a, b] = next[(j + 1) % 4],
          [c, d] = next[(j + 2) % 4]
        return (a - x) * (d - y) - (b - y) * (c - x) > crop.width * crop.height * 0.001
      })
    ) {
      pts = next
      draw()
    }
  }
  crop.onlostpointercapture = crop.onpointerup = crop.onpointercancel = () => (drag = -1)
  go.onclick = () => {
    let saved = true
    if (src) {
      const [, , w, h] = uv[photos.slots[i]],
        dest = canvas(w, h),
        g = dest.getContext('2d')
      const points = pts.map(([x, y]) => [(x * src.width) / crop.width, (y * src.height) / crop.height])
      try {
        const rectified = project(
          src.getContext('2d').getImageData(0, 0, src.width, src.height),
          points,
          g,
          w,
          h,
        )
        g.putImageData(rectified, 0, 0)
        saved = photos.save(i, dest)
      } catch {
        info.textContent = '框选区域无法校正，请重新调整四个角。'
        return
      }
    }
    clear()
    visit(views[i])
    if (!saved) toast('已应用，本次浏览有效')
  }
  return clear
}
