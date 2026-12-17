import * as T from '../vendor/three.js'
// 固定世界坐标雪场，移动时循环补充近景雪花，镜头转动时保留视差。
export function snowfall(layer, lightweight) {
  const ctx = layer.getContext('2d'),
    projection = new T.Matrix4()
  const flakes = Array.from({ length: lightweight ? 1900 : 2800 }, (_, i) => [
    Math.random() * 55,
    Math.random() * 55,
    Math.random() * 55,
    0.5 + Math.random(),
    i % 11 === 0 ? 0.11 : 0.032 + Math.random() * 0.051,
  ])
  const wrap = (n) => n - 55 * Math.floor(n / 55 + 0.5)
  let active = false
  return (on, t, cam) => {
    if (!on) {
      if (active) ctx.clearRect(0, 0, layer.width, layer.height)
      active = false
      return
    }
    active = true
    const ratio = Math.min(1.5, 1320 / Math.max(innerWidth, innerHeight))
    const w = Math.round(innerWidth * ratio),
      h = Math.round(innerHeight * ratio)
    if (layer.width !== w || layer.height !== h) {
      layer.width = w
      layer.height = h
    }
    ctx.clearRect(0, 0, w, h)
    cam.updateMatrixWorld()
    const p = cam.position,
      m = projection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements
    ctx.fillStyle = '#edf6ff'
    for (const [a, b, c, k, r] of flakes) {
      let x = p.x + wrap(a + t * 0.84 + Math.sin(t * 1.1 + c) * 0.63 - p.x),
        y = p.y + wrap(b - t * (1.7 + k) - p.y),
        z = p.z + wrap(c + Math.cos(t * 0.8 + b) * 0.52 - p.z)
      if (y < 0.3) continue
      let d = m[3] * x + m[7] * y + m[11] * z + m[15]
      if (d < 1.2 || d > 27) continue
      let u = (m[0] * x + m[4] * y + m[8] * z + m[12]) / d,
        v = (m[1] * x + m[5] * y + m[9] * z + m[13]) / d
      if (Math.abs(u) > 1.03 || Math.abs(v) > 1.03) continue
      ctx.globalAlpha = Math.min(0.96, (27 - d) * 0.095, (d - 1.2) * 0.25) * (0.55 + k * 0.27)
      ctx.beginPath()
      ctx.arc((1 + u) * w * 0.5, (1 - v) * h * 0.5, Math.min(5 * ratio, (0.54 * h * r) / d), 0, 6.284)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }
}
