import { stepLength, ease } from './gait.js'
const { hypot, abs, cos, sin, atan2, min, max, PI } = Math
const dist = (a, b) => hypot(a.x - b.x, a.z - b.z)
const facing = (p, q) => atan2(q.x - p.x, q.z - p.z)
const turn = (p, a, dt) => {
  const d = a - p.a
  p.a += atan2(sin(d), cos(d)) * min(1, dt * 10)
}

// 每次交手只邀请目睹冲突的附近行人。记录各自的路线，离场时由 students.js 接回。
export function witnesses({ students, cam, advance, clear, clearLine, assist }) {
  const active = new Map(),
    seen = new Set(),
    people = []
  const center = { x: 0, z: 0 }
  let scan = 0,
    finished = 0,
    slot = 0
  function release(p) {
    const m = active.get(p)
    if (!m) return
    Object.assign(p, m.original)
    p.fightPose = null
    p.reaction = ''
    p.reactionAge = 0
    if (!p.parked) p.rejoin = { x: p.x, z: p.z, time: null }
    active.delete(p)
    people.splice(people.indexOf(p), 1)
  }
  function reset() {
    for (const p of active.keys()) release(p)
    scan = finished = slot = 0
    seen.clear()
  }
  function recruit(p, role) {
    const original = { run: p.run, step: p.step, weight: p.weight, gaitSpeed: p.gaitSpeed }
    const polar = facing(center, p)
    const side = sin(p.id * 3.22) > 0 ? 1 : -1
    const theta = (slot % 2 ? 1 : -1) * (0.19 + 0.44 * (slot >> 1))
    if (role === 'watch') slot++
    active.set(p, {
      original,
      polar,
      side,
      theta,
      delay: 0.1 + 0.045 * (p.id % 7),
      radius: 3.1 + 0.28 * (p.id % 4),
      pose: { name: 'ready', weight: 0, t: 0 },
      age: 0,
      wait: 1.2,
      attack: -1,
      lock: null,
      blocked: 0,
    })
    seen.add(p)
    people.push(p)
    p.reaction = role
    p.reactionAge = 0
    p.avoid = p.rejoin = null
  }
  function observe(player, enemy) {
    const list = []
    for (const p of students) {
      if (p === player || p.engaged || p.parked || p.kind === 2 || seen.has(p)) continue
      const d = dist(p, center)
      if (d > 17 || !clearLine(p, center)) continue
      list.push(p)
    }
    list.sort((a, b) => dist(a, center) - dist(b, center))
    let helper = people.some((p) => p.reaction === 'help')
    let watchers = people.filter((p) => p.reaction === 'watch').length
    let runners = people.filter((p) => p.reaction === 'flee').length
    for (const p of list) {
      if (people.length >= 9 || seen.size >= 14) break
      let role
      if (!watchers) role = 'watch'
      else if (!runners) role = 'flee'
      else if (!helper) role = 'help'
      else if (watchers < 5 && (runners >= 3 || Math.random() < 0.67)) role = 'watch'
      else if (runners < 3) role = 'flee'
      else break
      if (role === 'watch') watchers++
      if (role === 'flee') runners++
      if (role === 'help') helper = true
      recruit(p, role)
    }
  }
  function gait(p, speed, dt) {
    p.gaitSpeed = speed
    p.weight += max(-6 * dt, min(6 * dt, min(1, speed / 1.18) - p.weight))
    p.run = ease(2.15, 3.45, speed)
    if (speed > 0.01) {
      p.step = stepLength(speed, p.run)
      p.phase += (PI * speed * dt) / max(0.13, p.step)
    } else p.step = max(0, p.step - dt * 6)
  }
  function go(p, m, dir, speed, dt, player, enemy) {
    let dx = sin(dir) * speed,
      dz = cos(dir) * speed
    // 让围观者彼此错开，在镜头和对战双方之间留出位置。
    for (const q of [player, enemy, ...people]) {
      if (q === p || !q) continue
      const d = dist(p, q)
      const limit = q === player || q === enemy ? 1.08 : 0.86
      if (d < limit && d > 0.001) {
        const push = ((limit - d) * 5) / d
        dx += (p.x - q.x) * push
        dz += (p.z - q.z) * push
      }
    }
    // 助阵者从身后接近时，沿玩家身侧绕行，避免穿过第一人称镜头。
    if (p.reaction === 'help' && dist(p, player) < 2.65) {
      const axis = enemy ? facing(player, enemy) : player.a
      const ax = p.x - player.x,
        az = p.z - player.z
      const lateral = ax * cos(axis) - az * sin(axis)
      const forward = ax * sin(axis) + az * cos(axis)
      if (forward < 0.55 && abs(lateral) < 1.18) {
        const side = abs(lateral) > 0.22 ? Math.sign(lateral) : m.side
        const shift = side * (1.18 - abs(lateral)) * 5.7
        dx += cos(axis) * shift
        dz -= sin(axis) * shift
      }
    }
    // 镜头前的行人从两侧绕开，给画面中央留出视线。
    if (p.reaction !== 'help') {
      const view = facing(cam.position, center)
      const rx = p.x - center.x,
        rz = p.z - center.z
      const forward = rx * sin(view) + rz * cos(view)
      const across = rx * cos(view) - rz * sin(view)
      if (forward < -0.6 && forward > -6 && abs(across) < 2.6) {
        const side = abs(across) > 0.08 ? Math.sign(across) : m.side
        const push = side * (2.6 - abs(across)) * 2.85
        dx += push * cos(view)
        dz -= push * sin(view)
      }
    }
    let a = atan2(dx, dz)
    const v = min(4.8, hypot(dx, dz))
    if (!clear(p.x + 0.38 * sin(a), p.z + 0.38 * cos(a))) {
      for (const bias of [0.68, -0.68, 1.28, -1.28, 1.8]) {
        const next = a + m.side * bias
        if (clear(p.x + 0.38 * sin(next), p.z + 0.38 * cos(next))) {
          a = next
          break
        }
      }
    }
    const x = p.x,
      z = p.z,
      n = max(1, Math.ceil((v * dt) / 0.13))
    for (let j = 0; j < n; j++) {
      advance(p, (v * dt * sin(a)) / n, (v * dt * cos(a)) / n)
      const gap = dist(p, player)
      if (gap < 0.8) {
        const away = facing(player, p)
        advance(p, sin(away) * (0.8 - gap), cos(away) * (0.8 - gap))
      }
    }
    const real = hypot(p.x - x, p.z - z) / dt
    turn(p, real > 0.15 ? a : facing(p, center), dt)
    gait(p, real, dt)
    m.blocked = real < 0.15 && speed > 0.8 ? m.blocked + dt : 0
  }
  function help(p, m, dt, player, foes) {
    const valid = (f) => f && foes.has(f.p) && f.p.hp > 0 && f.name !== 'fall' && f.name !== 'down'
    let rival = m.lock
    if (!valid(rival)) {
      rival = null
      for (const f of foes.values())
        if (valid(f) && (!rival || dist(f.p, p) < dist(rival.p, p))) rival = f
      m.lock = rival
      m.attack = -1
    }
    const anim = m.pose
    const q = rival?.p
    m.wait -= dt
    const d = q ? dist(p, q) : Infinity
    // 助阵者从另一侧切入，给对手留出还手窗口，避免连续打断所有招式。
    if (
      q &&
      d < 1.2 &&
      dist(player, p) > 0.8 &&
      m.attack < 0 &&
      m.wait <= 0 &&
      !rival.name &&
      clearLine(p, q)
    )
      m.attack = 0
    if (m.attack >= 0 && q) {
      turn(p, facing(p, q), dt)
      gait(p, 0, dt)
      const t = m.attack
      m.attack += dt
      anim.name = 'jab'
      anim.t = min(1, m.attack / 0.52)
      anim.weight = 1
      if (t < 0.14 && m.attack >= 0.14 && d <= 1.31 && clearLine(p, q)) assist(p, rival)
      if (m.attack >= 0.52) {
        m.attack = -1
        m.wait = 2.1
      }
    } else {
      const away = facing(cam.position, center)
      const dir = q
        ? facing(player, q) + (sin(facing(player, p) - facing(player, q)) > 0 ? 1 : -1) * 1.14
        : facing(center, p)
      const dest = {
        x: (q || center).x + sin(dir) * (q ? 0.94 : 2.1),
        z: (q || center).z + cos(dir) * (q ? 0.94 : 2.1),
      }
      const gap = dist(p, dest)
      if (
        gap > 0.24 &&
        !(q && d < 1.16 && dist(player, p) > 1 && cos(facing(q, p) - away) > 0.04)
      ) {
        go(p, m, facing(p, dest), min(4.55, gap * 3.4), dt, player, q)
      } else {
        gait(p, 0, dt)
        turn(p, facing(p, q || center), dt)
      }
      anim.name = 'ready'
      anim.t = (anim.t + dt * 0.8) % 1
      anim.weight = 0.92 - 0.7 * p.weight
    }
    p.fightPose = anim
  }
  function update(player, enemy, foes, dt) {
    if (!player || dt <= 0) return
    if (!enemy || !foes.size || !player.hp) {
      if (!people.length) {
        seen.clear()
        slot = 0
        scan = 0
        return
      }
      finished += dt
      for (const [p, m] of active) {
        if (finished > 0.3 + m.delay * 2) {
          release(p)
          continue
        }
        p.fightPose = null
        gait(p, 0, dt)
      }
      return
    }
    finished = 0
    center.x = (player.x + enemy.x) * 0.5
    center.z = (player.z + enemy.z) * 0.5
    scan -= dt
    if (scan <= 0) {
      scan = 0.48
      if (active.size < 9 && seen.size < 14) observe(player, enemy)
    }
    for (const [p, m] of active) {
      if (p.engaged || dist(p, center) > 23 || m.blocked > 1.5) {
        release(p)
        continue
      }
      m.age += dt
      p.reactionAge = max(0, m.age - m.delay)
      if (m.age < m.delay) {
        gait(p, 0, dt)
        turn(p, facing(p, center), dt)
        continue
      }
      if (p.reaction === 'help') {
        help(p, m, dt, player, foes)
        continue
      }
      if (p.reaction === 'flee') {
        if (p.reactionAge > 2.6 + 0.14 * (p.id % 6)) {
          release(p)
          continue
        }
        const a = m.polar + m.side * (0.23 + 0.2 * sin(p.reactionAge * 2))
        go(p, m, a, 4.1 + 0.17 * (p.id % 4), dt, player, enemy)
      } else {
        const behind = facing(cam.position, center) + m.theta
        if (m.angle == null || m.age < 2) m.angle = behind
        const drift = atan2(sin(behind - m.angle), cos(behind - m.angle))
        m.angle += max(-dt * 0.63, min(dt * 0.63, drift))
        const goal = {
          x: center.x + sin(m.angle) * m.radius,
          z: center.z + cos(m.angle) * m.radius,
        }
        const d = dist(p, goal)
        if (d > 0.4) {
          let dir = facing(p, goal)
          const r = dist(p, center)
          if (r < 2.58 && cos(dir - facing(p, center)) > 0.1) {
            dir = facing(p, center) + (sin(dir - facing(p, center)) > 0 ? 1 : -1) * 1.85
          }
          go(p, m, dir, min(2.8, d * 1.7), dt, player, enemy)
        } else {
          gait(p, 0, dt)
          turn(p, facing(p, center), dt)
        }
      }
    }
  }
  return { people, update, release, reset }
}
