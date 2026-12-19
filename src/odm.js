// 立体机动装置：右键发射钩索；第二次右键把人物拉过去，或把人/单车钓回来。
// 视觉装备和绳索在 life.js 里用同一批顶点绘制，这里只维护状态、瞄准与运动。
import { parkedBikes } from './bikes.js'
const { abs, atan2, cos, hypot, max, min, sin, sqrt } = Math
const $ = (id) => document.getElementById(id)
const clamp = (v, lo, hi) => max(lo, min(hi, v))
const RANGE = 300,
  STANDOFF = 0.62,
  AIM_STEP = 0.2

export function createOdm({ land, life, platforms, onHint }) {
  const { students } = life.crowd
  const WATER_LEVEL = land.water ? land.water.level : 0.165
  const safe = land.surfaces
  const pad = (p) => String((p?.id | 0) + 1).padStart(2, '0')

  function blocked(x, y, z) {
    const wd = land.water?.depth ? land.water.depth(x, z) : 0
    if (wd > 0.03) {
      const bed = WATER_LEVEL - wd + 0.055
      if (y <= bed) return true
      if (y < WATER_LEVEL - 0.03) return false
    }
    return safe.solid(x, z, y - 0.085, y + 0.085, 0.085)
  }

  function raySphere(ox, oy, oz, dx, dy, dz, cx, cy, cz, r) {
    const ax = cx - ox,
      ay = cy - oy,
      az = cz - oz,
      t = ax * dx + ay * dy + az * dz
    if (t < 0.35) return null
    const d2 = ax * ax + ay * ay + az * az - t * t
    if (d2 > r * r) return null
    return t - sqrt(max(0, r * r - d2))
  }

  // 返回沿视线最近的体素表面，或者更近的同学/自行车。没有命中返回 null。
  function trace(view) {
    const { ox, oy, oz, dx, dy, dz } = view
    let wall = null,
      prev = 0.32
    for (let s = prev; s <= RANGE; s += AIM_STEP) {
      if (!blocked(ox + dx * s, oy + dy * s, oz + dz * s)) {
        prev = s
        continue
      }
      let lo = prev,
        hi = s
      for (let i = 0; i < 5; i++) {
        const m = (lo + hi) * 0.5
        if (blocked(ox + dx * m, oy + dy * m, oz + dz * m)) hi = m
        else lo = m
      }
      wall = { x: ox + dx * hi, y: oy + dy * hi, z: oz + dz * hi, distance: hi }
      break
    }
    let best = null
    const limit = wall ? wall.distance : RANGE
    for (const q of students) {
      if (q === person || q.parked || q.engaged || q.reaction) continue
      const cx = q.x,
        cy = (q.y || 0) + 1.06,
        cz = q.z,
        hit = raySphere(ox, oy, oz, dx, dy, dz, cx, cy, cz, q.kind === 2 ? 0.68 : 0.47)
      if (hit !== null && hit < limit && (!best || hit < best.distance))
        best = { kind: 'person', target: q, x: cx, y: cy, z: cz, distance: hit, label: '同学 ' + pad(q) }
    }
    for (const bike of parkedBikes) {
      if (bike.taken) continue
      const cx = bike.x,
        cy = (bike.y || 0) + 0.79,
        cz = bike.z,
        hit = raySphere(ox, oy, oz, dx, dy, dz, cx, cy, cz, 0.73)
      if (hit !== null && hit < limit && (!best || hit < best.distance))
        best = { kind: 'bike', target: bike, x: cx, y: cy, z: cz, distance: hit, label: '滴滴青桔单车' }
    }
    if (best) return best
    if (wall)
      return {
        kind: 'world',
        target: null,
        x: wall.x,
        y: wall.y,
        z: wall.z,
        distance: wall.distance,
        label: dy < -0.52 ? '地面' : '墙面',
      }
    return null
  }

  let person = null // 当前玩家；只用于让 trace 不把玩家自己当目标。

  function anchorFollow(o) {
    if (!o?.anchor) return
    const t = o.target
    if (o.targetKind === 'person' && t) {
      o.anchor.x = t.x
      o.anchor.y = (t.y || 0) + 1.06
      o.anchor.z = t.z
    } else if (o.targetKind === 'bike' && t) {
      o.anchor.x = t.x
      o.anchor.y = (t.y || 0) + 0.79
      o.anchor.z = t.z
    }
  }

  function drop(p) {
    p.airborne = true
    p.vy = min(0, p.vy || 0)
    p.jumpCount = 0
    p.airTime = 0
    p.airDuration = 0.55
    p.act = 'jump'
    p.actTime = 0
    p.stopAge = -1
    p.fade = 1
    p.landTime = 0
    p.landStrength = 0
    p.shadowY = safe.support(p.x, p.z, p.y + 0.31, 0.185)
    p.slide = null
    p.low = p.quiet = 0
  }

  function clearState(o) {
    o.mode = 'ready'
    o.anchor = o.target = o.shot = o.reel = null
    o.missEnd = null
    o.targetKind = null
    o.aim = null
    o.aimAge = 0
    o.elev = 0
    o.timer = 0
    o.glideT = 0
    o.landT = 0
    o.landMax = 0
    o.fling = null
  }

  function releaseHeld(o, restorePosition) {
    if (!o.target) return
    if (o.targetKind === 'person') {
      const q = o.target
      q.parked = false
      q.avoid = null
      if (restorePosition && o.targetHome) {
        q.x = o.targetHome.x
        q.z = o.targetHome.z
        q.a = o.targetHome.a
      }
      q.y = o.targetHome?.y || 0
      q.rejoin = { x: q.x, z: q.z, a: q.a, time: null }
    } else if (o.targetKind === 'bike' && restorePosition && o.targetHome) {
      const b = o.target
      b.x = o.targetHome.x
      b.y = o.targetHome.y
      b.z = o.targetHome.z
      b.a = o.targetHome.a
    }
    o.target = null
    o.targetKind = null
  }

  // 取消当前钩索/收束，保留装备。dropIt=true 时把空中的玩家交还给重力。
  function cancel(p, { dropIt = false, restore = true } = {}) {
    const o = p?.odm
    if (!o?.equipped) return
    const flying = o.mode === 'reel' || o.mode === 'glide' || o.mode === 'cling' || o.mode === 'reelTarget'
    releaseHeld(o, restore)
    clearState(o)
    o.success = null
    o.successT = 0
    o.vent = 0
    if (dropIt && flying) drop(p)
  }

  function toggle(p) {
    if (!p || p.kind === 2 || p.swimming) return false
    if (p.odm?.equipped) {
      cancel(p, { dropIt: true, restore: true })
      p.odm = null
      return false
    }
    p.odm = {
      equipped: true,
      mode: 'ready',
      clock: 0,
      phase: 0,
      elev: 0,
      timer: 0,
      aimAge: 0,
      aim: null,
      anchor: null,
      target: null,
      targetKind: null,
      targetHome: null,
      shot: null,
      reel: null,
      fling: null,
      glideT: 0,
      landT: 0,
      landMax: 0,
      vent: 0,
      success: null,
      successT: 0,
    }
    return true
  }

  function startReelWorld(p, o) {
    anchorFollow(o)
    const a = o.anchor,
      sx = p.x,
      sy = p.y || 0,
      sz = p.z
    const dx = a.x - sx,
      dy = a.y - (sy + 0.86),
      dz = a.z - sz
    const dist = hypot(dx, dy, dz)
    if (dist < 0.55) {
      o.success = '已经到了 · 再瞄准别处'
      o.successT = 1.5
      return
    }
    // 停在命中点外侧，避免把人物塞进墙里；墙面多留一点空间给脚和头翻身。
    const back = min(a.label === '墙面' ? 0.82 : STANDOFF, dist * 0.38)
    const ex = a.x - (a.approachX ?? (dx / dist)) * back,
      ey = a.y - (a.approachY ?? (dy / dist)) * back,
      ez = a.z - (a.approachZ ?? (dz / dist)) * back
    const floor = safe.support(ex, ez, a.y + 0.36, 0.185),
      wall = !(floor >= a.y - 0.55 && floor <= a.y + 0.42)
    o.reel = {
      sx,
      sy,
      sz,
      ex,
      // 平面的脚底基准直接收在落脚高度；视觉中心由落地姿态的 root 高度平滑下蹲，末帧不会再弹起。
      ey: wall ? ey - 0.86 : floor,
      ez,
      t: 0,
      duration: clamp(0.16 + dist / 62, 0.22, 0.9),
      anchorY: a.y,
      ax: a.x,
      az: a.z,
      floor,
      wall,
    }
    o.mode = 'reel'
    o.timer = 0
    o.shot = null
    if (hypot(a.x - sx, a.z - sz) > 0.05) p.a = atan2(a.x - sx, a.z - sz)
    else p.a = p.a
    p.airborne = false
    p.vy = p.jumpCount = p.actTime = 0
    p.act = ''
    p.fade = 0
    p.slide = null
    p.low = p.quiet = p.weight = p.run = 0
    p.shadowY = sy
  }

  function dropSpot(p, tx, tz) {
    const dx = tx - p.x,
      dz = tz - p.z,
      base = hypot(dx, dz) > 0.05 ? atan2(dx, dz) : p.a || 0
    const baseY = p.y || 0
    for (const off of [0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5, Math.PI]) {
      const a = base + off,
        x = p.x + sin(a) * 1.55,
        z = p.z + cos(a) * 1.55
      if (!(x > 38 && x < 777 && z > 131 && z < 1361)) continue
      const y = safe.support(x, z, baseY + 0.31, 0.2)
      if (abs(y - baseY) > 0.28) continue
      if (land.surface(x, z, y + 1).water) continue
      if (safe.solid(x, z, y, y + 1.8, 0.2)) continue
      return { x, y, z }
    }
    return { x: p.x + sin(base) * 1.55, y: baseY, z: p.z + cos(base) * 1.55 }
  }

  function startReelTarget(p, o) {
    anchorFollow(o)
    const t = o.target,
      kind = o.targetKind
    if (!t || (kind === 'bike' && t.taken)) {
      clearState(o)
      return
    }
    const dist = hypot(t.x - p.x, (t.y || 0) - (p.y || 0), t.z - p.z)
    const spot = dropSpot(p, t.x, t.z)
    o.reel = {
      sx: t.x,
      sy: t.y || 0,
      sz: t.z,
      sa: t.a || 0,
      ex: spot.x,
      ey: spot.y,
      ez: spot.z,
      ea: atan2(p.x - spot.x, p.z - spot.z),
      t: 0,
      duration: clamp(0.24 + dist / 44, 0.3, 1.05),
      arc: min(1.4, dist * 0.045),
    }
    o.mode = 'reelTarget'
    o.shot = null
    if (hypot(t.x - p.x, t.z - p.z) > 0.05) p.a = atan2(t.x - p.x, t.z - p.z)
    p.weight = 0
    p.run = 0
    p.low = p.quiet = 0
    p.slide = null
  }

  function finishReelWorld(p, o) {
    const r = o.reel
    p.x = r.ex
    p.z = r.ez
    p.y = r.ey
    // 顶点朝上的地面/屋顶能正常落脚；竖直墙面不硬停，沿原方向释放余势，由普通空中物理接着滑行。
    const floor = r.floor ?? safe.support(r.ex, r.ez, r.anchorY + 0.36, 0.185)
    if (!r.wall) {
      const speed = hypot(r.ex - r.sx, r.ey - r.sy, r.ez - r.sz) / Math.max(0.01, r.duration)
      p.y = floor
      p.airborne = false
      p.vy = p.jumpCount = 0
      p.landTime = 1
      p.landStrength = 0.25
      p.act = ''
      p.fade = 0
      p.shadowY = floor
      platforms.init(p)
      clearState(o)
      p.landTime = 0
      p.landStrength = clamp(speed / 78, 0.45, 0.95)
      o.mode = 'land'
      o.landT = o.landMax = 0.46
      o.success = '已收束落地'
      o.successT = 1.35
      return
    }
    const dx = r.ex - r.sx,
      dy = r.ey - r.sy,
      dz = r.ez - r.sz,
      length = hypot(dx, dy, dz) || 1,
      kick = clamp((length / r.duration) * 0.18, 3.6, 8),
      approachX = o.anchor?.approachX || 0,
      approachY = o.anchor?.approachY || 0,
      approachZ = o.anchor?.approachZ || 0,
      hlen = hypot(approachX, approachZ) || 1
    // 脚先搭上墙，再把身体向外上方弹开；不必继续往墙里撞。
    drop(p)
    p.vy = Math.max(-6, (-approachY / Math.max(0.35, hlen)) * kick + (approachY < 0.25 ? 4.4 : 0))
    o.fling = { x: (-approachX / hlen) * kick, y: p.vy, z: (-approachZ / hlen) * kick }
    o.mode = 'glide'
    o.glideT = 0.24
    o.anchor = null
    o.shot = null
    o.reel = null
    o.success = '已蹬墙弹开'
    o.successT = 1.2
  }

  function finishReelTarget(p, o) {
    const r = o.reel,
      t = o.target,
      kind = o.targetKind
    if (t) {
      if (kind === 'person') {
        t.parked = false
        t.avoid = null
        t.x = r.ex
        t.y = r.ey
        t.z = r.ez
        t.a = r.ea
        t.rejoin = { x: t.x, z: t.z, a: t.a, time: null }
        o.success = '钓到 ' + '同学 ' + pad(t)
      } else {
        t.x = r.ex
        t.y = r.ey
        t.z = r.ez
        t.a = r.ea
        o.success = '钓到滴滴青桔单车'
      }
    }
    clearState(o)
    o.successT = 2.1
    p.weight = 0
    p.run = 0
  }

  function fire(p, view) {
    const o = p?.odm
    if (!o?.equipped || p.kind === 2 || p.swimming) return false
    person = p
    if (o.mode === 'shoot' || o.mode === 'reel' || o.mode === 'reelTarget') return false
    if (o.mode === 'hooked') {
      anchorFollow(o)
      if (!o.anchor) {
        clearState(o)
        return false
      }
      if (o.anchor.kind === 'world') startReelWorld(p, o)
      else startReelTarget(p, o)
      return true
    }
    if (o.mode === 'cling') drop(p)
    if (
      o.mode === 'miss' ||
      o.mode === 'ready' ||
      o.mode === 'cling' ||
      o.mode === 'glide' ||
      o.mode === 'land'
    ) {
      const hit = trace(view)
      o.aim = hit
      o.aimAge = 0.07
      o.mode = 'shoot'
      o.glideT = 0
      o.success = null
      o.successT = 0
      o.vent = 1
      o.phase += 1.7
      o.missEnd = null
      if (hit) {
        o.anchor = {
          kind: hit.kind,
          x: hit.x,
          y: hit.y,
          z: hit.z,
          target: hit.target || null,
          label: hit.label,
          approachX: view.dx,
          approachY: view.dy,
          approachZ: view.dz,
        }
        o.target = hit.target || null
        o.targetKind = hit.kind === 'world' ? null : hit.kind
        o.elev = Math.asin(clamp(view.dy, -1, 1))
        o.shot = { t: 0, duration: clamp(0.055 + hit.distance / 210, 0.07, 0.25) }
        if (hit.target) {
          o.targetHome = {
            x: hit.target.x,
            y: hit.target.y || 0,
            z: hit.target.z,
            a: hit.target.a || 0,
          }
        }
        if (hit.kind !== 'world' && hypot(hit.x - p.x, hit.z - p.z) > 0.05)
          p.a = atan2(hit.x - p.x, hit.z - p.z)
      } else {
        o.anchor = null
        o.target = null
        o.targetKind = null
        o.targetHome = null
        o.elev = Math.asin(clamp(view.dy, -1, 1))
        o.shot = {
          t: 0,
          duration: 0.13,
          missX: view.ox + view.dx * RANGE,
          missY: view.oy + view.dy * RANGE,
          missZ: view.oz + view.dz * RANGE,
        }
        o.missEnd = { x: o.shot.missX, y: o.shot.missY, z: o.shot.missZ }
        if (hypot(view.dx, view.dz) > 0.01) p.a = atan2(view.dx, view.dz)
      }
      if (!p.airborne) {
        p.act = ''
        p.fade = 0
      }
      p.slide = null
      p.low = p.quiet = 0
      return true
    }
    return false
  }

  function update(p, dt, view) {
    const o = p?.odm
    if (!o?.equipped) return false
    person = p
    o.clock += dt
    o.vent = max(0, o.vent - dt * 3.2)
    if (o.successT > 0) {
      o.successT -= dt
      if (o.successT <= 0) o.success = null
    }
    if (o.mode === 'shoot') {
      anchorFollow(o)
      o.shot.t += dt / o.shot.duration
      if (o.shot.t >= 1) {
        o.shot.t = 1
        if (o.anchor) {
          o.mode = 'hooked'
          o.shot = null
          o.hookedAge = 0
          // 命中同学后先让他停下来，否则第二下会抓空。
          if (o.targetKind === 'person' && o.target) {
            o.target.parked = true
            o.target.avoid = null
            o.targetHome.y = o.target.y || 0
          }
          o.success = o.targetKind === 'person' ? '钩住同学 ' + pad(o.target) : o.targetKind === 'bike' ? '钩住滴滴青桔' : '钩住' + o.anchor.label
          o.successT = 1.5
        } else {
          o.mode = 'miss'
          o.missT = 0
          o.shot = null
        }
      }
    } else if (o.mode === 'miss') {
      o.missT += dt
      if (o.missT >= 0.22) o.mode = 'ready'
    } else if (o.mode === 'hooked') {
      anchorFollow(o)
      o.hookedAge += dt
      if (!o.anchor) clearState(o)
      else if (hypot(o.anchor.x - p.x, o.anchor.y - (p.y + 0.9), o.anchor.z - p.z) > RANGE * 1.35) {
        releaseHeld(o, false)
        clearState(o)
        o.success = '超出钩索长度 · 已脱钩'
        o.successT = 1.3
      } else {
        const hx = o.anchor.x - p.x,
          hy = o.anchor.y - (p.y + 1.02),
          hz = o.anchor.z - p.z,
          hlen = hypot(hx, hy, hz)
        if (hlen > 0.05) o.elev = Math.asin(clamp(hy / hlen, -1, 1))
      }
    } else if (o.mode === 'reel') {
      anchorFollow(o)
      const r = o.reel
      r.t = min(1, r.t + dt / r.duration)
      const k = r.t * r.t * (3 - 2 * r.t)
      p.x = r.sx + (r.ex - r.sx) * k
      p.y = r.sy + (r.ey - r.sy) * k
      p.z = r.sz + (r.ez - r.sz) * k
      const hx = (o.anchor?.x ?? r.ax) - p.x,
        hy = (o.anchor?.y ?? r.anchorY) - (p.y + 0.86),
        hz = (o.anchor?.z ?? r.az) - p.z
      o.elev = Math.atan2(hy, max(0.01, hypot(hx, hz)))
      o.vent = max(o.vent, 0.65 + 0.35 * sin(r.t * Math.PI))
      if (r.t >= 1) finishReelWorld(p, o)
    } else if (o.mode === 'reelTarget') {
      const r = o.reel,
        t = o.target
      r.t = min(1, r.t + dt / r.duration)
      const k = r.t * r.t * (3 - 2 * r.t),
        arc = sin(r.t * Math.PI) * r.arc
      if (t) {
        t.x = r.sx + (r.ex - r.sx) * k
        t.y = r.sy + (r.ey - r.sy) * k + arc
        t.z = r.sz + (r.ez - r.sz) * k
        if (o.targetKind === 'person') {
          t.a = r.ea
          t.phase += dt * 13
        } else {
          t.a = r.sa + (r.ea - r.sa) * k + Math.PI * 2 * k
        }
      }
      anchorFollow(o)
      o.vent = max(o.vent, 0.45)
      if (r.t >= 1) finishReelTarget(p, o)
    } else if (o.mode === 'glide') {
      o.glideT -= dt
      if (o.glideT <= 0) o.mode = 'ready'
    } else if (o.mode === 'land') {
      o.landT -= dt
      if (o.landT <= 0) {
        o.landT = 0
        o.mode = 'ready'
      }
    } else if (o.mode === 'cling') {
      o.timer -= dt
      if (o.timer <= 0) {
        clearState(o)
        drop(p)
      }
    }
    if (o.mode === 'ready' || o.mode === 'cling' || o.mode === 'glide' || o.mode === 'land') {
      o.aimAge -= dt
      if (o.aimAge <= 0) {
        o.aim = trace(view)
        o.aimAge = 0.075
      }
    } else o.aim = null
    return o.mode === 'reel' || o.mode === 'reelTarget' || o.mode === 'cling'
  }

  function hint(p) {
    const o = p?.odm
    if (!o?.equipped) return ''
    if (o.mode === 'shoot') return '钩索飞出中…'
    if (o.mode === 'hooked') {
      if (o.targetKind === 'person') return '钩住同学 ' + pad(o.target) + ' · 右键 拉过来'
      if (o.targetKind === 'bike') return '钩住滴滴青桔 · 右键 拉过来'
      return '钩住' + (o.anchor?.label || '墙面') + ' · 右键 收束拉近 · R 卸下'
    }
    if (o.mode === 'reel') return '收束飞跃中…'
    if (o.mode === 'reelTarget') return o.targetKind === 'person' ? '收线 · 把同学拽回来' : '收线 · 把单车钓回来'
    if (o.mode === 'glide') return '蹬墙弹开 · 右键 再接下一索 · R 卸下'
    if (o.mode === 'land') return '单膝落地 · 右键 再接一索 · R 卸下'
    if (o.mode === 'cling') return '贴墙 · 右键 再发射下一索 · R 卸下'
    if (o.mode === 'miss') return '没钩中 · 调整准星再按右键'
    if (o.success) return o.success + ' · 右键 再发射 · R 卸下'
    const a = o.aim
    if (a)
      return (
        a.label +
        ' · 右键 发射钩索' +
        (a.kind === 'world' ? '（再按一次拉过去）' : '（再按一次拉过来）') +
        ' · R 卸下'
      )
    return '瞄准墙面 / 地面 / 同学 / 单车 · 右键 发射钩索 · R 卸下'
  }

  function label(p) {
    const o = p?.odm
    if (!o?.equipped) return ''
    if (o.mode === 'shoot') return '钩索飞出'
    if (o.mode === 'miss') return '钩索落空'
    if (o.mode === 'hooked') {
      if (o.targetKind === 'person') return '钩住同学'
      if (o.targetKind === 'bike') return '钩住单车'
      return '钩住' + (o.anchor?.label || '锚点')
    }
    if (o.mode === 'reel') return '收束飞跃'
    if (o.mode === 'reelTarget') return '收线拉回'
    if (o.mode === 'glide') return '蹬墙弹开'
    if (o.mode === 'land') return '单膝落地'
    if (o.mode === 'cling') return '贴墙'
    return o.aim ? '准星·' + o.aim.label : '立体机动·待发'
  }

  return { toggle, cancel, fire, update, hint, label, trace, clearState, anchorFollow }
}
