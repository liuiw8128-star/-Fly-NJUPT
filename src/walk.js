import { platformMotion } from './platform-motion.js'
import { groundCamera } from './ground-camera.js'
import { combat } from './combat.js'
import { actionMenu } from './action-menu.js'
import { Vector3, MathUtils } from '../vendor/three.js'
import { activities } from './students.js'
import { ease, stepLength } from './gait.js'
import { parkedBikes, nearestParkedBike } from './bikes.js'
import { createOdm } from './odm.js'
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
    ridingBike = null,
    ridingSwan = null,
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
    elapsed = 0,
    cursorHidden = false,
    lookRelockTimer = 0,
    lookSuspended = false
  const WHEELIE_ANGLE = 0.52
  let wheelie = 0,
    wheelieVel = 0
  const WATER_LEVEL = land.water ? land.water.level : 0.165
  const SWIM_LABELS = ['狗刨', '自由泳', '蝶泳']
  const SWIM_SPEEDS = [2.9, 5.6, 4.6]
  const SWIM_DIVE_SPEED = 3.4,
    SWIM_RISE_SPEED = 3.8,
    SWIM_UNDER_SPEED = 3.8
  const SWIM_DOWN = 1.15,
    SWIM_UP = 0.55
  let swimVX = 0,
    swimVZ = 0
  let candidates = [],
    chased = null
  const menu = actionMenu(chooseMotion)
  const platforms = platformMotion(land)
  const odm = createOdm({ land, life, platforms })
  const odmLook = { ox: 0, oy: 0, oz: 0, dx: 0, dy: 0, dz: 0 }
  function odmView() {
    const cp = cos(pitch)
    odmLook.ox = cam.position.x
    odmLook.oy = cam.position.y
    odmLook.oz = cam.position.z
    odmLook.dx = sin(yaw) * cp
    odmLook.dy = sin(pitch)
    odmLook.dz = cos(yaw) * cp
    return odmLook
  }
  let normalHint = '',
    touchJump = false
  let odmNotice = '',
    odmNoticeTime = 0
  function tryJump() {
    const p = person
    if (
      state !== 'walk' ||
      !p ||
      p.kind === 2 ||
      p.swimming ||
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
  function armLookRelock(delay = 1500) {
    if (lookRelockTimer) clearTimeout(lookRelockTimer)
    lookRelockTimer = setTimeout(() => {
      lookRelockTimer = 0
      tryLookLock()
    }, delay)
  }
  // 浏览器按 Esc 会释放 Pointer Lock，但鼠标仍保持 cursor:none。冷却约 1.5 秒后自动重锁，
  // 让隐藏状态下的水平环视依旧可以无限转圈；期间任意按键/点击也能立刻重锁。
  function tryLookLock() {
    if (
      !cursorHidden ||
      lookSuspended ||
      state !== 'walk' ||
      menu.open ||
      document.pointerLockElement === layer ||
      !layer.requestPointerLock
    )
      return false
    try {
      const request = layer.requestPointerLock()
      request?.catch?.(() => {
        if (cursorHidden && !lookSuspended && state === 'walk' && !menu.open) armLookRelock(1500)
      })
      return true
    } catch {
      if (cursorHidden && !lookSuspended && state === 'walk' && !menu.open) armLookRelock(1500)
      return false
    }
  }
  function ensureLookLock() {
    if (lookRelockTimer || document.pointerLockElement === layer) return
    tryLookLock()
  }
  function suspendLookLock() {
    lookSuspended = true
    if (lookRelockTimer) clearTimeout(lookRelockTimer)
    lookRelockTimer = 0
  }
  function resumeLookLock() {
    lookSuspended = false
    ensureLookLock()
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
  // 鼠标默认自由转头。L 隐藏光标并锁定指针；这个显示状态是独立的，Esc/失焦/打开面板都不
  // 会把鼠标还出来，必须再按一次 L。pointer lock 失败或被浏览器释放时 CSS 的 cursor:none 仍保持。
  function toggleLock() {
    cursorHidden = !cursorHidden
    document.documentElement.classList.toggle('cursorHidden', cursorHidden)
    if (!cursorHidden) {
      if (lookRelockTimer) clearTimeout(lookRelockTimer)
      lookRelockTimer = 0
      unlock()
      return cursorHidden
    }
    if (!lookRelockTimer) tryLookLock()
    return cursorHidden
  }

  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === layer) {
      if (lookRelockTimer) clearTimeout(lookRelockTimer)
      lookRelockTimer = 0
    } else if (cursorHidden && !lookSuspended && state === 'walk' && !menu.open) {
      armLookRelock(1500)
    }
    if (document.pointerLockElement !== layer && mouseGuard !== null) {
      if (!keyGuard) fight.input('guard', false)
      mouseGuard = null
    }
  })
  document.addEventListener('pointerlockerror', () => {
    if (cursorHidden && !lookSuspended && state === 'walk' && !menu.open) armLookRelock(1500)
  })
  window.addEventListener('click', () => {
    if (cursorHidden) ensureLookLock()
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
    keyGuard = false,
    dragDistance = 0
  window.addEventListener('keyup', (e) => {
    if (e.code !== 'KeyZ' || !keyGuard) return
    keyGuard = false
    if (mouseGuard === null) fight.input('guard', false)
  })

  function toggleRun() {
    if (state !== 'walk' || !person) return
    if (person.swimming) {
      person.swimStroke = ((person.swimStroke || 0) + 1) % SWIM_LABELS.length
      elapsed = 0
      updateButtons()
      return
    }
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
    if (p.swimming) leaveSwimming(p, true)
    if (p.odm?.equipped) odm.cancel(p, { dropIt: true, restore: true })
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
    if (state !== 'walk' || !p || p.kind === 2 || p.swimming || p.slide || fight.busy) return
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
    wheelie = wheelieVel = 0
    if (p) p.wheelie = 0
    if (p.kind !== 2) {
      p.phase = PI * 0.5
      p.run = p.step = p.weight = 0
    }
  }
  function nearestShoreSpot(x, z) {
    for (let r = 0.8; r <= 80; r += 0.8) {
      const n = Math.max(12, Math.round(r * 2.5))
      for (let i = 0; i < n; i++) {
        const a = (i / n) * PI * 2,
          sx = x + cos(a) * r,
          sz = z + sin(a) * r
        if (land.water.depth(sx, sz) > 0.02) continue
        if (!(sx > 37 && sx < 778 && sz > 130 && sz < 1362)) continue
        const y = land.surfaces.support(sx, sz, WATER_LEVEL + 0.75, 0.185)
        if (y > WATER_LEVEL + 0.85) continue
        if (land.surfaces.solid(sx, sz, y, y + 1.9, 0.185)) continue
        if (land.surfaces.ceiling(sx, sz, y + 0.05, 0.185) < y + 1.9) continue
        return { x: sx, y, z: sz }
      }
    }
    return null
  }
  function startSwimming(p) {
    if (!p || p.swimming || p.kind === 2) return false
    if (p.odm?.equipped) {
      odm.cancel(p, { dropIt: false, restore: true })
      p.odm = null
    }
    p.swimming = true
    p.submerged = false
    p.swimDepth = 0.16
    p.swimStroke = p.swimStroke || 0
    p.swimPhase = p.swimPhase || 0
    p.swimEffort = 0
    p.swimTime = 0
    p.airTime = p.airDuration = p.jumpCount = p.landStrength = 0
    p.vy = 0
    p.airborne = false
    p.landTime = 1
    p.act = ''
    p.actTime = p.fade = 0
    p.slide = null
    p.low = p.quiet = p.weight = p.run = p.step = p.gaitSpeed = 0
    p.wheelie = 0
    p.avoid = p.rejoin = null
    p.eyeView = null
    p.y = WATER_LEVEL - p.swimDepth
    p.shadowY = p.y
    fast = false
    velocity = vx = vz = 0
    swimVX = swimVZ = 0
    chainWindow = 0
    elapsed = 0
    normalHint = 'WASD 游动 · V 换泳姿 · Shift 下潜 · 空格 上浮'
    menu.close()
    fight.reset()
    layer.classList.add('swimming')
    updateButtons()
    camera.reset()
    return true
  }
  function leaveSwimming(p, toShore = true) {
    if (!p || !p.swimming) return
    if (toShore) {
      const spot = nearestShoreSpot(p.x, p.z)
      if (spot) {
        p.x = spot.x
        p.z = spot.z
        p.y = spot.y
      }
    }
    p.swimming = false
    p.submerged = false
    p.swimDepth = 0
    p.swimPhase = p.swimEffort = 0
    p.wheelie = 0
    p.airborne = false
    p.vy = 0
    p.act = ''
    p.actTime = p.fade = 0
    p.slide = null
    p.low = p.quiet = p.gaitSpeed = p.weight = p.run = p.step = 0
    p.phase = PI * 0.5
    p.travelYaw = p.a
    p.shadowY = p.y || 0
    velocity = vx = vz = 0
    swimVX = swimVZ = 0
    layer.classList.remove('swimming', 'underwater')
    if (toShore) platforms.init(p)
  }
  function release() {
    unlock()
    pan = touch = mouseGuard = null
    keyGuard = false
    fight.clearInput()
    x = y = 0
    keys.clear()
    swimVX = swimVZ = 0
    chainWindow = pendingYaw = pendingPitch = 0
    if (state === 'walk') updateButtons()
    if (person) {
      person.slide = null
      rest(person)
    }
    stick.firstElementChild.style.transform = ''
  }
  function pick() {
    if (ridingBike) dismountBike()
    else if (ridingSwan) dismountSwan()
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
    if (ridingBike) dismountBike()
    else if (ridingSwan) dismountSwan()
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
    const swimming = !!person?.swimming
    layer.classList.toggle('swimming', swimming)
    const running = fast
    $('povText').textContent = first ? '切到第三人称' : '切到第一人称'
    $('run').textContent =
      swimming
        ? SWIM_LABELS[person.swimStroke || 0]
        : person.kind === 2
        ? fast
          ? '减速'
          : '加速'
        : running
          ? '步行'
          : person.style === 'jog'
            ? '冲刺'
            : '跑步'
    $('run').setAttribute('aria-pressed', String(swimming ? false : running))
    $('run').title = swimming
      ? 'V 切换泳姿'
      : person.kind === 2
        ? person.mount === 'swan'
          ? '切换鹅速'
          : '切换骑行速度'
        : 'V 切换跑步'
    syncOdmHud(person)
  }
  function syncOdmHud(p) {
    const o = p?.odm,
      active = state === 'walk' && !!o?.equipped
    layer.classList.toggle('odm', active)
    layer.classList.toggle('odmBoosting', active && (o.mode === 'reel' || o.mode === 'glide'))
    const status = $('odmStatus'),
      reticle = $('odmReticle')
    if (!status) return
    status.hidden = !active
    reticle.hidden = !active
    if (!active) return
    const stateText =
      o.mode === 'shoot'
        ? '双索齐发…'
        : o.mode === 'hooked'
          ? o.targetKind === 'person'
            ? '已钩住同学 ' + (o.target.id + 1).toString().padStart(2, '0')
            : o.targetKind === 'bike'
              ? '已钩住滴滴青桔'
              : '已钩住' + (o.anchor?.label || '锚点') + ' · 右键收束'
          : o.mode === 'reel'
            ? '收束飞跃中…'
            : o.mode === 'reelTarget'
              ? '收线拉回中…'
              : o.mode === 'glide'
                ? '蹬墙弹开 · 右键再接一索'
                : o.mode === 'land'
                  ? '单膝落地 · 右键再接一索'
              : o.mode === 'cling'
                ? '贴墙待发…'
                : o.mode === 'miss'
                  ? '钩索落空 · 重新瞄准'
                  : o.aim
                    ? '准星 · ' + o.aim.label
                    : '待发 · 右键射出钩索'
    const text = $('odmState')
    if (text.textContent !== stateText) text.textContent = stateText
    status.dataset.phase = o.mode
    reticle.dataset.lock = o.mode === 'hooked' ? 'locked' : (o.aim?.kind || 'none')
  }
  function toggleOdm() {
    if (state !== 'walk' || !person) return
    const p = person
    if (p.kind === 2) {
      odmNotice = '先下车，再按 R 装备立体机动装置'
      odmNoticeTime = 2.2
      elapsed = 0
      return
    }
    if (p.swimming) {
      odmNotice = '上岸后再按 R 装备立体机动装置'
      odmNoticeTime = 2.2
      elapsed = 0
      return
    }
    menu.close()
    if (p.odm?.equipped) {
      odm.cancel(p, { dropIt: true, restore: true })
      p.odm = null
      elapsed = 0
      normalHint = '已卸下立体机动装置 · 按 R 重新装备'
      layer.classList.remove('odmBoosting')
      camera.reset()
      updateButtons()
      return
    }
    fight.reset()
    fight.select(p, yaw)
    p.slide = null
    p.act = ''
    p.fade = p.actTime = 0
    p.low = p.quiet = 0
    odm.toggle(p)
    // 第一人称看不到背上的刀箱和腰间的气瓶，装备时先切第三人称。
    first = false
    pendingYaw = pendingPitch = 0
    elapsed = 0
    normalHint = '立体机动已装备 · 右键或 Z 发射钩索'
    camera.reset()
    updateButtons()
  }
  function fireOdm() {
    if (!person?.odm?.equipped || person.kind === 2 || person.swimming) return false
    const ok = odm.fire(person, odmView())
    if (ok) {
      elapsed = 0
      syncOdmHud(person)
    }
    return ok
  }
  // 路线上的骑行者直接点选时没有经过 F 上车，借一个未占用的青桔车位作为 TA 的座驾；
  // 这样 F 下车时沿用同一套 dismountBike，会把车留在脚边并恢复成步行角色。
  function nearestRideableSwan(p, reach = 2.7) {
    let best = null,
      bestD = reach
    for (const swan of life.swans || []) {
      if (swan.state === 'ridden' || swan.state === 'falling') continue
      const dx = swan.x - p.x,
        dz = swan.z - p.z,
        d = hypot(dx, dz)
      if (d >= bestD || abs((swan.y || 0) - (p.y || 0)) > 1.25) continue
      best = swan
      bestD = d
    }
    return best
  }
  function attachRiderBike(p) {
    if (ridingBike || p.kind !== 2) return
    if (!Number.isFinite(p.y)) p.y = 0
    if (!Number.isFinite(p.shadowY)) p.shadowY = p.y
    const bike = parkedBikes.find((b) => !b.taken)
    if (!bike) return
    bike.taken = true
    p.bikePaint = bike.paint
    p.mount = 'bike'
    ridingBike = bike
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
    attachRiderBike(p)
    if (p.kind === 2) p.mount ||= 'bike'
    pitch = -0.08
    first = true
    fast = false
    elapsed = 0
    rest(p)
    resetMotion(p)
    if (p.kind !== 2) platforms.init(p)
    p.style = 'brisk'
    if (p.kind === 2) {
      p.bikeJumpMode = false
      p.bikeTrick = false
    }
    camera.reset()
    menu.update(p.style, '', p.kind === 2)
    $('choose').hidden = true
    $('walkUI').hidden = false
    $('who').textContent = '同学 ' + number(p)
    $('walkHint').hidden = false
    touchJump = matchMedia('(pointer:coarse)').matches || innerWidth <= 800
    normalHint = $('walkHint').textContent =
      touchJump
        ? p.kind === 2
          ? '摇杆骑行 · F 下车'
          : '摇杆移动 · 拖动转向'
        : p.kind === 2
          ? 'W 前进 · A/D 转向 · Shift 加速 · 空格 翘头 · 1 跳跃模式 · F 下车'
          : '空格二段跳 · G 调跳高 · V 跑步 · C 切视角 · L 隐藏鼠标'
    updateButtons()
    resumeLookLock()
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
    if (cursorHidden) ensureLookLock()
    const mouse = e.pointerType === 'mouse'
    if (mouse && e.altKey) return
    if (e.button === 2 && person.kind !== 2) {
      if (person.odm?.equipped) {
        e.preventDefault()
        fireOdm()
        return
      }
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
    if (state !== 'walk' || menu.open) return
    if (e.pointerType === 'mouse') {
      // 指针锁定时事件也会发给 layer，右键按下后无需依赖兼容鼠标事件。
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
          if (!keyGuard) fight.input('guard', false)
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
    if (p.swimming || fight.blocked || p.act || ctrlHeld() || shiftHeld()) return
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
  function toggleBikeJumpMode() {
    if (state !== 'walk' || person?.kind !== 2) return false
    person.bikeJumpMode = !person.bikeJumpMode
    const tip = $('bikeModeTip')
    if (tip) {
      const mode = person.bikeJumpMode ? 'jump' : 'wheelie'
      tip.dataset.mode = mode
      tip.textContent = person.bikeJumpMode ? '跳跃模式 · 按 1 切翘头' : '翘头模式 · 按 1 切跳跃'
    }
    $('walkHint').textContent = person.bikeJumpMode
      ? 'W 前进 · A/D 转向 · Shift 加速 · 空格 跳跃 · 1 翘头模式 · F 下车'
      : 'W 前进 · A/D 转向 · Shift 加速 · 空格 翘头 · 1 跳跃模式 · F 下车'
    elapsed = 0
    return true
  }
  function tryBikeJump() {
    const p = person
    if (
      state !== 'walk' ||
      !p ||
      p.kind !== 2 ||
      !p.bikeJumpMode ||
      p.airborne ||
      p.swimming ||
      (!ridingBike && !ridingSwan)
    )
      return false
    if (!platforms.jump(p, menu.bikeJumpHeight)) return false
    p.bikeTrick = true
    p.bikeJumpSerial = (p.bikeJumpSerial || 0) + 1
    p.bikeJumpDir = p.bikeJumpSerial % 2 ? 1 : -1
    wheelie = wheelieVel = 0
    p.wheelie = 0
    elapsed = 0
    return true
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
        if (k.startsWith('Shift') && !person.swimming) startSlide(person)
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
    if (k === 'KeyO') {
      if (!e.repeat) pick()
      return
    }
    if (state !== 'walk') return
    if (k === 'KeyZ' && person.kind !== 2 && !person.swimming && !menu.open) {
      e.preventDefault()
      if (e.repeat) return
      if (person.odm?.equipped) fireOdm()
      else {
        keyGuard = true
        fight.input('guard', true)
      }
      return
    }
    if (k === 'Digit1' && person.kind === 2) {
      e.preventDefault()
      if (!e.repeat) toggleBikeJumpMode()
      return
    }
    if (k === 'KeyR') {
      if (!e.repeat) toggleOdm()
      return
    }
    if (k === 'KeyF') {
      if (!e.repeat) toggleBike()
      return
    }
    if (k === 'Space' && person.kind === 2) {
      if (e.target.nodeName === 'BUTTON' && e.target.matches(':focus-visible') && menu.open) return
      e.preventDefault()
      if (!e.repeat && person.bikeJumpMode) {
        tryBikeJump()
        return
      }
      if (person.bikeJumpMode) return
      keys.add(k)
      return
    }
    if (k === 'Space' && person.swimming) {
      if (e.target.nodeName === 'BUTTON' && e.target.matches(':focus-visible') && menu.open) return
      e.preventDefault()
      keys.add(k)
      return
    }
    if (person.kind !== 2 && !person.swimming && (k === 'KeyE' || k === 'KeyQ')) {
      e.preventDefault()
      if (!e.repeat) fight.input(k === 'KeyE' ? 'kick' : 'dodge')
      return
    }
    if (k === 'KeyG' && !e.repeat && !person.slide && !fight.busy && !person.swimming) {
      unlock()
      menu.toggle()
      if (!menu.open) ensureLookLock()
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
  function clearAtHeight(X, Z, y) {
    if (!(X > 37 && X < 778 && Z > 130 && Z < 1362)) return false
    if (Math.abs(land.surfaces.support(X, Z, y + 0.31, 0.185) - y) > 0.12) return false
    if (land.surface(X, Z, y).water) return false
    if (land.surfaces.solid(X, Z, y + 0.12, y + 1.6, 0.185)) return false
    return land.surfaces.ceiling(X, Z, y + 0.05, 0.185) >= y + 1.9
  }
  function advance(p, dx, dz) {
    // 玩家无论是步行还是骑车都走同一套表面/重力状态机；这样骑出屋檐会进入下落，而不是悬崖边急停。
    if (p === person) {
      platforms.advance(p, dx, dz)
      return
    }
    const nx = p.x + dx,
      nz = p.z + dz,
      y = p.y || 0
    const canGo = (y ? clearAtHeight : clear)(nx, nz, y)
    if (canGo) {
      p.x = nx
      p.z = nz
    } else if (dx && (y ? clearAtHeight(nx, p.z, y) : clear(nx, p.z))) p.x = nx
    else if (dz && (y ? clearAtHeight(p.x, nz, y) : clear(p.x, nz))) p.z = nz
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
      if (
        p.waterHit ||
        ((p.y || 0) <= WATER_LEVEL + 0.06 && land.water.depth(p.x, p.z) > 0.015)
      ) {
        p.waterHit = false
        startSwimming(p)
        return
      }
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
      if ((p.y || 0) <= WATER_LEVEL + 0.06 && land.water.depth(p.x, p.z) > 0.015) {
        startSwimming(p)
        return
      }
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
  function tryShoreExit(p, nx, nz) {
    if (p.submerged || p.swimDepth > SWIM_UP + 0.25) return false
    if (!(nx > 37 && nx < 778 && nz > 130 && nz < 1362)) return false
    if (land.water.depth(nx, nz) > 0.02) return false
    const y = land.surfaces.support(nx, nz, WATER_LEVEL + 0.82, 0.185)
    if (y > WATER_LEVEL + 0.86) return false
    if (land.surfaces.solid(nx, nz, y, y + 1.9, 0.185)) return false
    if (land.surfaces.ceiling(nx, nz, y + 0.05, 0.185) < y + 1.9) return false
    p.x = nx
    p.z = nz
    p.y = y
    leaveSwimming(p, false)
    platforms.init(p)
    fast = false
    elapsed = 0
    normalHint = touchJump
      ? '摇杆移动 · 拖动转向'
      : '按 F 骑走滴滴青桔 · 空格二段跳 · G 调跳高 · C 切视角'
    layer.classList.remove('swimming', 'underwater')
    camera.reset()
    menu.update(p.style, '', false)
    updateButtons()
    fight.select(p, yaw)
    return true
  }
  function swimMove(p, dt, forward, side, shift) {
    if (!(dt > 0)) return
    const stroke = clamp(p.swimStroke || 0, 0, SWIM_LABELS.length - 1)
    const input = hypot(forward, side),
      f = input > 0.001 ? forward / input : 0,
      s = input > 0.001 ? side / input : 0
    const dirX = sin(yaw) * f - cos(yaw) * s,
      dirZ = cos(yaw) * f + sin(yaw) * s
    const speed = p.submerged ? SWIM_UNDER_SPEED : SWIM_SPEEDS[stroke]
    const targetX = dirX * speed,
      targetZ = dirZ * speed,
      smooth = 1 - Math.exp(-dt * (input > 0.001 ? 4.8 : 3.6))
    swimVX += (targetX - swimVX) * smooth
    swimVZ += (targetZ - swimVZ) * smooth

    // 水面泳姿按 Shift 下潜；潜到一定深度自动变成潜水。潜水时松开为中性浮力，
    // 按空格上浮，回到接近水面时自动变回原来的水面泳姿。
    let depth = p.swimDepth || 0
    const wantsUp = keys.has('Space')
    p.swimVertical = Number(shift) - Number(wantsUp)
    if (!p.submerged) {
      if (shift) depth += SWIM_DIVE_SPEED * dt
      else depth = max(0, depth - 3.0 * dt)
      if (depth >= SWIM_DOWN) p.submerged = true
    } else {
      if (shift) depth += SWIM_DIVE_SPEED * dt
      else if (wantsUp) depth -= SWIM_RISE_SPEED * dt
      if (depth <= SWIM_UP) p.submerged = false
    }
    const clampDepth = () => {
      depth = clamp(depth, 0, max(0, land.water.depth(p.x, p.z) - 0.38))
      if (p.submerged && depth <= SWIM_UP) p.submerged = false
      p.swimDepth = depth
      p.y = WATER_LEVEL - depth
    }
    clampDepth()

    const X = p.x,
      Z = p.z,
      speedNow = hypot(swimVX, swimVZ),
      steps = max(1, Math.ceil((speedNow * dt) / 0.16))
    for (let j = 0; j < steps; j++) {
      const nx = p.x + (swimVX * dt) / steps,
        nz = p.z + (swimVZ * dt) / steps
      if (land.water.depth(nx, nz) > 0.02) {
        p.x = nx
        p.z = nz
      } else if (!tryShoreExit(p, nx, nz)) {
        swimVX = swimVZ = 0
        break
      } else return
    }
    clampDepth()
    velocity = hypot(p.x - X, p.z - Z) / max(0.001, dt)
    if (speedNow > 0.14) {
      const want = Math.atan2(swimVX, swimVZ),
        delta = Math.atan2(sin(want - p.a), cos(want - p.a))
      p.a += delta * (1 - Math.exp(-8.5 * dt))
    }
    p.swimTime = (p.swimTime || 0) + dt
    p.swimPhase =
      (p.swimPhase || 0) +
      dt *
        (p.submerged
          ? 2.4 + velocity * 0.85
          : stroke === 0
            ? 2.0 + velocity * 1.2
            : stroke === 1
              ? 2.4 + velocity * 0.85
              : 2.2 + velocity * 1.05)
    p.swimEffort += clamp((speedNow > 0.3 ? 1 : 0.28) - p.swimEffort, -dt * 4, dt * 4)
  }
  // 黑天鹅坐骑：水面用脚蹼划行，划到浅滩会自动踩上陆地；走上岸后两条腿迈步；
  // 跳起来后整只鹅离地并展开翅膀。所有高度都沿用现有平台碰撞，所以屋顶和斜坡也能正常落脚。
  function gooseMove(p, dt, forward, shift, dx, dz) {
    if (!(dt > 0)) return
    const X = p.x,
      Z = p.z
    let env = p.airborne ? 'air' : land.water.depth(p.x, p.z) > 0.02 ? 'water' : 'land'
    const speedFactor = env === 'water' ? 0.62 : env === 'air' ? 0.9 : 1,
      fdx = dx * speedFactor,
      fdz = dz * speedFactor
    if (p.airborne) {
      if (env === 'air' && land.water.depth(p.x, p.z) > 0.02) {
        const oldVy = p.vy
        p.airTime = (p.airTime || 0) + dt
        p.actTime = (p.actTime || 0) + dt
        p.fade = min(1, (p.fade || 0) + dt * 12)
        p.vy -= 18 * dt
        let next = p.y + (oldVy + p.vy) * 0.5 * dt
        p.shadowY = 0
        if (p.vy <= 0 && next <= 0) {
          p.y = 0
          p.vy = 0
          p.airborne = false
          p.jumpCount = 0
          p.landTime = 0
          p.landStrength = clamp(abs(oldVy) / 11, 0.22, 0.9)
          p.act = ''
          p.fade = p.actTime = 0
        } else p.y = next
      } else {
        platforms.vertical(p, dt)
        if (p.waterHit) p.waterHit = false
      }
    } else if (env === 'land' || env === 'water') {
      if (env === 'land') platforms.vertical(p, dt)
      else if (p.y !== 0) p.y += (0 - p.y) * min(1, dt * 6)
    }
    env = p.airborne ? 'air' : land.water.depth(p.x, p.z) > 0.02 ? 'water' : 'land'
    if (env === 'water' && !p.airborne) {
      p.y = p.y === 0 ? 0 : p.y + (0 - p.y) * min(1, dt * 6)
      p.shadowY = 0
    }
    const distance = hypot(fdx, fdz) * dt,
      steps = max(1, Math.ceil(distance / 0.16))
    if (p.airborne) {
      for (let j = 0; j < steps; j++) advance(p, (fdx * dt) / steps, (fdz * dt) / steps)
    } else if (env === 'water') {
      for (let j = 0; j < steps; j++) {
        const nx = p.x + (fdx * dt) / steps,
          nz = p.z + (fdz * dt) / steps
        if (land.water.depth(nx, nz) > 0.02) {
          p.x = nx
          p.z = nz
          continue
        }
        // 到浅滩了：直接登岸，不把人瞬移回别的岸边。
        const y = land.surfaces.support(nx, nz, WATER_LEVEL + 0.86, 0.185)
        if (
          y <= WATER_LEVEL + 0.9 &&
          !land.surfaces.solid(nx, nz, y, y + 1.9, 0.185) &&
          land.surfaces.ceiling(nx, nz, y + 0.05, 0.185) >= y + 1.9
        ) {
          p.x = nx
          p.z = nz
          p.y = y
          p.airborne = false
          p.vy = p.jumpCount = 0
          p.act = ''
          p.fade = p.actTime = 0
          p.landTime = 0
          p.landStrength = 0.28
          p.shadowY = y
          env = 'land'
          break
        }
        break
      }
    } else {
      for (let j = 0; j < steps; j++) {
        advance(p, (fdx * dt) / steps, (fdz * dt) / steps)
        if (land.water.depth(p.x, p.z) > 0.02 && p.y <= WATER_LEVEL + 0.9) {
          p.airborne = false
          p.vy = p.jumpCount = 0
          p.act = ''
          p.fade = p.actTime = 0
          p.landTime = 0
          p.y = 0
          p.shadowY = 0
          env = 'water'
          break
        }
        if (p.airborne) {
          env = 'air'
          break
        }
      }
    }
    if (!p.airborne) {
      const wet = land.water.depth(p.x, p.z) > 0.02
      env = wet ? 'water' : 'land'
      if (wet) p.shadowY = 0
      else if (!Number.isFinite(p.shadowY)) p.shadowY = p.y
    } else env = 'air'
    p.gooseEnv = env
    velocity = hypot(p.x - X, p.z - Z) / max(0.001, dt)
    p.gooseSpeed = velocity
    p.gooseMoving = velocity > 0.06
    p.a = yaw
    if (p.airborne) p.phase += dt * (6.2 + min(4, velocity * 0.12))
    else if (env === 'water') p.phase += dt * (2.4 + min(6, velocity * 0.45))
    else p.phase += p.gooseMoving ? (hypot(p.x - X, p.z - Z) * 1.8) : dt * 0.85
    if (!p.airborne) p.bikeTrick = false
    // 水面/空中不做自行车撞人判定（和游泳一样省掉战斗扫描），只在陆地上让鹅撞人。
    if (env === 'land') fight.update(dt, X, Z)
    // 翘头沿用单车的欠阻尼弹簧，但鹅的脖子和翅膀会有更大的余摆。
    const targetWheelie = !p.airborne && !p.bikeJumpMode && keys.has('Space') && forward >= 0 ? WHEELIE_ANGLE : 0
    const wSteps = max(1, Math.ceil(dt / 0.016)),
      wTick = dt / wSteps
    for (let wi = 0; wi < wSteps; wi++) {
      const omega = targetWheelie ? 10.5 : 12.4,
        zeta = targetWheelie ? 0.78 : 0.88,
        accel = (targetWheelie - wheelie) * omega * omega - 2 * zeta * omega * wheelieVel
      wheelieVel += accel * wTick
      wheelie += wheelieVel * wTick
    }
    if (wheelie < 0) {
      wheelie = 0
      if (wheelieVel < 0) wheelieVel = 0
    } else if (wheelie > WHEELIE_ANGLE * 1.1) {
      wheelie = WHEELIE_ANGLE * 1.1
      if (wheelieVel > 0) wheelieVel = 0
    }
    p.wheelie = wheelie
    if (ridingSwan) {
      ridingSwan.x = p.x
      ridingSwan.z = p.z
      ridingSwan.y = p.y
      ridingSwan.a = p.a
      ridingSwan.env = p.gooseEnv
      ridingSwan.phase = p.phase
      ridingSwan.gooseSpeed = velocity
      ridingSwan.gooseMoving = p.gooseMoving
    }
  }
  function move(dt) {
    const p = person
    if (p.odm?.equipped) {
      odm.update(p, dt, odmView())
      // 到墙后不硬停：把收束末端的切向余势交给普通空中物理继续滑行。
      const fling = p.odm.fling
      if (fling) {
        p.odm.fling = null
        vx = fling.x
        vz = fling.z
        if (p.airborne) p.vy = fling.y
      }
    }
    const odmBusy =
      !!p.odm?.equipped &&
      (p.odm.mode === 'reel' || p.odm.mode === 'reelTarget' || p.odm.mode === 'cling')
    const bike = p.kind === 2,
      goose = bike && p.mount === 'swan',
      swimming = !!p.swimming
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
    const style = bike ? p.style : swimming ? 'brisk' : shift ? 'crouch' : ctrl ? 'quiet' : p.style
    chainWindow = max(0, chainWindow - dt)
    const sprint = bike ? fast || shift : !swimming && fast && !shift && !ctrl
    const held = !bike && !swimming && gesture(p, dt, hypot(side, forward) > 0.08)
    const crouching = (style === 'crouch' || p.slide?.time < 0.58) && !sprint && !p.act
    const quiet = style === 'quiet' && !p.act
    p.low += clamp(Number(crouching) - p.low, -dt * 3.4, dt * 3.4)
    p.quiet += clamp(Number(quiet) - p.quiet, -dt * 5, dt * 5)
    const rate = held
      ? 0
      : (bike
          ? Math.min(1000, menu.bikeSpeed * (sprint ? 1.8 : 1))
          : sprint
            ? menu.runSpeed
            : speeds[style]) /
        max(1, hypot(side, forward))
    const oldX = p.x,
      oldZ = p.z
    const dx = (sin(yaw) * forward - cos(yaw) * side) * rate
    const dz = (cos(yaw) * forward + sin(yaw) * side) * rate
    if (odmBusy) {
      velocity = vx = vz = 0
      p.act = ''
      p.low = p.quiet = 0
      p.slide = null
    } else if (swimming) {
      swimMove(p, dt, forward, side, shift)
    } else if (bike) {
      if (goose) {
        gooseMove(p, dt, forward, shift, dx, dz)
      } else {
      if (dt > 0) {
        // 骑出屋檐后让整组单车和骑手受重力；落地时 platformMotion 会给出落地参数。
        platforms.vertical(p, dt)
        if (p.waterHit) {
          p.waterHit = false
          dismountBike()
          return
        }
        if (!p.airborne) p.bikeTrick = false
      }
      const steps = max(1, Math.ceil((hypot(dx, dz) * dt) / 0.21)),
        X = p.x,
        Z = p.z
      for (let j = 0; j < steps; j++) advance(p, (dx * dt) / steps, (dz * dt) / steps)
      const dist = hypot(p.x - X, p.z - Z)
      velocity = dist / max(0.001, dt)
      p.a = yaw
      if (!p.airborne) p.phase += dist * 1.25 * (forward < 0 ? -1 : 1)
      if (dt > 0) fight.update(dt, oldX, oldZ)
      // 翘头：按住空格时用欠阻尼弹簧把前轮柔和地抬到平衡点；松开后自然落回。
      const targetWheelie =
        !p.airborne && !p.bikeJumpMode && keys.has('Space') && forward >= 0 ? WHEELIE_ANGLE : 0
      const wSteps = max(1, Math.ceil(dt / 0.016)),
        wTick = dt / wSteps
      for (let wi = 0; wi < wSteps; wi++) {
        const omega = targetWheelie ? 10.5 : 13,
          zeta = targetWheelie ? 0.84 : 0.9,
          accel = (targetWheelie - wheelie) * omega * omega - 2 * zeta * omega * wheelieVel
        wheelieVel += accel * wTick
        wheelie += wheelieVel * wTick
      }
      if (wheelie < 0) {
        wheelie = 0
        if (wheelieVel < 0) wheelieVel = 0
      } else if (wheelie > WHEELIE_ANGLE * 1.08) {
        wheelie = WHEELIE_ANGLE * 1.08
        if (wheelieVel > 0) wheelieVel = 0
      }
      p.wheelie = wheelie
      }
    } else if (dt > 0) {
      const drive = fight.drive(dx, dz, yaw)
      stride(p, dt, drive ? drive[0] : dx, drive ? drive[1] : dz)
      if (!p.swimming) {
        const actionBefore = p.act
        fight.update(dt, oldX, oldZ)
        if (actionBefore && !p.act) menu.update(p.style, '', false)
        makeRoom(p, dt)
      }
    }
    p.gaitSpeed += clamp(velocity - p.gaitSpeed, -dt * 15, dt * 15)
    elapsed += dt
    if (odmNoticeTime > 0) {
      odmNoticeTime -= dt
      if (odmNoticeTime <= 0) odmNotice = ''
    }
    const air = !!p.airborne
    const nearbyBike =
      !air && !bike && !p.swimming ? nearestParkedBike(p.x, p.z, p.y || 0) : null
    const nearbySwan = !air && !bike ? nearestRideableSwan(p) : null
    const bikeHint =
      bike && (ridingBike || ridingSwan)
        ? touchJump
          ? goose
            ? '摇杆骑鹅 · F 下车'
            : '摇杆骑行 · F 下车'
          : p.bikeJumpMode
            ? 'W 前进 · A/D 转向 · Shift 加速 · 空格 跳跃 · 1 翘头模式 · F 下车'
            : goose
              ? 'W 前进 · A/D 转向 · Shift 加速 · 空格 翘头 · 1 振翅跳跃 · F 下车'
              : 'W 前进 · A/D 转向 · Shift 加速 · 空格 翘头 · 1 跳跃模式 · F 下车'
        : nearbyBike
          ? '按 F 骑走滴滴青桔'
          : nearbySwan
            ? '按 F 骑走黑天鹅'
            : ''
    const swimHint = p.swimming
      ? p.submerged
        ? 'WASD 潜游 · Shift 下潜 · 空格 上浮 · V 换泳姿'
        : SWIM_LABELS[p.swimStroke || 0] + ' · WASD 游动 · V 换泳姿 · Shift 下潜 · 空格 上浮'
      : ''
    const odmHint = p.odm?.equipped ? odm.hint(p) : ''
    const airText = bike
      ? (goose ? '天鹅展翅 ' : '单车腾空 ') +
        Math.max(0, p.y - (p.shadowY || 0)).toFixed(1) +
        ' m · 落地继续' +
        (goose ? '骑鹅' : '骑行') +
        ' · F 空中下车'
      : '高度 ' +
        p.y.toFixed(1) +
        ' m' +
        (p.jumpCount < 2 ? (touchJump ? ' · 再点跳跃' : ' · 空格二段跳') : '')
    const heightText =
      odmHint ||
      odmNotice ||
      (air ? airText : bikeHint || swimHint || normalHint)
    if ($('walkHint').textContent !== heightText) $('walkHint').textContent = heightText
    $('walkHint').hidden =
      menu.open ||
      (!air && !bikeHint && !swimHint && !odmHint && !odmNotice && (elapsed > 7 || !!p.act || !!p.slide || fight.busy))
    let text =
      (first ? '第一人称' : '第三人称') +
      ' · ' +
      (air
        ? p.jumpCount === 2
          ? '二段跳'
          : p.jumpCount === 0
            ? '下落'
            : '跳跃'
        : p.swimming
          ? p.submerged
            ? '潜水'
            : SWIM_LABELS[p.swimStroke || 0]
          : p.slide
          ? '滑铲'
          : bike && wheelie > 0.08
            ? '翘头'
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
    const odmLabel = p.odm?.equipped ? odm.label(p) : ''
    if (odmLabel) text = (first ? '第一人称' : '第三人称') + ' · ' + odmLabel
    else if (bike && air)
      text =
        (first ? '第一人称' : '第三人称') +
        ' · ' +
        (goose
          ? p.bikeTrick
            ? p.bikeJumpDir > 0
              ? '天鹅后空翻'
              : '天鹅前空翻'
            : '天鹅展翅'
          : p.bikeTrick
            ? p.bikeJumpDir > 0
              ? '单车后空翻'
              : '单车前空翻'
            : '单车腾空')
    else if (goose)
      text =
        (first ? '第一人称' : '第三人称') +
        ' · ' +
        (wheelie > 0.08 ? '翘头' : p.gooseEnv === 'water' ? '踏浪骑鹅' : '骑鹅漫步')
    if ($('action').textContent !== text) $('action').textContent = text
    if (bike) {
      const tip = $('bikeModeTip')
      if (tip) {
        const mode = p.bikeJumpMode ? 'jump' : 'wheelie'
        if (tip.dataset.mode !== mode) tip.dataset.mode = mode
        const state = p.bikeJumpMode ? '跳跃模式 · 按 1 切翘头' : '翘头模式 · 按 1 切跳跃'
        if (tip.textContent !== state) tip.textContent = state
      }
    }
    syncOdmHud(p)
  }
  function frame(dt, refresh, realDt = dt) {
    if (state === 'choose' && !dirty && !refresh) return false
    if (state === 'walk') {
      readLook(realDt)
      move(dt)
      chased = camera.follow(person, realDt, first, yaw, pitch)
      if (!person.swimming) fight.draw(dt)
    }
    layer.classList.toggle(
      'underwater',
      state === 'walk' && !!person?.swimming && cam.position.y < WATER_LEVEL - 0.02,
    )
    dirty = false
    return true
  }
  function teleportTo(tx, tz, name = '') {
    if (state !== 'walk' || !person) return false
    const map = land.surfaces
    const stand = (sx, sz) => {
      if (!(sx > 37 && sx < 778 && sz > 130 && sz < 1362)) return null
      const y = map.support(sx, sz, 0.31, 0.185)
      if (land.surface(sx, sz, y).water) return null
      if (map.solid(sx, sz, y, y + 1.9, 0.185)) return null
      if (map.ceiling(sx, sz, y + 0.05, 0.185) < y + 1.9) return null
      return { x: sx, y, z: sz }
    }
    let spot = stand(tx, tz)
    // 地图坐标有时落在地标中心或屋顶。向外找最近的可站立地面，保持角色状态不变。
    for (let r = 2; !spot && r <= 110; r += 2) {
      const steps = Math.ceil((PI * 2 * r) / 2.2)
      for (let k = 0; k < steps; k++) {
        const a = (k / steps) * PI * 2
        spot = stand(tx + sin(a) * r, tz + cos(a) * r)
        if (spot) break
      }
    }
    if (!spot) return false
    const p = person
    const oldYaw = yaw
    release()
    fight.reset()
    resetMotion(p)
    p.avoid = p.rejoin = null
    p.x = spot.x
    p.z = spot.z
    p.y = 0
    if (p.kind !== 2) platforms.init(p)
    else p.y = p.shadowY = spot.y
    const dx = tx - p.x,
      dz = tz - p.z
    yaw = dx * dx + dz * dz > 0.01 ? Math.atan2(dx, dz) : oldYaw
    p.a = yaw
    rest(p)
    pendingYaw = pendingPitch = 0
    pitch = -0.08
    elapsed = 0
    normalHint = '已抵达 · ' + name
    camera.reset()
    menu.close()
    menu.update(p.style, '', p.kind === 2)
    updateButtons()
    fight.select(p, yaw)
    return true
  }

  function mountBike(bike) {
    if (state !== 'walk' || !person || person.kind === 2) return false
    const p = person
    if (p.odm?.equipped) {
      odm.cancel(p, { dropIt: true, restore: true })
      p.odm = null
    }
    release()
    fight.reset()
    resetMotion(p)
    p.kind = 2
    p.mount = 'bike'
    p.gooseEnv = null
    p.gooseSpeed = 0
    p.gooseMoving = false
    p.bikeJumpMode = false
    p.bikeTrick = false
    p.y = bike.y || 0
    p.a = Math.atan2(sin(bike.a), cos(bike.a))
    yaw = p.a
    p.phase = bike.phase || 0
    p.run = 0
    p.step = 0
    p.weight = 1
    p.low = p.quiet = p.gaitSpeed = 0
    p.airborne = false
    p.slide = null
    p.avoid = p.rejoin = null
    p.shadowY = p.y
    ridingBike = bike
    bike.taken = true
    p.bikePaint = bike.paint
    first = false
    fast = false
    velocity = vx = vz = 0
    pendingYaw = pendingPitch = 0
    pitch = -0.08
    camera.reset()
    menu.close()
    menu.setMount('bike')
    menu.update(p.style, '', true)
    updateButtons()
    fight.select(p, yaw)
    elapsed = 0
    normalHint = touchJump
      ? '摇杆骑行 · F 下车'
      : 'W 前进 · A/D 转向 · Shift 加速 · 空格 翘头 · 1 跳跃模式 · F 下车'
    return true
  }

  function mountSwan(swan) {
    if (state !== 'walk' || !person || person.kind === 2 || !swan || swan.state === 'ridden' || swan.state === 'falling')
      return false
    const p = person
    if (p.odm?.equipped) {
      odm.cancel(p, { dropIt: true, restore: true })
      p.odm = null
    }
    if (p.swimming) leaveSwimming(p, false)
    release()
    fight.reset()
    resetMotion(p)
    p.kind = 2
    p.mount = 'swan'
    p.bikeJumpMode = false
    p.bikeTrick = false
    p.x = swan.x
    p.z = swan.z
    p.y = swan.y || 0
    p.a = Math.atan2(sin(swan.a), cos(swan.a))
    yaw = p.a
    p.travelYaw = p.a
    p.phase = swan.phase || 0
    p.run = p.step = 0
    p.weight = 1
    p.low = p.quiet = p.gaitSpeed = 0
    p.wheelie = 0
    p.airborne = false
    p.vy = p.jumpCount = 0
    p.airTime = p.airDuration = p.landStrength = 0
    p.slide = null
    p.avoid = p.rejoin = null
    p.shadowY = p.y
    p.gooseEnv = land.water.depth(p.x, p.z) > 0.02 ? 'water' : 'land'
    p.gooseSpeed = 0
    p.gooseMoving = false
    ridingSwan = swan
    swan.state = 'ridden'
    swan.env = p.gooseEnv
    swan.wheelie = 0
    first = false
    fast = false
    velocity = vx = vz = 0
    pendingYaw = pendingPitch = 0
    pitch = -0.08
    camera.reset()
    menu.close()
    menu.setMount('swan')
    menu.update(p.style, '', true)
    updateButtons()
    fight.select(p, yaw)
    elapsed = 0
    normalHint = touchJump
      ? '摇杆骑鹅 · F 下车'
      : 'W 前进 · A/D 转向 · Shift 加速 · 空格 翘头 · 1 振翅跳跃 · F 下车'
    return true
  }

  function dismountBike() {
    if (state !== 'walk' || !person || !ridingBike || person.kind !== 2) return false
    const p = person,
      bike = ridingBike,
      wasAir = !!p.airborne,
      keepVy = p.vy || 0,
      keepAirDuration = p.airDuration || 0,
      keepShadow = p.shadowY
    release()
    fight.reset()
    if (wasAir) p.airborne = false
    resetMotion(p)
    p.kind = 0
    p.mount = null
    p.style = 'brisk'
    p.bikeJumpMode = false
    p.bikeTrick = false
    p.low = p.quiet = p.gaitSpeed = 0
    p.slide = null
    p.avoid = p.rejoin = null
    if (wasAir) {
      // 空中下车：不把人物 restore 回起跳点，保留离车瞬间的高度、竖直速度和水平余速。
      p.airborne = true
      p.vy = keepVy
      p.jumpCount = 0
      p.airTime = 0
      p.airDuration = keepAirDuration || 0.72
      p.act = 'jump'
      p.actTime = 0
      p.fade = 1
      p.landTime = 0
      p.landStrength = 0
      p.shadowY = keepShadow
    } else {
      p.airborne = false
      p.vy = p.jumpCount = 0
      p.airTime = p.airDuration = 0
      p.landTime = 0
      p.landStrength = 0
    }
    rideBike: {
      const fx = sin(p.a),
        fz = cos(p.a)
      const placeY = wasAir ? Math.max(0, keepShadow || 0) : p.y || 0
      bike.x = p.x
      bike.z = p.z
      bike.y = placeY
      bike.a = p.a
      for (const [ox, oz] of [
        [-fz * 0.62, fx * 0.62],
        [fz * 0.62, -fx * 0.62],
        [-fx * 0.9, -fz * 0.9],
      ]) {
        const bx = p.x + ox,
          bz = p.z + oz,
          by = placeY,
          y = land.surfaces.support(bx, bz, by + 0.31, 0.185)
        if (
          Math.abs(y - by) < 0.08 &&
          !land.surfaces.solid(bx, bz, y, y + 1.9, 0.185) &&
          !land.surface(bx, bz, y).water &&
          land.surfaces.ceiling(bx, bz, y + 0.05, 0.185) >= y + 1.9
        ) {
          bike.x = bx
          bike.z = bz
          break rideBike
        }
      }
    }
    bike.taken = false
    ridingBike = null
    if (!wasAir) platforms.init(p)
    rest(p)
    yaw = p.a
    fast = false
    pendingYaw = pendingPitch = 0
    pitch = -0.08
    camera.reset()
    menu.close()
    menu.setMount('bike')
    menu.update(p.style, '', false)
    updateButtons()
    fight.select(p, yaw)
    elapsed = 0
    normalHint = touchJump
      ? '摇杆移动 · 拖动转向'
      : wasAir
        ? '自由下落中 · 空格 可二段跳 · C 切视角'
        : '按 F 骑走滴滴青桔 · 空格二段跳 · G 调跳高 · C 切视角'
    return true
  }

  function dismountSwan() {
    if (state !== 'walk' || !person || !ridingSwan || person.kind !== 2) return false
    const p = person,
      swan = ridingSwan,
      wasAir = !!p.airborne,
      keepVy = p.vy || 0,
      keepAirDuration = p.airDuration || 0,
      keepShadow = p.shadowY,
      sx = p.x,
      sy = p.y,
      sz = p.z,
      sa = p.a,
      sphase = p.phase
    release()
    fight.reset()
    if (wasAir) p.airborne = false
    resetMotion(p)
    p.kind = 0
    p.mount = null
    p.gooseEnv = null
    p.gooseSpeed = 0
    p.gooseMoving = false
    p.style = 'brisk'
    p.bikeJumpMode = false
    p.bikeTrick = false
    p.wheelie = 0
    p.low = p.quiet = p.gaitSpeed = 0
    p.slide = null
    p.avoid = p.rejoin = null
    if (wasAir) {
      p.airborne = true
      p.vy = keepVy
      p.jumpCount = 0
      p.airTime = 0
      p.airDuration = keepAirDuration || 0.72
      p.act = 'jump'
      p.actTime = 0
      p.fade = 1
      p.landTime = 0
      p.landStrength = 0
      p.shadowY = keepShadow
    } else {
      p.airborne = false
      p.vy = p.jumpCount = 0
      p.airTime = p.airDuration = 0
      p.landTime = 0
      p.landStrength = 0
    }
    swan.x = sx
    swan.z = sz
    swan.y = sy
    swan.a = sa
    swan.phase = sphase
    swan.wheelie = 0
    swan.gooseSpeed = 0
    swan.gooseMoving = false
    if (wasAir) {
      swan.state = 'falling'
      swan.env = 'air'
      swan.vy = keepVy
    } else {
      const wet = land.water.depth(sx, sz) > 0.02
      swan.state = 'free'
      swan.env = wet ? 'water' : 'land'
      swan.vy = 0
      if (wet) swan.y = 0
    }
    ridingSwan = null
    if (!wasAir) {
      if (land.water.depth(p.x, p.z) > 0.02) startSwimming(p)
      else platforms.init(p)
    }
    rest(p)
    yaw = p.a
    fast = false
    pendingYaw = pendingPitch = 0
    pitch = -0.08
    camera.reset()
    menu.close()
    menu.setMount('bike')
    menu.update(p.style, '', false)
    updateButtons()
    fight.select(p, yaw)
    elapsed = 0
    normalHint = touchJump
      ? '摇杆移动 · 拖动转向'
      : wasAir
        ? '自由下落中 · 空格 可二段跳 · C 切视角'
        : '按 F 骑走黑天鹅 · 空格二段跳 · G 调跳高 · C 切视角'
    return true
  }

  function toggleBike() {
    if (state !== 'walk' || !person) return false
    if (person.kind === 2) return ridingBike ? dismountBike() : ridingSwan ? dismountSwan() : false
    if (person.swimming) {
      const swan = nearestRideableSwan(person, 3.1)
      if (swan) return mountSwan(swan)
      normalHint = '游近黑天鹅再按 F 骑上去'
      elapsed = 0
      return false
    }
    const bike = nearestParkedBike(person.x, person.z, person.y || 0)
    if (bike) return mountBike(bike)
    const swan = nearestRideableSwan(person)
    if (swan) return mountSwan(swan)
    normalHint = '走近路边的滴滴青桔或湖边的黑天鹅再按 F'
    elapsed = 0
    return false
  }
  return {
    scaleTime: fight.scaleTime,
    pick,
    exit,
    release,
    frame,
    key,
    project,
    teleportTo,
    toggleLock,
    ensureLookLock,
    suspendLookLock,
    resumeLookLock,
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
