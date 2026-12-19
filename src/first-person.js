// 与校园人物共用关节和绘制批次。局部 +Z 朝前、+X 朝左，俯仰随镜头同步。
import { Vector3, Quaternion, Matrix4 } from '../vendor/three.js'
import { ease } from './gait.js'

const { min, max, sin, tan, PI } = Math
export function firstPerson({
  part,
  pivot,
  profile,
  soft,
  tube,
  thigh,
  outsole,
  oval,
  sole,
  graphite,
}) {
  const x = new Vector3(1, 0, 0),
    y = new Vector3(0, 1, 0)
  const start = new Vector3(),
    joint = new Vector3(),
    end = new Vector3()
  const point = new Vector3(),
    along = new Vector3(),
    across = new Vector3(),
    normal = new Vector3()
  const pitch = new Quaternion(),
    rotation = new Quaternion(),
    roll = new Quaternion()
  const basis = new Matrix4()
  const upper = profile([
    [-0.5, 0.36],
    [-0.17, 0.49],
    [0.5, 0.53],
  ])
  const sleeve = profile([
    [-0.5, 0.52],
    [-0.28, 0.56],
    [0.39, 0.45],
    [0.5, 0.46],
  ])
  const cuff = profile([
    [-0.5, 0],
    [-0.5, 0.5],
    [0.5, 0.48],
    [0.5, 0],
  ])
  let eyeY, width, height, size, narrow
  const hands = new WeakMap()
  // 前景的投影与第三人称骨架不同，切换动作时沿用上一帧实际看到的肘和拳。
  // flow 按人物分配，离开战斗后随人物的姿态历史一起释放。
  function handover(flow, side, reach) {
    if (!flow) return reach
    let state = hands.get(flow)
    if (!state) {
      state = {}
      hands.set(flow, state)
    }
    const hand = (state[side] ??= {
      wrist: new Vector3(),
      elbow: new Vector3(),
      fromWrist: new Vector3(),
      fromElbow: new Vector3(),
      fromReach: 0,
      reach: 0,
      time: -Infinity,
    })
    if (flow.changed) {
      hand.active = flow.time - hand.time < 0.18
      hand.fromWrist.copy(hand.wrist)
      hand.fromElbow.copy(hand.elbow)
      hand.fromReach = hand.reach
    }
    if (hand.active && flow.blend < 1) {
      const remain = 1 - flow.blend
      end.lerp(hand.fromWrist, remain)
      joint.lerp(hand.fromElbow, remain)
      reach += remain * (hand.fromReach - reach)
    }
    hand.time = flow.time
    hand.wrist.copy(end)
    hand.elbow.copy(joint)
    hand.reach = reach
    return reach
  }

  function place(v, q) {
    point.copy(v).applyQuaternion(pitch)
    point.y += eyeY
    pivot(point, rotation.copy(pitch).multiply(q))
  }
  function segment(a, b, diameter, color, shape) {
    const length = along.subVectors(a, b).length()
    point.lerpVectors(a, b, 0.5).applyQuaternion(pitch)
    point.y += eyeY
    pivot(point, rotation.setFromUnitVectors(y, along.normalize()).premultiply(pitch))
    part(0, 0, 0, diameter * size, length + 0.016 * size, diameter * size, color, shape)
  }
  // 拇指压在弯曲的手指外侧。手腕的局部坐标随前臂移动，出拳时略微旋前。
  function fist(side, reach, shirt, skin, sport) {
    const length = along.subVectors(end, joint).length()
    along.normalize()
    across.copy(x).addScaledVector(along, -along.x).normalize()
    normal.crossVectors(across, along)
    rotation.setFromRotationMatrix(basis.makeBasis(across, along, normal))
    rotation.multiply(roll.setFromAxisAngle(y, -side * (0.95 - 0.82 * reach)))
    point.copy(end).applyQuaternion(pitch)
    point.y += eyeY
    pivot(point, rotation.premultiply(pitch))
    const r = size
    const stripe = shirt === 0xf5eee5 || sport ? graphite : sole
    part(
      0,
      -0.5 * length - 0.039 * r,
      0,
      0.125 * r,
      length - 0.058 * r,
      0.121 * r,
      sport ? skin : shirt,
      sleeve,
    )
    part(0, -0.064 * r, 0, 0.122 * r, 0.054 * r, 0.12 * r, sport ? sole : shirt, cuff)
    part(0, -0.078 * r, 0, 0.124 * r, 0.011 * r, 0.122 * r, stripe, cuff)
    part(0, -0.024 * r, 0, 0.097 * r, 0.057 * r, 0.092 * r, skin, cuff)
    part(0, 0.016 * r, 0, 0.133 * r, 0.084 * r, 0.11 * r, skin, soft)
    for (let n = 0; n < 4; n++) {
      part(
        (n - 1.5) * 0.029 * r * side,
        (0.065 - 0.003 * n) * r,
        -0.005 * r,
        0.034 * r,
        0.057 * r,
        0.09 * r,
        skin,
        soft,
        0.19,
      )
    }
    part(-0.054 * r * side, 0.025 * r, 0.034 * r, 0.051 * r, 0.083 * r, 0.054 * r, skin, soft, 0.5)
  }
  function arm(l, rig, p, shirt, skin, sport, show, jump) {
    const { side: s, hand, elbow } = l
    const name = jump ? 'jump' : p.fightPose.name
    const t = jump ? 0 : p.fightPose.t
    const striking = name === (s > 0 ? 'jab' : 'cross')
    const hook = name === 'hook' && s > 0
    const curl = hook ? ease(0, 0.14, t) * (1 - ease(0.14, 0.34, t)) : 0
    const sweep = hook ? ease(0.105, 0.36, t) * (1 - ease(0.39, 0.77, t)) : 0
    // 和躯干共用同一条伸拳曲线，避免对手腕位移再做一次加速。
    const reach = striking ? rig.drive : sweep
    const block = name === 'guard' ? ease(0, 0.85, t) : 0
    const recoil = name === 'hurt' || name === 'stagger' ? ease(0.02, 0.36, -rig.head.z) : 0
    const sway = hand.x - s * (s > 0 ? 0.15 : 0.31)
    const rise = hand.y - rig.root.y - (s > 0 ? 0.46 : 0.35)
    const load = striking ? min(0.1, max(0, (s > 0 ? 0.34 : 0.135) - hand.z)) : 0
    const drop = (1 - show) * 1.08 + recoil * 0.29 + (name === 'kick' ? 0.16 * sin(PI * t) : 0)
    // 按真实出拳位移靠近目标。竖屏收拢肘部并将拳头前移，留出中间的视线。
    const z =
      0.414 +
      0.018 * s +
      narrow * 0.089 +
      reach * (0.249 - 0.047 * narrow) -
      load * 0.36 -
      0.102 * sweep
    const u =
      0.556 +
      narrow * 0.065 -
      (0.165 - 0.142 * narrow) * block -
      (0.457 + 0.024 * narrow) * reach +
      0.16 * s * sway * (1 - reach) +
      0.3 * curl -
      0.19 * sweep
    const v =
      0.68 -
      (0.31 - narrow * 0.085) * block -
      0.4 * reach +
      0.071 * sweep -
      rise * 0.48 * (1 - reach) +
      drop
    end.set(s * width * z * u, -height * z * v, z)
    const d = 0.266 + narrow * 0.045 + reach * 0.182
    joint.set(
      s * width * d * (0.86 - 0.48 * reach - 0.18 * block + 0.29 * sweep + 0.24 * curl) +
        elbow.x * 0.035,
      -height * d * (1.57 - 0.82 * reach - 0.32 * block - 0.32 * sweep + drop),
      d,
    )
    if (jump) {
      const balance = jump.sway
      end.set(
        s * width * z * (0.65 + 0.068 * balance),
        -height * z * (0.71 + (1 - show) * 0.68 + 0.13 * s * balance),
        z,
      )
      joint.set(s * width * d * 0.84, -height * d * (1.54 + 0.7 * (1 - show)), d)
    }
    const extension = handover(rig.flow, s, reach)
    start.set(s * width * 0.21, -height * 0.46, 0.232)
    segment(start, joint, 0.14, shirt, upper)
    part(
      0,
      -0.5 * start.distanceTo(joint),
      0,
      0.141 * size,
      0.135 * size,
      0.141 * size,
      shirt,
      soft,
    )
    fist(s, extension, shirt, skin, sport)
  }
  function leg(l, p, shirt, skin, jeans, sport, slide) {
    const s = l.side,
      front = slide && p.slide.lead === s
    const reach = slide ? 0 : ease(0.31, 0.94, l.ankle.z)
    const raise = slide ? ease(0.1, 0.86, slide) : ease(0.52, 1.02, l.knee.y)
    if (raise < 0.02) return
    const drop = (1 - raise) * 1.35
    const z = slide ? (front ? 0.697 : 0.532) : 0.38 + reach * 0.435
    const u = slide ? (front ? 0.155 : 0.46) : 0.37 - 0.225 * reach
    const v = slide ? (front ? 0.61 : 0.82) : 1.65 - 1.17 * reach
    end.set(s * width * z * u, -height * z * (v + drop), z)
    const d = slide ? (front ? 0.453 : 0.356) : 0.42 + 0.049 * reach
    const bend = slide ? (front ? 1.02 : 0.81) : 0.79 + 0.13 * reach
    joint.set(s * width * d * (slide && !front ? 0.49 : 0.26), -height * d * (bend + drop), d)
    start.set(s * width * 0.108, -height * 0.462, 0.244)
    segment(start, joint, 0.181, sport ? graphite : jeans, thigh)
    segment(joint, end, 0.128, sport ? skin : jeans, tube)
    part(0, 0.5 * joint.distanceTo(end), 0, 0.17 * size, 0.16 * size, 0.17 * size, jeans, oval)
    part(
      0,
      -0.5 * joint.distanceTo(end) + 0.054 * size,
      0,
      0.138 * size,
      0.113 * size,
      0.138 * size,
      sole,
      cuff,
    )
    part(
      0,
      -0.5 * joint.distanceTo(end) + 0.088 * size,
      0,
      0.14 * size,
      0.015 * size,
      0.14 * size,
      graphite,
      cuff,
    )
    place(end, l.shoe)
    const r = size
    part(0, -0.04 * r, 0.057 * r, 0.156 * r, 0.145 * r, 0.295 * r, sole, soft)
    part(
      0,
      -0.087 * r,
      0.057 * r,
      0.17 * r,
      0.044 * r,
      0.311 * r,
      p.id % 2 ? graphite : 0xcfd7dc,
      outsole,
    )
    part(0, -0.04 * r, -0.065 * r, 0.098 * r, 0.042 * r, 0.049 * r, shirt)
    part(0, 0.023 * r, 0.094 * r, 0.095 * r, 0.024 * r, 0.103 * r, graphite, soft)
    for (let j = 0; j < 3; j++)
      part(0, 0.036 * r, (0.073 + j * 0.023) * r, 0.082 * r, 0.01 * r, 0.011 * r, sole)
  }
  return function foreground(p, rig, h, shirt, skin, jeans, sport) {
    const v = p.eyeView,
      slide = p.slide?.mix || 0
    eyeY = h
    pitch.setFromAxisAngle(x, -v.pitch)
    const aspect = v.aspect || innerWidth / innerHeight
    height = tan(((v.fov || (aspect < 1 ? 82 : 70)) * PI) / 360)
    width = min(1.38, height * aspect)
    narrow = 1 - ease(0.4, 1.02, width)
    size = 1 - 0.29 * narrow
    const jump = rig.jump && !p.fightPose ? rig.jump : null
    const show = jump ? min(1, jump.hands) : ease(0, 0.6, rig.fist) * (1 - slide)
    const kick = p.fightPose?.name === 'kick' || (rig.flow?.kick && rig.flow.blend < 1)
    for (const l of rig.limbs) {
      if (slide || (kick && l.side < 0)) leg(l, p, shirt, skin, jeans, sport, slide)
      if (show > 0.01 && (p.fightPose || jump)) arm(l, rig, p, shirt, skin, sport, show, jump)
    }
  }
}
