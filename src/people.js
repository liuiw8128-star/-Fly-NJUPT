// 只构建一份局部几何，行走、跑步和踩踏共用同一套关节坐标。
import {
  Vector3,
  Quaternion,
  BufferGeometry,
  Float32BufferAttribute,
  TorusGeometry,
} from '../vendor/three.js'
import { firstPerson } from './first-person.js'
const { PI, sin, cos, hypot, atan2, sqrt, min, max } = Math
const tau = PI * 2,
  sides = [-1, 1]
const graphite = 0x243349,
  sole = 0xfffcf0,
  chrome = 0xc5d6d9
const hairColors = [0x442e2a, 0x222231, 0x252335, 0x573631, 0x30272d, 0x29202a]
const pants = [0x28374d, 0x3c5676, 0x2e3a50, 0x202939, 0x51566b, 0x435879]
const bags = [0x1f4255, 0x924730, 0x274775, 0x5f3746, 0x234858, 0x32598c]
function profile(rows, n = 8) {
  const vertices = []
  function ring(i, j) {
    const [y, r, front = 0] = rows[j],
      a = (tau * (i + 0.5)) / n
    vertices.push(r * sin(a), y, front + r * cos(a))
  }
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < n; i++) {
      if (rows[j][1]) {
        ring(i, j)
        ring(i + 1, j)
        ring(i, j + 1)
      }
      if (rows[j + 1][1]) {
        ring(i, j + 1)
        ring(i + 1, j)
        ring(i + 1, j + 1)
      }
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  g.computeVertexNormals()
  return g
}
export function closeModels(part, cube, oval, pivot) {
  const soft = profile([
    [-0.5, 0],
    [-0.43, 0.41],
    [0.29, 0.51],
    [0.49, 0.32],
    [0.5, 0],
  ])
  const jacket = profile([
    [-0.5, 0],
    [-0.47, 0.53],
    [-0.19, 0.45],
    [0.31, 0.53],
    [0.5, 0.31],
    [0.5, 0],
  ])
  const head = profile(
    [
      [-0.5, 0, 0.1],
      [-0.36, 0.37, 0.055],
      [-0.04, 0.51],
      [0.31, 0.49],
      [0.5, 0],
    ],
    10,
  )
  const cap = profile(
    [
      [-0.5, 0],
      [-0.43, 0.48],
      [0.08, 0.51],
      [0.39, 0.37],
      [0.5, 0],
    ],
    10,
  )
  const tube = profile(
    [
      [-0.5, 0.45],
      [0.5, 0.51],
    ],
    7,
  )
  // 裤腿在腰部收窄，为上衣和骨盆的反向转动留出空间。
  const thigh = profile(
    [
      [-0.5, 0.45],
      [0.24, 0.48],
      [0.5, 0.36],
    ],
    7,
  )
  const outsole = profile(
    [
      [-0.5, 0],
      [-0.5, 0.49],
      [0.29, 0.51],
      [0.5, 0.42],
      [0.5, 0],
    ],
    10,
  )
  const shadow = profile(
    [
      [-0.5, 0.5],
      [0.5, 0],
    ],
    14,
  )
  const tread = new TorusGeometry(0.342, 0.033, 4, 22).rotateY(PI / 2).toNonIndexed()
  const rim = new TorusGeometry(0.31, 0.012, 3, 22).rotateY(PI / 2).toNonIndexed()
  function rod(x, y, z, Y, Z, r, c, shape = tube) {
    part(
      x,
      (y + Y) / 2,
      (z + Z) / 2,
      r,
      hypot(Y - y, Z - z) + 0.018,
      r,
      c,
      shape,
      atan2(z - Z, y - Y),
    )
  }
  function bicycle(phase, detail, paint = 0) {
    // 整车单一涂装：0 是青桔色，1 是滴滴橙。轮毂、车筐、车架同色，不混涂。
    const frame = paint ? 0xff7a1f : 0x14d0b4
    for (const side of sides) {
      const v = 0.585 * side
      part(0, 0.38, v, 1, 1, 1, 0x192530, tread)
      part(0, 0.38, v, 1, 1, 1, frame, rim)
      if (detail)
        for (let j = 0; j < 6; j++)
          part(0, 0.38, v, 0.011, 0.63, 0.011, chrome, cube, phase * 0.75 + (j * PI) / 6)
      part(0, 0.38, v, 0.2, 0.07, 0.07, frame)
      rod(0.053 * side, 0.38, -0.585, 0.38, 0.004, 0.032, graphite)
      rod(0.053 * side, 0.38, -0.585, 0.89, -0.154, 0.031, frame)
      rod(0.053 * side, 0.38, 0.585, 0.76, 0.465, 0.036, frame)
      part(0.25 * side, 1.25, 0.418, 0.17, 0.046, 0.051, graphite)
      rod(
        0.092 * side,
        0.38,
        0.004,
        0.38 + side * 0.178 * cos(phase),
        side * 0.178 * sin(phase),
        0.029,
        chrome,
      )
      part(
        0.16 * side,
        0.38 + side * 0.178 * cos(phase),
        side * 0.178 * sin(phase),
        0.16,
        0.042,
        0.083,
        graphite,
      )
    }
    rod(0, 0.38, 0, 0.98, -0.177, 0.065, frame)
    rod(0, 0.38, 0, 0.88, 0.46, 0.069, frame)
    rod(0, 0.89, -0.154, 0.94, 0.44, 0.051, frame)
    rod(0, 0.76, 0.465, 1.25, 0.42, 0.047, graphite)
    part(0, 1.25, 0.42, 0.63, 0.041, 0.045, chrome)
    part(0, 0.977, -0.17, 0.24, 0.087, 0.35, graphite, soft)
    part(0, 0.88, -0.255, 0.102, 0.042, 0.06, 0xff4434)
    part(0, 1.14, 0.472, 0.087, 0.078, 0.087, 0xfff2d0, oval)
    // 车筐与车架同色。
    part(0, 1.05, 0.635, 0.44, 0.035, 0.27, frame)
    part(0, 1.185, 0.775, 0.46, 0.255, 0.035, frame)
    part(0, 1.185, 0.495, 0.42, 0.225, 0.032, frame)
    for (const side of sides) part(0.225 * side, 1.185, 0.635, 0.034, 0.25, 0.27, frame)
    part(0, 1.32, 0.775, 0.46, 0.032, 0.035, frame)
    part(0, 1.32, 0.495, 0.42, 0.032, 0.032, frame)
    for (const side of sides) part(0.225 * side, 1.32, 0.635, 0.035, 0.032, 0.28, frame)
    part(0, 1.205, 0.793, 0.19, 0.05, 0.01, frame)
  }
  const axis = new Vector3(0, 1, 0),
    mid = new Vector3(),
    dir = new Vector3(),
    rot = new Quaternion()
  function bone(start, end, r, color, shape = tube) {
    const length = dir.subVectors(start, end).length()
    rot.setFromUnitVectors(axis, dir.normalize())
    pivot(mid.lerpVectors(start, end, 0.5), rot)
    part(0, 0, 0, r, length + 0.018, r, color, shape)
  }
  const foreground = firstPerson({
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
  })
  function drawHuman(
    i,
    phase,
    kind,
    shirt,
    pose,
    detail,
    rig,
    viewer,
    eyeY,
    paint = 0,
    wheelie = 0,
    trickSpin = 0,
    trickTilt = 0,
    cycleLift = 0,
  ) {
    const cycle = kind === 2,
      sport = kind === 1 || kind === 3,
      lift = cycle ? min(1, max(0, wheelie / 0.52)) : 0
    const skin = i % 4 === 1 ? 0xf1b183 : 0xffc89e,
      hair = hairColors[i % 6],
      jeans = pants[i % 6],
      pack = bags[(i * 5) % 6]
    if (viewer) {
      foreground(viewer, rig, eyeY, shirt, skin, jeans, sport)
      return
    }
    const h = cycle ? 1.06 + 0.035 * lift : 0,
      lean = cycle ? 0.47 - 0.33 * lift : 0,
      bob = cycle ? 0 : pose.bob
    const torso = cycle ? -0.02 - 0.09 * lift : 0,
      neck = cycle ? 0.135 - 0.17 * lift : 0
    const hy = cycle ? h + 0.67 : 0,
      hz = cycle ? neck + 0.04 : 0
    const altitude = rig?.aboveGround || cycleLift || 0
    const flight = min(1, (rig?.airHeight || 0) + altitude)
    const prone = (rig?.prone || 0) * (1 - min(1, flight * 3))
    const alarm = rig?.alarm || 0
    const grounded = rig ? max(0, 1 - (rig.root.y - 0.14) / 0.3) : 0
    if (!rig?.swimming && !rig?.odmFlying)
      part(
        0,
        0.004 - altitude,
        rig ? rig.root.z * max(flight, grounded) : 0,
        cycle ? 0.77 : 0.69 - 0.17 * flight,
        0.004,
        cycle ? 2.09 : 0.61 + 0.51 * grounded + 0.99 * prone + 0.18 * flight,
        0x63747a,
        shadow,
      )
    if (cycle) part.leanCycle?.(wheelie)
    if (cycle) part.trickCycle?.(trickSpin, trickTilt)
    if (cycle) bicycle(phase, detail, paint)
    else pivot(rig.root, rig.pelvis)
    part(0, h, cycle ? -0.155 - 0.085 * lift : 0, 0.364, 0.246, 0.283, jeans, soft)
    if (rig) pivot(rig.root, rig.chest)
    part(0, h + 0.24, torso, 0.452, 0.64, 0.326, shirt, jacket, lean)
    part(0, h + 0.525, neck, 0.171, 0.225, 0.18, skin, tube, lean)
    part(0, h + 0.499, neck - 0.016, 0.32, 0.092, 0.29, sport ? sole : shirt, soft, lean)
    if (rig) pivot(rig.head, rig.face)
    part(0, hy, hz, 0.343, 0.419, 0.358, skin, head)
    part(0, hy + 0.118, hz - 0.022, 0.392, 0.251, 0.42, hair, cap)
    part(0, hy + 0.019, hz - 0.104, 0.367, 0.268, 0.26, hair, soft)
    const hat = sport || i % 7 === 0
    if (hat) {
      part(0, hy + 0.16, hz, 0.407, 0.228, 0.446, sport ? shirt : 0x163b68, cap)
      part(0, hy + 0.104, hz + 0.15, 0.337, 0.035, 0.31, sole, soft, 0.09)
      part(0, hy + 0.184, hz + 0.209, 0.066, 0.05, 0.014, sole)
    } else if (i % 3 === 1) {
      part(0, hy + 0.12, hz - 0.209, 0.151, 0.13, 0.128, shirt, oval)
      part(0, hy - 0.031, hz - 0.267, 0.16, 0.386, 0.18, hair, soft, 0.34 + bob * 15)
    } else if (i % 3 === 2) part(0, hy - 0.031, hz - 0.122, 0.39, 0.359, 0.273, hair, soft)
    for (const side of sides) {
      part(
        0.069 * side,
        hy - 0.012,
        hz + 0.172,
        0.036 + 0.01 * alarm,
        0.049 + 0.012 * alarm,
        0.026,
        0x332936,
        oval,
      )
      part(0.166 * side, hy - 0.036, hz - 0.008, 0.048, 0.076, 0.061, skin, oval)
      if (detail) {
        part(0.071 * side, hy + 0.032 + 0.013 * alarm, hz + 0.174, 0.052, 0.012, 0.008, hair)
        if (!hat)
          part(0.133 * side, hy + 0.047, hz + 0.111, 0.071, 0.14, 0.075, hair, soft, side * 0.24)
        if (i % 5 === 0) {
          for (let e of sides)
            part(0.069 * side, hy - 0.01 + 0.044 * e, hz + 0.186, 0.107, 0.009, 0.01, graphite)
          for (let e of sides)
            part(0.069 * side + 0.052 * e, hy - 0.01, hz + 0.186, 0.009, 0.086, 0.01, graphite)
        }
      }
    }
    if (detail) {
      if (alarm > 0.15)
        part(0, hy - 0.088, hz + 0.167, 0.047, 0.01 + 0.042 * alarm, 0.025, 0x802e28, oval)
      else part(0, hy - 0.094, hz + 0.165, 0.057, 0.011, 0.015, 0xbd7052)
      if (i % 5 === 0) part(0, hy - 0.003, hz + 0.185, 0.035, 0.009, 0.01, graphite)
    }
    if (rig) pivot(rig.root, rig.chest)
    if (!sport && !rig?.odmGear) {
      const back = torso - 0.226 + 0.15 * prone
      part(0, h + 0.25, back, 0.403, 0.525, 0.255, pack, jacket, lean)
      part(0, h + 0.152, back - 0.117 - lean * 0.11, 0.304, 0.206, 0.086, pack, soft, lean)
      part(0, h + 0.207, back - 0.161 - lean * 0.058, 0.25, 0.016, 0.012, chrome, cube, lean)
      part(0, h + 0.347, back - 0.133 + lean * 0.095, 0.103, 0.057, 0.019, 0xe6b578, cube, lean)
      part(0, h + 0.48, back + 0.006 + lean * 0.24, 0.162, 0.09, 0.053, graphite, soft, lean)
      part(0, h + 0.214, torso + 0.159, 0.015, 0.421, 0.016, sole, cube, lean)
      for (let side of sides) {
        part(0.147 * side, h + 0.275, torso + 0.115, 0.052, 0.48, 0.046, pack, cube, lean)
        part(
          0.143 * side,
          h + 0.476,
          torso + 0.006 + lean * 0.192,
          0.06,
          0.061,
          0.365,
          pack,
          cube,
          lean,
        )
      }
    } else if (sport) {
      for (const side of sides)
        part(side * 0.156, h + 0.424, torso + 0.012, 0.045, 0.05, 0.25, sole, cube, lean)
      part(0, h + 0.291, torso - 0.158, 0.118, 0.151, 0.018, sole, cube, lean)
      part(0, h + 0.289, torso - 0.171, 0.059, 0.09, 0.017, shirt, cube, lean)
    }
    if (rig) {
      for (const l of rig.limbs) {
        const { shoulder, elbow, hand, hip, knee, ankle, shoe, bottom } = l
        bone(shoulder, elbow, 0.146, shirt)
        pivot(shoulder, rig.chest)
        part(0, 0, 0, 0.156, 0.14, 0.16, shirt, soft)
        pivot(elbow, rot)
        part(0, 0, 0, 0.133, 0.132, 0.127, shirt, oval)
        bone(elbow, hand, 0.114, sport ? skin : shirt)
        pivot(hand, rot)
        const fist = rig.fist
        part(0, -0.017 * fist, 0, 0.11 + 0.032 * fist, 0.15, 0.117 + 0.023 * fist, skin, soft)
        if (fist > 0.05)
          part(-0.053 * l.side, -0.014, 0.018, 0.058 * fist, 0.081 * fist, 0.083 * fist, skin, soft)
        bone(hip, knee, 0.183, sport ? graphite : jeans, thigh)
        pivot(knee, rot)
        part(0, 0, 0, 0.165, 0.151, 0.165, sport ? skin : jeans, oval)
        bone(knee, ankle, 0.141, sport ? skin : jeans)
        if (sport) part(0, -0.136, 0, 0.144, 0.157, 0.144, sole, tube)
        if (bottom < 0.085 && altitude < 0.02 && !rig.swimming && !rig.odmFlying) {
          pivot()
          const size = min(1, 1.08 - bottom * 13)
          part(ankle.x, 0.007, ankle.z + 0.054, 0.21 * size, 0.002, 0.345 * size, 0x495965, shadow)
        }
        pivot(ankle, shoe)
        part(0, -0.04, 0.057, 0.156, 0.145, 0.295, sole, soft)
        part(0, -0.087, 0.057, 0.17, 0.044, 0.311, i % 2 ? graphite : 0xcfd7dc, outsole)
        part(0, -0.04, -0.065, 0.098, 0.042, 0.049, shirt)
      }
      return
    }
    // 骑车时手掌固定在车把上，脚踝跟随曲柄。
    for (const side of sides) {
      const arm = 0.247 * side,
        sy = h + 0.411,
        sz = torso + 0.144 * lean
      rod(arm, sy, sz, 1.175, 0.156, 0.146, shirt)
      part(arm, sy, sz, 0.156, 0.14, 0.16, shirt, soft)
      part(arm, 1.175, 0.156, 0.133, 0.132, 0.127, shirt, oval)
      rod(arm, 1.175, 0.156, 1.244, 0.417, 0.114, shirt)
      part(arm, 1.244, 0.417, 0.11, 0.15, 0.117, skin, soft)
      const xx = side * 0.159,
        hip = -0.15 - 0.10 * lift
      const ankle = 0.487 + 0.178 * side * cos(phase),
        step = -0.066 + 0.178 * side * sin(phase)
      const dy = h - ankle,
        dv = step - hip,
        len = hypot(dy, dv)
      const bend = sqrt(max(0.0004, 0.421 ** 2 - (len * 0.5) ** 2)) / len
      const kneeY = (h + ankle) * 0.5 + dv * bend,
        kneeZ = (hip + step) * 0.5 + dy * bend
      rod(xx, h, hip, kneeY, kneeZ, 0.183, jeans, thigh)
      part(xx, kneeY, kneeZ, 0.165, 0.151, 0.165, jeans, oval)
      rod(xx, kneeY, kneeZ, ankle, step, 0.141, jeans)
      part(xx, ankle - 0.04, step + 0.066, 0.156, 0.145, 0.295, sole, soft)
      part(
        xx,
        ankle - 0.087,
        step + 0.066,
        0.17,
        0.044,
        0.311,
        i % 2 ? graphite : 0xcfd7dc,
        outsole,
      )
      part(xx, ankle - 0.04, step - 0.056, 0.098, 0.042, 0.049, shirt)
    }
    if (cycle) {
      part.trickCycle?.(0, 0)
      part.leanCycle?.(0)
    }
  }
  drawHuman.bicycle = bicycle
  return drawHuman
}
