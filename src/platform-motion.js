import { ease } from './gait.js'
const { sqrt, min, max, abs } = Math
const gravity = 18,
  body = 1.9,
  stepUp = 0.301,
  radius = 0.185
const inside = (x, z) => x > 37 && x < 778 && z > 130 && z < 1362
// 地面、墙面和头顶分别查询。空中越过物体侧面后，从上向下扫过的最高顶面才是落点。
export function platformMotion(land) {
  const map = land.surfaces
  const safe = { x: 0, y: 0, z: 0 }
  function remember(p) {
    safe.x = p.x
    safe.z = p.z
    safe.y = p.y
  }
  function restore(p) {
    p.x = safe.x
    p.z = safe.z
    p.y = safe.y
    p.vy = p.jumpCount = p.airTime = p.airDuration = p.landStrength = 0
    p.airborne = false
    p.landTime = 1
    p.shadowY = p.y
    if (p.act === 'jump') {
      p.act = ''
      p.fade = 0
    }
  }
  function init(p) {
    p.y = map.support(p.x, p.z, (p.y || 0) + 0.31, radius)
    // 个别校园路线会经过低矮景观，接管时先将脚放在可容身的表面。
    for (let i = 0; i < 5 && map.solid(p.x, p.z, p.y, p.y + body, radius); i++) {
      const top = map.support(p.x, p.z, p.y + body, radius)
      if (top <= p.y) break
      p.y = top
    }
    remember(p)
    restore(p)
  }
  function abandon(p) {
    if (p.airborne) restore(p)
    p.vy = 0
    p.jumpCount = 0
  }
  function begin(p) {
    p.airborne = true
    p.airTime = 0
    p.landTime = 0
    p.slide = null
    if (p.act !== 'jump') p.fade = 0
    p.act = 'jump'
    p.actTime = 0
    p.stopAge = -1
  }
  function jump(p, height) {
    if (p.airborne && p.jumpCount >= 2) return false
    p.jumpCount = p.airborne ? 2 : 1
    begin(p)
    // 每次重新给出竖直初速度，第二段可在当前高度再上升指定米数。
    p.vy = sqrt(2 * gravity * height)
    p.airDuration = (2 * p.vy) / gravity
    return true
  }
  function to(p, x, z) {
    if (!inside(x, z)) return false
    const y = p.y
    const reach = p.airborne ? 0 : stepUp
    const floor = map.support(x, z, y + reach, radius)
    if (floor > y + reach + 0.0001) return false
    const feet = max(floor, y)
    if (map.solid(x, z, feet, feet + body, radius)) return false
    p.x = x
    p.z = z
    if (!p.airborne) {
      if (floor >= y - stepUp) {
        p.y = floor
        remember(p)
      } else {
        p.vy = p.jumpCount = p.airDuration = 0
        begin(p)
      }
    }
    p.shadowY = floor
    return true
  }
  function advance(p, dx, dz) {
    if (!to(p, p.x + dx, p.z + dz) && dx && dz) {
      if (!to(p, p.x + dx, p.z)) to(p, p.x, p.z + dz)
    }
  }
  function vertical(p, dt) {
    if (!p.airborne) {
      p.landTime += dt
      if (p.act === 'jump') {
        p.fade = 1 - ease(0.065, 0.32, p.landTime)
        if (p.landTime >= 0.32) {
          p.act = ''
          p.fade = p.actTime = 0
        }
      }
      return
    }
    const y = p.y,
      oldVy = p.vy
    p.airTime += dt
    p.actTime += dt
    p.fade = min(1, p.fade + dt * 12)
    p.vy -= gravity * dt
    let next = y + (oldVy + p.vy) * 0.5 * dt
    if (oldVy > 0) {
      const head = map.ceiling(p.x, p.z, y + body, radius)
      if (next + body >= head) {
        next = max(y, head - body)
        p.vy = 0
      }
    }
    const floor = map.support(p.x, p.z, y, radius)
    p.shadowY = floor
    if (p.vy <= 0 && next <= floor + 0.0001) {
      if (floor < 0.1 && land.surface(p.x, p.z, 1.7).water) {
        // 落水不再传回上次站过的岸边，交给 walk 的水上状态接管。
        p.waterHit = true
        p.vy = p.jumpCount = p.airDuration = 0
        p.airborne = false
        return
      }
      p.y = floor
      p.landStrength = min(1, abs(p.vy) / 11)
      p.landTime = p.jumpCount = p.vy = 0
      p.airborne = false
      remember(p)
    } else p.y = next
  }
  return { init, jump, vertical, advance, abandon }
}
