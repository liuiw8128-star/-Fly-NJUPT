import { Vector3, MathUtils } from '../vendor/three.js'
import { activities } from './students.js'
const { sin, cos, PI, hypot, min, max } = Math
const $ = (id) => document.getElementById(id),
  clamp = MathUtils.clamp
const number = (p) => String(p.id + 1).padStart(2, '0')
export function groundMode({ cam, land, life, keys, reduced, enter, leave }) {
  const { students } = life.crowd
  const layer = $('onFoot'),
    stick = $('walkStick')
  const saved = cam.clone(),
    point = new Vector3(),
    look = new Vector3()
  let state = 'air',
    person = null,
    previous = null,
    touch = null,
    pan = null,
    fast = false,
    first = true
  let x = 0,
    y = 0,
    px = 0,
    py = 0,
    yaw = 0,
    pitch = 0,
    velocity = 0,
    arm = 0,
    dirty = false,
    elapsed = 0
  let candidates = [],
    chased = null
  function release() {
    pan = touch = null
    x = y = 0
    keys.clear()
    stick.firstElementChild.style.transform = ''
  }
  function pick() {
    if (state === 'air') {
      saved.copy(cam)
      enter()
      layer.hidden = false
    }
    release()
    if (person) {
      person.phase = 0
      person.moving = false
    }
    state = 'choose'
    dirty = true
    $('choose').hidden = false
    $('walkUI').hidden = true
    $('who').textContent = '选择一名同学'
    $('action').textContent = '接管后可自由移动'
    $('pins').replaceChildren()
    const tray = $('routes')
    tray.replaceChildren()
    const presets = [
      ['南门', 0, 475, 1227],
      ['鼎新大道', 2, 476, 1152],
      ['南操场', 1, 620, 683],
      ['战邮广场', 0, 560, 651],
    ]
    for (const [name, kind, X, Z] of presets) {
      const pool = students.filter((p) => p.name === name && p.kind === kind && p !== person)
      const rank = (p) => hypot(X - p.x, Z - p.z) + (p.parked ? 1e4 : 0)
      const p = pool.reduce((a, b) => (rank(a) < rank(b) ? a : b))
      const b = document.createElement('button')
      b.innerHTML = name + '<small>' + activities[p.kind] + ' · ' + number(p) + '</small>'
      b.onclick = () => select(p)
      tray.append(b)
    }
    if (previous) {
      const b = document.createElement('button')
      b.innerHTML = (person ? '继续' : '上次') + '<small>同学 ' + number(previous) + '</small>'
      b.onclick = () => select(previous)
      tray.append(b)
    }
  }
  function exit() {
    if (state === 'air') return
    if (person) {
      person.phase = 0
      person.moving = false
    }
    release()
    state = 'air'
    layer.hidden = true
    cam.copy(saved)
    chased = null
    person = null
    leave()
  }
  function updateButtons() {
    $('povText').textContent = first ? '切到第三人称' : '切到第一人称'
    $('run').textContent = person.kind === 2 ? (fast ? '减速' : '加速') : fast ? '走路' : '跑步'
    $('run').setAttribute('aria-pressed', String(fast))
  }
  function select(p) {
    release()
    state = 'walk'
    person = previous = p
    p.parked = true
    chased = p
    yaw = p.a
    pitch = -0.08
    first = true
    fast = false
    velocity = arm = elapsed = 0
    p.phase = 0
    $('choose').hidden = true
    $('walkUI').hidden = false
    $('who').textContent = '同学 ' + number(p)
    $('walkHint').hidden = false
    $('walkHint').textContent =
      matchMedia('(pointer:coarse)').matches || innerWidth <= 800
        ? '左手摇杆移动 · 右手拖动转向'
        : 'WASD 移动 · 拖动或 ← → 转向 · Shift 加速 · C 切视角'
    updateButtons()
  }
  function project() {
    cam.updateMatrixWorld()
    const w = innerWidth,
      h = innerHeight,
      marks = []
    const bucket = $('pins')
    bucket.replaceChildren()
    candidates = []
    for (const p of life.visible) {
      point.set(p.x, 1.8, p.z).project(cam)
      if (point.z <= -1 || point.z >= 1 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1) continue
      const sx = ((1 + point.x) * w) / 2,
        sy = ((1 - point.y) * h) / 2
      const eye = cam.position,
        d = eye.distanceTo(look.set(p.x, 1.8, p.z))
      let blocked = false
      for (let i = 1; i < d - 0.65; i += 1.2) {
        point.copy(eye).lerp(look, i / d)
        if (land.floor(point.x, point.z, point.y, true) > point.y) {
          blocked = true
          break
        }
      }
      if (blocked) continue
      point.set(p.x, 0.18, p.z).project(cam)
      const feet = ((1 - point.y) * h) / 2
      candidates.push({ sx, sy, feet, p })
      if (
        marks.length >= 10 ||
        sx < 26 ||
        sx > w - 26 ||
        sy < (h < 550 ? 105 : 135) ||
        sy > h - (h < 550 ? 102 : 148)
      )
        continue
      if (marks.some((m) => Math.abs(m.sx - sx) < 55 && Math.abs(m.sy - sy) < 59)) continue
      marks.push({ sx, sy })
      const b = document.createElement('button')
      b.className = 'studentPin'
      b.innerHTML = '<b>' + number(p) + '</b>'
      b.title = '同学 ' + number(p) + ' · ' + activities[p.kind]
      b.setAttribute('aria-label', b.title)
      b.style.left = sx + 'px'
      b.style.top = sy + 'px'
      b.onclick = () => select(p)
      bucket.append(b)
    }
    $('pickHint').textContent = marks.length
      ? '点画面中的同学，或从下方直接选人'
      : '附近没有清晰的目标，从下方选一位同学'
  }
  layer.onclick = (e) => {
    if (state !== 'choose' || e.target !== layer) return
    let best = null,
      r = 22
    for (const { sx, sy, feet, p } of candidates) {
      const d = hypot(e.clientX - sx, e.clientY - clamp(e.clientY, sy, Math.max(sy, feet)))
      if (d < r) {
        best = p
        r = d
      }
    }
    if (best) select(best)
  }
  $('people').onclick = pick
  $('backAir').onclick = exit
  $('swap').onclick = pick
  $('pov').onclick = () => {
    first = !first
    arm = 5
    updateButtons()
  }
  $('run').onclick = () => {
    fast = !fast
    updateButtons()
  }
  stick.onpointerdown = (e) => {
    if (touch !== null) return
    touch = e.pointerId
    stick.setPointerCapture(touch)
    stick.onpointermove(e)
  }
  stick.onpointermove = (e) => {
    if (touch !== e.pointerId) return
    const box = stick.getBoundingClientRect(),
      r = box.width * 0.31
    x = (e.clientX - box.left - box.width / 2) / r
    y = (box.top + box.height / 2 - e.clientY) / r
    const mag = max(1, hypot(x, y))
    x /= mag
    y /= mag
    stick.firstElementChild.style.transform = 'translate(' + x * r + 'px,' + -y * r + 'px)'
  }
  stick.onlostpointercapture =
    stick.onpointerup =
    stick.onpointercancel =
      (e) => {
        if (touch === e.pointerId) {
          touch = null
          x = y = 0
          stick.firstElementChild.style.transform = ''
        }
      }
  layer.onpointerdown = (e) => {
    if (state !== 'walk' || e.target !== layer || pan !== null) return
    pan = e.pointerId
    px = e.clientX
    py = e.clientY
    layer.setPointerCapture(pan)
  }
  layer.onpointermove = (e) => {
    if (state !== 'walk' || pan !== e.pointerId) return
    yaw -= ((e.clientX - px) * 4.2) / innerWidth
    pitch = clamp(pitch - ((e.clientY - py) * 2.7) / innerHeight, -1.16, 1.12)
    px = e.clientX
    py = e.clientY
  }
  layer.onlostpointercapture =
    layer.onpointercancel =
    layer.onpointerup =
      (e) => {
        if (pan === e.pointerId) pan = null
      }
  function key(e) {
    const k = e.code
    if (k === 'Escape') {
      if (!e.repeat) exit()
      return
    }
    if (k === 'KeyP') {
      if (!e.repeat) pick()
      return
    }
    if (state !== 'walk') return
    if (k === 'KeyC' && !e.repeat) $('pov').onclick()
    if (k.startsWith('Arrow') || /^Key[WASD]$/.test(k) || k.startsWith('Shift')) {
      e.preventDefault()
      keys.add(k)
    }
  }
  const down = (k) => Number(keys.has(k))
  function clear(X, Z) {
    return (
      X > 37 &&
      X < 778 &&
      Z > 130 &&
      Z < 1362 &&
      land.floor(X, Z, 1.8, true, true) < 0.35 &&
      !land.surface(X, Z, 1.7).water
    )
  }
  function move(dt) {
    const p = person,
      bike = p.kind === 2
    const forward = clamp(y + down('KeyW') + down('ArrowUp') - down('KeyS') - down('ArrowDown'), -1, 1)
    let side = clamp(x + down('KeyD') - down('KeyA'), -1, 1)
    yaw += dt * (down('ArrowLeft') - down('ArrowRight')) * 2.2
    if (bike) {
      yaw -= side * dt * 2
      side = 0
    }
    const sprint = fast || keys.has('ShiftLeft') || keys.has('ShiftRight')
    const rate = (bike ? (sprint ? 10 : 5.6) : sprint ? 5.5 : 2.22) / max(1, hypot(side, forward))
    const dx = (sin(yaw) * forward - cos(yaw) * side) * rate * dt
    const dz = (cos(yaw) * forward + sin(yaw) * side) * rate * dt
    const steps = max(1, Math.ceil(hypot(dx, dz) / 0.21)),
      X = p.x,
      Z = p.z
    for (let j = 0; j < steps; j++) {
      const nx = p.x + dx / steps,
        nz = p.z + dz / steps
      if (clear(nx, nz)) {
        p.x = nx
        p.z = nz
      } else if (dx && clear(nx, p.z)) p.x = nx
      else if (dz && clear(p.x, nz)) p.z = nz
    }
    const dist = hypot(p.x - X, p.z - Z)
    velocity = dist / max(0.001, dt)
    p.a = yaw
    p.running = sprint
    p.moving = dist > 0.00001
    if (dist > 0.00001) p.phase += dist * (bike ? 1.25 : sprint ? 2.3 : 3.45) * (forward < 0 ? -1 : 1)
    else p.phase = 0
    elapsed += dt
    $('walkHint').hidden = elapsed > 7
    const text =
      (first ? '第一人称' : '第三人称') +
      ' · ' +
      (velocity < 0.05 ? '静止' : bike ? '骑行' : sprint ? '跑步' : '步行')
    if ($('action').textContent !== text) $('action').textContent = text
  }
  function follow(dt) {
    const p = person,
      bike = p.kind === 2
    const nod = reduced || bike || !first ? 0 : (1 - cos(2 * p.phase)) * 0.014
    cam.position.set(p.x, (bike ? 1.84 : 1.69) + nod, p.z)
    let tilt = pitch
    if (!first) {
      tilt = clamp(pitch - 0.18, -1.35, 0.85)
      look.set(-sin(yaw) * cos(tilt), -sin(tilt), -cos(yaw) * cos(tilt))
      let limit = 5.3
      for (let d = 0.22; d < 5.4; d += 0.2) {
        point.copy(cam.position).addScaledVector(look, d)
        if (land.floor(point.x, point.z, point.y, true, true) + 0.36 > point.y) {
          limit = max(0, d - 0.24)
          break
        }
      }
      arm = min(limit, arm + dt * 6)
      cam.position.addScaledVector(look, arm)
    }
    cam.rotation.set(tilt, yaw - PI, 0, 'YXZ')
    cam.fov = cam.aspect < 1 ? 82 : 70
    cam.updateProjectionMatrix()
    return first || arm < 1.05 ? p : null
  }
  function frame(dt, refresh) {
    if (state === 'choose' && !dirty && !refresh) return false
    if (state === 'walk') {
      move(dt)
      chased = follow(dt)
    }
    dirty = false
    return true
  }
  return {
    pick,
    exit,
    release,
    frame,
    key,
    project,
    get active() {
      return state !== 'air'
    },
    get picking() {
      return state === 'choose'
    },
    get skip() {
      return chased
    },
    get person() {
      return person
    },
  }
}
