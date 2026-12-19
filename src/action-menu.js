// 每个图标用圆形头部和一条路径表示姿势。均为本地矢量图，不依赖图标字体。
function figure(x, y, path) {
  return `<svg viewBox="0 0 28 28" aria-hidden="true">
    <circle cx="${x}" cy="${y}" r="2.7" fill="currentColor"/>
    <path d="${path}" fill="none" stroke="currentColor" stroke-width="2.4"
      stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`
}
const styles = [
  ['walk', '散步', figure(15, 4, 'M14 9l-1 7 5 4 1 5M13 16l-2 5-4 4M7 16l2-5 5-2 3 4 4 1')],
  ['brisk', '快走', figure(17, 4, 'M15 9l-3 7 6 3 3 6M12 16l-2 5-6 3M6 14l4-5h5l3 5 5-1')],
  ['jog', '慢跑', figure(18, 4, 'M15 9l-5 7 8 1 2 7M10 16l-3 5-5-2M5 12l4-5 6 2 4 5 5-4')],
  ['crouch', '蹲行', figure(20, 8, 'M17 12l-8 5 8 1-2 6h5M9 17l-1 5-5 1M8 14l4-4 5 2 3 4 5-1')],
]
const gestures = [
  ['wave', '挥手', figure(12, 5, 'M5 16l3-6h8l4-5M12 10v7l-3 8M12 17l4 8M22 11l2-3M17 4l1-2')],
  [
    'talk',
    '交谈',
    figure(9, 6, 'M4 17l2-6h6l4 5 5-1M9 11v6l-2 8M9 17l4 8M16 4h9v6h-5l-3 2v-2h-1Z'),
  ],
  ['cheer', '欢呼', figure(14, 5, 'M4 3l5 8h10l5-8M14 11v6l-6 8M14 17l6 8')],
  [
    'dance',
    '跳舞',
    figure(11, 5, 'M3 6l4 6 9-3 3-6M11 11l4 5-5 9M15 16l7 1-1 5M23 11V6l2 1M23 11h-2'),
  ],
  ['jump', '跳跃', figure(14, 4, 'M3 6l7 4h8l7-4M14 10v5l-6 1-3 4M14 15l6 1 3 4M10 25h8')],
  ['sit', '坐下', figure(9, 5, 'M9 10l1 11h8l5-1M9 10l7 6h5M10 21l8-8 4 7M4 22l2-6 3-6')],
]
const menuIcon = figure(14, 4, 'M4 8l10 3 10-3M14 11v5l-6 9M14 16l6 9')
const stopIcon =
  '<svg viewBox="0 0 20 20"><rect x="3" y="3" width="14" height="14" rx="3" fill="currentColor"/></svg>'
const closeIcon =
  '<svg viewBox="0 0 20 20"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'

export function actionMenu(onSelect) {
  const dock = document.getElementById('actionDock')
  const trigger = document.getElementById('actionToggle')
  const panel = document.getElementById('actionPanel')
  const gait = document.getElementById('gaitOptions')
  const speed = document.getElementById('runSpeed')
  const readout = document.getElementById('speedReadout')
  const paceDock = document.getElementById('paceDock')
  const slider = document.getElementById('paceSlider')
  const paceReadout = document.getElementById('paceReadout')
  const bikeDock = document.getElementById('bikeDock')
  const bikeSpeed = document.getElementById('bikeSpeed')
  const bikeReadout = document.getElementById('bikeSpeedReadout')
  const bikeJump = document.getElementById('bikeJump')
  const bikeJumpReadout = document.getElementById('bikeJumpReadout')
  const heightSlider = document.getElementById('heightSlider')
  const heightReadout = document.getElementById('heightReadout')
  const jump = document.getElementById('jumpHeight')
  const jumpReadout = document.getElementById('jumpReadout')
  const jumpKey = document.getElementById('jumpKey')
  const bikeSpeedLabel = document.getElementById('bikeSpeedLabel')
  const bikeJumpLabel = document.getElementById('bikeJumpLabel')
  let mountKind = 'bike'
  function tune(key, inputs, resetButtons, render) {
    const primary = inputs[0]
    try {
      const saved = Number(localStorage.getItem(key))
      if (saved >= Number(primary.min) && saved <= Number(primary.max))
        primary.value = saved.toFixed(1)
    } catch {}
    function refresh(source, save) {
      const value = source.valueAsNumber.toFixed(1)
      for (const input of inputs) {
        if (input !== source) input.value = value
        const progress = (input.valueAsNumber - input.min) / (input.max - input.min)
        input.style.setProperty('--filled', progress * 100 + '%')
      }
      render(value)
      if (save) {
        try {
          localStorage.setItem(key, value)
        } catch {}
      }
    }
    refresh(primary, false)
    for (const input of inputs) {
      input.oninput = () => refresh(input, false)
      input.onchange = () => refresh(input, true)
      input.onkeydown = (e) => {
        if (/^(Arrow|Home|End|Page)/.test(e.code)) e.stopPropagation()
      }
    }
    for (const id of resetButtons) {
      document.getElementById(id).onclick = () => {
        primary.value = primary.defaultValue
        refresh(primary, true)
      }
    }
  }
  tune('njupt-run-speed', [speed, slider], ['resetRunSpeed', 'resetPace'], (value) => {
    paceReadout.textContent = readout.textContent = value + ' m/s'
    speed.setAttribute('aria-valuetext', value + ' 米每秒')
    slider.setAttribute('aria-valuetext', value + ' 米每秒')
  })
  tune('njupt-bike-speed', [bikeSpeed], ['resetBikeSpeed'], (value) => {
    bikeReadout.textContent = value + ' m/s'
    bikeSpeed.setAttribute('aria-valuetext', (mountKind === 'swan' ? '骑鹅速度 ' : '骑行速度 ') + value + ' 米每秒')
  })
  tune('njupt-bike-jump-height', [bikeJump], ['resetBikeJump'], (value) => {
    bikeJumpReadout.textContent = value + ' m'
    bikeJump.setAttribute('aria-valuetext', (mountKind === 'swan' ? '黑天鹅跳高 ' : '单车跳高 ') + value + ' 米')
  })
  function setMount(kind) {
    mountKind = kind === 'swan' ? 'swan' : 'bike'
    const swan = mountKind === 'swan'
    bikeSpeedLabel.textContent = swan ? '鹅速' : '车速'
    bikeJumpLabel.textContent = swan ? '鹅跃' : '跳高'
    bikeDock.setAttribute('aria-label', swan ? '黑天鹅坐骑：鹅速和鹅跃高调节' : '骑行模式、车速和单车跳跃高度调节')
    bikeSpeed.setAttribute('aria-label', swan ? '调节黑天鹅前进速度' : '调节骑行速度')
    bikeJump.setAttribute('aria-label', swan ? '调节黑天鹅跳跃高度，独立于步行跳高' : '调节单车跳跃高度，独立于步行跳高')
    document.getElementById('resetBikeSpeed').title = swan ? '恢复默认鹅速 5.6 m/s' : '恢复默认车速 5.6 m/s'
    document.getElementById('resetBikeJump').title = swan ? '恢复默认鹅跃高 3.0 m' : '恢复默认单车跳高 3.0 m'
  }
  tune('njupt-jump-height', [jump, heightSlider], ['resetJumpHeight', 'resetHeight'], (value) => {
    heightReadout.textContent = jumpReadout.textContent = value + ' m'
    heightSlider.setAttribute('aria-valuetext', '每段 ' + value + ' 米')
    jump.setAttribute('aria-valuetext', '每段 ' + value + ' 米')
  })
  // 不拦截滑块本身的原生拖动和键盘行为，只隔离场景的转向与点选。
  for (const dock of [paceDock, bikeDock])
    for (const type of ['pointerdown', 'pointermove', 'pointerup', 'click'])
      dock.addEventListener(type, (e) => e.stopPropagation())
  let selected, playing, riding
  function renderButton() {
    trigger.setAttribute('aria-expanded', String(!panel.hidden))
    trigger.classList.toggle('isPlaying', !!playing)
    trigger.querySelector('i').innerHTML = playing ? stopIcon : panel.hidden ? menuIcon : closeIcon
    trigger.querySelector('span').textContent = playing ? '结束' : panel.hidden ? '动作' : '收起'
  }
  function close() {
    if (panel.hidden) return
    if (panel.contains(document.activeElement)) trigger.focus({ preventScroll: true })
    panel.hidden = true
    renderButton()
  }
  function toggle() {
    if (riding) return
    if (playing) return onSelect('stop')
    if (!panel.hidden) return close()
    panel.hidden = false
    panel.scrollTop = 0
    renderButton()
  }
  function populate(group, entries) {
    for (const [id, label, icon] of entries) {
      const button = document.createElement('button')
      button.dataset.motion = id
      button.innerHTML = icon + label
      button.onclick = () => {
        close()
        onSelect(id)
      }
      group.append(button)
    }
  }
  function update(style, action, bike) {
    if (style === selected && action === playing && bike === riding) return
    selected = style
    playing = action
    riding = bike
    if (riding || playing) close()
    jumpKey.hidden = paceDock.hidden = dock.hidden = riding
    bikeDock.hidden = !riding
    for (const button of gait.children)
      button.setAttribute('aria-pressed', String(button.dataset.motion === selected))
    renderButton()
  }
  trigger.onclick = toggle
  populate(gait, styles)
  populate(document.getElementById('gestureOptions'), gestures)
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!panel.hidden && !dock.contains(e.target) && !paceDock.contains(e.target)) close()
    },
    true,
  )
  update('brisk', '', false)
  return {
    toggle,
    close,
    get open() {
      return !panel.hidden
    },
    get runSpeed() {
      return speed.valueAsNumber
    },
    get bikeSpeed() {
      return bikeSpeed.valueAsNumber
    },
    get bikeJumpHeight() {
      return bikeJump.valueAsNumber
    },
    get jumpHeight() {
      return jump.valueAsNumber
    },
    setMount,
    update,
  }
}
