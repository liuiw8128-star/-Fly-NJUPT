// 步行碰撞按静态模型建索引，不复用飞机的安全外扩范围。
// 每个格子里的物体同时保存底面与顶面，因此连廊上下两层可以独立通行。
const { abs, min, max, floor, sin, cos } = Math
const key = (x, z) => floor(x / 8) * 1024 + floor(z / 8)
const empty = []
export function walkingSurfaces() {
  const cells = new Map(),
    hills = []
  function add(x, z, w, d, angle, bottom, top, circle = false) {
    w = abs(w)
    d = abs(d)
    if (top < 0.055 || top - bottom < 0.016 || min(w, d) < 0.08 || max(w, d) < 0.22) return
    const c = cos(angle),
      s = sin(angle)
    const shape = { x, z, w: w / 2, d: d / 2, c, s, bottom, top, circle }
    const X = (w * abs(c) + d * abs(s)) / 2 + 0.42,
      Z = (w * abs(s) + d * abs(c)) / 2 + 0.42
    for (let i = floor((x - X) / 8); i <= floor((x + X) / 8); i++) {
      for (let j = floor((z - Z) / 8); j <= floor((z + Z) / 8); j++) {
        const k = i * 1024 + j
        if (!cells.has(k)) cells.set(k, [])
        cells.get(k).push(shape)
      }
    }
  }

  function cylinder(x, y, z, r, h) {
    if (r >= 0.12) add(x, z, r * 2, r * 2, 0, y - h / 2, y + h / 2, true)
  }
  // 矮灌木的顶面是斜三角面。按原始几何的投影求脚下最高点，
  // 以免站到花坛时下半身埋在灌木里。
  const bushes = new Map()
  function shrub(mesh, x, y, z, w, h, d, angle) {
    const c = cos(angle),
      s = sin(angle),
      v = mesh.attributes.position
    const faces = []
    for (let i = 0; i < v.count; i += 3) {
      const x0 = v.getX(i),
        z0 = v.getZ(i)
      const ax = v.getX(i + 1) - x0,
        az = v.getZ(i + 1) - z0
      const bx = v.getX(i + 2) - x0,
        bz = v.getZ(i + 2) - z0
      const det = ax * bz - az * bx
      if (det >= -1e-8) continue
      faces.push([
        x0,
        z0,
        bz / det,
        -bx / det,
        -az / det,
        ax / det,
        v.getY(i),
        v.getY(i + 1) - v.getY(i),
        v.getY(i + 2) - v.getY(i),
      ])
    }
    const plant = { x, y, z, w, h, d, c, s, faces }
    const radius = max(w, d) + 0.28
    for (let i = floor((x - radius) / 8); i <= floor((x + radius) / 8); i++)
      for (let j = floor((z - radius) / 8); j <= floor((z + radius) / 8); j++) {
        const k = i * 1024 + j
        if (!bushes.has(k)) bushes.set(k, [])
        bushes.get(k).push(plant)
      }
  }
  function terrain(x, z, w, d, mesh) {
    const { widthSegments: n, heightSegments: m } = mesh.parameters
    const heights = mesh.attributes.position
    hills.push({ x: x - w / 2, z: z - d / 2, w, d, n, m, heights })
  }
  function base(x, z) {
    let ground = 0
    for (const h of hills) {
      const u = ((x - h.x) * h.n) / h.w,
        v = ((z - h.z) * h.m) / h.d
      if (u < 0 || v < 0 || u >= h.n || v >= h.m) continue
      const i = floor(u),
        j = floor(v),
        s = u - i,
        t = v - j
      const a = j * (h.n + 1) + i,
        b = a + h.n + 1
      const y = h.heights
      const level =
        s + t <= 1
          ? y.getY(a) * (1 - s - t) + y.getY(a + 1) * s + y.getY(b) * t
          : y.getY(b + 1) * (s + t - 1) + y.getY(a + 1) * (1 - t) + y.getY(b) * (1 - s)
      ground = max(ground, level)
    }
    for (const p of bushes.get(key(x, z)) || empty) {
      const dx = x - p.x,
        dz = z - p.z
      const u = (dx * p.c - dz * p.s) / p.w,
        v = (dx * p.s + dz * p.c) / p.d
      if (abs(u) > 1 || abs(v) > 1) continue
      for (const f of p.faces) {
        const a = u - f[0],
          b = v - f[1]
        const k = f[2] * a + f[3] * b,
          l = f[4] * a + f[5] * b
        if (k >= -1e-6 && l >= -1e-6 && k + l <= 1.000001) {
          ground = max(ground, p.y + p.h * (f[6] + k * f[7] + l * f[8]))
          break
        }
      }
    }
    return ground
  }
  function covers(q, x, z, r) {
    const dx = x - q.x,
      dz = z - q.z
    if (q.circle) return dx * dx + dz * dz <= (q.w + r) ** 2
    const u = max(0, abs(dx * q.c - dz * q.s) - q.w)
    const v = max(0, abs(dx * q.s + dz * q.c) - q.d)
    return u * u + v * v <= r * r
  }
  function support(x, z, limit, r = 0.18) {
    let best = base(x, z)
    for (const q of cells.get(key(x, z)) || empty) {
      if (q.top > best && q.top <= limit + 0.0001 && covers(q, x, z, r)) best = q.top
    }
    return best
  }
  function ceiling(x, z, head, r = 0.18) {
    let best = Infinity
    for (const q of cells.get(key(x, z)) || empty) {
      if (q.bottom >= head - 0.0001 && q.bottom < best && covers(q, x, z, r)) best = q.bottom
    }
    return best
  }
  function solid(x, z, bottom, top, r = 0.18) {
    if (base(x, z) > bottom + 0.0001) return true
    for (const q of cells.get(key(x, z)) || empty) {
      if (q.top > bottom + 0.0001 && q.bottom < top - 0.0001 && covers(q, x, z, r)) return true
    }
    return false
  }
  return { add, cylinder, shrub, terrain, solid, ceiling, support, base }
}
