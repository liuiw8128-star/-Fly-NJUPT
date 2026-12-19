import { local, eastRoad } from './zhanyou.js'
import { stepLength } from './gait.js'
const { PI, sin, cos, atan2, hypot } = Math
export const activities = ['步行', '跑步', '骑行', '踢球']
const walkSpeedScale = 1.15
export function population(land) {
  const students = [],
    routes = [],
    balls = []
  function add(name, kind, speed, route, offset, shirt) {
    const id = students.length
    if (kind === 0) speed *= walkSpeedScale
    const run = kind === 1 || kind === 3 ? 1 : 0
    // 同一路线上保持原有间距，略微错开步频，避免整排行人齐步走。
    const step = stepLength(kind === 3 ? 3 : speed, run) * (1 + 0.037 * sin(id * 2.4))
    const p = {
      id,
      name,
      kind,
      speed,
      route,
      offset,
      shirt,
      x: 0,
      z: 0,
      a: 0,
      phase: 0,
      step,
      run,
      weight: 1,
    }
    students.push(p)
    return p
  }
  // 直道和半圆弯道有共同的切线。每条车道内速度一致，避免超车穿模。
  function loop(name, n, X, Z, A, h, r, speed, kind = 0, start = 0) {
    const S = sin(A),
      C = cos(A),
      L = 2 * h + PI * r
    const route = {
      name,
      length: 2 * L,
      sample(p, d) {
        const side = d < L ? 1 : -1,
          v = d % L,
          phi = Math.max(0, v - 2 * h) / r
        const U = side * r * cos(phi),
          V = side * (Math.min(v, 2 * h) - h + r * sin(phi))
        p.x = X + C * U + S * V
        p.z = Z - S * U + C * V
        p.a = A - phi + (side < 0 ? PI : 0)
      },
    }
    routes.push(route)
    for (let i = 0; i < n; i++)
      add(
        name,
        kind,
        speed,
        route,
        (((i + start + 0.31 * sin(i * 2.41)) * 2 * L) / n + 2 * L) % (2 * L),
      )
  }
  function road(name, n, x, z, x2, z2, r, speed, kind = 0, start = 0) {
    loop(
      name,
      n,
      (x + x2) / 2,
      (z + z2) / 2,
      atan2(x2 - x, z2 - z),
      hypot(x2 - x, z2 - z) / 2,
      r,
      speed,
      kind,
      start,
    )
  }
  road('南门', 22, 480, 1180, 480, 1231, 5.1, 1.36)
  road('鼎新大道', 52, 483, 903, 480, 1167, 10.24, 1.53, 0, 0.6)
  road('鼎新大道', 42, 483, 915, 480, 1209, 9.12, 1.27)
  road('鼎新大道', 22, 483, 904, 480, 1164, 5.35, 5.1, 2, 0.26)
  road('教学区', 36, 340, 902, 339, 1205, 3.1, 1.51)
  for (const z of [988, 1046, 1161]) road('教学区', 14, 348, z, 466, z, 1.42, 1.35)
  road('图书馆', 24, 483, 801, 483, 881, 2.65, 1.37)
  road('大草坪', 22, 351, 889, 473, 889, 3, 1.35)
  road('宿舍区', 28, 561, 892, 565, 998, 3.4, 1.37)
  road('宿舍区', 18, 574, 975, 644, 976, 1.92, 1.28)
  road('东门路口', 12, 600, 616, 635, 592, 2.8, 1.35)
  const [[x, z], [x1, z1]] = eastRoad
  loop('战邮广场', 13, ...local(0, 0), atan2(x1 - x, z1 - z), 3.9, 7.35, 1.22)
  for (const [name, X, Z, A] of land.sites)
    if (name.includes('食堂')) {
      const d = { 第四食堂: 20, 南一食堂: 24, 南二食堂: 21, 南三食堂: 23 }[name]
      loop(
        name,
        12,
        X + d * sin(A),
        Z + d * cos(A),
        A + PI / 2,
        9,
        name === '第四食堂' ? 1.44 : 2.34,
        1.12,
      )
    }
  for (const [i, [X, Z, A]] of land.stadiums.entries()) {
    const name = i ? '北操场' : '南操场'
    for (let j = 0; j < 4; j++)
      loop(name, 7, X, Z, A, 24, 23 + j * 1.8, 3.15 + 0.38 * j, 1, j * 0.2)
    const ball = { X, Z, A, team: [] }
    balls.push(ball)
    for (let j = 0; j < 10; j++)
      ball.team.push(add(name, 3, 0, null, 0, j % 2 ? 0xec4634 : 0x1b61d9))
  }
  // 在剧场前沿东西向步道通行。使用场馆本身的方向，避免新增路线偏斜。
  const theatre = land.sites.find((s) => s[0] === '青春剧场')
  if (theatre) {
    const [, X, Z, A] = theatre
    loop('青春剧场', 14, X + 12 * sin(A), Z + 12 * cos(A), A + PI / 2, 17, 1.61, 1.26)
  }
  function rejoin(p, t) {
    const r = p.rejoin
    if (!r) return
    if (r.time === null) {
      r.time = t
      r.duration = 0.65 + hypot(p.x - r.x, p.z - r.z) / 2.9
    }
    const k = Math.min(1, (t - r.time) / r.duration)
    const x = p.x,
      z = p.z
    p.x = r.x + (x - r.x) * k
    p.z = r.z + (z - r.z) * k
    const a = atan2(x - r.x, z - r.z)
    p.a += atan2(sin(a - p.a), cos(a - p.a)) * Math.min(1, (1 - k) * 5)
    if (k >= 1) p.rejoin = null
  }
  function update(t) {
    for (const p of students) {
      if (p.parked || p.engaged || p.reaction || !p.route) continue
      // 交手时冻结原路线进度，结束后从离开处平滑接回。
      if (p.rejoin?.time === null && p.routeTime != null) {
        const length = p.route.length
        p.offset = (((p.offset - (t - p.routeTime) * p.speed) % length) + length) % length
      }
      p.routeTime = t
      const d = t * p.speed
      p.route.sample(p, (d + p.offset) % p.route.length)
      rejoin(p, t)
      p.phase = p.id + d * (p.kind === 2 ? 1.27 : PI / p.step)
    }
    // 球员始终面向足球，队友与球共用同一时钟。
    for (const b of balls) {
      const { X, Z, A } = b,
        S = sin(A),
        C = cos(A),
        u = 8 * sin(t * 0.53),
        v = 15 * sin(t * 0.29)
      b.x = X + u * C + v * S
      b.z = Z - u * S + v * C
      for (let j = 0; j < b.team.length; j++) {
        const p = b.team[j]
        if (p.parked || p.engaged || p.reaction) continue
        const side = j % 2 ? 1 : -1,
          f = j >> 1
        const U = f ? (f - 2.5) * 8 + 2 * sin(0.73 * t + j) : u + side * 2.4
        const V = f ? side * (f * 5 + 9) + 3 * sin(0.56 * t + j) : v
        p.x = X + U * C + V * S
        p.z = Z - U * S + V * C
        p.a = A + atan2(u - U, v - V)
        rejoin(p, t)
        p.phase = 8 * t + j
      }
    }
  }
  update(0)
  return { students, routes, balls, update }
}
