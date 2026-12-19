// 只构建一份局部几何，行走、跑步和踩踏共用同一套关节坐标。
import {
  Vector3,
  Quaternion,
  BufferGeometry,
  Float32BufferAttribute,
  TorusGeometry,
  IcosahedronGeometry,
} from '../vendor/three.js'
import { firstPerson } from './first-person.js'
const { PI, sin, cos, hypot, atan2, sqrt, min, max, abs } = Math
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
  const down = new IcosahedronGeometry(0.5, 1)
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
    rot = new Quaternion(),
    gs = Array.from({ length: 12 }, () => new Vector3())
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
  // 黑天鹅坐骑：游水时划脚，上岸时两条橙腿迈步，腾空/翘头时展开整排飞羽。
  // o 可以是骑乘中的玩家，也可以是 life.js 里的野生/下鹅后的天鹅状态。
  function gooseFigure(o, phase = 0, detail = true) {
    const env = o.gooseEnv || o.env || (o.airborne ? 'air' : 'water'),
      air = env === 'air' || !!o.airborne,
      water = !air && env === 'water',
      ground = !air && !water,
      lift = min(1, max(0, (o.wheelie || 0) / 0.52)),
      stride = o.gooseSpeed || 0,
      wave = sin(phase),
      bob = air ? 0.02 * sin(phase * 0.75) : water ? 0.035 * sin(phase * 1.1) : 0.028 * sin(phase * 2),
      base = (ground ? 0.69 : air ? 0.56 : 0.484) + bob,
      plumage = detail ? down : oval,
      top = base - 0.484
    // 饱满的黑色躯干与向后散开的尾羽。
    part(0, base, 0, 1.12, 0.805, 2.1, 0x142535, plumage)
    const tailSwing = air ? 0.13 * sin(phase * 0.85) : 0.15 * sin(phase * 0.48)
    for (let k = 0; k < 3; k++) {
      const off = k - 1
      part(
        off * 0.2,
        base + 0.18 + 0.035 * abs(off),
        -1.02 - 0.04 * abs(off),
        0.34,
        0.16,
        0.82,
        k === 1 ? 0x2a4055 : 0x1d3042,
        oval,
        -0.17 + tailSwing + off * 0.13,
      )
    }
    // 翅膀：平时收拢；翘头时像炫耀一样把飞羽慢慢展开，腾空时完全扇开。
    const spread = air ? 1 : min(1, max(0.12, 0.11 + 0.93 * lift + 0.06 * (1 + sin(phase * 1.5))))
    if (!detail || spread < 0.42) {
      for (const side of sides) {
        part(side * 0.383, base + 0.175, -0.126, 0.531, 0.517, 1.59, 0x263a4d, plumage, 0.17)
        if (detail)
          for (let k = 0; k < 4; k++)
            part(
              side * (0.438 - k * 0.035),
              base + 0.23 + k * 0.043,
              -0.411 - k * 0.135,
              0.242,
              0.221,
              0.796,
              k === 3 ? 0xd3dfe6 : k % 2 ? 0x213042 : 0x30475d,
              oval,
              0.32 + k * 0.067,
            )
      }
    } else {
      const beat = air ? sin(phase) : 0.25 * sin(phase * 1.5) * lift,
        span = 0.55 + 1.08 * spread,
        wingY = base + 0.22 + beat * 0.28
      for (const side of sides) {
        const cx = side * (0.27 + span * 0.5),
          sweep = (air ? beat : 0.15) * 0.2
        part(cx, wingY, -0.13, span, 0.16 + 0.05 * spread, 1.62, 0x263a4d, oval, 0.11 + sweep)
        if (detail) {
          for (let k = 0; k < 4; k++) {
            const f = k / 3
            part(
              side * (0.5 + span * (0.22 + f * 0.24)),
              wingY + 0.035 - 0.055 * k + beat * 0.035 * k,
              -0.22 - 0.16 * k * spread,
              0.48 + span * 0.22,
              0.105,
              1.12 - 0.2 * k,
              k === 3 ? 0xd3dfe6 : k % 2 ? 0x213042 : 0x30475d,
              oval,
              0.24 + sweep + k * 0.075,
            )
          }
        }
      }
    }
    // S 形长颈：在地面和水面会左右摇摆；飞起来时向前伸平。
    const neckRise = !air && o.mount === 'swan' ? 0.34 : 0,
      neckBias = o.mount === 'swan' ? (air ? 0.12 : 0.24) : 0,
      dip = air ? 0 : 0.19 * Math.pow(0.5 + 0.5 * sin(phase * 1.15 + 0.7), 4),
      sway = air
        ? 0.022 * sin(phase * 1.3)
        : ((o.mount === 'swan' ? 0.16 : 0.1) + 0.07 * lift) * sin(phase * 0.82 + 0.4)
    for (let j = 0; j < 10; j++) {
      const k = j / 9
      let nx, ny, nz
      if (air) {
        nx = sway * k * k * 0.4 + neckBias * k * k
        ny = base + 0.17 + j * 0.067 + 0.018 * sin(phase * 0.8 + k)
        nz = 0.58 + j * 0.064
      } else {
        nx = sway * k * k + neckBias * k * k
        ny = 0.65 + top + j * 0.117 + neckRise * k - dip * k
        nz = 0.575 + 0.213 * sin(k * 6) + 0.247 * k + dip * k
      }
      part(
        nx,
        ny,
        nz,
        0.234 - 0.063 * k,
        0.244,
        0.25,
        0x16283b,
        oval,
      )
    }
    const headX = (air ? sway * 0.4 : sway) + neckBias,
      headY = air
        ? base + 0.17 + 9 * 0.067 + 0.018 * sin(phase * 0.8 + 1)
        : 1.737 + top + neckRise - dip,
      headZ = air ? 0.58 + 9 * 0.064 : 0.858 + dip
    part(headX, headY, headZ, 0.348, 0.329, 0.462, 0x162430, detail ? down : oval)
    part(headX, headY - 0.043, headZ + 0.303, 0.208, 0.135, 0.344, 0xf45841, oval, 0.12)
    if (detail) {
      part(headX, headY - 0.062, headZ + 0.39, 0.171, 0.116, 0.05, 0xffd9ab)
      for (const s of sides)
        part(headX + s * 0.152, headY + 0.034, headZ + 0.081, 0.047, 0.046, 0.045, 0xf5b868, oval)
    }
    // 两条腿：岸上踩自行车式的大步；水里悄悄划水；飞在天上时收向腹后。
    if (ground) {
      const moving = stride > 0.06 || o.gooseMoving
      for (const s of sides) {
        const ph = phase + (s > 0 ? 0 : PI),
          swing = moving ? sin(ph) : 0.08 * sin(phase * 0.6 + s),
          raise = moving ? max(0, cos(ph)) * 0.17 : 0.015,
          hip = gs[0].set(s * 0.27, base - 0.22, 0.1),
          ankle = gs[1].set(s * (0.49 + 0.025 * sin(ph)), 0.045 + raise, 0.13 + 0.25 * swing),
          knee = gs[2].set(
            s * 0.57,
            (hip.y + ankle.y) * 0.5 + 0.04,
            (hip.z + ankle.z) * 0.5 + 0.13 + 0.04 * swing,
          )
        part(hip.x, hip.y, hip.z, 0.125, 0.145, 0.145, 0x1b2b3c, oval)
        bone(hip, knee, 0.07, 0xc27c35, oval)
        pivot()
        bone(knee, ankle, 0.052, 0xd28a3e, oval)
        pivot()
        part(ankle.x, ankle.y - 0.025, ankle.z + 0.07, 0.18, 0.058, 0.34, 0xff7a2f, oval, 0.18 + swing * 0.16)
      }
    } else if (water) {
      // 只给骑乘中的鹅画划水的脚；野生/闲置的鹅保持原版的轻量造型，避免湖边多只近景鹅同时做骨节变换。
      if (o.mount === 'swan') for (const s of sides) {
        const kick = sin(phase * 2 + (s > 0 ? 0 : PI)),
          hip = gs[0].set(s * 0.28, base - 0.15, 0.06),
          knee = gs[1].set(s * 0.5, base - 0.26, 0.11 + 0.06 * kick),
          ankle = gs[2].set(s * 0.48, 0.145 + 0.07 * kick, 0.25 + 0.13 * kick)
        bone(hip, knee, 0.06, 0xc27c35, oval)
        pivot()
        bone(knee, ankle, 0.05, 0xd28a3e, oval)
        pivot()
        part(ankle.x, ankle.y, ankle.z + 0.03, 0.18, 0.058, 0.34, 0xff7a2f, oval, 0.26 * kick)
      }
    } else {
      for (const s of sides) {
        part(s * 0.23, base - 0.22, -0.5, 0.115, 0.12, 0.68, 0xc27c35, oval, -0.28)
        part(s * 0.23, base - 0.3, -0.86, 0.18, 0.058, 0.34, 0xff7a2f, oval, -0.2)
      }
    }
  }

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
    owner = null,
  ) {
    const cycle = kind === 2,
      goose = cycle && owner?.mount === 'swan',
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
    const gooseAir = goose && !!(owner?.airborne || owner?.gooseEnv === 'air'),
      gooseGround = goose && owner?.gooseEnv === 'land',
      h = cycle ? 1.06 + 0.035 * lift + (gooseGround ? 0.18 : 0) : 0,
      lean = cycle ? (goose ? 0.25 - 0.48 * lift - (gooseAir ? 0.08 : 0) : 0.47 - 0.33 * lift) : 0,
      bob = cycle ? 0 : pose.bob
    const torso = cycle ? (goose ? -0.01 - 0.06 * lift : -0.02 - 0.09 * lift) : 0,
      neck = cycle ? (goose ? 0.12 - 0.1 * lift : 0.135 - 0.17 * lift) : 0
    const hy = cycle ? h + 0.67 : 0,
      hz = cycle ? neck + 0.04 : 0
    const altitude = rig?.aboveGround || cycleLift || 0
    const flight = min(1, (rig?.airHeight || 0) + altitude)
    const prone = (rig?.prone || 0) * (1 - min(1, flight * 3))
    const alarm = rig?.alarm || 0
    const grounded = rig ? max(0, 1 - (rig.root.y - 0.14) / 0.3) : 0
    if (!rig?.swimming && !rig?.odmFlying && !(goose && owner?.gooseEnv === 'water'))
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
    if (goose) gooseFigure(owner, phase, detail)
    else if (cycle) bicycle(phase, detail, paint)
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
    if (goose) {
      // 骑鹅：右手像马戏团领班一样高举挥舞，左手平时揽着鹅颈；翘头或腾空时两臂一起展开。
      const sy = h + 0.411,
        sz = torso + 0.144 * lean,
        wave = sin(phase * 1.7),
        free = gooseAir ? 1 : min(1, lift * 1.15)
      for (const side of sides) {
        const shoulder = gs[0].set(side * 0.247, sy, sz)
        let elbow, hand
        if (side > 0) {
          elbow = gs[1].set(0.53, sy + 0.09 + 0.04 * wave, sz - 0.01)
          hand = gs[2].set(
            0.88,
            sy + 0.23 + 0.13 * sin(phase * 2.3) + (gooseAir ? 0.12 * sin(phase) : 0),
            sz + 0.05,
          )
        } else {
          const narrowElbow = gs[1].set(-0.32, sy - 0.13, sz + 0.2),
            narrowHand = gs[2].set(-0.16, h + 0.18, 0.56),
            broadElbow = gs[3].set(-0.54, sy + 0.04 + (gooseAir ? 0.11 * sin(phase) : 0), sz - 0.04),
            broadHand = gs[4].set(-0.91, sy + 0.16 + 0.1 * wave, sz + 0.03)
          elbow = narrowElbow.lerp(broadElbow, free)
          hand = narrowHand.lerp(broadHand, free)
        }
        bone(shoulder, elbow, 0.146, shirt)
        pivot()
        part(shoulder.x, shoulder.y, shoulder.z, 0.156, 0.14, 0.16, shirt, soft)
        part(elbow.x, elbow.y, elbow.z, 0.133, 0.132, 0.127, shirt, oval)
        bone(elbow, hand, 0.114, shirt)
        pivot()
        part(hand.x, hand.y, hand.z, 0.11, 0.15, 0.117, skin, soft)
        // 腿：左腿搭在鹅肩一侧、右腿垂在鹅身另一边；飞起来后两腿一起向后飘。
        const hip = gs[0].set(side * 0.155, h - 0.02, 0)
        let knee, ankle
        if (gooseAir) {
          knee = gs[1].set(side * 0.3, h - 0.02 + 0.04 * sin(phase + side), -0.28)
          ankle = gs[2].set(side * 0.265, h - 0.09 + 0.06 * sin(phase * 0.9 + side), -0.67)
        } else if (side < 0) {
          knee = gs[1].set(-0.48, h - 0.06, 0.19)
          ankle = gs[2].set(-0.43, h - 0.42, 0.37 + 0.035 * sin(phase))
        } else {
          knee = gs[1].set(0.47, h - 0.11, 0.1)
          ankle = gs[2].set(0.4, h - 0.5, -0.06 + 0.035 * sin(phase + PI))
        }
        bone(hip, knee, 0.183, jeans, thigh)
        pivot()
        part(knee.x, knee.y, knee.z, 0.165, 0.151, 0.165, jeans, oval)
        bone(knee, ankle, 0.141, jeans)
        pivot()
        part(ankle.x, ankle.y - 0.04, ankle.z + 0.06, 0.156, 0.145, 0.295, sole, soft)
        part(
          ankle.x,
          ankle.y - 0.087,
          ankle.z + 0.06,
          0.17,
          0.044,
          0.311,
          i % 2 ? graphite : 0xcfd7dc,
          outsole,
        )
        part(ankle.x, ankle.y - 0.04, ankle.z - 0.056, 0.098, 0.042, 0.049, shirt)
      }
    } else {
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
    }
    if (cycle) {
      part.trickCycle?.(0, 0)
      part.leanCycle?.(0)
    }
  }
  drawHuman.bicycle = bicycle
  drawHuman.goose = gooseFigure
  return drawHuman
}
