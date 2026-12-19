import { Vector3 } from '../vendor/three.js'

const inputs = [
  ['guard', '格挡', 'M12 2 3.8 5v6c0 5 3.7 9.1 8.2 11 4.5-1.9 8.2-6 8.2-11V5ZM8 12l3 3 5-6'],
  [
    'kick',
    '踢击',
    'm9 4 1.6-2h2.8L15 4l-1.6 2h-2.8ZM2 10l5-2 4 3 2 3 8-6 1 3-8 6-4-2-3 7H4l4-9-1-2M11 11l6-3',
  ],
  ['dodge', '闪避', 'M2 7h6M1 12h5m-3 5h4M9 13l5-10h6l-4 7h6L10 22l3-9Z'],
  [
    'punch',
    '出拳',
    'M6 21v-4l-3-4V9q0-2 3-2V5q0-2 3-1 1-4 4-1 3-2 4 1 4-1 4 2v7l-3 4v4ZM6 7h6q3 0 1 4H8m4 0 2 3M9 4v3m4-4v4m4-3v4M6 17h12',
  ],
]
const reactions = { help: '助阵', watch: '?', flee: '!' }
const icon = (path) => `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"
  stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
function show(el, text) {
  if (text !== el.textContent) {
    el.textContent = text
    el.hidden = !text
  }
}

export function fightUI(onInput, reduced) {
  const root = document.createElement('div')
  root.id = 'fightUI'
  root.classList.toggle('reduced', !!reduced)
  root.hidden = true
  root.innerHTML = `
    <div id="fightShade" aria-hidden="true"></div>
    <div id="fightCrowd" aria-hidden="true"></div>
    <div id="fightFX" aria-hidden="true"></div>
    <div id="fightStatus">
      <span id="fightWarning" role="status" hidden></span>
      <div id="fightMessage" role="status" hidden></div>
    </div>
    <div id="fightHint" class="desk">靠近并面向对手
      <span><kbd>左键</kbd>出拳</span><span><kbd>右键</kbd> 或 <kbd>Z</kbd> 格挡</span>
      <span><kbd>Q</kbd>闪避</span><span><kbd>E</kbd>踢击</span>
    </div>
    <div id="fightPad" class="mobile" role="group" aria-label="对战">
      ${inputs
        .map(
          ([id, label, shape]) =>
            `<button data-fight="${id}" aria-label="${id === 'guard' ? '按住格挡' : label}">${icon(shape)}${label}</button>`,
        )
        .join('')}
    </div>`
  document.getElementById('walkUI').append(root)
  const $ = (s) => root.querySelector(s)
  const hint = $('#fightHint'),
    warning = $('#fightWarning'),
    message = $('#fightMessage'),
    crowd = $('#fightCrowd'),
    fx = $('#fightFX'),
    shade = $('#fightShade')
  const held = new Map()
  const effects = []
  const markers = []
  const projected = new Vector3()
  let elapsed = 0,
    used = 0,
    red = 0

  function release(button) {
    if (!held.delete(button)) return
    button.classList.remove('pressed')
    onInput(button.dataset.fight, false)
  }
  for (const button of $('#fightPad').children) {
    button.onpointerdown = (e) => {
      if (root.hidden || e.button !== 0 || held.has(button)) return
      e.preventDefault()
      button.setPointerCapture(e.pointerId)
      held.set(button, e.pointerId)
      button.classList.add('pressed')
      onInput(button.dataset.fight, true)
    }
    button.onpointerup =
      button.onpointercancel =
      button.onlostpointercapture =
        (e) => {
          if (held.get(button) === e.pointerId) release(button)
        }
    // 读屏器触发的 click 不伴随指针事件。
    button.onclick = (e) => {
      if (e.detail || root.hidden) return
      onInput(button.dataset.fight, true)
      onInput(button.dataset.fight, false)
    }
  }
  function reset() {
    for (const button of held.keys()) release(button)
    elapsed = red = 0
    while (used > 0) markers[--used].hidden = true
    effects.length = 0
    fx.replaceChildren()
    shade.style.opacity = '0'
    root.classList.remove('dueling')
    show(warning, '')
    show(message, '')
  }
  function enable(on) {
    if (root.hidden === !on) return
    reset()
    root.hidden = !on
  }
  // 只呈现接触位置和受击方向。近身动作和音效承担反馈，不向界面传入血量。
  function impact(target, kind) {
    if (root.hidden || !target || reduced || kind === 'dodge') return
    if (kind === 'hurt') {
      red = 0.24
      const a = target.a - (target.eyeView?.yaw ?? target.a)
      shade.style.setProperty('--hitX', 50 + 48 * Math.sin(a) + '%')
      shade.style.setProperty('--hitY', 50 - 46 * Math.cos(a) + '%')
      return
    }
    const node = document.createElement('div')
    const ground = ['slide', 'launch', 'land'].includes(kind)
    node.className = 'contactDust' + (ground ? ' ground' : '')
    const point = new Vector3(
      target.x + 0.16 * Math.sin(target.a),
      ground ? 0.2 : kind === 'kick' ? 1.11 : 1.36,
      target.z + 0.16 * Math.cos(target.a),
    )
    fx.append(node)
    effects.push({
      node,
      point,
      age: 0,
      duration: ground ? 0.32 : 0.17,
      scale: kind === 'jab' || kind === 'punch' ? 0.72 : 1,
    })
  }
  function drawCrowd(view, cam) {
    // 复用少量屏幕标记。优先留出帮手位置，路人的反应只出现一次。
    const people = view.crowd
    let count = 0
    if (view.enemy && people?.length) {
      for (let pass = 0; pass < 2; pass++) {
        for (const p of people) {
          const role = p.reaction,
            help = role === 'help',
            age = p.reactionAge || 0
          if (!reactions[role] || help !== (pass === 0) || p === view.enemy || p === view.player)
            continue
          if (!help && (age > 1.25 || count >= 5)) continue
          if ((view.player.x - p.x) ** 2 + (view.player.z - p.z) ** 2 > 196) continue
          projected.set(p.x, 2.04, p.z).project(cam)
          if (
            projected.z <= -1 ||
            projected.z >= 1 ||
            Math.abs(projected.x) > 1 ||
            Math.abs(projected.y) > 1
          )
            continue
          const x = Math.round(innerWidth * (0.5 + projected.x * 0.5))
          let y = Math.round(innerHeight * (0.5 - projected.y * 0.5))
          if (x < 12 || x > innerWidth - 12 || y < 20) continue
          let clash = false
          for (let i = 0; i < count; i++) {
            const prev = markers[i]
            if (Math.abs(x - prev.x) < (prev.help || help ? 47 : 24) && Math.abs(y - prev.y) < 25) {
              if (help) y -= 25
              else clash = true
            }
          }
          if (clash) continue
          if (!markers[count]) {
            const badge = document.createElement('span')
            crowd.append(badge)
            markers.push(badge)
          }
          const badge = markers[count++]
          badge.x = x
          badge.y = y
          badge.help = help
          if (badge.className !== role) {
            badge.className = role
            badge.textContent = reactions[role]
          }
          if (badge.hidden) badge.hidden = false
          badge.style.opacity = help ? '1' : String(Math.min(1, (1.25 - age) * 4))
          badge.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`
        }
      }
    }
    while (used > count) markers[--used].hidden = true
    used = count
  }
  function drawFX(cam, dt) {
    if (red > 0) {
      shade.style.opacity = String((0.76 * red) / 0.24)
      red = Math.max(0, red - dt)
      if (!red) shade.style.opacity = '0'
    }
    for (let i = effects.length - 1; i >= 0; i--) {
      const { node, point, age, duration, scale } = effects[i]
      const t = age / duration
      if (t >= 1) {
        node.remove()
        effects.splice(i, 1)
        continue
      }
      effects[i].age += dt
      projected.copy(point).project(cam)
      node.hidden =
        projected.z <= -1 ||
        projected.z >= 1 ||
        Math.abs(projected.x) > 1 ||
        Math.abs(projected.y) > 1
      const x = innerWidth * (0.5 + 0.5 * projected.x)
      const y = innerHeight * (0.5 - 0.5 * projected.y)
      node.style.opacity = String(0.62 * (1 - t) ** 2)
      node.style.transform =
        'translate(' +
        x +
        'px,' +
        (y - 12 * t) +
        'px) translate(-50%,-50%) scale(' +
        scale * (0.36 + t) +
        ')'
    }
  }
  function draw(view, cam, dt) {
    if (root.hidden) return
    const duel = !!view.enemy
    elapsed += dt
    root.classList.toggle('dueling', duel)
    hint.hidden = duel || elapsed > 8
    show(warning, view.warning ? '注意 · ' + view.warning : '')
    show(message, view.message || '')
    if (effects.length || (duel && view.crowd?.length)) cam.updateMatrixWorld()
    drawCrowd(view, cam)
    drawFX(cam, dt)
  }
  return { enable, reset, draw, impact }
}
