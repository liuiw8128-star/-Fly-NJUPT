import { createRig, animateRig, animateSwim, animateOdm } from './rig.js'
import { closeModels } from './people.js'
import { parkedBikes } from './bikes.js'
import { createParkedBikeInstances } from './bike-instances.js'
import { population } from './students.js'
import { createPose, samplePose } from './gait.js'
import * as T from '../vendor/three.js'
const { sin, cos, PI, hypot } = Math,
  tau = PI * 2
const sides = [-1, 1]
// 活动只在玩家附近更新。所有小模型共用一个动态绘制批次。
export function campusLife(scene, land, software) {
  const crowd = population(land),
    visible = []
  const cap = software ? 92000 : 138000
  const geom = new T.BufferGeometry(),
    xyz = new Float32Array(cap * 3),
    rgb = new Float32Array(cap * 3)
  for (const [name, data] of [
    ['position', xyz],
    ['color', rgb],
  ])
    geom.setAttribute(name, new T.BufferAttribute(data, 3).setUsage(T.DynamicDrawUsage))
  const mesh = new T.Mesh(geom, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  mesh.frustumCulled = false
  geom.boundingSphere = new T.Sphere(new T.Vector3(420, 10, 745), 980)
  scene.add(mesh)
  const parkedInstances = createParkedBikeInstances(parkedBikes),
    detailedBikes = new Set(),
    parkedNear = []
  scene.add(parkedInstances.mesh)
  parkedInstances.sync(detailedBikes)
  const cube = new T.BoxGeometry().toNonIndexed(),
    oval = new T.IcosahedronGeometry(0.5, 0)
  const palette = new Map(),
    coats = [0xe56a44, 0x2975bc, 0xffcf4b, 0x28635d, 0xf5eee5, 0xb55064, 0x64b8d8, 0x1e3455]
  let ptr = 0,
    x = 0,
    z = 0,
    c = 1,
    s = 0
  let wheelieOn = false,
    wheelieCos = 1,
    wheelieSin = 0,
    trickOn = false,
    trickCos = 1,
    trickSin = 0,
    trickRollCos = 1,
    trickRollSin = 0
  function origin(X, Z, a = 0) {
    x = X
    z = Z
    c = cos(a)
    s = sin(a)
  }
  function part(u, y, v, w, h, d, col, shape = cube, tilt = 0) {
    const p = shape.attributes.position.array,
      n = shape.attributes.normal.array
    if (ptr + p.length > xyz.length) return
    let color = palette.get(col)
    if (!color) {
      color = new T.Color(col)
      palette.set(col, color)
    }
    const ct = cos(tilt),
      st = sin(tilt)
    if (basis) {
      const m = basis
      const px = x + m[0] * u + m[4] * y + m[8] * v,
        py = height + m[1] * u + m[5] * y + m[9] * v,
        pz = z + m[2] * u + m[6] * y + m[10] * v
      const dx = m[4] * ct + m[8] * st,
        dy = m[5] * ct + m[9] * st,
        dz = m[6] * ct + m[10] * st
      const fx = m[8] * ct - m[4] * st,
        fy = m[9] * ct - m[5] * st,
        fz = m[10] * ct - m[6] * st
      const lx = 0.21 * m[1] - 0.145 * m[0] + 0.101 * m[2],
        ly = 0.21 * dy - 0.145 * dx + 0.101 * dz,
        lz = 0.21 * fy - 0.145 * fx + 0.101 * fz
      for (let j = 0; j < p.length; j += 3) {
        const r = p[j] * w,
          t = p[j + 1] * h,
          f = p[j + 2] * d
        xyz[ptr] = px + m[0] * r + dx * t + fx * f
        xyz[ptr + 1] = py + m[1] * r + dy * t + fy * f
        xyz[ptr + 2] = pz + m[2] * r + dz * t + fz * f
        const k = 0.76 + lx * n[j] + ly * n[j + 1] + lz * n[j + 2]
        rgb[ptr++] = color.r * k
        rgb[ptr++] = color.g * k
        rgb[ptr++] = color.b * k
      }
      return
    }
    for (let j = 0; j < p.length; j += 3) {
      let U = u + p[j] * w
      let V = v + p[j + 2] * d * ct + p[j + 1] * h * st
      let Y = y + p[j + 1] * h * ct - p[j + 2] * d * st
      let ny = ct * n[j + 1] - st * n[j + 2],
        nz = st * n[j + 1] + ct * n[j + 2],
        nx = n[j]
      if (wheelieOn) {
        // 绕后轮接地点 (y=0, v=-0.585) 把整辆车和骑手一起翘起。
        const dy = Y,
          dv = V + 0.585
        Y = dy * wheelieCos + dv * wheelieSin
        V = -0.585 - dy * wheelieSin + dv * wheelieCos
        const turned = ny * wheelieCos + nz * wheelieSin
        nz = -ny * wheelieSin + nz * wheelieCos
        ny = turned
      }
      if (trickOn) {
        // 空中整组骑手与单车一起做腾空后空翻，同时压一点 tabletop 侧倾。
        const dy0 = Y - 0.93
        const u0 = U,
          nx0 = nx
        U = u0 * trickRollCos - dy0 * trickRollSin
        Y = 0.93 + u0 * trickRollSin + dy0 * trickRollCos
        nx = nx0 * trickRollCos - ny * trickRollSin
        ny = nx0 * trickRollSin + ny * trickRollCos
        const dy1 = Y - 0.93,
          dv = V,
          x1 = nx
        Y = 0.93 + dy1 * trickCos + dv * trickSin
        V = -dy1 * trickSin + dv * trickCos
        nx = x1
        const turned = ny * trickCos + nz * trickSin
        nz = -ny * trickSin + nz * trickCos
        ny = turned
      }
      xyz[ptr] = x + U * c + V * s
      xyz[ptr + 1] = Y
      xyz[ptr + 2] = z - U * s + V * c
      const k = 0.76 + 0.21 * ny - 0.145 * (c * nx + s * nz) + 0.101 * (c * nz - s * nx)
      rgb[ptr++] = color.r * k
      rgb[ptr++] = color.g * k
      rgb[ptr++] = color.b * k
    }
  }
  // 由 drawHuman 在画完地面影子之后、画车之前调用；0 表示放下前轮。
  part.leanCycle = (angle = 0) => {
    wheelieOn = angle !== 0
    if (angle) {
      wheelieCos = cos(angle)
      wheelieSin = sin(angle)
    }
  }
  part.trickCycle = (spin = 0, roll = 0) => {
    trickOn = Math.abs(spin) > 0.0001 || Math.abs(roll) > 0.0001
    if (trickOn) {
      trickCos = cos(spin)
      trickSin = sin(spin)
      trickRollCos = cos(roll)
      trickRollSin = sin(roll)
    }
  }
  const ring = new T.TorusGeometry(0.355, 0.044, 3, 12).rotateY(PI / 2).toNonIndexed()
  // 各部位绕角色自身的竖轴转动，换坐标系即可，沿用原来的单批次顶点缓冲。
  const rig = createRig(),
    matrix = new T.Matrix4(),
    worldRot = new T.Quaternion()
  const up = new T.Vector3(0, 1, 0)
  let basis = null,
    baseX,
    baseZ,
    heading,
    rightX,
    rightZ,
    height = 0
  function pivot(point, rotation) {
    if (!point) {
      basis = null
      origin(baseX, baseZ, heading)
      return
    }
    x = baseX + point.x * rightX + point.z * rightZ
    z = baseZ - point.x * rightZ + point.z * rightX
    height = point.y
    worldRot.setFromAxisAngle(up, heading).multiply(rotation)
    basis = matrix.makeRotationFromQuaternion(worldRot).elements
  }
  const close = closeModels(part, cube, oval, pivot)
  const pose = createPose()
  const ink = 0x20304b
  // 立体机动装置：腰间双刀箱、背部气瓶与调节器、胸前交叉皮带，以及手中的握把和刀身。
  const odmUp = new T.Vector3(0, 1, 0),
    odmA = new T.Vector3(),
    odmB = new T.Vector3(),
    odmMid = new T.Vector3(),
    odmDir = new T.Vector3(),
    odmQ = new T.Quaternion(),
    odmMuzzles = [new T.Vector3(), new T.Vector3()]
  let odmMuzzlesReady = false,
    playerRef = null
  function odmBone(a, b, width, color, shape = cube, depth = width) {
    odmMid.addVectors(a, b).multiplyScalar(0.5)
    odmDir.subVectors(b, a)
    const len = odmDir.length()
    if (len < 0.001) return
    odmQ.setFromUnitVectors(odmUp, odmDir.multiplyScalar(1 / len))
    pivot(odmMid, odmQ)
    part(0, 0, 0, width, len + 0.015, depth, color, shape)
  }
  function odmLocal(out, rotation, u, y, v) {
    return out.set(u, y, v).applyQuaternion(rotation).add(rig.root)
  }
  function drawOdmGear(p, time) {
    const o = p.odm,
      leather = 0x3a251d,
      leatherHi = 0x825f47,
      brass = 0xc9a45c,
      brassHi = 0xf0d797,
      armor = 0x32495b,
      edge = 0x8fa7b3,
      dark = 0x152331,
      tank = 0x3e6673,
      shine = 0xddebed,
      live = o.mode !== 'ready' && o.mode !== 'miss' && o.mode !== 'cling'
    pivot(rig.root, rig.pelvis)
    // 双肩而来的交叉胸带和横向固定带，全部随身躯转动。
    for (const s of [-1, 1]) {
      odmLocal(odmA, rig.chest, s * 0.188, 0.435, 0.173)
      odmLocal(odmB, rig.chest, -s * 0.174, 0.078, 0.187)
      odmBone(odmA, odmB, 0.031, leather, cube, 0.03)
      odmLocal(odmA, rig.chest, s * 0.191, 0.331, 0.181)
      odmLocal(odmB, rig.chest, s * 0.182, 0.086, 0.188)
      odmBone(odmA, odmB, 0.02, leatherHi, cube, 0.022)
    }
    odmLocal(odmA, rig.chest, -0.203, 0.309, 0.185)
    odmLocal(odmB, rig.chest, 0.203, 0.309, 0.185)
    odmBone(odmA, odmB, 0.029, leather, cube, 0.027)
    // 腰带、髋侧锁扣和大腿皮带。
    pivot(rig.root, rig.pelvis)
    part(0, 0.048, 0.2, 0.49, 0.08, 0.055, leather, cube)
    part(0, 0.048, -0.205, 0.49, 0.08, 0.055, leather, cube)
    part(0, 0.05, 0.231, 0.105, 0.067, 0.022, brass, cube)
    part(0, 0.05, 0.244, 0.048, 0.037, 0.013, brassHi, cube)
    for (const side of sides) {
      part(side * 0.252, 0.048, 0, 0.054, 0.08, 0.39, leather, cube)
      part(side * 0.257, 0.05, 0.17, 0.061, 0.062, 0.026, brass, cube)
      part(side * 0.165, -0.24, 0.014, 0.188, 0.052, 0.22, leather, oval)

      // 大腿外侧的双层刀箱：主装甲、上下盖板、外侧轨和露在后方的银色刀背。
      const x = side * 0.303
      part(side * 0.248, 0.05, -0.018, 0.105, 0.092, 0.255, dark, cube)
      part(x, -0.018, -0.01, 0.14, 0.405, 0.315, armor, cube)
      part(x, 0.176, -0.01, 0.154, 0.048, 0.337, edge, cube)
      part(x, -0.221, -0.01, 0.15, 0.04, 0.337, dark, cube)
      part(side * 0.381, -0.018, -0.01, 0.022, 0.33, 0.265, 0x718b9b, cube)
      part(side * 0.303, 0.022, -0.176, 0.112, 0.318, 0.027, 0x1d2e3d, cube)
      part(side * 0.303, 0.024, -0.193, 0.05, 0.317, 0.017, 0xb7c9cf, cube)
      part(x + 0.04, 0.024, -0.193, 0.031, 0.295, 0.023, shine, cube)
      part(x - 0.04, 0.024, -0.193, 0.031, 0.295, 0.023, shine, cube)
      part(side * 0.303, -0.132, 0.154, 0.068, 0.068, 0.032, edge, cube)
      part(side * 0.303, 0.12, 0.154, 0.074, 0.052, 0.03, brass, cube)
      // 腿侧发射器喷口，银色小圆盖朝后。
      part(side * 0.303, 0.146, -0.194, 0.075, 0.075, 0.07, armor, cube)
      part(side * 0.303, 0.146, -0.234, 0.046, 0.046, 0.038, brassHi, oval)

      // 背后的气瓶和铜阀。
      part(side * 0.108, 0.012, -0.248, 0.122, 0.342, 0.116, tank, oval)
      part(side * 0.108, 0.169, -0.248, 0.096, 0.057, 0.099, brass, oval)
      part(side * 0.108, 0.2, -0.248, 0.05, 0.05, 0.053, leatherHi, cube)
      part(side * 0.108, -0.155, -0.248, 0.105, 0.043, 0.105, dark, oval)
      part(side * 0.108, 0.036, -0.32, 0.04, 0.268, 0.016, 0x7c98a0, cube)
      part(side * 0.108, 0.13, -0.327, 0.05, 0.026, 0.025, brassHi, cube)
    }
    part(0, 0.052, -0.236, 0.228, 0.127, 0.106, dark, cube)
    part(0, 0.058, -0.303, 0.155, 0.071, 0.051, brass, cube)
    part(0, 0.061, -0.335, 0.062, 0.062, 0.03, brassHi, oval)
    part(0, 0.02, -0.335, 0.089, 0.019, 0.02, dark, cube)

    // 手中的扳机握把；只有进入机动状态才从握把里抽出刀身，平时收在刀箱里。
    for (const l of rig.limbs) {
      odmDir.subVectors(l.hand, l.elbow)
      if (odmDir.lengthSq() < 0.00001) continue
      odmDir.normalize()
      odmA.copy(l.hand).addScaledVector(odmDir, -0.095)
      odmB.copy(l.hand).addScaledVector(odmDir, 0.085)
      odmBone(odmA, odmB, 0.071, 0x25313c, cube, 0.06)
      odmA.copy(l.hand).addScaledVector(odmDir, 0.048)
      odmB.copy(l.hand).addScaledVector(odmDir, 0.1)
      odmBone(odmA, odmB, 0.084, brass, cube, 0.072)
      if (live) {
        odmA.copy(l.hand).addScaledVector(odmDir, 0.095)
        odmB.copy(l.hand).addScaledVector(odmDir, 0.68)
        odmBone(odmA, odmB, 0.031, shine, cube, 0.021)
        odmA.copy(l.hand).addScaledVector(odmDir, 0.125)
        odmB.copy(l.hand).addScaledVector(odmDir, 0.57)
        odmBone(odmA, odmB, 0.011, 0x8ca3b0, cube, 0.029)
      }
    }

    // 双索从这里出膛：留在腰后上方，绳索随后由 drawOdmLines 画到世界坐标。
    if (p === playerRef) {
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1,
          local = odmLocal(odmA, rig.pelvis, s * 0.303, 0.146, -0.237)
        const target = odmMuzzles[i]
        target.set(
          baseX + local.x * rightX + local.z * rightZ,
          local.y + (p.y || 0),
          baseZ - local.x * rightZ + local.z * rightX,
        )
      }
      odmMuzzlesReady = true
    }
    pivot()
  }
  function human(p, high, time, eye = null) {
    const {
      x: X,
      z: Z,
      a,
      id: i,
      phase,
      kind,
      dist,
      shirt = coats[i % 8],
      run,
      step,
      weight,
      bikePaint = 0,
      wheelie = 0,
    } = p
    if (eye) origin(eye.x, eye.z, p.eyeView.yaw)
    else origin(X, Z, a)
    const cycle = kind === 2,
      far = !eye && dist > (software ? 52 : 78)
    if (!cycle && !far) samplePose(pose, phase, step, run, weight, p.quiet)
    if (high) {
      baseX = x
      baseZ = z
      heading = eye ? p.eyeView.yaw : a
      rightX = c
      rightZ = s
      if (!cycle) {
        if (p.swimming) animateSwim(rig, p, pose, time)
        else if (p.odm?.equipped) animateOdm(rig, p, pose, time)
        else animateRig(rig, p, pose, time)
      }
      rig.aboveGround = p.airborne ? Math.max(0, p.y - p.shadowY) : 0
      let trickSpin = 0,
        trickTilt = 0,
        cycleLift = 0
      if (cycle && p.airborne) {
        cycleLift = Math.max(0, (p.y || 0) - (p.shadowY || 0))
        if (p.bikeTrick) {
          const total = Math.max(0.25, p.airDuration || 1),
            tuck = Math.max(0, Math.min(1, p.airTime / total)),
            spinT = Math.max(0, Math.min(1, (tuck - 0.035) / 0.79)),
            direction = p.bikeJumpDir || 1
          trickSpin = spinT * spinT * (3 - 2 * spinT) * PI * 2 * direction
          trickTilt = Math.sin(PI * tuck) * 0.38 * direction
        }
      }
      close(
        i,
        phase,
        kind,
        shirt,
        pose,
        dist < 10,
        cycle ? null : rig,
        eye ? p : null,
        eye?.y,
        bikePaint,
        wheelie,
        trickSpin,
        trickTilt,
        cycleLift,
        p,
      )
      if (!eye && !cycle && p.odm?.equipped) drawOdmGear(p, time)
      if (cycle) part.leanCycle(0)
      pivot()
      return
    }
    const b = cycle ? 0.15 : far ? -0.03 * weight * cos(2 * phase) : pose.height - 0.9
    if (far) {
      part(0, 0.5, 0, 0.34, 0.94, 0.28, ink)
      part(0, 1.19 + b, 0, 0.58, 0.7, 0.36, shirt)
      part(0, 1.73 + b, 0, 0.39, 0.42, 0.39, i % 3 ? 0x433538 : 0xa17454)
      if (cycle) part(0, 0.47, 0, 0.18, 0.67, 1.78, ink)
      return
    }
    if (dist < 27) {
      const face = cycle ? 0.22 : 0.04
      for (const side of [-1, 1]) {
        part(0.075 * side, 1.675 + b, face + 0.178, 0.032, 0.043, 0.02, ink)
        if (kind !== 1 && kind !== 3)
          part(
            0.177 * side,
            1.23 + b,
            cycle ? 0.29 : 0.18,
            0.051,
            0.46,
            0.04,
            ink,
            cube,
            cycle ? 0.34 : 0,
          )
      }
      if (kind !== 1 && kind !== 3)
        part(0, 1.09 + b, cycle ? -0.26 : -0.32, 0.31, 0.19, 0.07, 0x536687)
      if (i % 4 === 2) part(0, 1.815 + b, face - 0.22, 0.17, 0.29, 0.24, 0x352d34, oval)
    }
    part(0, 0.03, 0, 0.95, 0.036, cycle ? 1.95 : 0.7, 0x617779, oval)
    part(0, 1.14 + b, cycle ? 0.12 : 0, 0.5, 0.66, 0.34, shirt, cube, cycle ? 0.34 : pose.lean)
    part(0, 1.67 + b, cycle ? 0.22 : 0.04, 0.4, 0.45, 0.42, 0xffc497, oval)
    part(0, 1.82 + b, cycle ? 0.19 : 0, 0.45, 0.3, 0.46, i % 4 ? 0x352d34 : 0x85583d, oval)
    if (kind !== 1 && kind !== 3) part(0, 1.16 + b, cycle ? -0.14 : -0.2, 0.4, 0.51, 0.22, ink)
    for (const leg of pose.legs) {
      const side = leg.side
      if (cycle) {
        const swing = side * sin(phase) * 0.48
        part(0.15 * side, 0.48 + b, 0.11, 0.185, 0.83, 0.2, ink, cube, -0.23 - swing * 0.5)
        part(0.312 * side, 1.1 + b, 0.36, 0.146, 0.62, 0.17, shirt, cube, -0.94)
        part(
          0.15 * side,
          0.41 + 0.15 * side * cos(phase),
          0.07 + swing * 0.27,
          0.21,
          0.14,
          0.31,
          0xfbf6ed,
        )
        part(0, 0.39, 0.64 * side, 1, 1, 1, 0x1e3346, ring)
        continue
      }
      const { hip, kneeY, kneeZ, ankle, step: foot, upper, lower } = leg
      const thigh = pose.height + leg.drop,
        x = 0.115 * side
      part(
        x,
        (thigh + kneeY) / 2,
        (hip + kneeZ) / 2,
        0.184,
        0.47,
        0.18,
        ink,
        cube,
        Math.atan2(hip - kneeZ, thigh - kneeY),
      )
      part(
        x,
        (kneeY + ankle) / 2,
        (kneeZ + foot) / 2,
        0.15,
        0.46,
        0.15,
        ink,
        cube,
        Math.atan2(kneeZ - foot, kneeY - ankle),
      )
      part(x, leg.shoeY, leg.shoeZ, 0.19, 0.14, 0.3, 0xfbf6ed, cube, leg.angle)
      const arm = 0.292 * side,
        elbow = 1.34 + b - 0.28 * cos(upper),
        z = 0.28 * sin(upper)
      part(arm, elbow + 0.14 * cos(upper), z * 0.5, 0.146, 0.32, 0.17, shirt, cube, -upper)
      part(
        arm,
        elbow - 0.13 * cos(lower),
        z + 0.13 * sin(lower),
        0.13,
        0.31,
        0.13,
        shirt,
        cube,
        -lower,
      )
    }
    if (cycle) {
      const tint = bikePaint ? 0xff7a1f : 0x14d0b4
      part(0, 0.58, 0, 0.13, 0.13, 1.26, tint)
      part(0, 0.82, 0.54, 0.08, 0.99, 0.1, ink, cube, -0.2)
      part(0, 1.3, 0.47, 0.74, 0.09, 0.1, tint)
      part(0, 1.0, 0.6, 0.44, 0.28, 0.29, tint)
    }
  }
  // 双索、飞行的钩头和命中后拉紧的缆绳。和人物共用同一个动态顶点批次。
  function drawOdmLines(player, time) {
    const o = player?.odm
    if (!o?.equipped) return
    const st = o.mode
    if (st !== 'shoot' && st !== 'hooked' && st !== 'reel' && st !== 'reelTarget' && st !== 'miss') return
    let ax, ay, az
    if (st === 'miss') {
      if (!o.missEnd) return
      ax = o.missEnd.x
      ay = o.missEnd.y
      az = o.missEnd.z
    } else if (o.anchor) {
      ax = o.anchor.x
      ay = o.anchor.y
      az = o.anchor.z
    } else if (st === 'shoot' && o.shot) {
      ax = o.shot.missX
      ay = o.shot.missY
      az = o.shot.missZ
      if (ax === undefined) return
    } else return

    const muzzles = odmMuzzles
    if (!odmMuzzlesReady) {
      const ca = cos(player.a || 0),
        sa = sin(player.a || 0),
        baseY = (player.y || 0) + (st === 'reel' ? 0.87 : 0.85)
      for (let i = 0; i < 2; i++) {
        const side = i ? 1 : -1,
          u = side * 0.303,
          v = -0.237
        muzzles[i].set(player.x + u * ca + v * sa, baseY + 0.146, player.z - u * sa + v * ca)
      }
    }
    let progress = 1
    if (st === 'shoot' && o.shot) progress = Math.max(0, Math.min(1, o.shot.t))
    else if (st === 'miss') progress = Math.max(0, 1 - o.missT / 0.22)

    // 绳索用世界坐标画；先退出人物局部坐标系，避免沿用最后一个路人的位置和朝向。
    origin(0, 0, 0)
    baseX = baseZ = heading = 0
    rightX = 1
    rightZ = 0
    basis = null
    const from = new T.Vector3(),
      aim = new T.Vector3(),
      end = new T.Vector3()
    for (let i = 0; i < 2; i++) {
      from.copy(muzzles[i])
      if (st === 'shoot' && o.shot && !o.anchor) {
        aim.set(ax, ay, az)
      } else {
        // 两个钩头在锚点两侧隔开一点，命中人物/单车时也是左右双索。
        let px = -(az - from.z),
          pz = ax - from.x
        const plen = hypot(px, pz) || 1
        px /= plen
        pz /= plen
        const off = i ? 0.036 : -0.036
        aim.set(ax + px * off, ay, az + pz * off)
      }
      end.copy(from).lerp(aim, progress)
      odmBone(from, end, 0.019, 0xd8f7ff, cube, 0.018)
      // 钩头：亮钢色的四棱尖头、两枚翼片和尾部的暗色箍。
      pivot(end, odmQ)
      part(0, 0, 0, 0.085, 0.125, 0.085, 0xf0fcff, oval)
      part(0, -0.058, 0, 0.066, 0.056, 0.066, 0x577e93, cube)
      part(0.057, 0.012, 0, 0.032, 0.13, 0.042, 0xb9d5df, cube)
      part(-0.057, 0.012, 0, 0.032, 0.13, 0.042, 0xb9d5df, cube)
    }
    pivot()
    if (o.vent > 0.03 && (st === 'shoot' || st === 'reel' || st === 'miss')) {
      // 腿侧喷口喷出的浅色瓦斯雾，越飘越淡，不用额外贴图。
      const a = Math.min(1, o.vent),
        seed = Math.floor(o.clock * 24)
      for (let side = -1; side <= 1; side += 2)
        for (let k = 0; k < 3; k++) {
          const q = ((seed + k * 3.7 + side) % 2 + 2) % 2,
            age = q * 0.28,
            r = 0.055 + 0.17 * age
          origin(
            player.x + side * 0.29 * cos(player.a) + 0.12 * sin(time * 4 + k + side),
            player.y + 0.86 + 0.09 * q,
            player.z - side * 0.29 * sin(player.a) - 0.14 - 0.32 * age,
          )
          part(0, 0, 0, r, r * 0.8, r * 1.3, k === 1 ? 0xe9fbff : 0xb6e7f1, oval, age * 5)
        }
    }
    pivot()
  }
  function ringlet(X, Z, r, color, stretch = 1) {
    const count = 18
    for (let j = 0; j < count; j++) {
      const a = (tau * j) / count
      origin(X + r * cos(a), Z + r * sin(a) * stretch, Math.atan2(-sin(a), cos(a) * stretch))
      part(0, 0.213, 0, 0.062, 0.028, r * 0.36 * hypot(sin(a), stretch * cos(a)), color)
    }
  }
  const gentle = !matchMedia('(prefers-reduced-motion: reduce)').matches
  const petal = new T.OctahedronGeometry(0.5, 0)
  const down = new T.IcosahedronGeometry(0.5, 1)
  const dorms = land.dorms
  // 4 只黑天鹅共用一套可接管状态：wild 沿湖面巡游，ridden 跟着玩家，falling 是空中下车后自由坠落。
  const swans = Array.from({ length: 4 }, (_, i) => ({
    id: i,
    state: 'wild',
    env: 'water',
    x: 548 + (13 + i * 2.3),
    z: 1151,
    y: 0,
    a: 0,
    phase: i * 0.9,
    vy: 0,
    wheelie: 0,
    gooseSpeed: 0,
  }))
  const wake = [],
    spray = []
  let lastDrop = 0
  function tick(t, dt, pos, heading, speed, light, snow, reset, skip = null, player = null) {
    ptr = 0
    playerRef = player
    odmMuzzlesReady = false
    const near = (X, Z, r = 155) => hypot(pos.x - X, pos.z - Z, pos.y) < r
    if (reset) {
      wake.length = spray.length = 0
    }
    const surface = land.surface(pos.x, pos.z, pos.y)
    if (speed > 9 && t - lastDrop > 0.055 && ((surface.water && pos.y < 7.6) || surface.leaves)) {
      lastDrop = t
      const water = surface.water
      if (water) wake.push([pos.x, pos.z, t])
      for (let i = 0; i < (water ? 6 : 3); i++) {
        const spread = (i % 2 ? 1 : -1) * (2 + Math.random() * 4)
        spray.push({
          x: pos.x,
          y: water ? 0.25 : pos.y - 2.2,
          z: pos.z,
          t,
          dx: cos(heading) * spread,
          dz: sin(heading) * spread,
          vy: water ? 5 + Math.random() * 4 : 2 + Math.random() * 3,
          water,
        })
      }
    }
    while (wake.length && t - wake[0][2] > 1) wake.shift()
    while (spray.length && t - spray[0].t > 1.25) spray.shift()
    for (let i = 0; i < wake.length; i += 3) {
      let [X, Z, time] = wake[i]
      ringlet(X, Z, 0.6 + 4.6 * (t - time), 0xc2f7fc, 0.69)
    }
    for (const q of spray) {
      let age = t - q.t,
        y = q.y + age * (q.vy - age * (q.water ? 9 : 5))
      if (y < 0.22) continue
      origin(q.x + age * q.dx, q.z + age * q.dz, age * 7 + q.dx)
      part(
        0,
        y,
        0,
        0.19,
        0.09,
        0.35,
        q.water || snow ? 0xe3fcff : q.dx > 0 ? 0xffb43d : 0x88c948,
        oval,
        age * 11,
      )
    }
    visible.length = 0
    // 前景只在玩家主动选择第一人称时绘制，第三人称被墙挡住时不切换视角。
    if (
      player?.eyeView &&
      player === skip &&
      player.kind !== 2 &&
      (player.fightPose || player.slide || player.act === 'jump')
    )
      human(player, true, t, pos)
    for (const p of crowd.students) {
      if (p === skip) continue
      p.dist = hypot(pos.x - p.x, pos.z - p.z, pos.y - 1.6 - (p.y || 0))
      if (p.dist >= (software ? 162 : 207)) continue
      // 路人靠近时仍保留模型。玩家与对手的间距由移动系统处理。
      visible.push(p)
    }
    const priority = (p) =>
      p === player || p.engaged ? 3 : p.reaction === 'help' ? 2 : p.reaction && p.dist < 14 ? 1 : 0
    visible.sort((a, b) => priority(b) - priority(a) || a.dist - b.dist)
    for (let i = 0; i < visible.length; i++) {
      const p = visible[i]
      if (ptr / 3 > cap - 6500) {
        visible.length = i
        break
      }
      const begin = ptr
      human(
        p,
        p.engaged ||
          p === player ||
          p.reaction === 'help' ||
          (i < (software ? 9 : 15) && p.dist < (software ? 17 : 25)),
        t,
      )
      // 仅升高角色模型。第一人称前景用相机的世界坐标，不能重复升高。
      if (p.y) for (let j = begin + 1; j < ptr; j += 3) xyz[j] += p.y
      if (p.hitFlash > 0 && gentle) {
        const k = 0.47 * Math.min(1, p.hitFlash / 0.16)
        for (let j = begin; j < ptr; j += 3) {
          rgb[j] += k * (1 - rgb[j])
          rgb[j + 1] *= 1 - k * 0.72
          rgb[j + 2] *= 1 - k * 0.83
        }
      }
    }
    drawOdmLines(player, t)
    // 800 辆停靠单车：全部由 InstancedMesh 画轻量版；最近几辆再换成精细车模。
    // 被骑走的车两者都不在这里画，骑行者会用同一套精细车模。
    detailedBikes.clear()
    parkedNear.length = 0
    const detailedCount = software ? 4 : 10
    for (const bike of parkedBikes) {
      if (bike.taken) continue
      const d = hypot(pos.x - bike.x, pos.z - bike.z, pos.y - (bike.y || 0) - 1.1)
      if (d > (software ? 30 : 45)) continue
      bike._distance = d
      parkedNear.push(bike)
    }
    parkedNear.sort((a, b) => a._distance - b._distance)
    const detailed = Math.min(detailedCount, parkedNear.length)
    for (let i = 0; i < detailed; i++) {
      const bike = parkedNear[i]
      detailedBikes.add(bike)
      const by = bike.y || 0,
        begin = ptr
      origin(bike.x, bike.z, bike.a)
      close.bicycle(bike.phase, true, bike.paint)
      if (by) for (let j = begin + 1; j < ptr; j += 3) xyz[j] += by
    }
    parkedInstances.sync(detailedBikes)
    for (let i = 0; i < 2; i++) {
      let p = (t * 7.3 + 125 * i) % 260,
        Z = i ? 910 + p : 1170 - p,
        X = 480 + (1190 - Z) / 84 + (i ? -3 : 3)
      if (!near(X, Z, 210)) continue
      origin(X, Z, i ? 0 : PI)
      part(0, 1.38, -0.56, 1.86, 2.12, 2.54, 0xf7f5e7)
      part(0, 1.38, -0.56, 1.92, 0.48, 2.59, 0x178769)
      part(0, 0.93, 1.27, 1.77, 1.24, 1.17, 0x168367)
      part(0, 1.76, 1.27, 1.68, 0.86, 1.04, 0x214665)
      part(0, 2.23, 1.26, 1.84, 0.15, 1.24, 0xf7f5e7)
      for (let u of [-0.9, 0.9])
        for (let v of [-1.23, 1.25]) part(u, 0.39, v, 0.28, 0.82, 0.82, ink, oval)
    }
    for (const b of crowd.balls)
      if (near(b.x, b.z, 205)) {
        origin(b.x, b.z)
        part(0, 0.39 + 0.72 * Math.abs(sin(t * 3.5)), 0, 0.72, 0.72, 0.72, 0xfff6d4, oval)
      }
    // 贴近盛开的树冠才绘制飘落的花瓣，各棵树按世界坐标独立循环。
    if (gentle && !snow && pos.y < 22 && pos.z > 880 && pos.z < 1270) {
      for (const [X, Z, H, R] of land.flowering) {
        if (!near(X, Z, 42)) continue
        for (let j = 0; j < (software ? 7 : 12) && ptr / 3 < cap - 8900; j++) {
          const a = j * 2.4 + Z,
            age = (t * (0.11 + 0.019 * sin(a)) + j * 0.618 + X * 0.07) % 1
          const wind = age * (X < 480 ? 4.4 : -4.8)
          origin(
            X + R * cos(a) + wind + 0.5 * sin(t * 1.49 + a),
            Z + R * sin(a) + age * 3 + 0.37 * sin(a * 2 + t),
            a + t * 1.75,
          )
          const r = 0.115 * Math.min(1, age * 10, (1 - age) * 9)
          part(
            0,
            0.04 + H * 0.83 * (1 - age),
            0,
            r,
            0.26 * r,
            r * 1.6,
            j % 2 ? 0xffaebe : 0xffebdd,
            petal,
            a + t * 3.4,
          )
        }
      }
    }
    // 黑天鹅：wild 沿湖面巡游；被骑走时交给玩家模型；free / falling 留在原地或坠落。
    if (near(548, 1151, 185))
      for (const sw of swans) {
        const i = sw.id
        if (sw.state === 'wild') {
          const a = t * 0.14 + i * 0.38
          sw.x = 548 + (13 + i * 2.3) * cos(a)
          sw.z = 1151 + (7 + i * 1.45) * sin(a)
          sw.a = Math.atan2(-sin(a) * 1.7, cos(a))
          sw.y = 0
          sw.env = 'water'
          sw.phase = t * 2.2 + i * 0.9
          sw.gooseSpeed = 1
        } else if (sw.state === 'falling') {
          sw.vy -= 18 * dt
          const next = sw.y + sw.vy * dt
          const water = land.water.depth(sw.x, sw.z) > 0.02
          const floor = water ? 0 : land.surfaces.support(sw.x, sw.z, sw.y + 0.31, 0.28)
          sw.phase = (sw.phase || 0) + dt * 7
          sw.gooseSpeed = 1
          if (sw.vy <= 0 && next <= floor + 0.02) {
            sw.y = floor
            sw.vy = 0
            sw.state = 'free'
            sw.env = water ? 'water' : 'land'
          } else {
            sw.y = next
            sw.env = 'air'
          }
        } else if (sw.state === 'free') {
          sw.phase = (sw.phase || 0) + dt * (sw.env === 'land' ? 0.8 : 1.2)
          sw.gooseSpeed = 0
        }
        if (sw.state === 'ridden') continue
        if (sw.state === 'wild') {
          const dir = sw.a
          for (let j = 1; j <= 2; j++)
            ringlet(
              sw.x - j * sin(dir),
              sw.z - j * cos(dir),
              0.65 + j * 0.37 + 0.09 * sin(3 * t + i),
              0xade4ed,
              0.64,
            )
        }
        origin(sw.x, sw.z, sw.a)
        sw.wheelie = 0
        sw.gooseMoving = sw.state === 'wild'
        const fine = near(sw.x, sw.z, 54) && ptr / 3 < cap - 6100
        close.goose(sw, sw.phase || 0, fine)
      }
    // 不同楼层按不同时间点亮。
    if (light > 0.09)
      for (const [X, Z, w, d, h, a] of dorms)
        if (near(X, Z, 145)) {
          origin(X, Z, a)
          let N = Math.round(w / 3.1),
            M = Math.round(h / 3.55)
          for (let i = 0; i < N; i++)
            for (let j = 0; j < M; j++) {
              const f = sin(X * 0.45 + Z + i * 7.9 + j * 1.7) * 344.72,
                seed = f - Math.floor(f)
              if (seed > 0.71 * light) continue
              part(
                ((i + 0.5) / N - 0.5) * w,
                ((j + 0.55) * h) / M,
                d * 0.5 + 0.08,
                (w / N) * 0.56,
                1.32,
                0.05,
                seed < 0.27 ? 0xffd58a : 0xffebb1,
              )
            }
        }
    geom.setDrawRange(0, ptr / 3)
    mesh.visible = ptr > 0
    for (let name of ['position', 'color']) {
      const attr = geom.attributes[name]
      attr.clearUpdateRanges?.()
      attr.addUpdateRange?.(0, ptr)
      attr.needsUpdate = true
    }
    return surface
  }
  tick.crowd = crowd
  tick.visible = visible
  tick.parked = parkedInstances
  tick.swans = swans
  return tick
}
