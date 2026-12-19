import { platformMotion } from './platform-motion.js'
import { groundCamera } from './ground-camera.js'
import { combat } from './combat.js'
import { actionMenu } from './action-menu.js'
import { Vector3, MathUtils } from '../vendor/three.js'
import { activities } from './students.js'
import { ease, stepLength } from './gait.js'
const durations = { wave: 2.45, cheer: 1.64 }
const slideSeconds = 0.84
const speeds = { walk: 1.42, brisk: 2.22, jog: 3.36, crouch: 1.02, quiet: 0.82 }
const labels = {
  walk: '散步',
  brisk: '步行',
  jog: '慢跑',
  crouch: '蹲行',
  quiet: '静步',
  wave: '挥手',
  talk: '交谈',
  cheer: '欢呼',
  dance: '跳舞',
  jump: '跳跃',
  sit: '坐下',
}
const { abs, sin, cos, PI, hypot, min, max } = Math
const $ = (id) => document.getElementById(id),
  clamp = MathUtils.clamp
const number = (p) => String(p.id + 1).padStart(2, '0')
export function groundMode({ cam, land, life, keys, reduced, enter, leave, audio }) {
  const { students } = life.crowd
  const layer = $('onFoot'),
    stick = $('walkStick')
  const camera = groundCamera(cam, land, reduced)
  const saved = cam.clone(),
    point = new Vector3(),
    look = new Vector3()
  let state = 'air',
    person = null,
    previous = null,
    touch = null,
    pan = null,
    fast = false,
    chainWindow = 0,
    first = true
  let x = 0,
    y = 0,
    px = 0,
    py = 0,
    yaw = 0,
    pitch = 0,
    velocity = 0,
    vx = 0,
    vz = 0,
    settling = 0,
    lastStep = 0,
    lastWeight = 0,
    pendingYaw = 0,
    pendingPitch = 0,
    dirty = false,
    elapsed = 0
  let candidates = [],
    chased = null
  const menu = actionMenu(chooseMotion)
  const platforms = platformMotion(land)
  let normalHint = '',
    touchJump = false
  function tryJump() {
    const p = person
    if (
      state !== 'walk' ||
      !p ||
      p.kind === 2 ||
      p.slide ||
      !fight.canJump ||
      p.act === 'sit'
    )
      return
    // 站立表演可以直接切到起跳。坐下、滑铲和交手继续受原有状态限制。
    if (p.act && p.act !== 'jump') {
      p.act = ''
      p.fade = p.turnStep = 0
    }
    if (!platforms.jump(p, menu.jumpHeight)) return
    menu.close()
    menu.update(p.style, '', false)
    chainWindow = 0
    p.low = p.quiet = 0
  }
  $('jumpKey').onpointerdown = (e) => {
    if (e.button !== 0) return
    e.preventDefault()
    tryJump()
  }
  $('jumpKey').onclick = (e) => {
    if (e.detail === 0) tryJump()
  }

  // 面板外第一次点击只收起面板，避免误挥拳。
  let closingPanel = null
  window.addEventListener(
    'pointerdown',
    (e) => {
      closingPanel = state === 'walk' && menu.open && e.target === layer ? e : null
    },
    true,
  )
  function unlock() {
    if (document.pointerLockElement === layer) document.exitPointerLock()
  }
  function rotate(dx, dy, touchLook = false) {
    if (!Number.isFinite(dx + dy)) return
    // 按鼠标位移而非帧数转动。触屏保留单指划过屏幕时的转角。
    const horizontal = touchLook ? 4.2 / innerWidth : clamp(4.2 / innerWidth, 0.0026, 0.0042)
    const vertical = touchLook ? 2.7 / innerHeight : horizontal * 0.78
    pendingYaw -= dx * horizontal
    pendingPitch =
      clamp(pitch + pendingPitch - dy * vertical, first ? -1.16 : -1.07, first ? 1.12 : 0.57) -
      pitch
  }
  function readLook(dt) {
    // 第三人称只滤除短促抖动，松手后没有持续旋转。相机与移动共用同一方位角。
    const gain = first || reduced ? 1 : 1 - Math.exp(-44 * dt)
    const turn = abs(pendingYaw) < 0.00045 ? pendingYaw : pendingYaw * gain
    const tilt = abs(pendingPitch) < 0.00045 ? pendingPitch : pendingPitch * gain
    yaw += turn + dt * (down('ArrowLeft') - down('ArrowRight')) * 2.2
    pitch = clamp(pitch + tilt, first ? -1.16 : -1.07, first ? 1.12 : 0.57)
    pendingYaw -= turn
    pendingPitch -= tilt
  }
  // 鼠标默认自由转头。L 可选锁定指针，便于连续转身；界面仍可用 Esc 解锁操作。
  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === layer && state === 'walk' && !menu.open && !e.altKey)
      rotate(e.movementX, e.movementY)
  })
  function toggleLock() {
    if (document.pointerLockElement === layer) {
      unlock()
      return
    }
    if (menu.open || !layer.requestPointerLock) return
    try {
      layer.requestPointerLock()?.catch(() => {})
    } catch {}
  }

  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement !== layer && mouseGuard !== null) {
      fight.input('guard', false)
      mouseGuard = null
    }
  })
  const fight = combat({
    life,
    cam,
    advance,
    clear,
    reduced,
    audio,
    focus: () => menu.close(),
    heading: () => yaw,
    strafe: () => clamp(x + down('KeyD') - down('KeyA'), -1, 1),
    firstPerson: () => first,
  })
  let startAngle = 0,
    facing = 0
  let mouseGuard = null,
    dragDistance = 0

  function toggleRun() {
    if (state !== 'walk' || !person) return
    fast = !fast
    if (person.kind !== 2) {
      if (person.slide) person.slide.queued = false
      chainWindow = 0
      if (!fast && person.style !== 'brisk') {
        person.style = 'brisk'
        menu.update(person.style, person.act, false)
      }
    }
    updateButtons()
  }
  function resetMotion(p) {
    if (p.airborne) platforms.abandon(p)
    p.eyeView = null
    p.travelYaw = p.a
    p.slide = null
    p.act = ''
    p.actTime = p.fade = p.low = p.quiet = p.gaitSpeed = p.turnStep = 0
    p.stopAge = -1
  }
  function stopMotion() {
    const p = person
    if (!p.act || p.stopAge >= 0) return
    if (p.act === 'jump') return
    p.stopAge = 0
    p.endWeight = p.fade
    p.reverse = p.act === 'sit' && p.actTime < 0.79
    p.endTime = p.actTime
  }
  function chooseMotion(id) {
    const p = person
    if (id === 'jump') {
      tryJump()
      return
    }
    if (state !== 'walk' || !p || p.kind === 2 || p.slide || fight.busy) return
    if (id === 'stop') {
      stopMotion()
      return
    }
    if (p.act) return
    if (first && !(id in speeds)) {
      first = false
      pendingYaw = pendingPitch = 0
      pitch = -0.08
    }
    if (id in speeds) {
      p.style = id
      fast = false
    } else {
      p.act = id
      p.stopAge = -1
      p.actTime = p.fade = 0
      startAngle = p.a
      const toCamera = yaw + PI - 0.23 - p.a
      facing = Math.atan2(sin(toCamera), cos(toCamera))
      for (const code of keys) {
        if (!isModifier(code)) keys.delete(code)
      }
      x = y = 0
      stick.firstElementChild.style.transform = ''
    }
    menu.update(p.style, p.act, false)
    updateButtons()
  }
  function gesture(p, dt, wantsMove) {
    if (!p.act || p.act === 'jump') return false
    p.actTime += dt
    const sit = p.act === 'sit'
    const end = durations[p.act] ?? Infinity
    if (p.actTime >= end || wantsMove) stopMotion()
    if (p.stopAge >= 0) {
      p.stopAge += dt
      const rising = sit && !p.reverse
      if (p.reverse) p.actTime = max(0, p.endTime - p.stopAge)
      const duration = rising ? 0.88 : p.reverse ? max(0.19, p.endTime) : 0.21
      p.fade = p.endWeight * (1 - ease(rising ? 0.62 : 0, duration, p.stopAge))
      if (p.stopAge >= duration) {
        p.act = ''
        p.turnStep = p.fade = 0
        menu.update(p.style, '', false)
        return false
      }
    } else p.fade = ease(0, 0.24, p.actTime)
    const turn = ease(0, 0.45, p.actTime)
    p.a = startAngle + facing * turn
    p.turnStep = sin(turn * PI * 2) * min(1, Math.abs(facing) / PI)
    return sit || p.stopAge < 0
  }
  function rest(p) {
    velocity = vx = vz = settling = 0
    if (p.kind !== 2) {
      p.phase = PI * 0.5
      p.run = p.step = p.weight = 0
    }
  }
  function release() {
    unlock()
    pan = touch = mouseGuard = null
    fight.clearInput()
    x = y = 0
    keys.clear()
    chainWindow = pendingYaw = pendingPitch = 0
    if (state === 'walk') updateButtons()
    if (person) {
      person.slide = null
      rest(person)
    }
    stick.firstElementChild.style.transform = ''
  }
  function pick() {
    if (state === 'air') {
      saved.copy(cam)
      enter()
      layer.hidden = false
    }
    release()
    menu.close()
    if (person) resetMotion(person)
    fight.reset()
    layer.classList.remove('freeLook', 'thirdView')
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
    release()
    menu.close()
    if (person) resetMotion(person)
    fight.reset()
    state = 'air'
    layer.classList.remove('freeLook', 'thirdView')
    layer.hidden = true
    cam.copy(saved)
    chased = null
    person = null
    leave()
  }
  function updateButtons() {
    layer.classList.toggle('freeLook', state === 'walk')
    layer.classList.toggle('thirdView', state === 'walk' && !first)
    const running = fast
    $('povText').textContent = first ? '切到第三人称' : '切到第一人称'
    $('run').textContent =
      person.kind === 2
        ? fast
          ? '减速'
          : '加速'
        : running
          ? '步行'
          : person.style === 'jog'
            ? '冲刺'
            : '跑步'
    $('run').setAttribute('aria-pressed', String(running))
    $('run').title = person.kind === 2 ? '切换骑行速度' : 'V 切换跑步'
  }
  function select(p) {
    release()
    state = 'walk'
    person = previous = p
    p.parked = true
    chased = p
    yaw = p.a
    p.avoid = p.rejoin = null
    fight.select(p, yaw)
    pitch = -0.08
    first = true
    fast = false
    elapsed = 0
    rest(p)
    resetMotion(p)
    if (p.kind !== 2) platforms.init(p)
    p.style = 'brisk'
    camera.reset()
    menu.update(p.style, '', p.kind === 2)
    $('choose').hidden = true
    $('walkUI').hidden = false
    $('who').textContent = '同学 ' + number(p)
    $('walkHint').hidden = false
    touchJump = matchMedia('(pointer:coarse)').matches || innerWidth <= 800
    normalHint = $('walkHint').textContent =
      matchMedia('(pointer:coarse)').matches || innerWidth <= 800
        ? '摇杆移动 · 拖动转向'
        : p.kind === 2
          ? 'WASD 骑行 · Shift 加速 · C 切视角'
          : '空格二段跳 · G 调跳高 · V 跑步 · C 切视角 · L 锁定'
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
      point.set(p.x, (p.y || 0) + 1.8, p.z).project(cam)
      if (point.z <= -1 || point.z >= 1 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1) continue
      const sx = ((1 + point.x) * w) / 2,
        sy = ((1 - point.y) * h) / 2
      const eye = cam.position,
        d = eye.distanceTo(look.set(p.x, (p.y || 0) + 1.8, p.z))
      let blocked = false
      for (let i = 1; i < d - 0.65; i += 1.2) {
        point.copy(eye).lerp(look, i / d)
        if (land.surfaces.solid(point.x, point.z, point.y, point.y + 0.05, 0.05)) {
          blocked = true
          break
        }
      }
      if (blocked) continue
      point.set(p.x, (p.y || 0) + 0.18, p.z).project(cam)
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
    pendingYaw = pendingPitch = 0
    updateButtons()
  }
  $('run').onclick = toggleRun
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
    if (
      state !== 'walk' ||
      e.target !== layer ||
      e === closingPanel ||
      pan !== null ||
      mouseGuard !== null
    )
      return
    const mouse = e.pointerType === 'mouse'
    if (mouse && e.altKey) return
    if (e.button === 2 && person.kind !== 2) {
      mouseGuard = e.pointerId
      if (document.pointerLockElement !== layer) layer.setPointerCapture(mouseGuard)
      fight.input('guard', true)
      return
    }
    if (mouse && e.button === 0 && person.kind !== 2) {
      e.preventDefault()
      fight.input('punch')
      return
    }
    // 触屏保留拖动转向和轻点出拳。鼠标无需按键。
    const panButton = mouse
      ? e.button === 1 || (person.kind === 2 && e.button === 0)
      : e.button === 0
    if (!panButton || document.pointerLockElement === layer) return
    if (mouse) e.preventDefault()
    dragDistance = 0
    pan = e.pointerId
    px = e.clientX
    py = e.clientY
    layer.setPointerCapture(pan)
  }
  layer.onpointermove = (e) => {
    if (state !== 'walk' || menu.open || document.pointerLockElement === layer) return
    if (e.pointerType === 'mouse') {
      if (e.target === layer && !e.altKey) rotate(e.movementX, e.movementY)
      return
    }
    if (pan !== e.pointerId) return
    const dx = e.clientX - px,
      dy = e.clientY - py
    dragDistance += hypot(dx, dy)
    rotate(dx, dy, true)
    px = e.clientX
    py = e.clientY
  }
  layer.onlostpointercapture =
    layer.onpointercancel =
    layer.onpointerup =
      (e) => {
        if (mouseGuard === e.pointerId) {
          mouseGuard = null
          fight.input('guard', false)
        }
        if (pan !== e.pointerId) return
        pan = null
        if (
          state === 'walk' &&
          person.kind !== 2 &&
          e.pointerType !== 'mouse' &&
          e.type === 'pointerup' &&
          dragDistance < 8
        )
          fight.input('punch')
      }
  const isModifier = (code) => /^(Shift|Control)(Left|Right)$/.test(code)
  function slideFrom(dx, dz, lead) {
    return { x: dx, z: dz, lead, time: 0, mix: 0, queued: false, victims: new Set() }
  }
  function startSlide(p) {
    if (fight.blocked || p.act || ctrlHeld() || shiftHeld()) return
    if (!fast && p.style !== 'jog') return
    if (p.slide) {
      // 必须松开再按，系统的按键连发和一直按住 Shift 都不会自动续铲。
      p.slide.queued = true
      return
    }
    if (velocity < 2.7 && (chainWindow <= 0 || velocity < 0.25)) return
    const boost =
      chainWindow > 0 ? max(1, (fast ? menu.runSpeed : speeds.jog) / max(0.25, hypot(vx, vz))) : 1
    p.slide = slideFrom(vx * boost, vz * boost, cos(p.phase) >= 0 ? 1 : -1)
    chainWindow = 0
    menu.close()
  }
  function key(e) {
    const k = e.code
    if (
      e.target?.type === 'range' &&
      (k.startsWith('Arrow') || ['Home', 'End', 'PageUp', 'PageDown'].includes(k))
    )
      return
    if (state === 'walk' && (isModifier(k) || k.startsWith('Arrow') || /^Key[WASD]$/.test(k))) {
      e.preventDefault()
      if (person.kind !== 2 && !e.repeat && !keys.has(k)) {
        if (k.startsWith('Shift')) startSlide(person)
        if (k.startsWith('Control')) {
          chainWindow = 0
          if (person.slide) person.slide.queued = false
        }
      }
      keys.add(k)
      return
    }
    if (state === 'walk' && person.kind !== 2 && k === 'KeyV') {
      e.preventDefault()
      if (!e.repeat) toggleRun()
      return
    }
    if (e.ctrlKey) return
    if (k === 'Escape' && document.pointerLockElement === layer) {
      unlock()
      return
    }
    if (k === 'KeyL' && state === 'walk' && !e.repeat) {
      toggleLock()
      return
    }
    if (k === 'Escape' && menu.open) {
      menu.close()
      return
    }
    if (k === 'Escape' && person?.act && person.act !== 'jump') {
      stopMotion()
      return
    }
    if (k === 'Escape') {
      if (!e.repeat) exit()
      return
    }
    if (k === 'KeyP') {
      if (!e.repeat) pick()
      return
    }
    if (state !== 'walk') return
    if (person.kind !== 2 && (k === 'KeyE' || k === 'KeyQ')) {
      e.preventDefault()
      if (!e.repeat) fight.input(k === 'KeyE' ? 'kick' : 'dodge')
      return
    }
    if (k === 'KeyG' && !e.repeat && !person.slide && !fight.busy) {
      unlock()
      menu.toggle()
      return
    }
    if (k === 'Space' && person.kind !== 2) {
      if (e.target.nodeName === 'BUTTON' && e.target.matches(':focus-visible') && menu.open) return
      e.preventDefault()
      if (!e.repeat) tryJump()
      return
    }
    if (k === 'KeyC' && !e.repeat) $('pov').onclick()
  }
  const down = (k) => Number(keys.has(k))
  const shiftHeld = () => keys.has('ShiftLeft') || keys.has('ShiftRight')
  const ctrlHeld = () => keys.has('ControlLeft') || keys.has('ControlRight')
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
  function advance(p, dx, dz) {
    if (p === person && p.kind !== 2) {
      platforms.advance(p, dx, dz)
      return
    }
    const nx = p.x + dx,
      nz = p.z + dz
    if (clear(nx, nz)) {
      p.x = nx
      p.z = nz
    } else if (dx && clear(nx, p.z)) p.x = nx
    else if (dz && clear(p.x, nz)) p.z = nz
  }
  function settle(p, tick) {
    if (!p.step) return
    // 被障碍物挡住时不再推进相位。保留着地姿态，平滑地把双脚收回身下。
    if (settling === 0) {
      lastStep = p.step
      lastWeight = p.weight
    }
    settling += tick
    const left = 1 - ease(0, 0.08 + 0.115 * min(1, lastStep), settling)
    p.step = lastStep * left
    p.weight = lastWeight * left
    if (!left) rest(p)
  }
  function stride(p, dt, tx, tz) {
    // 用短时间步积分加减速，低帧率下也能平稳起步并沿墙滑行。
    const count = max(1, Math.ceil(dt * 60)),
      tick = dt / count
    const braking = !tx && !tz
    for (let j = 0; j < count; j++) {
      platforms.vertical(p, tick)
      if (p.slide) {
        const slide = p.slide
        slide.time = min(1, slide.time + tick / slideSeconds)
        const t = slide.time
        slide.mix = ease(0, 0.34, t) * (1 - ease(0.59, 1, t))
        // 前段减速滑行，收腿时逐渐交回方向控制。沿用步行的碰撞检测。
        const steer = ease(0.68, 1, t)
        const momentum = (1 - 0.84 * t) * (1 - steer)
        vx = slide.x * momentum + tx * steer
        vz = slide.z * momentum + tz * steer
        if (t >= 1) {
          const dir = hypot(tx, tz)
          if (slide.queued && dir > 0.1 && !ctrlHeld() && (fast || p.style === 'jog')) {
            const speed = fast ? menu.runSpeed : speeds.jog
            p.slide = slideFrom((speed * tx) / dir, (speed * tz) / dir, -slide.lead)
          } else {
            p.slide = null
            chainWindow = 0.48
          }
        }
      } else {
        const change = hypot(tx - vx, tz - vz)
        // 高速转向时更快消除旧方向的横向速度，直行起步仍保留加速度。
        const speed = hypot(tx, tz)
        const alignment = (tx * vx + tz * vz) / max(0.0001, speed * velocity)
        const steering = velocity > 1 ? clamp(1 - alignment, 0, 1) : 0
        const response = 12 + steering * max(10, speed * 3.5)
        const delta = tick * (braking ? max(14, velocity * 5.6) : response)
        const k = change > delta ? delta / change : 1
        vx += (tx - vx) * k
        vz += (tz - vz) * k
      }
      const X = p.x,
        Z = p.z
      if (vx || vz) advance(p, vx * tick, vz * tick)
      const dx = p.x - X,
        dz = p.z - Z
      const dist = hypot(dx, dz)
      if (p.slide) {
        if (!dx) p.slide.x = 0
        if (!dz) p.slide.z = 0
      }
      velocity = dist / tick
      if (dist <= 1e-7) {
        vx = vz = 0
        settle(p, tick)
        continue
      }
      if (!dx) vx = 0
      if (!dz) vz = 0
      settling = 0
      // 镜头仍由玩家控制，身体平滑转向碰撞修正后的真实位移。
      p.travelYaw = Math.atan2(dx, dz)
      const turn = p.travelYaw - p.a
      const angle = Math.atan2(sin(turn), cos(turn))
      if (!fight.aiming) p.a += clamp(angle * (1 - Math.exp(-22 * tick)), -15 * tick, 15 * tick)
      p.run += clamp(ease(2.23, 3.36, velocity) - p.run, -tick * 6, tick * 6)
      const target = stepLength(velocity, p.run) * (1 + 0.205 * p.low - 0.18 * p.quiet)
      p.step += clamp(target - p.step, -tick * 5, tick * 5)
      p.weight += clamp(min(1, p.step / 0.64) - p.weight, -tick * 9, tick * 9)
      p.phase += (PI * dist) / max(0.12, p.step)
    }
  }
  // 路线每帧重新采样，因此只保留相对路线的侧移量。接触后往旁边错开，
  // 擦肩而过时回到原路径；滑铲和交手由战斗碰撞单独处理。
  function makeRoom(p, dt) {
    if (p.y > 0.76 || p.airborne) return
    // 只在路人确实处于相机到角色的连线上时让路，不让人凭空消失。
    const cx = cam.position.x - p.x,
      cz = cam.position.z - p.z
    const length = first ? 0 : hypot(cx, cz)
    for (const q of life.crowd.students) {
      if (
        q === p ||
        q.engaged ||
        q.reaction ||
        q === fight.focusTarget ||
        Math.abs((q.y || 0) - p.y) > 0.76
      )
        continue
      const dx = q.x - p.x,
        dz = q.z - p.z
      if (!q.avoid && (abs(dx) > length + 1.1 || abs(dz) > length + 1.1)) continue
      const d = hypot(dx, dz)
      let lane = 0
      if (!q.parked && length > 1.1) {
        const behind = (dx * cx + dz * cz) / length
        const lateral = (dx * cz - dz * cx) / length
        if (behind > 0.24 && behind < length + 0.42 && abs(lateral) < 0.86) {
          lane = (0.86 - abs(lateral)) * min(1, (behind - 0.24) / 0.63)
          if (!q.avoid) {
            const sign = lateral >= 0 ? 1 : -1
            q.avoid = { x: (sign * cz) / length, z: (-sign * cx) / length, amount: 0 }
          }
        }
      }
      if (!q.parked && !q.avoid && !p.slide && d < 0.78) {
        const heading = velocity > 0.08 ? Math.atan2(vx, vz) : q.a
        const side = dx * cos(heading) - dz * sin(heading)
        const sign = abs(side) > 0.05 ? Math.sign(side) : q.id % 2 ? 1 : -1
        q.avoid = { x: cos(heading) * sign, z: -sin(heading) * sign, amount: 0 }
      }
      if (q.avoid && !q.parked) {
        const a = q.avoid
        const offset = max(0, 0.82 - abs(dx * a.x + dz * a.z))
        const desired = max(lane, d < 1.02 ? offset : 0)
        a.amount += clamp(desired - a.amount, -1.5 * dt, 3.6 * dt)
        advance(q, a.amount * a.x, a.amount * a.z)
        if (a.amount <= 0) q.avoid = null
      }
      if (p.slide || fight.engaged) continue
      const gap = hypot(q.x - p.x, q.z - p.z)
      if (gap < 0.64) {
        const dir = Math.atan2(p.x - q.x, p.z - q.z)
        const push = min(0.64 - gap, dt * 5.6)
        advance(p, sin(dir) * push, cos(dir) * push)
      }
    }
  }
  function move(dt) {
    const p = person,
      bike = p.kind === 2
    const forward = clamp(
      y + down('KeyW') + down('ArrowUp') - down('KeyS') - down('ArrowDown'),
      -1,
      1,
    )
    let side = clamp(x + down('KeyD') - down('KeyA'), -1, 1)
    if (bike) {
      yaw -= side * dt * 2
      side = 0
    }
    const shift = shiftHeld()
    const ctrl = ctrlHeld()
    const style = bike ? p.style : shift ? 'crouch' : ctrl ? 'quiet' : p.style
    chainWindow = max(0, chainWindow - dt)
    const sprint = bike ? fast || shift : fast && !shift && !ctrl
    const held = !bike && gesture(p, dt, hypot(side, forward) > 0.08)
    const crouching = (style === 'crouch' || p.slide?.time < 0.58) && !sprint && !p.act
    const quiet = style === 'quiet' && !p.act
    p.low += clamp(Number(crouching) - p.low, -dt * 3.4, dt * 3.4)
    p.quiet += clamp(Number(quiet) - p.quiet, -dt * 5, dt * 5)
    const rate = held
      ? 0
      : (bike ? (sprint ? 10 : 5.6) : sprint ? menu.runSpeed : speeds[style]) /
        max(1, hypot(side, forward))
    const oldX = p.x,
      oldZ = p.z
    const dx = (sin(yaw) * forward - cos(yaw) * side) * rate
    const dz = (cos(yaw) * forward + sin(yaw) * side) * rate
    if (bike) {
      const steps = max(1, Math.ceil((hypot(dx, dz) * dt) / 0.21)),
        X = p.x,
        Z = p.z
      for (let j = 0; j < steps; j++) advance(p, (dx * dt) / steps, (dz * dt) / steps)
      const dist = hypot(p.x - X, p.z - Z)
      velocity = dist / max(0.001, dt)
      p.a = yaw
      p.phase += dist * 1.25 * (forward < 0 ? -1 : 1)
    } else if (dt > 0) {
      const drive = fight.drive(dx, dz, yaw)
      stride(p, dt, drive ? drive[0] : dx, drive ? drive[1] : dz)
      const actionBefore = p.act
      fight.update(dt, oldX, oldZ)
      if (actionBefore && !p.act) menu.update(p.style, '', false)
      makeRoom(p, dt)
    }
    p.gaitSpeed += clamp(velocity - p.gaitSpeed, -dt * 15, dt * 15)
    elapsed += dt
    const air = !!p.airborne
    const heightText = air
      ? '高度 ' +
        p.y.toFixed(1) +
        ' m' +
        (p.jumpCount < 2 ? (touchJump ? ' · 再点跳跃' : ' · 空格二段跳') : '')
      : normalHint
    if ($('walkHint').textContent !== heightText) $('walkHint').textContent = heightText
    $('walkHint').hidden =
      menu.open || (!air && (elapsed > 7 || !!p.act || !!p.slide || fight.busy))
    const text =
      (first ? '第一人称' : '第三人称') +
      ' · ' +
      (air
        ? p.jumpCount === 2
          ? '二段跳'
          : p.jumpCount === 0
            ? '下落'
            : '跳跃'
        : p.slide
          ? '滑铲'
          : fight.label
            ? fight.label
            : p.act && p.act !== 'jump'
              ? p.act === 'sit' && p.stopAge >= 0
                ? '起身'
                : labels[p.act]
              : velocity < 0.05
                ? crouching
                  ? '蹲下'
                  : quiet
                    ? '静步'
                    : '静止'
                : bike
                  ? '骑行'
                  : sprint && p.run > 0.5
                    ? '跑步'
                    : labels[style])
    if ($('action').textContent !== text) $('action').textContent = text
  }
  function frame(dt, refresh, realDt = dt) {
    if (state === 'choose' && !dirty && !refresh) return false
    if (state === 'walk') {
      readLook(realDt)
      move(dt)
      chased = camera.follow(person, realDt, first, yaw, pitch)
      fight.draw(dt)
    }
    dirty = false
    return true
  }
  return {
    scaleTime: fight.scaleTime,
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
