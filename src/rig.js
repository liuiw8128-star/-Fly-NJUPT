// 动作片段只保存世界空间的骨骼方向。学生使用原有身高和四肢长度，支撑脚由 gait.js 校正。
import { Vector3, Quaternion, Euler } from '../vendor/three.js'
import clips from './motion-data.js'
import { ease } from './gait.js'
const { PI, sin, cos, min, max, abs } = Math
// 每帧包含根位置、髋/胸/头四元数，以及双侧的四段肢体方向和鞋子四元数。
const stride = 47
const vec = () => new Vector3(),
  quat = () => new Quaternion()
const right = new Vector3(1, 0, 0)
const tilt = new Euler(),
  footTilt = new Euler(0, 0, 0, 'YXZ'),
  airTilt = new Euler(0, 0, 0, 'ZXY')
const tmp = vec(),
  q = quat(),
  a = vec(),
  b = vec()
const frames = new Map()
const layer = () => new Float32Array(stride)
const base = layer(),
  motion = layer(),
  other = layer(),
  gesture = layer(),
  lowerBody = layer()
function read(out, key, phase, loop = true) {
  let data = frames.get(key)
  if (!data) {
    const raw = atob(clips[key][1])
    data = new Float32Array(raw.length / 2)
    for (let i = 0; i < data.length; i++) {
      const u = raw.charCodeAt(2 * i) | (raw.charCodeAt(2 * i + 1) << 8)
      data[i] = (u >= 32768 ? u - 65536 : u) / 16000
    }
    frames.set(key, data)
  }
  const end = data.length / stride - 1
  const f = (loop ? phase - Math.floor(phase) : min(1, max(0, phase))) * end
  const i = min(end - 1, Math.floor(f)),
    frac = f - i
  for (let k = 0; k < stride; k++) {
    const j = i * stride + k
    out[k] = data[j] + frac * (data[j + stride] - data[j])
  }
}
function mix(out, src, t) {
  for (let j = 0; j < stride; j++) out[j] += t * (src[j] - out[j])
}
// 跳跃高度由移动系统统一计算。这里仅改变关节、收腿幅度和落地时的屈膝量。
const jumps = new WeakMap()
const jumpKeys = ['height', 'hands', 'sway', 'left', 'right', 'spread', 'tilt', 'bend']
function jumpMotion(p) {
  const air = !!p.airborne
  const age = max(0, (air ? p.airTime : p.landTime) || 0)
  const duration = max(0.28, p.airDuration || 0.72)
  const count = p.jumpCount ?? 1
  const second = count > 1
  const phase = age / duration
  const drop = air && count === 0
  const fall = air ? ease(0.15, 6.5, -(p.vy || 0)) : 1
  const tuck = air && !drop ? ease(0.03, 0.34, phase) * (1 - ease(0.49, 0.96, phase)) : 0
  const push = air && !drop ? 1 - ease(0.05, 0.33, phase) : 0
  const impact = max(0, min(1, p.landStrength ?? 0.6))
  const sink = air ? 0 : ease(0, 0.095, age) * (1 - ease(0.11, 0.305, age))
  const drift = air ? fall * ease(0.15, 0.62, age) : 0
  const flutter = drift * sin(5.4 * age + p.id * 0.9)
  let state = jumps.get(p)
  const key = air ? count : -1
  if (!state || (air && (state.key < 0 || (key === state.key && age < state.age)))) {
    state = {
      key,
      lead: cos(p.phase) >= 0 ? 1 : -1,
      age,
      weight: 0,
      span: 0,
      frame: layer(),
      from: layer(),
      origin: {},
      pose: {},
    }
    jumps.set(p, state)
  }
  // 二段跳从空中上一帧继续蹬伸，换另一侧膝盖领跳。提前触地也从实姿收腿。
  if (state.key !== key) {
    Object.assign(state.origin, state.pose)
    state.from.set(state.frame)
    state.span = air ? min(0.115, duration * 0.21) : 0.094
    if (air) state.lead *= -1
    state.key = key
  }
  const lead = state.lead
  const blend = state.span ? ease(0, state.span, age) : 1
  const pose = state.pose
  state.age = age
  if (air) {
    read(gesture, 'up', 0.062 + 0.53 * ease(0, 0.86, phase))
    read(other, 'land', 0, false)
    mix(gesture, other, drop ? 1 : ease(0.55, 1, phase))
  } else read(gesture, 'land', 0.68 * ease(0, 0.32, age), false)
  // 保留原片段的上身节奏，压低夸张的外展，并让双臂随抬膝反摆。
  gesture[0] = 0.014 * lead * tuck + 0.015 * flutter
  gesture[2] = -0.012 - (0.026 + 0.04 * impact) * sink
  gesture[4] *= lead * 0.58
  gesture[7] = gesture[7] * 0.63 + 0.09 * tuck + 0.065 * sink * impact
  gesture[8] = gesture[8] * lead * 0.49 + 0.041 * flutter
  gesture[9] += 0.044 * flutter
  gesture[11] = gesture[11] * 0.53 + 0.05 * fall
  gesture[13] += 0.028 * flutter
  for (const s of [-1, 1]) {
    const i = s < 0 ? 15 : 31
    const swing = -s * lead * (tuck + push * 0.43)
    const wave = drift * sin(6.8 * age + s)
    a.fromArray(gesture, i)
      .lerp(
        tmp.set(
          s * (0.37 + 0.34 * fall + 0.11 * wave),
          -0.57 + 0.35 * swing + 0.21 * wave,
          0.73 * swing + 0.24 * sink,
        ),
        0.72,
      )
      .normalize()
      .toArray(gesture, i)
    b.fromArray(gesture, i + 3)
      .lerp(tmp.set(0.18 * s, -0.38 + 0.93 * swing - 0.26 * wave, 0.72 + 0.16 * sink), 0.7)
      .normalize()
      .toArray(gesture, i + 3)
  }
  const knee = (second ? 0.375 : 0.29) * tuck
  pose.height = 0.887 + 0.025 * push - 0.043 * tuck - sink * (0.076 + 0.192 * impact)
  pose.left = (lead > 0 ? knee : 0) + 0.025 * max(0, flutter)
  pose.right = (lead < 0 ? knee : 0) - 0.025 * min(0, flutter)
  pose.spread =
    lead * (0.085 + 0.095 * tuck + 0.029 * flutter) * (air ? 1 : 1 - ease(0.12, 0.32, age))
  pose.tilt = air ? 0.41 * push + 0.32 * tuck + 0.086 * fall : 0
  pose.bend = -0.105 * tuck - 0.038 * drift
  pose.hands = air
    ? (0.41 + 0.075 * flutter) * fall + (second ? 1 : 0.85) * (1 - fall) * (0.42 * push + tuck)
    : (0.36 + 0.41 * impact) * sink
  pose.sway = lead * (tuck + 0.36 * push) + 0.48 * flutter
  if (blend < 1) {
    mix(gesture, state.from, 1 - blend)
    for (const k of jumpKeys) pose[k] = state.origin[k] + (pose[k] - state.origin[k]) * blend
  }
  state.frame.set(gesture)
  const fade = p.fade ?? 1
  state.weight = air && second ? max(fade, state.weight) : fade
  return state
}
function overlay(p) {
  const t = p.actTime,
    stop = p.stopAge
  switch (p.act) {
    case 'wave': {
      gesture.set(base)
      const u = sin(t * 12) * 0.58
      // 右臂自然抬起，前臂绕肘摆动，保留原来的呼吸节奏。
      gesture.set([-0.86, 0.31, 0.38, sin(u), cos(u), 0.11], 15)
      gesture[11] += 0.035 * sin(6 * t)
      gesture[13] += 0.04
      break
    }
    case 'sit':
      if (stop >= 0 && !p.reverse) read(gesture, 'rise', stop / 0.88, false)
      else if (t < 0.9) read(gesture, 'down', 0.5 * ease(0.02, 0.9, t), false)
      else read(gesture, 'sit', (t - 0.9) / 4)
      break
    case 'cheer':
      read(gesture, 'cheer', t / 1.67, false)
      break
    case 'dance':
      read(gesture, 'dance', t / 1.1)
      break
    case 'talk':
      read(gesture, 'talk', t / 2.93)
      break
  }
}
function limb(side) {
  return {
    side,
    shoulder: vec(),
    elbow: vec(),
    hand: vec(),
    hip: vec(),
    knee: vec(),
    ankle: vec(),
    shoe: quat(),
  }
}
export function createRig() {
  return {
    root: vec(),
    pelvis: quat(),
    chest: quat(),
    face: quat(),
    head: vec(),
    limbs: [limb(-1), limb(1)],
  }
}
function shoeBottom(rot) {
  // 鞋底在俯仰和侧倾后的最低点。
  const { x, y, z, w } = rot
  const ux = 2 * (x * y + w * z),
    uy = 1 - 2 * (x * x + z * z),
    uz = 2 * (y * z - w * x)
  return -0.087 * uy + 0.057 * uz - 0.022 * Math.abs(uy) - Math.hypot(0.084 * ux, 0.153 * uz)
}
function locomotion(p, time) {
  const phase = p.phase / (2 * PI),
    speed = p.gaitSpeed ?? p.speed
  read(base, 'idle', time / 2.5 + p.id * 0.31)
  if (p.weight > 0) {
    read(motion, 'walk', phase)
    if (p.style === 'brisk') {
      read(other, 'formal', phase)
      mix(motion, other, 0.22 + 0.6 * (p.quiet || 0))
    }
    if (p.run > 0) {
      read(other, 'jog', phase)
      if (speed > 3.7) {
        read(gesture, 'sprint', phase)
        mix(other, gesture, ease(3.7, 5.3, speed))
      }
      mix(motion, other, p.run)
    }
    mix(base, motion, p.weight)
  }
  if (p.low) {
    read(motion, 'low', time / 2.93)
    read(other, 'creep', phase)
    mix(motion, other, p.weight)
    mix(base, motion, p.low)
  }
}
// 两套原始骨架的身材差异很大。以刺拳起式衔接各片段，单独校正支撑脚与重心。
const combat = { x: 0, z: 0, h: 0, heel: 0, lift: 0, extend: 0, seat: 0, drive: 0 }
function fightMotion({ name, t, side = 1, windup = 0, contact }, weight) {
  const f = combat
  read(gesture, 'jab', 0)
  f.x = 0.01
  f.z = 0.016
  f.h = 0.84
  f.heel = f.lift = f.extend = f.seat = f.drive = 0
  if (name === 'ready') {
    read(other, 'ready', t)
    const dip = max(0, 0.5 - other[1])
    mix(gesture, other, 0.09)
    f.h -= 0.4 * dip
    f.x += 0.015 * sin(2 * PI * t)
    gesture[7] += 0.25 * dip
  } else if (name === 'jab' || name === 'cross') {
    const cross = name === 'cross'
    // 先沉肩蓄力，脚跟、髋和肩依次发力。命中时短暂停留，再迅速回到护脸姿势。
    const hit = contact || (cross ? 0.32 : 0.26),
      load = hit * 0.24
    const side = cross ? -1 : 1
    const prep = max(windup, ease(0, load, t)) * (1 - ease(load, hit * 0.82, t))
    const recoil = ease(hit + 0.028, cross ? 0.79 : 0.7, t)
    const drive = ease(0, hit, t) * (1 - recoil)
    const turn = ease(0, hit * 0.89, t) * (1 - ease(hit + 0.045, 0.79, t))
    f.drive = drive
    // 原片段只用极短时间伸拳，再叠加一次缓动会跳过中间姿势。
    // 从拳架到命中只做一次插值，保留命中帧的方向和最大伸展。
    read(other, name, hit, false)
    const i = cross ? 15 : 31
    const guard = cross ? 31 : 15
    other[i] = -side * 0.076
    other[i + 1] = 0.215
    other[i + 2] = 0.974
    other[i + 3] = -side * 0.096
    other[i + 4] = 0.154
    other[i + 5] = 0.984
    a.fromArray(other, guard)
      .lerp(tmp.set(-side * 0.09, -0.67, 0.74), 0.85)
      .toArray(other, guard)
    b.set(side * 0.12, 0.87, 0.47).toArray(other, guard + 3)
    mix(gesture, other, drive)
    f.x += (cross ? 0.039 : -0.023) * drive + 0.016 * side * prep
    f.h -= (cross ? 0.038 : 0.022) * prep + 0.019 * drive
    f.z += (cross ? 0.185 : 0.112) * turn - (cross ? 0.042 : 0.022) * prep
    f.heel = (cross ? 0.77 : 0.29) * turn
    gesture[4] -= side * (0.098 * turn - 0.086 * prep)
    gesture[7] += (cross ? 0.14 : 0.11) * drive
    gesture[8] -= side * ((cross ? 0.14 : 0.038) * drive - 0.095 * prep)
    gesture[i + 2] -= (cross ? 0.26 : 0.18) * prep
    gesture[i + 5] -= 0.085 * prep
    gesture[11] *= 1 - 0.83 * drive
  } else if (name === 'hook') {
    // 近身摆拳：先沉肩，再绕竖轴转髋，弯曲的前臂横向扫过后收回。
    const load = max(windup, ease(0, 0.16, t)) * (1 - ease(0.16, 0.33, t))
    const arc = ease(0.13, 0.4, t)
    const punch = ease(0.1, 0.31, t) * (1 - ease(0.43, 0.79, t))
    const turn = arc * (1 - ease(0.43, 0.92, t))
    f.h -= 0.085 * load + 0.022 * turn
    f.heel = 0.61 * turn
    f.z += 0.155 * turn - 0.034 * load
    f.x += 0.068 * load - 0.067 * turn
    gesture[4] += 0.15 * load - 0.26 * turn
    gesture[8] += 0.18 * load - 0.37 * turn
    gesture[7] += 0.09 * punch
    gesture[13] += 0.065 * load - 0.072 * turn
    a.fromArray(gesture, 31)
      .lerp(tmp.set(0.87 - 0.57 * arc, 0.22, 0.38 + 0.55 * arc), punch)
      .normalize()
      .toArray(gesture, 31)
    b.fromArray(gesture, 34)
      .lerp(tmp.set(-0.35 - 0.55 * arc, 0.13, 1 - 0.5 * arc), punch)
      .normalize()
      .toArray(gesture, 34)
    a.fromArray(gesture, 15)
      .lerp(tmp.set(0.13, -0.55, 0.8), punch)
      .normalize()
      .toArray(gesture, 15)
    b.fromArray(gesture, 18)
      .lerp(tmp.set(0.21, 0.9, 0.36), punch)
      .normalize()
      .toArray(gesture, 18)
  } else if (name === 'kick') {
    read(other, 'kick', t, false)
    const prep = max(windup, ease(0, 0.12, t)) * (1 - ease(0.12, 0.3, t))
    const lift = ease(0.085, 0.3, t) * (1 - ease(0.63, 0.95, t))
    const extend = ease(0.305, 0.42, t) * (1 - ease(0.47, 0.61, t))
    const tuck = lift * (1 - extend)
    mix(gesture, other, lift * 0.46)
    f.lift = lift
    f.extend = extend
    f.x += 0.11 * lift + 0.059 * prep
    f.z += 0.095 * lift + 0.053 * extend - 0.043 * prep
    f.h += 0.046 * lift - 0.075 * prep
    gesture[7] += 0.096 * prep - 0.128 * extend
    gesture[4] += 0.127 * extend
    gesture[8] -= 0.17 * prep
    gesture[11] -= 0.09 * lift
    // KayKit 原角色的腿很短。保留提膝和回收，在踢出时让小腿顺着大腿伸展。
    a.fromArray(other, 21)
      .lerp(tmp.set(-0.03, 0.42, 0.9), tuck * 0.65)
      .lerp(tmp.set(0.02, 0.4, 0.916), extend)
      .normalize()
      .toArray(gesture, 21)
    b.fromArray(other, 24)
      .lerp(tmp.set(-0.02, -0.985, -0.17), tuck * 0.76)
      .lerp(tmp.set(0.035, 0.185, 0.982), extend)
      .normalize()
      .toArray(gesture, 24)
  } else if (name === 'guard') {
    read(other, 'guard', t * 0.38, false)
    const hold = ease(0, 0.85, t)
    mix(gesture, other, hold * 0.62)
    f.h -= 0.065 * hold
    f.z -= 0.025 * hold
    // 将盾牌格挡改为徒手双臂护面。
    for (const s of [-1, 1]) {
      const i = s < 0 ? 15 : 31
      a.fromArray(gesture, i)
        .lerp(tmp.set(-0.25 * s, -0.48, 0.84), hold)
        .toArray(gesture, i)
      b.fromArray(gesture, i + 3)
        .lerp(tmp.set(-0.29 * s, 0.93, 0.23), hold)
        .toArray(gesture, i + 3)
    }
    gesture[11] += 0.075 * hold
  } else if (name === 'hurt' || name === 'stagger') {
    const strong = name === 'stagger'
    const pulse = ease(0, strong ? 0.155 : 0.19, t) * (1 - ease(0.21, 0.65, t))
    const sink = ease(0.08, 0.37, t) * (1 - ease(0.47, 1, t))
    read(other, name, max(0, (t - 0.09) / 0.91), false)
    mix(gesture, other, (pulse * 0.7 + sink * 0.26) * (strong ? 1 : 0.8))
    f.x += (strong ? 0.059 : -0.046) * pulse * side
    f.z -= (strong ? 0.184 : 0.094) * pulse + 0.063 * sink
    f.h -= (strong ? 0.066 : 0.023) * pulse + (strong ? 0.14 : 0.068) * sink
    gesture[7] += (strong ? 0.21 : 0.146) * sink - (strong ? 0.335 : 0.102) * pulse
    gesture[8] += (strong ? 0.23 : -0.13) * pulse * side
    gesture[11] += 0.11 * sink - 0.15 * pulse
    gesture[13] += (strong ? 0.23 : -0.14) * pulse * side
  } else if (name === 'dodge') {
    read(other, 'dodge', t, false)
    const duck = ease(0, 0.38, t) * (1 - ease(0.53, 1, t))
    const dir = side < 0 ? -1 : 1
    f.x += dir * 0.15 * duck
    f.h -= 0.16 * duck
    gesture[9] += (other[9] - 0.12) * dir * duck
    gesture[7] += 0.13 * duck
    gesture[13] -= 0.1 * dir * duck
  } else if (name === 'fall') {
    // 只取仰倒到落地的部分，保留双臂寻找平衡的动作，倒放时可借力起身。
    read(gesture, 'fall', t * 0.82, false)
    f.x = gesture[0]
    f.z = gesture[2] * 0.54
    const land = ease(0.24, 0.81, t)
    const bounce = 0.034 * sin(PI * ease(0.77, 1, t))
    f.h = 0.91 - 0.68 * land + bounce
    for (const s of [-1, 1]) {
      const i = s < 0 ? 15 : 31
      // 倒地时双膝仍略弯，双肘靠近地面，脊背与后脑留出支撑间隙。
      const reach = ease(0.22, 0.72, t)
      a.fromArray(gesture, i + 6)
        .lerp(tmp.set(s * 0.105, 0.25, 0.96), reach)
        .normalize()
        .toArray(gesture, i + 6)
      b.fromArray(gesture, i + 9)
        .lerp(tmp.set(s * 0.09, -0.48, 0.875), reach)
        .normalize()
        .toArray(gesture, i + 9)
      a.fromArray(gesture, i)
        .lerp(tmp.set(s * 0.67, -0.48, 0.55), land)
        .normalize()
        .toArray(gesture, i)
      b.fromArray(gesture, i + 3)
        .lerp(tmp.set(s * 0.36, -0.16, 0.92), land)
        .normalize()
        .toArray(gesture, i + 3)
    }
  } else if (name === 'down') {
    read(other, 'down', 0.52 * ease(0.03, 0.95, t), false)
    mix(gesture, other, ease(0, 0.42, t))
    f.seat = ease(0.47, 0.91, t)
    gesture[11] += 0.2 * f.seat
  }
  mix(base, gesture, weight)
}
// 同一个绘制骨架会依次借给附近的多名同学。连续动作只记录在对应人物名下，
// 保留实际显示的姿势，这样收拳途中被打断也能从当前姿势过渡。
const histories = new WeakMap()
const hitTimes = { jab: 0.26, cross: 0.32, hook: 0.36, kick: 0.42 }
const keys = ['x', 'z', 'h', 'heel', 'lift', 'extend']
const rotations = [3, 7, 11]
const directions = [15, 18, 31, 34]
const identity = quat(),
  target = quat()
function motionBlend(p, time) {
  const fight = p.fightPose
  if (!fight?.weight || fight.name === 'fall' || fight.name === 'down' || p.slide) {
    histories.delete(p)
    return null
  }
  const { name, t, duration } = fight
  const hit = fight.contact || hitTimes[name]
  let state = histories.get(p)
  if (!state || time < state.time || time - state.time > 0.19) {
    state = {
      time,
      name,
      t,
      last: layer(),
      from: layer(),
      recent: {},
      origin: {},
      start: time,
      span: 0,
      blend: 1,
      changed: false,
      kick: false,
      opening: hit && !fight.windup && t < hit ? hit : 0,
    }
    histories.set(p, state)
    return state
  }
  const dt = time - state.time
  state.changed = name !== state.name || (!!hit && t + 0.1 < state.t)
  if (state.changed) {
    state.opening = 0
    state.from.set(state.last)
    Object.assign(state.origin, state.recent)
    state.start = time - dt
    const interrupted = name === 'hurt' || name === 'stagger'
    state.span =
      state.name === 'ready' ? 0.053 : interrupted ? 0.1 : name === 'ready' ? 0.13 : 0.116
    if (hit) {
      const remaining = (hit - t) * (duration || (name === 'jab' ? 0.41 : 0.58))
      state.span = min(state.span, max(0, remaining + dt) * 0.86)
    }
    state.kick = state.name === 'kick' || state.recent.lift > 0.02
  }
  state.name = name
  state.t = t
  state.time = time
  state.blend = !state.span || (hit && t >= hit) ? 1 : ease(0, state.span, time - state.start)
  return state
}
function blendPose(state, walking) {
  const { blend, from, origin } = state
  if (blend < 1) {
    // 只在衔接窗口混合骨段朝向，最后仍由固定骨长和落脚约束求解。
    for (const i of rotations) {
      if (i === 3 && walking) continue
      q.fromArray(from, i)
        .normalize()
        .slerp(target.fromArray(base, i).normalize(), blend)
        .toArray(base, i)
    }
    for (const i of directions) {
      a.fromArray(from, i).normalize()
      b.fromArray(base, i).normalize()
      q.setFromUnitVectors(a, b).slerp(identity, 1 - blend)
      a.applyQuaternion(q).toArray(base, i)
    }
    if (!walking && (state.kick || state.name === 'kick')) {
      for (let i = 21; i < 31; i++) base[i] = from[i] + (base[i] - from[i]) * blend
    }
    for (const k of keys) combat[k] = origin[k] + (combat[k] - origin[k]) * blend
  }
  state.last.set(base)
  Object.assign(state.recent, combat)
}
// 围观者按各自的反应时间抬手。用当前脸的位置反求手肘，转头时手仍在嘴边。
function reactArms(p, rig, l, strength) {
  const t = p.reactionAge || 0,
    s = l.side
  const delay = p.id * 2.4
  const pulse = sin(t * 5.3 + delay)
  const lead = p.id % 2 ? 1 : -1
  if (p.reaction === 'watch') {
    const mode = p.id % 4
    if (mode === 0 || (s === lead && mode !== 2)) {
      tmp
        .set(s * (mode === 0 ? 0.068 : 0.026), -0.092 + 0.01 * pulse, 0.22)
        .applyQuaternion(rig.face)
        .add(rig.head)
        .sub(l.shoulder)
      const d = min(0.536, tmp.length())
      tmp.normalize()
      const mid = (d * d + 0.282 ** 2 - 0.257 ** 2) / (2 * d)
      const arm = vecPole.set(s * 0.65, -1, 0.28)
      arm
        .addScaledVector(tmp, -arm.dot(tmp))
        .normalize()
        .multiplyScalar(Math.sqrt(max(0, 0.282 ** 2 - mid ** 2)))
      arm.addScaledVector(tmp, mid)
      tmp.multiplyScalar(d).sub(arm)
      a.lerp(arm.normalize(), strength).normalize()
      b.lerp(tmp.normalize(), strength).normalize()
    } else if (mode !== 1) {
      const wave = sin(t * 7.1 + delay + s)
      a.lerp(tmp.set(s * 0.72, 0.34 + 0.14 * pulse, 0.64), strength).normalize()
      b.lerp(tmp.set(s * (0.27 + 0.29 * wave), 0.91, 0.2), strength).normalize()
    }
  } else {
    // 逃跑时沿用跑步的反相摆臂，手肘外张，受到惊吓的一侧短暂护住头。
    const swing = -s * cos(p.phase - 0.21)
    const angle = -0.23 + 1.04 * swing + 0.12 * pulse
    const alarm = s === lead ? 1 - ease(0.32, 0.93, t) : 0
    const bend = angle + 1.37 + 0.25 * sin(t * 8 + delay)
    a.lerp(tmp.set(s * 0.45, -cos(angle), sin(angle)), 0.72 * strength).normalize()
    b.lerp(tmp.set(-s * 0.17, -cos(bend), sin(bend)), 0.79 * strength).normalize()
    if (alarm) {
      a.lerp(tmp.set(s * 0.77, 0.24, 0.57), strength * alarm).normalize()
      b.lerp(tmp.set(-s * 0.55, 0.82, -0.13), strength * alarm).normalize()
    }
  }
}
const vecPole = vec()

// 先完成四肢 IK，再围绕骨盆整体旋转。碰撞位置始终由地面移动逻辑管理。
function airborne(rig, p) {
  const { root, head, chest, pelvis, face, limbs } = rig
  const height = max(0, p.airHeight || 0)
  q.setFromEuler(airTilt.set(-(p.airPitch || 0), 0, p.airRoll || 0))
  pelvis.premultiply(q)
  chest.premultiply(q)
  face.premultiply(q)
  head.sub(root).applyQuaternion(q).add(root)
  let floor = 0.221 - head.y
  for (const l of limbs) {
    l.shoulder.sub(root).applyQuaternion(q).add(root)
    l.elbow.sub(root).applyQuaternion(q).add(root)
    l.hand.sub(root).applyQuaternion(q).add(root)
    l.hip.sub(root).applyQuaternion(q).add(root)
    l.knee.sub(root).applyQuaternion(q).add(root)
    l.ankle.sub(root).applyQuaternion(q).add(root)
    l.shoe.premultiply(q)
    l.bottom = l.ankle.y + shoeBottom(l.shoe)
    floor = max(floor, 0.004 - l.bottom, 0.075 - l.hand.y, 0.068 - l.elbow.y, 0.079 - l.knee.y)
  }
  const dy = max(height, floor)
  rig.airHeight = dy
  root.y += dy
  head.y += dy
  for (const l of limbs) {
    l.shoulder.y += dy
    l.elbow.y += dy
    l.hand.y += dy
    l.hip.y += dy
    l.knee.y += dy
    l.ankle.y += dy
    l.bottom += dy
  }
}
// 将关键帧混合后按骨段长度重新求关节，避免切换时四肢缩短。
export function animateRig(rig, p, pose, time) {
  rig.swimming = false
  rig.odmFlying = false
  rig.odmGear = false
  locomotion(p, time)
  const { root, pelvis, chest, face, head, limbs } = rig
  const leap = p.act === 'jump' ? jumpMotion(p) : null
  if (!leap) jumps.delete(p)
  const jump = (rig.jump = leap?.pose || null)
  const fade = leap ? leap.weight : p.fade || 0,
    low = p.low || 0
  const slide = p.slide
  const sliding = slide?.mix || 0
  const isSeat = p.act === 'sit',
    kay = isSeat || p.act === 'cheer'
  let seat = 0
  if (fade) {
    if (!leap) overlay(p)
    if (isSeat) seat = (1 - ease(0.21, 0.47, gesture[1])) * fade
    if (kay) {
      gesture[2] = isSeat ? -0.28 * seat : 0
      gesture[1] = 0.92
    }
    mix(base, gesture, fade)
  }
  const full = low + (1 - low) * fade
  let legs = p.act === 'wave' || p.act === 'talk' ? low : full
  const fight = p.fightPose
  const flow = motionBlend(p, time)
  rig.flow = flow
  rig.drive = 0
  const falling = fight?.name === 'fall'
  // 从普通步态直接打第一拳时先提肩举手，命中前完成混合。
  const enter = flow?.opening ? ease(-0.03, flow.opening * 0.51, fight.t) : 1
  const strength = (fight?.weight || 0) * (falling ? ease(0, 0.14, fight.t) : enter)
  rig.fist = rig.prone = rig.airHeight = rig.alarm = 0
  let planted = 0
  root.set(base[0], 0, (base[2] + 0.012) * full)
  const mobileStrike =
    strength &&
    (fight.name === 'jab' ||
      fight.name === 'cross' ||
      fight.name === 'hook' ||
      fight.name === 'guard' ||
      fight.name === 'ready')
  const walking = mobileStrike ? p.weight : 0
  if (strength) {
    if (walking) lowerBody.set(base)
    fightMotion(fight, strength)
    // 移动中只叠加拳架、躯干和手臂，保留骨盆与左右腿的步态关键帧。
    if (walking) {
      for (let j = 3; j < 47; j++) {
        if (j < 7 || (j >= 21 && j < 31) || j >= 37) base[j] += walking * (lowerBody[j] - base[j])
      }
    }
    if (flow) blendPose(flow, walking)
    rig.drive = combat.drive
    const down = fight.name === 'down' ? ease(0.1, 0.54, fight.t) : 0
    const stance = strength * (1 - walking)
    rig.fist = falling ? 0 : strength * (1 - down)
    rig.prone = falling ? strength * ease(0.42, 0.8, fight.t) : 0
    planted = falling ? 0 : stance * (1 - down)
    seat = strength * combat.seat
    root.lerp(tmp.set(combat.x, 0, combat.z - 0.3 * combat.seat), stance)
    legs += stance * (1 - legs)
  }
  pelvis.fromArray(base, 3).normalize()
  chest.fromArray(base, 7).normalize()
  face.fromArray(base, 11).normalize()
  // 稍微减弱原始骨骼的扭转，让书包稳定贴合学生的背部。
  chest.slerp(q.identity(), 0.09)
  if (p.quiet) chest.multiply(q.setFromAxisAngle(right, 0.08 * p.quiet * p.weight))
  face.slerp(q.identity(), 0.22)
  if (!strength && (p.reaction === 'watch' || p.reaction === 'flee')) {
    const t = p.reactionAge || 0
    const watch = p.reaction === 'watch'
    const k = ease(0, (watch ? 0.31 : 0.17) + 0.035 * (p.id % 4), t)
    const flick = sin(t * 3.7 + p.id * 2.4)
    const glance = watch ? 0.105 * flick : (p.id % 2 ? 1 : -1) * 0.89 * ease(0.16, 0.88, flick)
    rig.alarm = k
    chest.multiply(
      q.setFromEuler(tilt.set((watch ? -0.092 : 0.065) * k, glance * 0.21 * k, 0.06 * flick * k)),
    )
    face.multiply(q.setFromEuler(tilt.set(-0.095 * k, glance * k, -0.09 * flick * k)))
  }
  if (rig.prone) {
    chest.slerp(q.setFromAxisAngle(right, -1.49), rig.prone)
    face.slerp(q.setFromEuler(tilt.set(-1.43, -0.28, 0, 'XYZ')), rig.prone)
  }
  if (sliding) {
    // 顺着迈出的腿侧身下沉，肩背后仰，视线保持朝前。
    const lead = slide.lead
    root.lerp(tmp.set(-0.056 * lead, 0, -0.16), sliding)
    pelvis.slerp(q.setFromEuler(tilt.set(-0.14, -0.26 * lead, 0.046 * lead)), sliding)
    chest.slerp(
      q.setFromEuler(tilt.set(-0.8 + 0.5 * slide.time, 0.29 * lead, 0.23 * lead)),
      sliding,
    )
    face.slerp(q.setFromEuler(tilt.set(0.08, 0.05 * lead, 0.07 * lead)), sliding)
  }
  let lowest = Infinity
  for (let k = 0; k < 2; k++) {
    const l = limbs[k],
      s = l.side,
      leg = pose.legs[k],
      i = 15 + k * 16
    l.hip
      .set(0.103 * s, 0, 0)
      .applyQuaternion(pelvis)
      .add(root)
    a.fromArray(base, i + 6).normalize()
    b.fromArray(base, i + 9).normalize()
    if (seat) {
      a.lerp(tmp.set(0.32 * s, 0.54, 0.78), seat).normalize()
      b.lerp(tmp.set(-0.12 * s, -0.54, 0.83), seat).normalize()
    }
    l.knee.copy(l.hip).addScaledVector(a, 0.412)
    l.ankle.copy(l.knee).addScaledVector(b, 0.412)
    l.shoe.fromArray(base, i + 12).normalize()
    if (jump) {
      // 脚底以物理高度为零点。提膝时一脚收起，另一脚伸展，落地时双脚共同承重。
      const heel = s > 0 ? jump.left : jump.right
      l.shoe.setFromEuler(footTilt.set(jump.tilt + 0.33 * heel, s * 0.087, 0))
      l.ankle.set(s * 0.124, heel - jump.height - shoeBottom(l.shoe), s * jump.spread + jump.bend)
      l.knee.set(s * 0.162, -0.26 + 0.35 * heel, 0.4)
    }
    if (rig.prone) l.shoe.slerp(q.setFromEuler(footTilt.set(-1.17, s * 0.19, 0)), rig.prone)
    if (seat) l.shoe.slerp(q.setFromAxisAngle(right, -0.26), seat)
    if (legs < 1) {
      // 原地走跑动作保留摆腿方向，支撑时以真实步长锁住脚跟与前掌。
      const w = 1 - legs,
        free = (1 - leg.contact) * p.weight
      const swingY = leg.ankle - pose.height
      const arc = max(-0.04, min(0.05, l.ankle.y - swingY)) * free * 0.55
      l.ankle.lerp(tmp.set(s * (0.11 + 0.015 * (1 - p.weight)), swingY + arc, leg.step), w)
      l.shoe.slerp(q.setFromAxisAngle(right, leg.angle), w)
      const pole = a.x * 0.035 * free
      l.knee.lerp(
        tmp.set(s * 0.106 + root.x * 0.48 + pole, leg.kneeY - pose.height + arc * 0.45, leg.kneeZ),
        w,
      )
    }
    if (walking && p.travelYaw != null && !sliding) {
      const delta = p.travelYaw - p.a
      const side = sin(delta) * walking
      const front = (cos(delta) - 1) * walking
      const travel = leg.step
      l.ankle.x += travel * side
      l.ankle.z += travel * front
      l.knee.x += 0.52 * travel * side
      l.knee.z += 0.48 * travel * front
      l.shoe.slerp(q.setFromEuler(footTilt.set(leg.angle, 0.54 * side, 0)), walking)
    }
    if (p.turnStep * s > 0) {
      const lift = Math.abs(p.turnStep)
      l.ankle.y += lift * 0.06
      l.ankle.z += lift * 0.037
      l.knee.z += lift * 0.08
    }
    if (sliding) {
      // 前腿伸出、鞋尖上翘，另一条腿弯曲外展，为收腿和接蹲行留出空间。
      const front = s === slide.lead
      a.copy(l.hip).add(
        tmp.set(s * (front ? 0.055 : 0.22), front ? 0.044 : 0.265, front ? 0.402 : 0.216),
      )
      b.copy(l.hip).add(
        tmp.set(s * (front ? 0.1 : 0.17), front ? -0.003 : -0.017, front ? 0.804 : 0.446),
      )
      l.knee.lerp(a, sliding)
      l.ankle.lerp(b, sliding)
      l.shoe.slerp(q.setFromEuler(tilt.set(front ? -0.58 : -0.04, 0.16 * s, 0)), sliding)
    }
    if (planted) {
      const lead = s > 0
      const up = lead ? 0 : combat.lift
      const roll = lead ? 0 : combat.heel
      const lock = planted * (1 - up)
      q.setFromEuler(footTilt.set(roll, lead ? 0.08 : -0.46, 0))
      const footY = -combat.h - shoeBottom(q)
      l.ankle.lerp(tmp.set(0.165 * s, footY, lead ? 0.17 : -0.21 + 0.11 * sin(roll)), lock)
      l.shoe.slerp(q, lock)
      if (up) l.shoe.slerp(q.setFromAxisAngle(right, -0.96 * combat.extend), planted * up)
      l.knee.lerp(tmp.set(s * 0.21, -0.35, 0.24), lock)
    }
    // 混合后重新求膝关节位置。保留片段中膝盖的朝向，避免蹲下时腿段缩短。
    if (legs < 1 || p.turnStep || sliding || planted || jump) {
      a.subVectors(l.ankle, l.hip)
      let d = a.length()
      a.normalize()
      // 从冲刺切入格斗或仰倒时，先将脚踝限制在两条腿段能触及的范围内。
      if ((strength || jump) && d > 0.823) {
        d = 0.823
        l.ankle.copy(l.hip).addScaledVector(a, d)
      }
      b.subVectors(l.knee, l.hip)
      b.addScaledVector(a, -b.dot(a)).normalize()
      const bend = Math.sqrt(max(0.00038, 0.412 ** 2 - (d * 0.5) ** 2))
      l.knee.lerpVectors(l.hip, l.ankle, 0.5).addScaledVector(b, bend)
    }
    l.bottom = l.ankle.y + shoeBottom(l.shoe)
    lowest = min(lowest, l.bottom)
  }
  const ground = max(0.126, 0.004 - lowest, falling ? strength * combat.h : 0)
  // 跳跃时不再应用跑步的离地高度，避免脚底与地面之间出现第二条抛物线。
  const air = jump ? 0 : max(0, pose.height - ground) * (1 - legs) * p.run * (1 - sliding)
  const y = ground + air
  root.y = y
  head.set(0, 0.558, 0).applyQuaternion(chest).add(root)
  head.add(tmp.set(0, 0.186 - pose.bob, 0.04).applyQuaternion(face))
  for (let k = 0; k < 2; k++) {
    const l = limbs[k],
      s = l.side,
      i = 15 + k * 16
    l.hip.y += y
    l.knee.y += y
    l.ankle.y += y
    l.bottom += y
    l.shoulder
      .set(0.246 * s, 0.419, 0)
      .applyQuaternion(chest)
      .add(root)
    a.fromArray(base, i).normalize()
    b.fromArray(base, i + 3).normalize()
    if (seat) {
      a.lerp(tmp.set(0.24 * s, -0.82, -0.5), seat).normalize()
      b.lerp(tmp.set(0.05 * s, -0.85, -0.54), seat).normalize()
    }
    if (sliding) {
      const front = s === slide.lead
      if (front) {
        a.lerp(tmp.set(s * 0.57, -0.27, 0.78), sliding).normalize()
        b.lerp(tmp.set(-s * 0.25, 0.45 - 0.61 * slide.time, 0.91), sliding).normalize()
      } else {
        a.lerp(tmp.set(s * 0.36, -0.77, -0.52), sliding).normalize()
        b.lerp(tmp.set(s * 0.18, -0.88, -0.44), sliding).normalize()
      }
    }
    if (rig.alarm) reactArms(p, rig, l, rig.alarm)
    l.elbow.copy(l.shoulder).addScaledVector(a, 0.282)
    l.hand.copy(l.elbow).addScaledVector(b, 0.257)
    if (l.hand.y < 0.066) {
      // 坐下撑地时，用地面约束手掌并使肘部自然弯曲。
      l.hand.y = 0.066
      a.subVectors(l.hand, l.shoulder)
      const d = a.length()
      const mid = (d * d + 0.282 ** 2 - 0.257 ** 2) / (2 * d)
      a.normalize()
      b.set(0.36 * s, 0, -1)
      b.addScaledVector(a, -b.dot(a)).normalize()
      l.elbow
        .copy(l.shoulder)
        .addScaledVector(a, mid)
        .addScaledVector(b, Math.sqrt(max(0, 0.282 ** 2 - mid ** 2)))
    }
  }
  if (p.airHeight || p.airPitch || p.airRoll) airborne(rig, p)
  return rig
}

// 水面/水下游泳不沿用岸上的重心和落脚逻辑，单独按俯卧身体、肩髋转动和肢体划水来摆骨架。
// 参考公开的泳姿要领：狗刨头抬在水面、屈肘在颌下交替刨水；自由泳两臂反相风车；
// 蝶泳两臂同相外展、双腿海豚式一起打水；潜水两臂前伸并拢、连续打腿。
export function animateSwim(rig, p, pose, time) {
  const { root, pelvis, chest, face, head, limbs } = rig
  rig.swimming = true
  rig.odmFlying = false
  rig.odmGear = false
  rig.flow = null
  rig.drive = rig.fist = rig.prone = rig.airHeight = rig.alarm = rig.aboveGround = 0
  const stroke = p.submerged ? 3 : Math.min(2, Math.max(0, p.swimStroke | 0)),
    ph = p.swimPhase || 0,
    zAxis = new Vector3(0, 0, 1),
    yAxis = new Vector3(0, 1, 0)
  let pitch = 1.45,
    hipPitch = 1.45,
    roll = 0,
    rootY = 0,
    headPitch = 1.3
  if (stroke === 0) {
    // 狗刨：胸挺起来、头一直露在水上，身体比自由泳更斜。
    pitch = 1.16 + 0.035 * sin(ph * 2)
    hipPitch = 1.24 + 0.03 * sin(ph * 2)
    roll = 0.055 * sin(ph)
    rootY = 0.022 * sin(ph * 2)
    headPitch = 0.46 + 0.035 * sin(ph * 2)
  } else if (stroke === 1) {
    // 自由泳：躯干绕前进轴左右滚转，两臂差半周期。
    pitch = 1.46
    hipPitch = 1.46
    roll = -0.27 * sin(ph)
    rootY = 0.018 * sin(ph * 2)
    headPitch = pitch - 0.1 + 0.035 * sin(ph * 2)
  } else if (stroke === 2) {
    // 蝶泳：胸髋像波浪一样起伏，两臂同相。
    const wave = sin(ph - 0.55)
    pitch = 1.47 + 0.1 * wave
    hipPitch = 1.47 + 0.04 * sin(ph - 1.05)
    rootY = 0.035 * sin(ph - 0.25)
    headPitch = pitch - 0.08 - 0.28 * max(0, -sin(ph))
  } else {
    // 潜水：俯卧，身体角度随下潜/上浮方向略偏；两臂伸过头顶，腿并拢打水。
    const vertical = p.swimVertical || 0
    pitch = 1.5 + vertical * 0.12 + 0.04 * sin(ph)
    hipPitch = 1.5 + vertical * 0.12 + 0.08 * sin(ph - 0.5)
    rootY = 0.025 * sin(ph - 0.3)
    headPitch = pitch - 0.05
  }
  root.set(0, rootY, 0)
  pelvis.setFromAxisAngle(right, hipPitch)
  chest.setFromAxisAngle(right, pitch)
  if (roll) {
    q.setFromAxisAngle(zAxis, roll)
    chest.premultiply(q)
    q.setFromAxisAngle(zAxis, roll * 0.52)
    pelvis.premultiply(q)
  }
  face.copy(chest)
  q.setFromAxisAngle(right, headPitch - pitch)
  face.multiply(q)
  head.set(0, 0.558, 0).applyQuaternion(chest).add(root)
  head.add(tmp.set(0, 0.186, 0.04).applyQuaternion(face))

  const d1 = new Vector3(),
    d2 = new Vector3(),
    foot = new Quaternion().setFromAxisAngle(right, PI / 2)
  for (const l of limbs) {
    const s = l.side
    l.shoulder.set(0.246 * s, 0.419, 0).applyQuaternion(chest).add(root)
    l.hip.set(0.103 * s, 0, 0).applyQuaternion(pelvis).add(root)
    if (stroke === 0) {
      const a = ph + (s > 0 ? 0 : PI)
      d1.set(s * (0.28 + 0.12 * abs(sin(a))), 0.3 + 0.46 * cos(a), 0.52 + 0.34 * sin(a))
      l.elbow.copy(l.shoulder).add(d1.normalize().applyQuaternion(chest).multiplyScalar(0.282))
      d2.set(s * 0.18, -0.26 + 0.3 * cos(a + 0.35), 0.7 + 0.26 * sin(a + 0.35))
      l.hand.copy(l.elbow).add(d2.normalize().applyQuaternion(chest).multiplyScalar(0.257))
      d1.set(s * 0.22, -0.78, 0.5 * sin(a))
      l.knee.copy(l.hip).add(d1.normalize().applyQuaternion(pelvis).multiplyScalar(0.412))
      d2.set(s * 0.12, -0.9, 0.55 * sin(a + 0.75))
      l.ankle.copy(l.knee).add(d2.normalize().applyQuaternion(pelvis).multiplyScalar(0.412))
    } else if (stroke === 1) {
      const a = ph + (s > 0 ? 0 : PI),
        out = 0.36 + 0.04 * abs(sin(a))
      d1.set(s * out, 0.94 * cos(a), 0.94 * sin(a))
      l.elbow.copy(l.shoulder).add(d1.normalize().applyQuaternion(chest).multiplyScalar(0.282))
      d2.set(s * out * 0.62, 0.95 * cos(a + 0.13), 0.95 * sin(a + 0.13))
      l.hand.copy(l.elbow).add(d2.normalize().applyQuaternion(chest).multiplyScalar(0.257))
      const k = 0.26 * sin(ph * 3 + (s > 0 ? 0 : PI))
      d1.set(s * 0.075, -1, k)
      l.knee.copy(l.hip).add(d1.normalize().applyQuaternion(pelvis).multiplyScalar(0.412))
      d2.set(s * 0.05, -1, k * 1.35 + 0.08)
      l.ankle.copy(l.knee).add(d2.normalize().applyQuaternion(pelvis).multiplyScalar(0.412))
    } else if (stroke === 2) {
      const a = ph,
        out = 0.26 + 0.38 * abs(sin(a))
      d1.set(s * out, 0.95 * cos(a), 0.8 * sin(a))
      l.elbow.copy(l.shoulder).add(d1.normalize().applyQuaternion(chest).multiplyScalar(0.282))
      d2.set(s * out * 0.82, 0.97 * cos(a + 0.16), 0.86 * sin(a + 0.16))
      l.hand.copy(l.elbow).add(d2.normalize().applyQuaternion(chest).multiplyScalar(0.257))
      const k = sin(ph * 2 - 0.75)
      d1.set(s * 0.09, -1, 0.36 * k)
      l.knee.copy(l.hip).add(d1.normalize().applyQuaternion(pelvis).multiplyScalar(0.412))
      d2.set(s * 0.05, -1, 0.5 * k + 0.12)
      l.ankle.copy(l.knee).add(d2.normalize().applyQuaternion(pelvis).multiplyScalar(0.412))
    } else {
      const scull = 0.035 * sin(ph + s * 0.5)
      d1.set(-s * 0.11, 1, 0.05 + scull)
      l.elbow.copy(l.shoulder).add(d1.normalize().applyQuaternion(chest).multiplyScalar(0.282))
      d2.set(-s * 0.17, 1, 0.04 + scull)
      l.hand.copy(l.elbow).add(d2.normalize().applyQuaternion(chest).multiplyScalar(0.257))
      const k = sin(ph - 0.4)
      d1.set(s * 0.07, -1, 0.3 * k)
      l.knee.copy(l.hip).add(d1.normalize().applyQuaternion(pelvis).multiplyScalar(0.412))
      d2.set(s * 0.04, -1, 0.46 * k + 0.1)
      l.ankle.copy(l.knee).add(d2.normalize().applyQuaternion(pelvis).multiplyScalar(0.412))
    }
    l.shoe.copy(pelvis).multiply(foot)
    l.bottom = l.ankle.y - 0.1
  }
  return rig
}

// 在普通骨架和特技姿势之间做可逆混合：先存一份关节快照，再让当前 rig 向它插值。
function snapshotPose(rig) {
  return {
    root: rig.root.clone(),
    pelvis: rig.pelvis.clone(),
    chest: rig.chest.clone(),
    face: rig.face.clone(),
    head: rig.head.clone(),
    fist: rig.fist || 0,
    limbs: rig.limbs.map((l) => ({
      shoulder: l.shoulder.clone(),
      elbow: l.elbow.clone(),
      hand: l.hand.clone(),
      hip: l.hip.clone(),
      knee: l.knee.clone(),
      ankle: l.ankle.clone(),
      shoe: l.shoe.clone(),
      bottom: l.bottom,
    })),
  }
}
function blendToPose(rig, snap, k) {
  if (k <= 0) return
  rig.root.lerp(snap.root, k)
  rig.pelvis.slerp(snap.pelvis, k)
  rig.chest.slerp(snap.chest, k)
  rig.face.slerp(snap.face, k)
  rig.head.lerp(snap.head, k)
  rig.fist = (rig.fist || 0) + (snap.fist - (rig.fist || 0)) * k
  for (let i = 0; i < rig.limbs.length; i++) {
    const l = rig.limbs[i],
      s = snap.limbs[i]
    l.shoulder.lerp(s.shoulder, k)
    l.elbow.lerp(s.elbow, k)
    l.hand.lerp(s.hand, k)
    l.hip.lerp(s.hip, k)
    l.knee.lerp(s.knee, k)
    l.ankle.lerp(s.ankle, k)
    l.shoe.slerp(s.shoe, k)
    l.bottom += (s.bottom - l.bottom) * k
  }
}
// 平地收束的超级英雄式缓冲：右膝下沉、右脚后收，左脚前踏；右手握刀点到地面，左臂带刀后摆。
function groundHeroPose(rig, time = 0) {
  const { root, pelvis, chest, face, head, limbs } = rig
  const zw = new Vector3(0, 0, 1),
    d1 = new Vector3(),
    d2 = new Vector3(),
    qq = new Quaternion(),
    footDir = new Quaternion().setFromAxisAngle(right, PI / 2),
    wobble = 0.012 * sin(time * 6)
  root.set(0, 0.46 + wobble, 0.035)
  pelvis.setFromAxisAngle(right, 0.23)
  qq.setFromAxisAngle(zw, 0.06)
  pelvis.premultiply(qq)
  chest.setFromAxisAngle(right, 1.0)
  qq.setFromAxisAngle(zw, -0.14)
  chest.premultiply(qq)
  face.copy(chest)
  qq.setFromAxisAngle(right, 0.16 - 1.0)
  face.multiply(qq)
  head.set(0, 0.558, 0).applyQuaternion(chest).add(root)
  head.add(new Vector3(0, 0.186, 0.04).applyQuaternion(face))
  for (const l of limbs) {
    const s = l.side
    l.shoulder.set(0.246 * s, 0.419, 0).applyQuaternion(chest).add(root)
    l.hip.set(0.103 * s, 0, 0).applyQuaternion(pelvis).add(root)
    if (s > 0) {
      // 右臂垂直向下撑地，刀尖点地。
      d1.set(0.14 + 0.02 * sin(time * 5), -0.95, 0.28)
      d2.set(0.02, -0.995, 0.08)
    } else {
      // 左臂向后上方张开，借前臂的刀平衡。
      d1.set(-0.78, 0.22 + 0.03 * sin(time * 4), -0.58)
      d2.set(-0.32, 0.72, -0.61)
    }
    l.elbow.copy(l.shoulder).add(d1.normalize().multiplyScalar(0.282))
    l.hand.copy(l.elbow).add(d2.normalize().multiplyScalar(0.257))
    if (s > 0) {
      // 右腿单膝贴地后收，小腿横向后拖。
      d1.set(0.12, -0.86, 0.49)
      d2.set(-0.04, 0.08, -0.995)
    } else {
      // 左腿大步前踏，膝盖高提，脚掌踩实地面。
      d1.set(-0.09, 0.16, 0.98)
      d2.set(0.07, -0.985, -0.16)
    }
    l.knee.copy(l.hip).add(d1.normalize().multiplyScalar(0.412))
    l.ankle.copy(l.knee).add(d2.normalize().multiplyScalar(0.412))
    l.shoe.copy(pelvis).multiply(footDir)
    l.bottom = l.ankle.y - 0.1
  }
  rig.fist = 0.72
}
// 立体机动装置：收束时压低重心、绷直双腿，一膝屈起，双臂后掠像展开的翼；
// 仅钩住/瞄准时伸臂指向前方；拉人拉车时双手交替收线。
export function animateOdm(rig, p, pose, time) {
  const o = p.odm
  animateRig(rig, p, pose, time)
  rig.odmGear = true
  if (!o?.equipped || o.mode === 'ready' || o.mode === 'miss') return rig
  const { root, pelvis, chest, face, head, limbs } = rig
  const mode = o.mode
  const d1 = new Vector3(),
    d2 = new Vector3(),
    zAxis = new Vector3(0, 0, 1),
    foot = new Quaternion().setFromAxisAngle(right, PI / 2)
  if (mode === 'land') {
    const total = Math.max(0.12, o.landMax || 0.46),
      progress = 1 - Math.max(0, Math.min(1, (o.landT || 0) / total))
    let k = Math.max(0, Math.min(1, (progress - 0.04) / 0.78))
    k = k * k * (3 - 2 * k)
    const basePose = snapshotPose(rig)
    groundHeroPose(rig, o.clock || time || 0)
    blendToPose(rig, basePose, k)
    rig.odmFlying = false
    rig.odmPose = 'groundLand'
    rig.flow = null
    return rig
  }
  if (mode === 'reel' || mode === 'glide') {
    rig.swimming = false
    rig.odmFlying = true
    rig.odmPose = mode === 'glide' ? 'land' : 'fly'
    rig.flow = null
    rig.drive = rig.fist = rig.prone = rig.airHeight = rig.alarm = rig.aboveGround = 0
    const t = o.clock || time || 0,
      elev = Math.max(-1.15, Math.min(1.15, o.elev || 0))
    const ease01 = (x) => {
      x = Math.max(0, Math.min(1, x))
      return x * x * (3 - 2 * x)
    }
    // 收束后段先翻身让脚朝墙；蹬墙后 gliding 再从屈膝缓冲展开回飞行姿态。
    const flip = mode === 'reel' && o.reel?.wall ? ease01((o.reel.t - 0.5) / 0.45) : 0,
      groundTouch = mode === 'reel' && !!o.reel && !o.reel.wall,
      groundFlip = groundTouch ? ease01((o.reel.t - 0.48) / 0.46) : 0,
      glideProgress =
        mode === 'glide' ? Math.max(0, Math.min(1, 1 - (o.glideT || 0) / 0.24)) : 0,
      recover = mode === 'glide' ? ease01(glideProgress) : 0,
      land = mode === 'glide' ? 1 - recover : flip
    const basePitch = Math.max(0.5, Math.min(2.14, PI / 2 - elev * 0.73)),
      flightHip = basePitch - 0.11 + 0.05 * sin(t * 8.6),
      flightRoll = (0.13 + 0.075 * sin(t * 2.05)) * sin(t * 8.35)
    let pitch, hipPitch, roll
    if (mode === 'glide') {
      pitch = -1.02 + (0.24 + 1.02) * recover
      hipPitch = -0.84 + (0.1 + 0.84) * recover
      roll = (0.08 + 0.03 * sin(t * 8)) * sin(t * 10) * (1 - recover)
    } else {
      pitch = basePitch + (-1.02 - basePitch) * land
      hipPitch = flightHip * (1 - land) - 0.84 * land
      roll = flightRoll * (1 - land)
    }
    roll += 0.14 * land
    root.set(0, 0.87 + 0.025 * sin(t * 11.3) * (1 - land) - 0.09 * land, 0.045)
    pelvis.setFromAxisAngle(right, hipPitch)
    chest.setFromAxisAngle(right, pitch)
    q.setFromAxisAngle(zAxis, roll)
    chest.premultiply(q)
    q.setFromAxisAngle(zAxis, roll * 0.42)
    pelvis.premultiply(q)
    face.copy(chest)
    q.setFromAxisAngle(right, Math.max(0.2, Math.min(1.6, pitch - 0.42)) - pitch)
    face.multiply(q)
    head.set(0, 0.558, 0).applyQuaternion(chest).add(root)
    head.add(tmp.set(0, 0.186, 0.04).applyQuaternion(face))
    const landingElbow = new Vector3(),
      landingHand = new Vector3(),
      landingKnee = new Vector3(),
      landingAnkle = new Vector3()
    for (const l of limbs) {
      const s = l.side,
        aw = sin(t * 11.2 + (s > 0 ? 0 : 1.7))
      l.shoulder.set(0.246 * s, 0.419, 0).applyQuaternion(chest).add(root)
      l.hip.set(0.103 * s, 0, 0).applyQuaternion(pelvis).add(root)
      // 双臂后掠：肘向外打开，前臂收向腰侧，像喷气推进时展开的翼。
      d1.set(s * (0.74 + 0.06 * aw), -0.41 + 0.055 * aw, 0.17 + 0.05 * sin(t * 7.2 + s))
      l.elbow.copy(l.shoulder).add(d1.normalize().applyQuaternion(chest).multiplyScalar(0.282))
      d2.set(s * (0.18 + 0.04 * aw), -0.9, -0.12 + 0.055 * aw)
      l.hand.copy(l.elbow).add(d2.normalize().applyQuaternion(chest).multiplyScalar(0.257))
      // 一条腿屈膝收起，另一条拖在身后随气流轻摆。
      const a = t * 9.2 + (s > 0 ? 0 : PI * 0.92),
        tuck = s > 0 ? 0.57 + 0.1 * aw : 0.22 + 0.12 * sin(a + 0.8)
      d1.set(s * (0.12 + 0.02 * aw), -0.96 + 0.18 * tuck, 0.66 * tuck + 0.09 * sin(a))
      l.knee.copy(l.hip).add(d1.normalize().applyQuaternion(pelvis).multiplyScalar(0.412))
      d2.set(s * 0.045, -0.97, -0.27 * tuck + 0.13 * sin(a + 0.55))
      l.ankle.copy(l.knee).add(d2.normalize().applyQuaternion(pelvis).multiplyScalar(0.412))
      if (land > 0.001) {
        // 单脚踏墙、一膝高提，另一腿拖后；一手向前压墙、一手带刀后摆，像跑酷的蹬墙转体。
        // 这些目标位置在根坐标里直接给出，和飞行姿态做插值，避免在墙前突然换姿势。
        if (s > 0) d1.set(0.8 + 0.05 * sin(t * 9), 0.12 + 0.05 * aw, 0.52)
        else d1.set(-0.34 - 0.04 * sin(t * 8), 0.42 + 0.04 * aw, 0.82)
        landingElbow.copy(l.shoulder).add(d1.normalize().multiplyScalar(0.282))
        if (s > 0) d2.set(0.56 + 0.05 * sin(t * 8), -0.35 + 0.04 * aw, 0.74)
        else d2.set(0.06, 0.55 + 0.05 * aw, 0.8)
        landingHand.copy(landingElbow).add(d2.normalize().multiplyScalar(0.257))
        d1.set(s > 0 ? 0.22 : -0.25, s > 0 ? 0.42 : -0.12, s > 0 ? 0.86 : 0.96)
        landingKnee.copy(l.hip).add(d1.normalize().multiplyScalar(0.412))
        d2.set(s > 0 ? -0.1 : 0.08, s > 0 ? -0.68 : -0.78, s > 0 ? 0.7 : 0.62)
        landingAnkle.copy(landingKnee).add(d2.normalize().multiplyScalar(0.412))
        l.elbow.lerp(landingElbow, land)
        l.hand.lerp(landingHand, land)
        l.knee.lerp(landingKnee, land)
        l.ankle.lerp(landingAnkle, land)
      }
      l.shoe.copy(pelvis).multiply(foot)
      l.bottom = l.ankle.y - 0.1
    }
    if (groundFlip > 0.001) {
      const flightPose = snapshotPose(rig)
      groundHeroPose(rig, t)
      blendToPose(rig, flightPose, 1 - groundFlip)
      rig.odmFlying = false
      rig.odmPose = 'groundLand'
    }
    return rig
  }
  rig.flow = null
  if (mode === 'shoot' || mode === 'hooked' || mode === 'cling') {
    const elev = Math.max(-1.1, Math.min(1.25, o.elev || 0))
    for (const l of limbs) {
      const s = l.side
      if (mode === 'cling') d1.set(s * 0.68, 0.25, 0.42).normalize()
      else d1.set(s * 0.25, sin(elev) * 0.82 + 0.15, cos(elev) * 0.92).normalize()
      l.elbow.copy(l.shoulder).add(d1.multiplyScalar(0.282))
      if (mode === 'cling') d2.set(s * 0.16, 0.2, 0.86).normalize()
      else d2.set(s * 0.075, sin(elev) * 0.94 + 0.04, cos(elev) * 0.98).normalize()
      l.hand.copy(l.elbow).add(d2.multiplyScalar(0.257))
    }
    rig.fist = 0.38
  } else if (mode === 'reelTarget') {
    for (const l of limbs) {
      const s = l.side,
        pull = 0.5 + 0.5 * sin((o.clock || time || 0) * 13 + (s > 0 ? 0 : PI))
      d1.set(s * (0.24 + 0.08 * pull), 0.3 - 0.48 * pull, 0.93 - 0.16 * pull).normalize()
      l.elbow.copy(l.shoulder).add(d1.multiplyScalar(0.282))
      d2.set(-s * (0.06 + 0.1 * pull), 0.24 - 0.62 * pull, 0.96 - 0.2 * pull).normalize()
      l.hand.copy(l.elbow).add(d2.multiplyScalar(0.257))
    }
    rig.fist = 0.68
  }
  return rig
}
