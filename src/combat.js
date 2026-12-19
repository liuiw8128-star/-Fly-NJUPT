import { witnesses } from './witnesses.js'
import { impactFeedback } from './impact.js'
const launchChance = 0.08
import { stepLength, ease } from './gait.js'
import { fightUI } from './fight-ui.js'
const { abs, atan2, min, max, sin, cos, hypot, PI } = Math
const moves = {
  jab: {
    label: '刺拳',
    duration: 0.39,
    link: 0.73,
    contact: 0.26,
    range: 1.19,
    damage: 14,
    push: 0.245,
  },
  hook: {
    label: '摆拳',
    duration: 0.54,
    link: 0.79,
    contact: 0.36,
    range: 1.17,
    damage: 23,
    push: 0.55,
  },
  cross: {
    label: '重拳',
    duration: 0.53,
    link: 0.73,
    contact: 0.32,
    range: 1.3,
    damage: 20,
    push: 0.44,
  },
  kick: {
    label: '踢击',
    duration: 0.7,
    link: 0.85,
    contact: 0.42,
    range: 1.53,
    damage: 26,
    push: 0.79,
  },
  slide: { label: '滑铲', damage: 28, push: 0.68 },
  bike: { label: '撞倒', damage: 28, push: 0.68 },
  hurt: { label: '受击', duration: 0.34 },
  stagger: { label: '受击', duration: 0.46 },
  fall: { label: '倒地', duration: 1.68 },
  down: { label: '休息', duration: 2.65 },
  dodge: { label: '闪避', duration: 0.46 },
  guard: { label: '格挡', duration: Infinity },
}
const clamp = (x, a, b) => max(a, min(b, x))
const distance = (p, q) => hypot(q.x - p.x, q.z - p.z)
const angle = (p, q) => atan2(q.x - p.x, q.z - p.z)
const wrap = (a) => atan2(sin(a), cos(a))
const ready = () => ({ name: 'ready', t: 0, weight: 0, side: 1 })
function actor(p) {
  p.hp = 100
  return {
    p,
    pose: ready(),
    name: '',
    age: 0,
    hit: false,
    vx: 0,
    vz: 0,
    cooldown: 0,
    next: 0.48,
    turn: 0,
    flank: p.id % 2 ? 1 : -1,
    // 对手的推进节奏、惯用侧和防守倾向各不相同。
    rhythm: 0.86 + 0.055 * (p.id % 6),
    counter: 0,
    riposte: false,
    evades: 0,
    chain: 0,
    guard: 0,
    grace: 0,
    stuck: 0,
  }
}
function start(f, name) {
  f.name = name
  f.age = 0
  f.hit = false
  f.riposte = false
}
function face(p, q, dt) {
  const a = angle(p, q)
  p.a += wrap(a - p.a) * min(1, dt * 21)
}
function idle(f) {
  return !f.name || f.name === 'guard'
}
function floorPose(f) {
  return f.name === 'down' || f.name === 'fall'
}
function pose(f, dt, active) {
  const { p, name, age } = f
  const anim = f.pose
  anim.windup = moves[name]?.contact && f.saved ? ease(-0.4, 0, age) : 0
  anim.contact = moves[name]?.contact || 0
  anim.duration = moves[name]?.duration || 0
  anim.name = name || 'ready'
  anim.t = name ? clamp(age / moves[name].duration, 0, 1) : (anim.t + dt * 0.76) % 1
  if (name === 'guard') anim.t = min(1, age / 0.12)
  if (floorPose(f)) {
    const duration = f.launch ? 2.24 : moves[name].duration
    anim.t = min(1, age / (f.launch ? 0.74 : 0.48), (duration - age) / 0.55)
  }
  const weight = name ? 1 : active && !p.slide && !p.act ? 1 - 0.38 * p.weight : 0
  anim.weight += clamp(weight - anim.weight, -7 * dt, 18 * dt)
  if (name && !idle(f)) anim.weight = 1
  p.fightPose = anim.weight > 0.001 ? anim : null
}

// 每人独立的出招、受击和追赶状态。只有被击中的同学暂时离开原路线。
export function combat({
  life,
  cam,
  advance,
  clear,
  reduced,
  focus,
  audio,
  heading,
  strafe,
  firstPerson,
}) {
  const ui = fightUI(input, reduced)
  const students = life.crowd.students,
    foes = new Map()
  const feedback = impactFeedback(audio, reduced)
  const crowd = witnesses({ students, cam, advance, clear, clearLine, assist })
  const view = {
    player: null,
    enemy: null,
    combo: 0,
    warning: '',
    message: '',
    crowd: crowd.people,
  }
  let self = null,
    target = null,
    pending = '',
    buffer = 0,
    block = false,
    clock = 0
  let chainTime = 0,
    lastPunch = -10,
    sequence = 0,
    toast = 0,
    rest = 0,
    slideSeen = null
  let currentYaw = 0
  const say = (text, seconds = 0.9) => {
    view.message = text
    toast = seconds
  }
  const player = () => self?.p
  const gap = (p) => distance(player(), p)
  function releaseFoe(f) {
    const p = f.p
    p.engaged = false
    p.airHeight = p.airRoll = p.airPitch = 0
    p.fightPose = null
    p.hitFlash = 0
    p.kind = f.saved.kind
    p.weight = f.saved.weight
    p.step = f.saved.step
    p.run = f.saved.run
    p.gaitSpeed = f.saved.gaitSpeed
    if (!p.parked) p.rejoin = { x: p.x, z: p.z, a: p.a, time: null }
    foes.delete(p)
    if (target === p) target = null
  }
  function reset() {
    crowd.reset()
    feedback.reset()
    if (self) {
      self.p.fightPose = null
      self.p.hitFlash = 0
      self.p.hp = 100
    }
    for (const f of foes.values()) releaseFoe(f)
    self = target = slideSeen = null
    pending = ''
    buffer = toast = rest = sequence = chainTime = 0
    lastPunch = -10
    block = false
    view.enemy = view.player = null
    view.message = view.warning = ''
    view.combo = 0
    ui.reset()
    ui.enable(false)
  }
  function select(p, yaw) {
    reset()
    self = actor(p)
    view.player = p
    currentYaw = yaw
    if (p.kind !== 2) ui.enable(true)
  }
  function engage(p) {
    if (foes.has(p)) return foes.get(p)
    crowd.release(p)
    const f = actor(p)
    f.saved = { kind: p.kind, run: p.run, step: p.step, weight: p.weight, gaitSpeed: p.gaitSpeed }
    if (p.kind === 2) p.kind = 0
    p.avoid = null
    p.engaged = true
    p.rejoin = null
    p.weight = p.step = p.run = p.gaitSpeed = 0
    foes.set(p, f)
    return f
  }
  function clearLine(p, q) {
    if (abs((p.y || 0) - (q.y || 0)) > 0.72) return false
    const count = Math.ceil(distance(p, q) / 0.35)
    for (let j = 1; j < count; j++) {
      const k = j / count
      if (!clear(p.x + (q.x - p.x) * k, p.z + (q.z - p.z) * k)) return false
    }
    return true
  }
  function eligible(p) {
    return p !== player() && p.reaction !== 'help' && (!foes.has(p) || !floorPose(foes.get(p)))
  }
  function canFace(q) {
    // 第一人称只选择面前的目标，背后受击仍由玩家自己转身。
    return !firstPerson() || cos(angle(player(), q) - currentYaw) > 0.38
  }
  // 仅在击中帧判定身前的实体，鼠标的屏幕坐标不会指定追赶目标。
  function withinReach(move, yaw) {
    const p = player(),
      reach = move.range,
      hook = move === moves.hook
    const forwardX = sin(yaw),
      forwardZ = cos(yaw)
    let nearest = null,
      best = Infinity
    for (const q of students) {
      const x = q.x - p.x,
        z = q.z - p.z
      if (abs(x) > reach || abs(z) > reach || !eligible(q)) continue
      const along = x * forwardX + z * forwardZ
      const lateral = abs(x * forwardZ - z * forwardX)
      const d = hypot(x, z)
      if (d > reach || along < d * (hook ? 0.47 : 0.66) || lateral > (hook ? 0.76 : 0.55)) continue
      const score = d + 0.55 * lateral
      if (score < best && clearLine(p, q)) {
        best = score
        nearest = q
      }
    }
    return nearest
  }
  function moveBy(p, x, z) {
    const n = max(1, Math.ceil(hypot(x, z) / 0.14))
    for (let j = 0; j < n; j++) advance(p, x / n, z / n)
  }
  function assist(ally, foe) {
    if (!foes.has(foe.p) || floorPose(foe) || foe.name === 'guard' || foe.p.hp <= 0 || rest) return
    const q = foe.p
    const dir = angle(ally, q)
    q.hp = max(0, q.hp - 9)
    q.hitFlash = 0.045
    foe.vx = 2.2 * sin(dir)
    foe.vz = 2.2 * cos(dir)
    start(foe, q.hp ? 'hurt' : 'down')
    if (!q.hp) say('对方暂时退出', 1.0)
    ui.impact(q, 'assist', 9, 0)
    feedback.pulse('assist')
  }
  function input(id, down = true) {
    const p = player()
    if (!p) return
    if (id === 'guard' && !down) {
      block = false
      if (self.name === 'guard') start(self, '')
      return
    }
    if (p.act === 'jump' && !p.airborne && down) {
      p.act = ''
      p.fade = 0
    }
    if (!down || rest > 0 || p.slide || p.act || floorPose(self)) return
    focus()
    currentYaw = heading()
    if (id === 'guard') {
      block = true
      pending = ''
      if (idle(self) && !self.name) start(self, 'guard')
      return
    }
    if (id === 'dodge') {
      if (self.cooldown > 0 || (!idle(self) && self.age < 0.24)) return
      pending = ''
      self.cooldown = 0.89
      const side = strafe()
      self.pose.side = abs(side) > 0.1 ? -Math.sign(side) : -self.pose.side
      if (firstPerson()) p.a = currentYaw
      start(self, 'dodge')
      return
    }
    if (block && self.counter <= 0) return
    if (self.counter > 0) block = false
    pending = id
    buffer = 0.46
    // 空闲时按下即起手，收招时只保留下一次输入。
    strike()
  }
  function strike() {
    if (!pending || block || rest) return
    // 命中后才允许接下一招。只缓存一次输入，避免松手后自动连打。
    const prev = moves[self.name]
    if (!idle(self) && !(prev?.link && self.hit && self.age >= prev.link * prev.duration)) return
    if (clock - lastPunch > 1.1) sequence = 0
    const near = withinReach(moves.hook, currentYaw)
    const close = !!near
    const counter = self.counter > 0
    const name =
      pending === 'kick'
        ? 'kick'
        : counter
          ? close
            ? 'hook'
            : 'cross'
          : sequence === 2
            ? close
              ? 'hook'
              : 'jab'
            : sequence === 1
              ? 'cross'
              : 'jab'
    lastPunch = clock
    sequence = pending === 'kick' || counter || name === 'hook' ? 0 : name === 'jab' ? 1 : 2
    start(self, name)
    // 第三人称近战允许肩膀顺着面前的对手稍微转动，脚下和镜头不吸附到目标。
    self.aim = firstPerson() ? null : near || withinReach(moves[name], currentYaw)
    self.riposte = counter
    self.counter = 0
    pending = ''
  }
  function steerPlayer(dt) {
    const p = player()
    if (!p || p.slide || p.act || floorPose(self) || self.name === 'dodge') return
    if (moves[self.name]?.contact || self.name === 'guard' || (firstPerson() && target)) {
      // 面向玩家指定的方向发力，避免从横移、后退或绕身观察时瞬间翻面。
      const mark = self.aim
      const adjust =
        !firstPerson() && moves[self.name]?.contact && mark && gap(mark) < 1.45
          ? clamp(wrap(angle(p, mark) - currentYaw), -0.46, 0.46)
          : 0
      const diff = wrap(currentYaw + adjust - p.a)
      p.a += clamp(diff * (1 - Math.exp(-41 * dt)), -dt * 32, dt * 32)
    } else if (target && p.weight < 0.45) face(p, target, dt)
  }
  function hit(attacker, victim, kind) {
    if (floorPose(victim) || victim.p.hp <= 0) return
    const p = attacker.p,
      q = victim.p,
      move = moves[kind]
    const isPlayer = victim === self
    const sliding = kind === 'slide'
    const ramming = kind === 'bike'
    const knocking = sliding || ramming
    const dodge = victim.name === 'dodge' && victim.age < 0.37
    if (isPlayer && q.kind === 2) return
    if (dodge || victim.grace > 0 || q.slide?.mix > 0.65 || q.airborne) {
      ui.impact(q, 'dodge', 0, 0)
      return
    }
    const guarding =
      victim.name === 'guard' &&
      !knocking &&
      (!isPlayer || !firstPerson() || canFace(p)) &&
      cos(angle(q, p) - q.a) > 0.08
    if (guarding) {
      const parry = isPlayer && victim.age <= 0.22
      ui.impact(q, 'block', 0, 0)
      feedback.pulse('block', isPlayer ? -1 : 1)
      if (parry) {
        say('反击时机', 0.58)
        self.counter = 1.02
        start(attacker, 'stagger')
        attacker.next = 0.85
      } else if (isPlayer) {
        const force = kind === 'kick' ? 2.45 : 0.83
        victim.vx = force * sin(p.a)
        victim.vz = force * cos(p.a)
      } else {
        victim.guard = 0.18
        victim.next = 0.12
        view.combo = 0
      }
      return
    }
    const dir = angle(p, q)
    const damage = isPlayer
      ? Math.round(move.damage * 0.72)
      : move.damage + (attacker.riposte ? 8 : 0)
    q.hp = max(0, q.hp - damage)
    q.hitFlash = 0.045
    // 把冲击传给躯干和脚步。摆拳带侧向位移，迎击比普通命中更容易打破平衡。
    const sideForce = kind === 'hook' ? 0.51 : kind === 'cross' ? -0.17 : 0
    const shove = move.push * (attacker.riposte ? 1.52 : 1) * 9
    victim.vx = sin(dir + sideForce) * shove
    victim.vz = cos(dir + sideForce) * shove
    victim.pose.side = kind === 'hook' ? -1 : 1
    if (isPlayer) {
      view.combo = 0
      sequence = 0
      victim.grace = 0.43
      // 被击中时取消旧的预输入，允许受击末尾再抢回节奏。
      pending = ''
      buffer = 0
      if (q.act) {
        q.act = ''
        q.fade = q.turnStep = 0
      }
      q.slide = null
    } else {
      if (chainTime <= 0) view.combo = 0
      view.combo++
      chainTime = 1.32
      target = q
      victim.chain++
      victim.next = min(victim.next, sliding ? 0.25 : 0.36)
    }
    // 每次滑铲对每个目标只掷一次，不随帧率变化。
    const launched = knocking && Math.random() < launchChance
    const offBalance = attacker.riposte && !isPlayer && (kind === 'hook' || kind === 'kick')
    const motion =
      knocking || offBalance ? 'fall' : q.hp <= 0 ? 'down' : move.damage > 16 ? 'stagger' : 'hurt'
    start(victim, motion)
    if (knocking) {
      // 接触时向滑行轨迹的侧面卸力，避免滑过时两人的身体重叠。
      const lateral = (q.x - p.x) * cos(p.a) - (q.z - p.z) * sin(p.a)
      const sign = abs(lateral) < 0.07 ? (p.slide?.lead ?? 1) : Math.sign(lateral)
      const away = p.a + sign * 1.04
      victim.vx = sin(away) * 11.4
      victim.vz = cos(away) * 11.4
      q.a = away + PI
      if (launched) {
        victim.launch = { x: sin(away) * 5.65, z: cos(away) * 5.65, side: sign, landed: false }
        victim.vx = victim.vz = 0
      }
      if (launched) say(ramming ? '撞飞！' : '铲飞！', 1.08)
      else say(ramming ? '骑车撞倒' : '滑铲击倒', 0.76)
    }
    if (!q.hp) {
      view.warning = ''
      if (isPlayer) {
        rest = 2.65
        pending = ''
        block = false
        say('暂时无法行动', 1.8)
      } else say('对方暂时退出', 1.0)
    }
    ui.impact(
      q,
      isPlayer ? 'hurt' : launched ? 'launch' : kind === 'jab' ? 'punch' : kind,
      damage,
      view.combo,
    )
    feedback.pulse(launched ? 'launch' : ramming ? 'slide' : kind, isPlayer ? -1 : 1)
  }
  function impact(f) {
    const p = f.p,
      me = f === self,
      name = f.name,
      move = moves[name]
    const q = me ? withinReach(move, currentYaw) : player()
    if (!me && self.name === 'dodge' && self.age < 0.4 && distance(p, q) < move.range + 0.88) {
      self.counter = 0.96
      f.next = 1.04
      say('闪避反击', 0.55)
      ui.impact(q, 'dodge')
      return
    }
    if (
      !q ||
      q === p ||
      !clearLine(p, q) ||
      distance(p, q) > move.range ||
      cos(angle(p, q) - p.a) < 0.4
    ) {
      return
    }
    hit(f, me ? engage(q) : self, name)
  }
  function tick(f, dt) {
    const { p, name } = f
    const move = moves[name]
    f.age += dt
    f.counter = max(0, f.counter - dt)
    f.cooldown = max(0, f.cooldown - dt)
    f.grace = max(0, f.grace - dt)
    p.hitFlash = max(0, (p.hitFlash || 0) - dt)
    if (abs(f.vx) + abs(f.vz) > 0.001) {
      const loss = Math.exp(-9 * dt)
      moveBy(p, (f.vx * (1 - loss)) / 9, (f.vz * (1 - loss)) / 9)
      f.vx *= loss
      f.vz *= loss
    }
    if (f.launch) {
      // 初速度约 5.6 m/s，飞行 0.82 秒。水平位移逐段检测碰撞，落地后短暂回弹。
      const flight = f.launch,
        t = min(1, f.age / 0.82)
      if (!flight.landed) {
        const advanceTime = min(dt, max(0, 0.82 + dt - f.age))
        const dx = advanceTime * (1 - 0.57 * t)
        moveBy(p, flight.x * dx, flight.z * dx)
        if (t >= 1) {
          flight.landed = true
          feedback.pulse('land', flight.side)
          ui.impact(p, 'land', 0, 0)
        }
      }
      const bounce = clamp((f.age - 0.82) / 0.19, 0, 1)
      p.airHeight = 4 * 1.15 * t * (1 - t) + 0.28 * bounce * (1 - bounce)
      p.airPitch = 0.5 * sin(PI * t)
      p.airRoll = 0.43 * flight.side * sin(PI * t)
    }
    if (!move) return
    if (name === 'dodge') {
      const phase = f.age / move.duration
      const amount =
        (ease(0, 0.77, phase) - ease(0, 0.77, phase - dt / move.duration)) *
        f.pose.side *
        (f === self ? 0.82 : 0.48)
      moveBy(p, amount * cos(p.a), -amount * sin(p.a))
    }
    if (move.contact && !f.hit && f.age >= 0) {
      // 只有对手能主动踏步追击。玩家的出拳位移完全来自方向输入。
      if (f !== self && distance(p, player()) > (name === 'kick' ? 1.06 : 0.91)) {
        const lunge =
          name === 'jab' ? 1.48 : name === 'hook' ? 0.96 : name === 'cross' ? 1.65 : 1.13
        moveBy(p, sin(p.a) * dt * lunge, cos(p.a) * dt * lunge)
      }
      if (f.age >= move.duration * move.contact) {
        f.hit = true
        impact(f)
      }
    }
    if (f.name === name && f.age >= (f.launch ? 2.24 : move.duration)) {
      if (f.launch) {
        f.launch = null
        p.airHeight = p.airPitch = p.airRoll = 0
      }
      if ((name === 'down' || (name === 'fall' && !p.hp)) && f !== self) {
        releaseFoe(f)
        return
      }
      if (name === 'fall') f.next = 0.08
      start(f, '')
    }
  }
  function ai(f, dt) {
    const p = f.p,
      q = player(),
      d = gap(p)
    if (
      !floorPose(f) &&
      (d > 16 || f.stuck > 2.8 || (!q.airborne && abs((p.y || 0) - (q.y || 0)) > 0.8))
    ) {
      releaseFoe(f)
      return
    }
    let speed = 0
    if (!floorPose(f) && !moves[f.name]?.contact) face(p, q, dt)
    // 贴身时向空侧挪出半步，给下一拳留出角度；玩家可自由绕身观察。
    if (
      !firstPerson() &&
      d < 1.55 &&
      !rest &&
      (f.name === 'hurt' || f.name === 'stagger' || !f.name)
    ) {
      const off = wrap(angle(q, p) - currentYaw)
      if (abs(off) < 0.4) {
        const slip = dt * min(1.12, (0.42 - abs(off)) * 5) * (off > 0.16 ? -1 : 1)
        moveBy(p, -cos(currentYaw) * slip, sin(currentYaw) * slip)
      }
    }
    if (f.name === 'guard') {
      const slip = 0.4 * f.flank * dt
      if (d < 1.24)
        moveBy(p, slip * cos(p.a) - 0.24 * dt * sin(p.a), -slip * sin(p.a) - 0.24 * dt * cos(p.a))
      f.guard -= dt
      if (f.guard <= 0) start(f, '')
    } else if (!f.name && !rest) {
      if (f.chain >= 2 && d < 1.96) {
        f.chain = 0
        if (f.evades++ % 2 === 1 && d < 1.38) {
          f.pose.side = f.flank
          start(f, 'dodge')
          f.next = 0.06
        } else {
          f.guard = 0.42 * f.rhythm
          start(f, 'guard')
        }
        f.flank *= -1
      } else if (d > 1.06) {
        const v = min(4.25, 0.84 + (d - 0.94) * 3.25, (d - 0.94) / dt)
        const x = p.x,
          z = p.z,
          dir = angle(p, q)
        const arc = clamp(1 - (d - 1) / 2, 0, 1) * f.flank * (foes.size > 1 ? 0.42 : 0.13)
        moveBy(p, sin(dir + arc) * v * dt, cos(dir + arc) * v * dt)
        speed = hypot(p.x - x, p.z - z) / dt
        f.stuck = speed < 0.1 ? f.stuck + dt : 0
        if (speed > 0) {
          p.run = ease(2.3, 3.5, speed)
          p.step = stepLength(speed, p.run)
          p.phase += (PI * speed * dt) / max(0.2, p.step)
        }
      } else {
        if (!clearLine(p, q)) {
          f.stuck += dt
          return
        }
        f.next -= dt
        if (f.next > 0) {
          // 近距离绕步寻找空当，不把角色持续推到相同坐标。
          const step = f.flank * dt * (d < 0.97 ? 0.48 : 0.32)
          moveBy(p, cos(p.a) * step, -sin(p.a) * step)
        } else {
          const busy =
            foes.size > 1 &&
            Array.from(foes.values()).some((g) => g !== f && moves[g.name]?.contact && !g.hit)
          if (busy) {
            f.next = 0.2
            return
          }
          const index = (f.turn++ + p.id) % 4
          const name =
            self.name === 'guard' && self.age > 0.8
              ? 'kick'
              : index === 0
                ? 'jab'
                : index === 1
                  ? 'cross'
                  : index === 2
                    ? 'kick'
                    : 'hook'
          start(f, name)
          f.age = -(name === 'jab' ? 0.24 : name === 'kick' ? 0.41 : 0.33) * f.rhythm
          f.next = (name === 'jab' ? 0.34 : 0.79) * f.rhythm
          f.flank *= -1
          f.chain = 0
        }
      }
    }
    p.weight += clamp(min(1, speed / 1.1) - p.weight, -dt * 7, dt * 7)
    p.gaitSpeed = speed
    if (!p.weight) p.run = 0
    if (moves[f.name]?.contact && !f.hit) {
      // 出招前摇，给玩家时间格挡。出手以后保持方向，侧闪可令反击落空。
      if (f.age < 0) {
        face(p, q, dt)
        view.warning = moves[f.name].label
      }
    }
    pose(f, dt, true)
  }
  function drive(dx, dz, yaw) {
    if (!self) return null
    currentYaw = yaw
    if (player().slide) return null
    if (rest || floorPose(self)) return [0, 0]
    if (pending) strike()
    // 拳击不中断移动；格挡、踢腿或失衡时保留各自的移动限制。
    if (self.name === 'guard' || self.name === 'kick') return [dx * 0.55, dz * 0.55]
    if (self.name === 'dodge' || self.name === 'hurt' || self.name === 'stagger') return [0, 0]
    return null
  }
  function slideHits(p, oldX, oldZ) {
    const s = p.slide
    if (!s || s.time < 0.1 || s.time > 0.91) return
    if (slideSeen !== s) {
      slideSeen = s
      s.victims = new Set()
    }
    const x = p.x - oldX,
      z = p.z - oldZ
    for (const q of students) {
      if (!eligible(q) || s.victims.has(q) || gap(q) > 2.35) continue
      const k = clamp(((q.x - oldX) * x + (q.z - oldZ) * z) / (x * x + z * z + 0.0001), 0, 1)
      const u = q.x - oldX - k * x,
        v = q.z - oldZ - k * z
      const ahead = u * sin(p.a) + v * cos(p.a),
        across = u * cos(p.a) - v * sin(p.a)
      if (ahead < -0.3 || ahead > 1.11 || abs(across) > 0.54 || !clearLine(p, q)) continue
      s.victims.add(q)
      focus()
      hit(self, engage(q), 'slide')
    }
  }
  function bikeHits(p, oldX, oldZ, dt) {
    const dx = p.x - oldX,
      dz = p.z - oldZ,
      dist = hypot(dx, dz)
    if (dist < dt * 2.4) return
    const fx = sin(p.a),
      fz = cos(p.a)
    // 只撞向行进方向；车把到前轮前方留出一段接触范围。
    if (dx * fx + dz * fz <= 0) return
    for (const q of students) {
      if (!eligible(q)) continue
      const px = q.x - oldX,
        pz = q.z - oldZ,
        ahead = px * fx + pz * fz,
        across = px * fz - pz * fx
      if (ahead < -0.15 || ahead > dist + 1.45 || abs(across) > 0.62) continue
      if (abs((p.y || 0) - (q.y || 0)) > 0.72 || !clearLine(p, q)) continue
      focus()
      hit(self, engage(q), 'bike')
    }
  }
  function update(dt, oldX, oldZ) {
    if (!self || dt <= 0) return
    const p = player()
    clock += dt
    view.warning = ''
    toast -= dt
    if (toast <= 0) view.message = ''
    chainTime -= dt
    if (chainTime <= 0) view.combo = 0
    if (p.kind === 2) bikeHits(p, oldX, oldZ, dt)
    else if (p.slide) {
      pending = ''
      block = false
      if (idle(self)) start(self, '')
      slideHits(p, oldX, oldZ)
    }
    if (rest > 0) {
      rest = max(0, rest - dt)
      if (!rest) {
        for (const f of foes.values()) releaseFoe(f)
        p.hp = 100
        start(self, '')
      }
    }
    if ((buffer -= dt) < 0) pending = ''
    if (block && !self.name) start(self, 'guard')
    // 在同一子步里把收招接到下一拳或格挡，渲染帧无需经过空闲姿态。
    const n = Math.ceil(dt / 0.016)
    for (let i = 0; i < n; i++) {
      const h = dt / n
      steerPlayer(h)
      tick(self, h)
      if (!self.name && block) start(self, 'guard')
      if (pending) strike()
      for (const f of foes.values()) {
        tick(f, h)
        if (foes.has(f.p)) ai(f, h)
      }
    }
    if (target && !foes.has(target) && !moves[self.name]?.contact) target = null
    if (!target && foes.size) target = foes.keys().next().value
    if (!foes.size && !rest) p.hp = min(100, p.hp + dt * 12)
    for (const [q, f] of foes) {
      if (
        p.slide ||
        p.airborne ||
        abs((p.y || 0) - (q.y || 0)) > 0.72 ||
        floorPose(f) ||
        floorPose(self)
      )
        continue
      const d = gap(q)
      if (d < 0.78) {
        const a = angle(p, q)
        moveBy(p, -sin(a) * (0.78 - d), -cos(a) * (0.78 - d))
      }
    }
    // 遇到多人时留出立足位置，防止反击者互相穿过。
    if (foes.size > 1)
      for (const [a, fa] of foes)
        for (const [b, fb] of foes) {
          if (a.id >= b.id || floorPose(fa) || floorPose(fb)) continue
          const d = distance(a, b)
          if (d >= 0.72) continue
          const push = min(dt * 1.15, (0.72 - d) * 0.5),
            dir = angle(a, b)
          moveBy(a, -push * sin(dir), -push * cos(dir))
          moveBy(b, push * sin(dir), push * cos(dir))
        }
    const active = foes.size > 0
    pose(self, dt, active && !p.slide && p.low < 0.25 && p.gaitSpeed < 2.6)
    view.enemy = foes.has(target) ? target : null
    crowd.update(p, view.enemy, foes, dt)
  }
  return {
    select,
    scaleTime: feedback.scaleTime,
    reset,
    input,
    drive,
    update,
    draw(dt) {
      if (self) ui.draw(view, cam, dt)
    },
    get label() {
      return (
        moves[self?.name]?.label ||
        (foes.size && self.p.low < 0.2 && self.p.weight < 0.4 ? '对战' : '')
      )
    },
    get engaged() {
      return foes.size > 0
    },
    get focusTarget() {
      return view.enemy
    },
    get canJump() {
      return !!self && !self.name && !pending && !rest && !block
    },
    get aiming() {
      return !!(
        self &&
        (moves[self.name]?.contact || self.name === 'guard' || (firstPerson() && target))
      )
    },
    get blocked() {
      return self && !!self.name
    },
    get busy() {
      return self && (!!self.name || !!pending || !!foes.size)
    },
    clearInput() {
      block = false
      pending = ''
      if (self?.name === 'guard') start(self, '')
    },
  }
}
