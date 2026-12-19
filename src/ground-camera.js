// 水平环绕以角色为轴，俯仰以肩部为轴。用独立的时间步长保持转向响应。
import { ease } from './gait.js'
const { sin, cos, min, max, exp, PI, hypot } = Math
const clamp = (x, lo, hi) => max(lo, min(hi, x))
const damp = (a, b, rate, dt) => a + (b - a) * (1 - exp(-rate * dt))

export function groundCamera(cam, land, reduced) {
  let arm = 0,
    height = 0,
    framing = 0,
    reset = true,
    lastFirst = true
  const probe = (x, y, z) => land.surfaces.solid(x, z, y - 0.21, y + 0.16, 0.07)
  // 沿相机臂检测中心和两侧的近裁剪面。受阻时立即收臂，离开墙后缓慢伸回。
  function safeDistance(p, y, dx, dy, dz, span, rx, rz) {
    const count = Math.ceil(span / 0.23)
    const radius = clamp(cam.aspect * 0.13, 0.13, 0.29)
    for (let j = 1; j <= count; j++) {
      const k = j / count
      const x = p.x + dx * k,
        z = p.z + dz * k,
        h = y + dy * k
      const r = radius * min(1, k * span)
      if (probe(x, h, z) || probe(x - r * rx, h, z - r * rz) || probe(x + r * rx, h, z + r * rz))
        return max(0, ((j - 1) * span) / count - 0.055)
    }
    return span
  }
  function follow(p, dt, first, yaw, pitch) {
    const bike = p.kind === 2,
      swim = !!p.swimming,
      odmFly =
        !!p.odm?.equipped &&
        (p.odm.mode === 'reel' || p.odm.mode === 'glide' || (p.airborne && p.odm.mode === 'ready'))
    const odmLand = !!p.odm?.equipped && p.odm.mode === 'land',
      // 落地收势时，把 ODM 的压低视点、广角和拉远镜头随 landT 慢慢退回普通第三人称。
      flightMix = odmFly
        ? 1
        : odmLand
          ? clamp((p.odm.landT || 0) / Math.max(0.01, p.odm.landMax || 0.46), 0, 1)
          : 0
    const stuntArc =
      bike && p.bikeTrick && p.airborne && p.airDuration > 0
        ? sin(PI * clamp(p.airTime / p.airDuration, 0, 1))
        : 0
    const jump = p.act === 'jump' || odmLand
    const showAction = !first && !bike && p.act && !jump
    if (first !== lastFirst) {
      reset = true
      lastFirst = first
    }
    framing = damp(framing, showAction ? 1 : 0, 11, dt)
    if (framing < 0.001) framing = 0
    const seat =
      p.act === 'sit'
        ? ease(0.11, 0.71, p.actTime) * (p.reverse ? 1 : 1 - ease(0, 0.56, p.stopAge))
        : 0
    const slide = p.slide?.mix || 0
    const drop = p.low * 0.49 * (1 - slide) + slide * (first ? 0.89 : 0.69) + seat * 0.47
    const level = p.y || 0
    const landing =
      jump && !p.airborne ? Math.sin(Math.PI * min(1, p.landTime / 0.29)) ** 2 * p.landStrength : 0
    const eye = swim
      ? first
        ? 0.22
        : 0.16
      : bike
        ? 1.84
        : first
          ? 1.69
          : 1.37 - framing * 0.34 + (1.12 - (1.37 - framing * 0.34)) * flightMix
    const nod =
      reduced || bike || !first || jump
        ? 0
        : -p.weight *
          (1 - 0.78 * p.quiet) *
          (0.009 + 0.005 * p.run) *
          cos(2 * p.phase - 0.52 - 1.22 * p.run)
    let tilt = pitch
    const fov =
      (cam.aspect < 1 ? 82 : first || bike || swim ? 70 : 62) +
      flightMix * (cam.aspect < 1 ? 5 : 8) +
      stuntArc * (cam.aspect < 1 ? 4 : 6)
    cam.fov = fov - framing * (cam.aspect < 1 ? 10 : 7)
    if (first) {
      cam.position.set(
        p.x,
        level + eye + nod * (1 - slide) - drop - landing * (reduced ? 0.02 : 0.095),
        p.z,
      )
    } else {
      tilt = swim ? clamp(pitch - 0.14, -0.23, 0.45) : clamp(pitch - 0.21, -1.28, 0.36)
      const aim = eye - drop - landing * (reduced ? 0.01 : 0.06)
      height = reset ? aim : damp(height, aim, 15, dt)
      const rightX = -cos(yaw),
        rightZ = sin(yaw)
      // 镜头沿角色中轴后退，水平旋转时角色始终在屏幕中央。
      const groundDistance = 4.26 - framing * 0.66
      const distance = swim
        ? 3.9
        : bike
          ? 5.3 + stuntArc * 1.05
          : groundDistance + (5.05 - groundDistance) * flightMix
      // 仰视时相机不钻入地面，人物仍保留在构图内。
      const vertical = min(tilt, Math.asin(clamp((height - 0.32) / distance, 0, 1)))
      const dx = -sin(yaw) * cos(vertical) * distance
      const dy = -sin(vertical) * distance
      const dz = -cos(yaw) * cos(vertical) * distance
      const span = hypot(dx, dy, dz)
      // 水下时 surfaces.solid 会把湖面上方的地面基准当成“墙”，第三视角镜头不能再沿臂做地形收缩。
      const free = swim ? span : safeDistance(p, level + height, dx, dy, dz, span, rightX, rightZ)
      arm = reset ? free : min(free, damp(arm, free, 7.8, dt))
      const ratio = arm / span
      cam.position.set(p.x + dx * ratio, level + height + dy * ratio, p.z + dz * ratio)
    }
    reset = false
    let cameraRoll = 0
    if (!reduced) {
      if (flightMix > 0) cameraRoll = 0.03 * Math.sin((p.odm.clock || 0) * 8.35) * flightMix
      else if (stuntArc)
        cameraRoll = stuntArc * 0.028 * Math.sin(PI * 2 * (p.airTime / Math.max(0.001, p.airDuration)))
    }
    cam.rotation.set(tilt, yaw - PI, cameraRoll, 'YXZ')
    if (first && !bike) {
      p.eyeView ??= {}
      Object.assign(p.eyeView, { yaw, pitch: tilt, aspect: cam.aspect, fov: cam.fov })
    } else p.eyeView = null
    cam.updateProjectionMatrix()
    return first || arm < 0.93 ? p : null
  }
  return {
    follow,
    reset() {
      reset = true
      framing = 0
    },
  }
}
