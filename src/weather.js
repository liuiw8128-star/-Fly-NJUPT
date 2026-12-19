import * as T from '../vendor/three.js'

// 预渲染几种雪花：大部分是远看边界柔和的雪粒，少量是能看出六瓣的近景雪花，
// 最近一层用虚焦光斑表现，像镜头前飘过的大片雪。全部由本地 canvas 绘制。
function snowSprites() {
  const size = 64
  const paint = (draw) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    ctx.translate(size / 2, size / 2)
    draw(ctx)
    return canvas
  }
  const crisp = paint((g) => {
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, size / 2)
    halo.addColorStop(0, 'rgba(255,255,255,1)')
    halo.addColorStop(0.34, 'rgba(255,255,255,1)')
    halo.addColorStop(0.52, 'rgba(246,251,255,.94)')
    halo.addColorStop(0.72, 'rgba(232,246,255,.42)')
    halo.addColorStop(1, 'rgba(228,244,255,0)')
    g.fillStyle = halo
    g.beginPath()
    g.arc(0, 0, size / 2, 0, Math.PI * 2)
    g.fill()
  })
  const crystal = paint((g) => {
    g.lineCap = 'round'
    g.strokeStyle = 'rgba(255,255,255,.96)'
    g.shadowColor = 'rgba(230,246,255,.95)'
    g.shadowBlur = 4
    g.lineWidth = 3.2
    for (let i = 0; i < 6; i++) {
      g.save()
      g.rotate((i * Math.PI) / 3)
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(0, -24)
      g.moveTo(0, -14)
      g.lineTo(6, -20)
      g.moveTo(0, -14)
      g.lineTo(-6, -20)
      g.stroke()
      g.restore()
    }
    g.shadowBlur = 0
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(0, 0, 3.2, 0, Math.PI * 2)
    g.fill()
  })
  const bokeh = paint((g) => {
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, size / 2)
    halo.addColorStop(0, 'rgba(255,255,255,.16)')
    halo.addColorStop(0.44, 'rgba(243,250,255,.24)')
    halo.addColorStop(0.72, 'rgba(248,253,255,.27)')
    halo.addColorStop(0.92, 'rgba(230,245,255,.08)')
    halo.addColorStop(1, 'rgba(230,245,255,0)')
    g.fillStyle = halo
    g.beginPath()
    g.arc(0, 0, size / 2, 0, Math.PI * 2)
    g.fill()
  })
  return { crisp, crystal, bokeh }
}

// 三层雪花跟着镜头所在位置循环。风把雪吹斜，每片雪还有自己的摆动和明暗节奏。
// 大小按透视距离缩放，远处的细雪淡入白雾，近处的虚焦雪片只是薄薄一层。
export function snowfall(layer, lightweight) {
  const ctx = layer.getContext('2d'),
    projection = new T.Matrix4(),
    sprites = snowSprites()
  const rnd = (lo, hi) => lo + (hi - lo) * Math.random()
  const specs = [
    { span: 58, count: lightweight ? 1000 : 1700, r: [0.035, 0.065], speed: [0.55, 1.2], sway: [0.2, 0.55], alpha: [0.55, 0.95] },
    { span: 28, count: lightweight ? 720 : 1100, r: [0.045, 0.08], speed: [0.8, 1.55], sway: [0.32, 0.75], alpha: [0.65, 0.98] },
    { span: 9.5, count: lightweight ? 70 : 140, r: [0.06, 0.12], speed: [0.55, 1.05], sway: [0.12, 0.32], alpha: [0.25, 0.55], bokeh: true },
  ]
  const layers = specs.map((spec) => ({
    ...spec,
    flakes: Array.from({ length: spec.count }, () => ({
      a: Math.random() * spec.span,
      b: Math.random() * spec.span,
      c: Math.random() * spec.span,
      r: rnd(spec.r[0], spec.r[1]),
      speed: rnd(spec.speed[0], spec.speed[1]),
      sway: rnd(spec.sway[0], spec.sway[1]),
      swayRate: rnd(0.62, 1.12),
      phase: Math.random() * Math.PI * 2,
      alpha: rnd(spec.alpha[0], spec.alpha[1]),
      crystal: !spec.bokeh && Math.random() < 0.24,
      spin: rnd(-0.7, 0.7),
      angle: Math.random() * Math.PI * 2,
    })),
  }))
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
    // 阵风：平移和摆幅都带一点忽快忽慢的节奏，雪就不会像整齐下落的白点。
    const windX = t * 0.62 + Math.sin(t * 0.37) * 1.75 + Math.sin(t * 0.95 + 1.3) * 0.35,
      windZ = t * 0.24 + Math.cos(t * 0.29 + 0.5) * 0.9
    for (let li = 0; li < layers.length; li++) {
      const L = layers[li],
        span = L.span,
        cull = span * 0.49
      for (const f of L.flakes) {
        // 每片雪围绕镜头按自己的 wrap 空间循环，镜头平移、转动时保留世界视差。
        let dx = f.a + windX + Math.sin(t * f.swayRate + f.phase) * f.sway - p.x,
          dy = f.b - t * f.speed + Math.sin(t * f.swayRate * 0.61 + f.phase * 1.7) * f.sway * 0.22 - p.y,
          dz = f.c + windZ + Math.cos(t * f.swayRate * 0.82 + f.phase * 1.37) * f.sway * 0.65 - p.z
        dx -= span * Math.floor(dx / span + 0.5)
        dy -= span * Math.floor(dy / span + 0.5)
        dz -= span * Math.floor(dz / span + 0.5)
        const x = p.x + dx,
          y = p.y + dy,
          z = p.z + dz
        if (y < 0.25) continue
        const d = m[3] * x + m[7] * y + m[11] * z + m[15]
        if (d < 0.62 || d > cull) continue
        const u = (m[0] * x + m[4] * y + m[8] * z + m[12]) / d,
          v = (m[1] * x + m[5] * y + m[9] * z + m[13]) / d
        if (Math.abs(u) > 1.035 || Math.abs(v) > 1.035) continue
        const edge = Math.min(1, (cull - d) / (cull * 0.22)),
          near = Math.min(1, (d - 0.62) / 0.85),
          twinkle = 0.9 + 0.1 * Math.sin(t * (1.35 + f.swayRate * 0.8) + f.phase * 2.1)
        const alpha = f.alpha * edge * near * twinkle
        if (alpha < 0.012) continue
        const size = Math.min(60 * ratio, Math.max(0.8 * ratio, (1.08 * h * f.r) / d)),
          sx = (1 + u) * w * 0.5,
          sy = (1 - v) * h * 0.5
        if (!f.crystal) {
          ctx.globalAlpha = alpha
          ctx.drawImage(L.bokeh ? sprites.bokeh : sprites.crisp, sx - size / 2, sy - size / 2, size, size)
        } else {
          ctx.save()
          ctx.translate(sx, sy)
          ctx.rotate(f.angle + t * f.spin)
          ctx.globalAlpha = alpha
          ctx.drawImage(sprites.crystal, -size / 2, -size / 2, size, size)
          ctx.restore()
        }
      }
    }
    ctx.globalAlpha = 1
  }
}
