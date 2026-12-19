// 局部 +Z 为前方。相位 0 是右脚跟着地，π 是左脚跟着地。
const { PI, sin, cos, sqrt, min, max } = Math
const tau = PI * 2
const mix = (a, b, t) => a + (b - a) * t
export function ease(a, b, x) {
  const t = min(1, max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// 一步（左右脚相继着地）的长度。慢推摇杆时先缩短步幅，不拖慢整个动作。
export function stepLength(speed, run) {
  const root = speed / sqrt(max(0.45, speed))
  // 高跑速时延长腾空步幅，避免双脚只靠加快频率追赶位移。
  return mix(min(0.85, 0.6 * root), min(2.08, 0.69 * root), run)
}

export function createPose() {
  return { legs: [{ side: -1 }, { side: 1 }] }
}

const ankleHeight = 0.11
const segment = 0.412
function foot(leg, t, step, run, weight, stance) {
  const support = min(1, t / stance)
  const swing = max(0, (t - stance) / (1 - stance))
  // 支撑期脚掌相对身体后移的距离恰好等于前进距离。离地后用三次曲线
  // 追回一个完整跨步，落地时相对地面的水平速度再次为零。
  const reach = stance * mix(0.39, 0.275, run)
  const m = 5 + 5 * run
  const coast = swing * (1 - swing) ** m - (1 - swing) * swing ** m
  const travel =
    2 * step * (reach - min(t, stance) + stance * ease(0, 1, swing) - (1 - stance) * coast)
  const heel = mix(0.235, 0.09, run)
  const toe = mix(0.58 + 0.42 * min(1, step / 0.85), 1.08, run)
  const push = 0.29 * ease(0.55, 0.98, support) + 0.71 * ease(0.81, 1.13, t / stance)
  const roll =
    -heel * (1 - ease(0, 0.16, support)) +
    toe * mix(push, ease(0.48, 1, support), run) -
    (toe + heel) * ease(0.13, mix(0.82, 0.89, run), swing)
  const angle = weight * roll
  // 从脚跟滚到前掌，鞋绕接触点旋转，脚踝跟着鞋走。
  const pivot = swing ? mix(-0.085, 0.199, ease(-0.08, 0.15, roll)) : roll < 0 ? -0.085 : 0.199
  const c = cos(angle),
    s = sin(angle)
  const rise = sin(PI * swing)
  const lift = rise * (1.35 - 0.7 * swing)
  const clearance = weight * lift * mix(0.058 * rise, 0.19 + 0.096 * rise, run)
  leg.angle = angle
  leg.contact = 1 - ease(0.005, 0.085, clearance)
  leg.ankle = 0.003 + ankleHeight * c + pivot * s + clearance
  leg.step = travel + ankleHeight * s + pivot * (1 - c)
  leg.shoeY = leg.ankle - 0.04 * c - 0.057 * s
  leg.shoeZ = leg.step - 0.04 * s + 0.057 * c
  leg.soleY = leg.shoeY - 0.047 * c
  leg.soleZ = leg.shoeZ - 0.047 * s
}

// 近景与中景共用关节位置。复用同一组数值，避免给每个行人逐帧分配对象。
export function samplePose(pose, phase, step, run, weight, quiet = 0) {
  const wave = cos(phase)
  const sway = weight * sin(phase - 0.1)
  // 限制每次支撑的行程。收步时步长和动作幅度同比减小，保持落脚时机不变。
  const fullStep = step / max(0.01, weight)
  const stance = min(mix(0.58, 0.34, run), mix(0.495, 0.45, run) / max(fullStep, 0.01))
  const stride = min(1, step / 0.85)
  const walkY = 0.921 - (0.011 + stride * 0.039) * (0.5 + 0.5 * cos(2 * phase - 0.3))
  const runY = 0.87 - 0.057 * cos(2 * phase - 1.74)
  // 静步略屈膝，减小上下起伏和脚掌翻滚，同时保持脚掌的支撑行程。
  const softY = 0.889 - 0.006 * cos(2 * phase - 0.3)
  let height = mix(0.919, mix(mix(walkY, softY, quiet), runY, run), weight)
  pose.shift = sway * mix(0.032, 0.017, run)
  pose.twist = weight * mix(0.116, 0.177, run) * cos(phase - 0.11)
  pose.pelvis = -weight * mix(0.16, 0.22, run) * wave
  pose.lean = 0.018 + weight * (0.028 + 0.145 * run + 0.009 * sin(2 * phase))
  pose.bob = weight * (0.004 + 0.005 * run) * sin(2 * phase - 0.9)
  for (const leg of pose.legs) {
    const side = leg.side
    const t = phase / tau + (side < 0 ? 0.5 : 0)
    foot(leg, t - Math.floor(t), step, run, weight * (1 - 0.4 * quiet), stance)
    leg.hip = -side * 0.103 * sin(pose.pelvis)
    leg.drop = side * 0.008 * sway
    // 跨大步时由骨盆让出余量，膝盖接近伸直时仍留有微小弯曲。
    const reach = sqrt(max(0, (2 * segment - 0.002) ** 2 - (leg.step - leg.hip) ** 2))
    const limit = leg.ankle + reach - leg.drop
    const overlap = max(0, 0.021 - Math.abs(height - limit))
    height = min(height, limit) - (overlap * overlap) / 0.084
  }
  pose.height = height
  for (const leg of pose.legs) {
    const dy = height + leg.drop - leg.ankle,
      dz = leg.step - leg.hip
    const len2 = dy * dy + dz * dz
    const bend = sqrt(max(0, (segment * segment) / len2 - 0.25))
    leg.kneeY = leg.ankle + dy * 0.5 + dz * bend
    leg.kneeZ = leg.hip + dz * 0.5 + dy * bend
    // 胳膊和对侧腿同步，肘和手稍后跟上。用角度驱动，保持上下臂等长不变。
    const drive = leg.side * weight
    leg.upper = -0.105 - 0.405 * run * weight - drive * mix(0.36, 0.77, run) * cos(phase - 0.13)
    leg.lower = 0.18 + 0.76 * run * weight - drive * mix(0.45, 0.91, run) * cos(phase - 0.34)
  }
  return pose
}
