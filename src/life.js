import { closeModels } from './people.js'
import { population } from './students.js'
import * as T from '../vendor/three.js'
const { sin, cos, PI, hypot } = Math,
  tau = PI * 2
// 活动只在玩家附近更新。所有小模型共用一个动态绘制批次。
export function campusLife(scene, land, software) {
  const crowd = population(land),
    visible = []
  const cap = software ? 92000 : 138000
  const geom = new T.BufferGeometry(),
    xyz = new Float32Array(cap * 3),
    rgb = new Float32Array(cap * 3)
  for (const [name, data] of [
    ['position', xyz],
    ['color', rgb],
  ])
    geom.setAttribute(name, new T.BufferAttribute(data, 3).setUsage(T.DynamicDrawUsage))
  const mesh = new T.Mesh(geom, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  mesh.frustumCulled = false
  geom.boundingSphere = new T.Sphere(new T.Vector3(420, 10, 745), 980)
  scene.add(mesh)
  const cube = new T.BoxGeometry().toNonIndexed(),
    oval = new T.IcosahedronGeometry(0.5, 0)
  const palette = new Map(),
    coats = [0xe56a44, 0x2975bc, 0xffcf4b, 0x28635d, 0xf5eee5, 0xb55064, 0x64b8d8, 0x1e3455]
  let ptr = 0,
    x = 0,
    z = 0,
    c = 1,
    s = 0
  function origin(X, Z, a = 0) {
    x = X
    z = Z
    c = cos(a)
    s = sin(a)
  }
  function part(u, y, v, w, h, d, col, shape = cube, tilt = 0) {
    const p = shape.attributes.position.array,
      n = shape.attributes.normal.array
    if (ptr + p.length > xyz.length) return
    let color = palette.get(col)
    if (!color) {
      color = new T.Color(col)
      palette.set(col, color)
    }
    const ct = cos(tilt),
      st = sin(tilt)
    for (let j = 0; j < p.length; j += 3) {
      const U = u + p[j] * w,
        V = v + p[j + 2] * d * ct + p[j + 1] * h * st
      xyz[ptr] = x + U * c + V * s
      xyz[ptr + 1] = y + p[j + 1] * h * ct - p[j + 2] * d * st
      xyz[ptr + 2] = z - U * s + V * c
      const ny = ct * n[j + 1] - st * n[j + 2],
        nz = st * n[j + 1] + ct * n[j + 2]
      const k = 0.76 + 0.21 * ny - 0.145 * (c * n[j] + s * nz) + 0.101 * (c * nz - s * n[j])
      rgb[ptr++] = color.r * k
      rgb[ptr++] = color.g * k
      rgb[ptr++] = color.b * k
    }
  }
  const ring = new T.TorusGeometry(0.355, 0.044, 3, 12).rotateY(PI / 2).toNonIndexed()
  const close = closeModels(part, cube, oval)
  const ink = 0x20304b
  function human(
    X,
    Z,
    a,
    i,
    phase,
    kind,
    dist,
    shirt = coats[i % 8],
    running = false,
    still = false,
    high = false,
  ) {
    origin(X, Z, a)
    if (high) return close(i, phase, kind, shirt, running, still, dist < 10)
    let cycle = kind === 2,
      run = running || kind === 1 || kind === 3,
      k = sin(phase),
      b = cycle ? 0.15 : Math.abs(k) * (run ? 0.13 : 0.046)
    if (dist > (software ? 52 : 78)) {
      part(0, 0.5, 0, 0.34, 0.94, 0.28, ink)
      part(0, 1.19 + b, 0, 0.58, 0.7, 0.36, shirt)
      part(0, 1.73 + b, 0, 0.39, 0.42, 0.39, i % 3 ? 0x433538 : 0xa17454)
      if (cycle) part(0, 0.47, 0, 0.18, 0.67, 1.78, ink)
      return
    }
    if (dist < 27) {
      const face = cycle ? 0.22 : 0.04
      for (const side of [-1, 1]) {
        part(0.075 * side, 1.675 + b, face + 0.178, 0.032, 0.043, 0.02, ink)
        if (kind !== 1 && kind !== 3)
          part(
            0.177 * side,
            1.23 + b,
            cycle ? 0.29 : 0.18,
            0.051,
            0.46,
            0.04,
            ink,
            cube,
            cycle ? 0.34 : 0,
          )
      }
      if (kind !== 1 && kind !== 3) part(0, 1.09 + b, cycle ? -0.26 : -0.32, 0.31, 0.19, 0.07, 0x536687)
      if (i % 4 === 2) part(0, 1.815 + b, face - 0.22, 0.17, 0.29, 0.24, 0x352d34, oval)
    }
    part(0, 0.03, 0, 0.95, 0.036, cycle ? 1.95 : 0.7, 0x617779, oval)
    part(0, 1.14 + b, cycle ? 0.12 : 0, 0.5, 0.66, 0.34, shirt, cube, cycle ? 0.34 : run ? 0.19 : 0)
    part(0, 1.67 + b, cycle ? 0.22 : 0.04, 0.4, 0.45, 0.42, 0xffc497, oval)
    part(0, 1.82 + b, cycle ? 0.19 : 0, 0.45, 0.3, 0.46, i % 4 ? 0x352d34 : 0x85583d, oval)
    if (kind !== 1 && kind !== 3) part(0, 1.16 + b, cycle ? -0.14 : -0.2, 0.4, 0.51, 0.22, ink)
    for (let side of [-1, 1]) {
      let swing = side * k * (run ? 0.8 : 0.48)
      part(
        0.15 * side,
        0.48 + b,
        cycle ? 0.11 : swing * 0.35,
        0.185,
        0.83,
        0.2,
        ink,
        cube,
        cycle ? -0.23 - swing * 0.5 : -swing,
      )
      part(
        0.312 * side,
        1.1 + b,
        cycle ? 0.36 : -swing * 0.32,
        0.146,
        0.62,
        0.17,
        shirt,
        cube,
        cycle ? -0.94 : swing,
      )
      part(
        0.15 * side,
        cycle ? 0.41 + 0.15 * side * cos(phase) : 0.115 + b,
        0.07 + swing * (cycle ? 0.27 : 0.74),
        0.21,
        0.14,
        0.31,
        0xfbf6ed,
      )
      if (cycle) part(0, 0.39, 0.64 * side, 1, 1, 1, 0x1e3346, ring)
    }
    if (cycle) {
      part(0, 0.58, 0, 0.13, 0.13, 1.26, 0xf9b52d)
      part(0, 0.82, 0.54, 0.08, 0.99, 0.1, ink, cube, -0.2)
      part(0, 1.3, 0.47, 0.74, 0.09, 0.1, ink)
    }
  }
  function ringlet(X, Z, r, color, stretch = 1) {
    const count = 18
    for (let j = 0; j < count; j++) {
      const a = (tau * j) / count
      origin(X + r * cos(a), Z + r * sin(a) * stretch, Math.atan2(-sin(a), cos(a) * stretch))
      part(0, 0.213, 0, 0.062, 0.028, r * 0.36 * hypot(sin(a), stretch * cos(a)), color)
    }
  }
  const gentle = !matchMedia('(prefers-reduced-motion: reduce)').matches
  const petal = new T.OctahedronGeometry(0.5, 0)
  const down = new T.IcosahedronGeometry(0.5, 1)
  const dorms = land.dorms
  const wake = [],
    spray = []
  let lastDrop = 0
  function tick(t, dt, pos, heading, speed, light, snow, reset, skip = null, player = null) {
    ptr = 0
    const near = (X, Z, r = 155) => hypot(pos.x - X, pos.z - Z, pos.y) < r
    if (reset) {
      wake.length = spray.length = 0
    }
    const surface = land.surface(pos.x, pos.z, pos.y)
    if (speed > 9 && t - lastDrop > 0.055 && ((surface.water && pos.y < 7.6) || surface.leaves)) {
      lastDrop = t
      const water = surface.water
      if (water) wake.push([pos.x, pos.z, t])
      for (let i = 0; i < (water ? 6 : 3); i++) {
        const spread = (i % 2 ? 1 : -1) * (2 + Math.random() * 4)
        spray.push({
          x: pos.x,
          y: water ? 0.25 : pos.y - 2.2,
          z: pos.z,
          t,
          dx: cos(heading) * spread,
          dz: sin(heading) * spread,
          vy: water ? 5 + Math.random() * 4 : 2 + Math.random() * 3,
          water,
        })
      }
    }
    while (wake.length && t - wake[0][2] > 1) wake.shift()
    while (spray.length && t - spray[0].t > 1.25) spray.shift()
    for (let i = 0; i < wake.length; i += 3) {
      let [X, Z, time] = wake[i]
      ringlet(X, Z, 0.6 + 4.6 * (t - time), 0xc2f7fc, 0.69)
    }
    for (const q of spray) {
      let age = t - q.t,
        y = q.y + age * (q.vy - age * (q.water ? 9 : 5))
      if (y < 0.22) continue
      origin(q.x + age * q.dx, q.z + age * q.dz, age * 7 + q.dx)
      part(
        0,
        y,
        0,
        0.19,
        0.09,
        0.35,
        q.water || snow ? 0xe3fcff : q.dx > 0 ? 0xffb43d : 0x88c948,
        oval,
        age * 11,
      )
    }
    visible.length = 0
    for (const p of crowd.students) {
      if (p === skip) continue
      p.dist = hypot(pos.x - p.x, pos.z - p.z, pos.y - 1.6)
      if (p.dist >= (software ? 162 : 207)) continue
      if (player && p !== player) {
        // 跟拍时留出从相机到玩家的视线，避免路人贴住镜头。
        if (p.dist < 1.22) continue
        const X = player.x - pos.x,
          Z = player.z - pos.z
        const a = Math.min(
          1,
          Math.max(0, ((p.x - pos.x) * X + (p.z - pos.z) * Z) / (X * X + Z * Z + 0.001)),
        )
        if (hypot(p.x - pos.x - a * X, p.z - pos.z - a * Z) < 0.75) continue
      }
      visible.push(p)
    }
    visible.sort((a, b) => a.dist - b.dist)
    for (let i = 0; i < visible.length; i++) {
      const p = visible[i]
      if (ptr / 3 > cap - 6500) {
        visible.length = i
        break
      }
      human(
        p.x,
        p.z,
        p.a,
        p.id,
        p.phase,
        p.kind,
        p.dist,
        p.shirt,
        p.running,
        p.parked && !p.moving,
        p === player || (i < (software ? 7 : 13) && p.dist < (software ? 17 : 25)),
      )
    }
    for (let i = 0; i < 2; i++) {
      let p = (t * 7.3 + 125 * i) % 260,
        Z = i ? 910 + p : 1170 - p,
        X = 480 + (1190 - Z) / 84 + (i ? -3 : 3)
      if (!near(X, Z, 210)) continue
      origin(X, Z, i ? 0 : PI)
      part(0, 1.38, -0.56, 1.86, 2.12, 2.54, 0xf7f5e7)
      part(0, 1.38, -0.56, 1.92, 0.48, 2.59, 0x178769)
      part(0, 0.93, 1.27, 1.77, 1.24, 1.17, 0x168367)
      part(0, 1.76, 1.27, 1.68, 0.86, 1.04, 0x214665)
      part(0, 2.23, 1.26, 1.84, 0.15, 1.24, 0xf7f5e7)
      for (let u of [-0.9, 0.9])
        for (let v of [-1.23, 1.25]) part(u, 0.39, v, 0.28, 0.82, 0.82, ink, oval)
    }
    for (const b of crowd.balls)
      if (near(b.x, b.z, 205)) {
        origin(b.x, b.z)
        part(0, 0.39 + 0.72 * Math.abs(sin(t * 3.5)), 0, 0.72, 0.72, 0.72, 0xfff6d4, oval)
      }
    // 贴近盛开的树冠才绘制飘落的花瓣，各棵树按世界坐标独立循环。
    if (gentle && !snow && pos.y < 22 && pos.z > 880 && pos.z < 1270) {
      for (const [X, Z, H, R] of land.flowering) {
        if (!near(X, Z, 42)) continue
        for (let j = 0; j < (software ? 7 : 12) && ptr / 3 < cap - 8900; j++) {
          const a = j * 2.4 + Z,
            age = (t * (0.11 + 0.019 * sin(a)) + j * 0.618 + X * 0.07) % 1
          const wind = age * (X < 480 ? 4.4 : -4.8)
          origin(
            X + R * cos(a) + wind + 0.5 * sin(t * 1.49 + a),
            Z + R * sin(a) + age * 3 + 0.37 * sin(a * 2 + t),
            a + t * 1.75,
          )
          const r = 0.115 * Math.min(1, age * 10, (1 - age) * 9)
          part(
            0,
            0.04 + H * 0.83 * (1 - age),
            0,
            r,
            0.26 * r,
            r * 1.6,
            j % 2 ? 0xffaebe : 0xffebdd,
            petal,
            a + t * 3.4,
          )
        }
      }
    }
    // 黑天鹅沿原路径游动。翼羽和颈部的起伏与水面相连。
    if (near(548, 1151, 180))
      for (let i = 0; i < 4; i++) {
        let a = t * 0.14 + i * 0.38,
          X = 548 + (13 + i * 2.3) * cos(a),
          Z = 1151 + (7 + i * 1.45) * sin(a)
        const dir = Math.atan2(-sin(a) * 1.7, cos(a))
        for (let j = 1; j <= 2; j++)
          ringlet(
            X - j * sin(dir),
            Z - j * cos(dir),
            0.65 + j * 0.37 + 0.09 * sin(3 * t + i),
            0xade4ed,
            0.64,
          )
        origin(X, Z, dir)
        const bob = 0.031 * sin(2 * t + i),
          fine = near(X, Z, 54) && ptr / 3 < cap - 6100
        part(0, 0.484 + bob, 0, 1.12, 0.805, 2.1, 0x142535, fine ? down : oval)
        if (fine) {
          for (let side of [-1, 1]) {
            part(side * 0.383, 0.659 + bob, -0.126, 0.531, 0.517, 1.59, 0x263a4d, down, 0.17)
            for (let k = 0; k < 4; k++)
              part(
                side * (0.438 - k * 0.035),
                0.714 + k * 0.043 + bob,
                -0.411 - k * 0.135,
                0.242,
                0.221,
                0.796,
                k === 3 ? 0xd3dfe6 : k % 2 ? 0x213042 : 0x30475d,
                oval,
                0.32 + k * 0.067,
              )
          }
        }
        const dip = 0.204 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.46 + i * 1.9), 4)
        for (let j = 0; j < 10; j++) {
          const k = j / 9
          part(
            0,
            0.65 + j * 0.117 + bob - dip * k,
            0.575 + 0.213 * sin(k * 6) + 0.247 * k + dip * k,
            0.234 - 0.063 * k,
            0.244,
            0.25,
            0x16283b,
            oval,
          )
        }
        const head = 1.737 + bob - dip
        part(0, head, 0.858 + dip, 0.348, 0.329, 0.462, 0x162430, fine ? down : oval)
        part(0, head - 0.043, 1.161 + dip, 0.208, 0.135, 0.344, 0xf45841, oval, 0.12)
        if (fine) {
          part(0, head - 0.062, 1.248 + dip, 0.171, 0.116, 0.05, 0xffd9ab)
          for (let s of [-1, 1])
            part(s * 0.152, head + 0.034, 0.939 + dip, 0.047, 0.046, 0.045, 0xf5b868, oval)
        }
      }
    // 不同楼层按不同时间点亮。
    if (light > 0.09)
      for (const [X, Z, w, d, h, a] of dorms)
        if (near(X, Z, 145)) {
          origin(X, Z, a)
          let N = Math.round(w / 3.1),
            M = Math.round(h / 3.55)
          for (let i = 0; i < N; i++)
            for (let j = 0; j < M; j++) {
              const f = sin(X * 0.45 + Z + i * 7.9 + j * 1.7) * 344.72,
                seed = f - Math.floor(f)
              if (seed > 0.71 * light) continue
              part(
                ((i + 0.5) / N - 0.5) * w,
                ((j + 0.55) * h) / M,
                d * 0.5 + 0.08,
                (w / N) * 0.56,
                1.32,
                0.05,
                seed < 0.27 ? 0xffd58a : 0xffebb1,
              )
            }
        }
    geom.setDrawRange(0, ptr / 3)
    mesh.visible = ptr > 0
    for (let name of ['position', 'color']) {
      const attr = geom.attributes[name]
      attr.clearUpdateRanges?.()
      attr.addUpdateRange?.(0, ptr)
      attr.needsUpdate = true
    }
    return surface
  }
  tick.crowd = crowd
  tick.visible = visible
  return tick
}
