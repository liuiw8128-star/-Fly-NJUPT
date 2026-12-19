import { washedOut } from './visibility.js'
import { facades, views, photoEditor } from './photos.js'
import { groundMode } from './walk.js'
import { eastRoad } from './zhanyou.js'
import { makeLens } from './lens.js'
import { campusLife } from './life.js'
import { snowfall } from './weather.js'
import * as T from '../vendor/three.js'
import { campus, spots } from './campus.js'
import { glider } from './glider.js'
const $ = (id) => document.getElementById(id),
  pi = Math.PI,
  tau = 2 * pi,
  clamp = T.MathUtils.clamp,
  sin = Math.sin,
  cos = Math.cos
const paths = {
  person: 'M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 21V19C4 12 20 12 20 19V21Z',
  snow: 'M12 2V22M3.34 7L20.66 17M3.34 17L20.66 7M9 4L12 7L15 4M9 20L12 17L15 20M4 10.5L8 9.7L7 5.7M17 18.3L16 14.3L20 13.5M4 13.5L8 14.3L7 18.3M17 5.7L16 9.7L20 10.5',
  bolt: 'M14 2 4 14H11L10 22 20 10H13Z',
  plane: 'M2 9 22 2 15 22 10 14 2 9Z M10 14 22 2',
  sun: 'M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.4 6.4M17.6 17.6L19 19M5 19L6.4 17.6M17.6 6.4L19 5 M17 12A5 5 0 1 0 7 12 5 5 0 1 0 17 12',
  moon: 'M20 14A9 9 0 1 1 10 3 8 8 0 0 0 20 14Z',
  mute: 'M3 9H6L11 5V19L6 15H3Z M16 10L21 15 M16 15L21 10',
  sound: 'M3 9H6L11 5V19L6 15H3Z M15 9Q18 12 15 15M18 6Q24 12 18 18',
  camera:
    'M5 7H7L9 4H15L17 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18V9Q2 7 5 7Z M16 13A4 4 0 1 0 8 13 4 4 0 1 0 16 13',
  pause: 'M7.5 5V19M16.5 5V19',
  pin: 'M19 10C19 16 12 21 12 21S5 16 5 10A7 7 0 0 1 19 10Z M14.3 10A2.3 2.3 0 1 0 9.7 10 2.3 2.3 0 1 0 14.3 10',
  height: 'M3 20H21 M4 16L12 4 20 16 M10 13L12 10 14 13',
  speed:
    'M3.4 18A10 10 0 1 1 20.6 18 M12 14 17 9 M13.3 14A1.3 1.3 0 1 0 10.7 14 1.3 1.3 0 1 0 13.3 14',
  fast: 'M5 13L12 6 19 13 M5 19L12 12 19 19',
  hold: 'M5 7H19M5 17H19 M12 3V7M12 17V21M8 12H16',
  play: 'M6 4L20 12 6 20Z',
  close: 'M5 5L19 19 M5 19L19 5',
  map: 'M2 6L9 3 15 6 22 3V18L15 21 9 18 2 21Z M9 3V18M15 6V21',
  reset: 'M4 4V10H10 M4 10A8.5 8.5 0 1 1 5 17',
  full: 'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
  check: 'M4 12L10 18 20 6',
}
function icon(name) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="' +
    (name === 'pause' ? 4 : 2) +
    '"><path d="' +
    paths[name] +
    '"/></svg>'
  )
}
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
let canvas = document.createElement('canvas')
const opt = { antialias: true, powerPreference: 'high-performance', alpha: false }
let renderer
if (!window.flyingLite)
  try {
    const context = canvas.getContext('webgl2', opt) || canvas.getContext('webgl', opt)
    if (context) renderer = new T.WebGLRenderer({ canvas, context, ...opt })
  } catch {
    canvas = document.createElement('canvas')
  }
if (!renderer) renderer = await (await import('./software.js')).softwareRenderer(canvas)
const mobile = matchMedia('(pointer:coarse)').matches
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.needsUpdate = true
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(58, innerWidth / innerHeight, 0.17, 5100)
let lowPower = false,
  swimView = false,
  quality = 1,
  graphics = 1,
  resetWeather = false
const lens = makeLens(renderer, mobile)
try {
  const pref = localStorage.getItem('njupt-graphics')
  if (['0', '1', '2'].includes(pref)) graphics = Number(pref)
} catch {}
function maxQuality() {
  if (graphics === 2) return Math.min(Math.max(devicePixelRatio, 1.24), mobile ? 2 : 2.05)
  return Math.min(devicePixelRatio, graphics === 0 ? 1 : mobile ? 1.65 : 1.7)
}
function refreshVisuals() {
  quality = maxQuality()
  Array.from($('graphics').children).forEach((b, i) =>
    b.setAttribute('aria-pressed', String(graphics === i)),
  )
  $('visualTips').textContent = [
    '降低分辨率，适合长时间飞行。',
    '优先保留光影细节，按运行速度调整清晰度。',
    '提高分辨率，适合近距离观赏和截图。',
  ][graphics]
  resize()
}
for (const [i, label] of ['流畅', '自动', '精细'].entries()) {
  const b = document.createElement('button')
  b.textContent = label
  b.onclick = () => {
    graphics = i
    try {
      localStorage.setItem('njupt-graphics', i)
    } catch {}
    refreshVisuals()
  }
  $('graphics').append(b)
}
function resize() {
  cam.aspect = innerWidth / innerHeight
  cam.updateProjectionMatrix()
  const budget = renderer.software
    ? lowPower
      ? [258000, 452000, 850000]
      : [520000, 1350000, 1650000]
    : [950000, 2700000, mobile ? 2980000 : 4200000]
  renderer.setPixelRatio(
    Math.min(quality, Math.sqrt(budget[graphics] / innerWidth / innerHeight)) * (swimView ? 0.82 : 1),
  )
  renderer.setSize(innerWidth, innerHeight)
  resetWeather = true
}
refreshVisuals()
addEventListener('resize', resize)
$('world').append(canvas)
const land = await campus(scene, renderer, mobile),
  flyer = glider(scene),
  plane = flyer.plane
const pos = new T.Vector3(480, 42, 1286),
  keys = new Set(),
  seen = new Set()
try {
  JSON.parse(localStorage.getItem('njupt-stamps-v1') || '[]').forEach((i) => seen.add(i))
} catch {}
const photos = await facades(scene, renderer.software)
let previewName = '',
  previewTilt = 0,
  courtTilt = 0
let active = false,
  paused = false,
  hover = false,
  fp = false,
  fast = false,
  dusk = false,
  sound = false,
  hidden = false
let heading = 0,
  bank = 0,
  pitch = 0,
  v = 0,
  vert = 0,
  roll = 0,
  t = 0,
  age = 0,
  light = 0,
  turn = 0,
  last = 0,
  reset = true,
  dragX = 0,
  dragY = 0
let audio, wind, windFilter, toastTimer
const life = campusLife(scene, land, renderer.software),
  flakes = snowfall($('flurries'), renderer.software || mobile)
let snow = false,
  checkExposure = false
function setSnow(on, persist = true) {
  snow = on
  land.season(snow)
  checkExposure = snow && !renderer.software
  for (const id of ['snow', 'weatherToggle']) $(id).setAttribute('aria-pressed', String(snow))
  $('weatherToggle').innerHTML = icon('snow') + (snow ? '初雪已开' : '开启初雪')
  $('snow').title = snow ? '关闭初雪 P' : '开启初雪 P'
  $('snow').setAttribute('aria-label', snow ? '关闭初雪' : '开启初雪')
  if (persist)
    try {
      localStorage.setItem('njupt-snow', snow ? '1' : '0')
    } catch {}
  resetWeather = true
}
let savedWeather = false
try {
  savedWeather = localStorage.getItem('njupt-snow') === '1'
} catch {}
const weatherParam = new URLSearchParams(location.search).get('snow')
setSnow(weatherParam === '1' || (weatherParam !== '0' && savedWeather), false)
$('snow').onclick = $('weatherToggle').onclick = () => {
  setSnow(!snow)
  if (!paused) toast(snow ? '初雪 · 仙林' : '雪停了')
}
let orbitId = null,
  orbitX = 0,
  orbitY = 0,
  azimuth = 0,
  polar = 0,
  aimX = 0,
  aimY = 0
let trick = '',
  spin = 0,
  elapsed = 0,
  rotation = 0,
  spinSide = 1,
  lastTap = -1000
let nitro = 0,
  charge = 60,
  points = 0,
  combo = 0,
  lastScore = -9,
  lowTime = 0,
  diveTime = 0,
  passTime = 0,
  pass = '',
  wasPass = false
function award(label, value) {
  combo = t - lastScore < 4.3 ? Math.min(5, combo + 1) : 1
  lastScore = t
  let gain = value * combo
  points += gain
  charge = Math.min(100, charge + value * 0.32)
  $('bonus').textContent = label + '  +' + gain + (combo > 1 ? '  ×' + combo + ' 连击' : '')
  $('bonus').classList.add('live')
  chime([622, 784 + combo * 24])
}
function stunt(force = 0, reverse = false) {
  if (!active || paused || trick || returning) return
  if (hover) hold(false)
  spinSide =
    force || (dragX + pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft') < 0 ? -1 : 1)
  trick = reverse || (!force && (dragY > 0.53 || pressed('KeyW', 'ArrowUp'))) ? '回旋' : '侧翻'
  elapsed = rotation = spin = 0
  if (fp) toast(trick === '回旋' ? '回旋转向' : '侧翻')
}
function fire() {
  if (!active || paused || nitro > 0) return
  if (charge < 50) {
    toast('能量不足 · 试试低飞或侧翻')
    return
  }
  if (hover) hold(false)
  charge -= 50
  nitro = 2.45
  chime([392, 587, 784])
  toast('氮气冲刺')
}
$('nitro').onclick = fire
function resetTricks(home = false) {
  trick = pass = ''
  elapsed = rotation = spin = lowTime = passTime = diveTime = nitro = 0
  combo = 0
  lastScore = -9
  lastTap = -1000
  wasPass = false
  aimX = aimY = azimuth = polar = 0
  orbitId = null
  if (home) {
    points = 0
    charge = 60
  }
  $('bonus').classList.remove('live')
}
function actionStep(dt) {
  if (nitro > 0) nitro = hover ? 0 : Math.max(0, nitro - dt)
  if (!hover) charge = Math.min(100, charge + dt * (nitro ? 0 : 1.45))
  if (!trick) return
  elapsed += dt
  let reverse = trick === '回旋',
    phase = Math.min(1, elapsed / (reverse ? 1.66 : 0.88)),
    ease = phase * phase * (3 - 2 * phase)
  if (reverse) {
    const arc = ease * pi
    heading = (heading + spinSide * (arc - rotation) + tau) % tau
    rotation = arc
    spin = -spinSide * 1.22 * sin(pi * phase)
  } else spin = -spinSide * tau * ease
  if (phase >= 1) {
    award(trick, reverse ? 65 : 40)
    spin = rotation = 0
    trick = ''
  }
}
function skills(dt, zone) {
  if (t - lastScore > 1.65) $('bonus').classList.remove('live')
  if (!active || hover || paused || forward < 9) {
    lowTime = diveTime = passTime = 0
    wasPass = false
    pass = ''
    return
  }
  let name = zone.bridge ? '穿越连廊' : zone.alley ? '穿楼' : ''
  if (name !== pass) {
    pass = name
    passTime = 0
    wasPass = false
  }
  if (name && !wasPass) {
    passTime += dt
    if (passTime * forward > 3) {
      award(name, 100)
      wasPass = true
      lowTime = 0
    }
  }
  if (pitch < -0.38 && vert < -10 && pos.y > 10) {
    diveTime += dt
    if (diveTime > 0.85) {
      award('俯冲', 35)
      diveTime = -10
    }
  } else diveTime = 0
  if (pos.y < 7.6 || zone.leaves) {
    lowTime += dt
    if (lowTime > 0.85) {
      award(
        zone.water ? '掠水' : zone.leaves ? '掠过树梢' : '低空滑翔',
        zone.water || zone.leaves ? 45 : 25,
      )
      lowTime = 0
    }
  } else lowTime = Math.max(0, lowTime - dt * 0.45)
}
function setGauge() {
  $('score').textContent = points.toLocaleString('zh-CN')
  $('energy').style.width = charge + '%'
  $('nitro').style.setProperty('--fill', charge * 3.6 + 'deg')
  $('nitro').classList.toggle('ready', charge >= 50 || nitro > 0)
  $('fuel').textContent = nitro > 0 ? '冲刺' : Math.floor(charge) + '%'
}

function toast(msg) {
  $('toast').textContent = msg
  $('toast').classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2150)
}
function setSound() {
  if (!audio) {
    try {
      audio = new (window.AudioContext || window.webkitAudioContext)()
      let buf = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate),
        samples = buf.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
      let node = audio.createBufferSource()
      node.buffer = buf
      node.loop = true
      wind = audio.createGain()
      wind.gain.value = 0
      windFilter = audio.createBiquadFilter()
      windFilter.type = 'lowpass'
      node.connect(windFilter).connect(wind).connect(audio.destination)
      node.start()
    } catch {
      toast('浏览器未启用音频')
      return
    }
  }
  audio.resume().catch(() => {})
  sound = !sound
  $('audio').innerHTML = icon(sound ? 'sound' : 'mute')
  $('audio').title = sound ? '关闭声音 Y' : '开启声音 Y'
  $('audio').setAttribute('aria-label', sound ? '关闭声音' : '开启声音')
  if (sound) chime([523, 659, 784])
  else wind.gain.setTargetAtTime(0, audio.currentTime, 0.08)
  labels()
}
function chime(notes) {
  if (!audio || !sound) return
  notes.forEach((freq, i) => {
    let at = audio.currentTime + 0.095 * i,
      node = audio.createOscillator(),
      g = audio.createGain()
    node.type = 'sine'
    node.frequency.value = freq
    g.gain.setValueAtTime(0.00001, at)
    g.gain.exponentialRampToValueAtTime(0.062, at + 0.028)
    g.gain.exponentialRampToValueAtTime(0.00001, at + 1.5)
    node.connect(g).connect(audio.destination)
    node.start(at)
    node.stop(at + 1.55)
  })
}
function labels() {
  $('viewToggle').innerHTML = icon('camera') + (fp ? '第一人称' : '跟随视角')
  $('dayToggle').innerHTML = icon(dusk ? 'moon' : 'sun') + (dusk ? '晚霞' : '晴天')
  $('soundToggle').innerHTML = icon(sound ? 'sound' : 'mute') + (sound ? '声音开' : '声音关')
  $('fullscreen').innerHTML = icon('full') + (document.fullscreenElement ? '退出全屏' : '进入全屏')
  $('fullscreen').hidden = !document.fullscreenEnabled
  $('record').hidden = !active
  $('totalPoints').textContent = $('score').textContent
  $('resume').textContent = active ? '继续飞行' : '开始飞行'
}
function setCam() {
  if (vistas.has(previewName)) {
    previewName = ''
    fp = false
  } else fp = !fp
  reset = true
  labels()
  toast(fp ? '第一人称' : '纸飞机跟随视角')
}
function setTime() {
  dusk = !dusk
  $('time').innerHTML = icon(dusk ? 'moon' : 'sun')
  labels()
  toast(dusk ? '仙林 · 晚霞' : '仙林 · 晴天')
}
function hold(state) {
  hover = state
  if (!state) previewName = ''
  $('hold').setAttribute('aria-label', hover ? '前进' : '悬停')
  $('hold').innerHTML = icon(hover ? 'play' : 'hold')
  $('brakeLabel').textContent = hover ? '前进' : '悬停'
}
function brake() {
  hold(!hover)
  toast(hover ? '已悬停 · 可原地转向和升降' : '继续前进')
}
function clearInput() {
  orbitId = null
  aimX = aimY = 0
  keys.clear()
  fast = false
  dragX = dragY = 0
  pointerId = null
  $('stick').firstElementChild.style.transform = ''
  $('boost').style.background = ''
}
function dismiss() {
  clearPhotos()
  paused = false
  $('dialog').hidden = true
  last = performance.now()
  clearInput()
  document.activeElement?.blur()
  if (walk.resumeLookLock) walk.resumeLookLock()
}
function start() {
  dismiss()
  active = true
  hold(false)
  age = 0
  $('hud').classList.add('playing')
  $('flyUI').hidden = false
  $('startArea').hidden = true
  chime([392, 493, 587])
}
function open(page) {
  $('photos').hidden = page !== 'photos'
  paused = true
  clearInput()
  if (walk.suspendLookLock) walk.suspendLookLock()
  if (walk.active) walk.release()
  $('dialog').hidden = false
  $('menu').hidden = page !== 'menu'
  $('map').hidden = page !== 'map'
  $('heading').textContent =
    page === 'photos'
      ? '建筑贴图'
      : page === 'map'
        ? '校园地图 · ' + seen.size + '/' + spots.length
        : active
          ? '飞行暂停'
          : '飞行设置'
  if (audio) wind.gain.setTargetAtTime(0, audio.currentTime, 0.06)
  labels()
  if (page === 'map') chart()
  $('dialog').firstElementChild.scrollTop = 0
}
function jump(i, home = false) {
  const [name, x, z, from, h, a, fromX = x] = spots[i]
  pos.set(fromX, h, from)
  courtTilt = 0
  previewTilt = 0
  heading = a
  clearMotion()
  if (home) {
    resetTricks(true)
    active = false
    fp = false
    pos.set(480, 42, 1286)
    $('hud').classList.remove('playing')
    $('flyUI').hidden = true
    $('startArea').hidden = false
    dismiss()
    hold(false)
  } else {
    start()
    if (name === '战邮广场') {
      hold(true)
      toast('战邮广场 · 已悬停')
    } else toast('已抵达 · ' + name)
  }
}
$('start').onclick = start
$('pause').onclick = () => open('menu')
$('time').onclick = $('dayToggle').onclick = setTime
$('cam').onclick = $('viewToggle').onclick = setCam
$('audio').onclick = $('soundToggle').onclick = setSound
$('resume').onclick = () => (active ? dismiss() : start())
$('close').onclick = dismiss
$('dialog').onclick = (e) => {
  if (e.target === $('dialog')) dismiss()
}
$('fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    dismiss()
    toast('当前浏览器不支持全屏')
  }
  labels()
}
$('reset').onclick = () => jump(0, true)
$('overview').onclick = $('radar').onclick = () => open('map')
$('hold').onclick = brake
const chartCtx = $('chart').getContext('2d'),
  mini = $('mini').getContext('2d'),
  comp = $('bearing').getContext('2d')
function marker(ctx, x, y, size) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(heading)
  ctx.scale(size, size)
  ctx.beginPath()
  ctx.moveTo(0, -1.05)
  ctx.lineTo(0.78, 0.87)
  ctx.lineTo(0, 0.56)
  ctx.lineTo(-0.78, 0.87)
  ctx.closePath()
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 0.23
  ctx.lineJoin = 'round'
  ctx.shadowColor = '#15488577'
  ctx.shadowBlur = 7
  ctx.stroke()
  ctx.fillStyle = '#116bff'
  ctx.fill()
  ctx.restore()
}
function drawMap() {
  let k = 1.28
  mini.fillStyle = '#d7eac7'
  mini.fillRect(0, 0, 410, 410)
  mini.drawImage(land.map, 205 - (pos.x + 64) * k, 205 - pos.z * k, 1080 * k, 1440 * k)
  mini.beginPath()
  mini.moveTo(205, 205)
  mini.arc(205, 205, 186, heading - pi / 2 - 0.51, heading - pi / 2 + 0.51)
  mini.closePath()
  let grd = mini.createRadialGradient(205, 205, 2, 205, 205, 187)
  grd.addColorStop(0, '#166eff72')
  grd.addColorStop(1, '#166eff00')
  mini.fillStyle = grd
  mini.fill()
  marker(mini, 205, 205, 34)
}
function drawCompass() {
  let ctx = comp
  ctx.clearRect(0, 0, 760, 104)
  let deg = (heading * 180) / pi
  ctx.textAlign = 'center'
  ctx.fillStyle = 'white'
  ctx.font = '600 25px Arial'
  for (let i = Math.floor(deg / 5) - 15; i <= Math.ceil(deg / 5) + 15; i++) {
    let delta = i * 5 - deg,
      x = 380 + delta * 5.45,
      k = ((i % 72) + 72) % 72
    ctx.globalAlpha = clamp((360 - Math.abs(x - 380)) * 0.01, 0, 1)
    if (k % 9 === 0) {
      ctx.font = k % 18 === 0 ? 'bold 31px Arial' : 'bold 24px Arial'
      ctx.fillText(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][k / 9], x, 33)
    }
    ctx.fillRect(x - 1.45, 44, 2.9, k % 9 === 0 ? 21 : k % 3 === 0 ? 14 : 8)
  }
  ctx.globalAlpha = 1
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.moveTo(380, 68)
  ctx.lineTo(369, 85)
  ctx.lineTo(391, 85)
  ctx.closePath()
  ctx.fill()
}
// 传送点沿建筑正面朝向取景，保留原有十个打卡编号。
const flights = [
  ['穿越连廊', 480, 1230, 7.5, 0],
  ['水上滑翔', 550, 1172, 4.4, 0.12],
  ['掠过树梢', 496.5, 1122, 12.6, 0],
  ['穿梧桐苑', 191.76, 610.53, 8, 1.09079633],
  ['操场追球', land.stadiums[0][0], land.stadiums[0][1] + 49, 6.2, 0],
  [
    '东门望战邮',
    ...eastRoad[1],
    12.6,
    Math.atan2(eastRoad[0][0] - eastRoad[1][0], eastRoad[1][1] - eastRoad[0][1]),
  ],
]
function takeoff([name, x, z, h, a]) {
  pos.set(x, Math.max(h, land.floor(x, z, h) + 3.65), z)
  heading = a
  previewTilt = courtTilt = 0
  clearMotion()
  start()
  toast(name + ' · 自由操控')
}
// 取景点和普通地标共用传送逻辑。构图只在悬停时生效，继续飞行恢复原镜头。
const overlooks = [
  ['南门花境', 480, 1293, 0, 7.8, -0.13, 48],
  ['鼎新花道', 481, 1144, 0, 5.5, -0.119, 58],
  ['彩虹阶梯', 480, 843, -Math.PI / 2, 5.2, 0.035, 52],
  ['柔性电子入口', 329.22, 513.08, 0.48 + Math.PI, 6.6, 0.035, 56],
  ['梅苑门厅', 616, 1060, 0, 4.65, -0.02, 57],
  ['梧桐苑门厅', 204.87, 605.4, 0.48, 3.85, -0.093, 66],
  ['中博湖畔', 524, 1121, -2.425, 4.17, -0.16, 56],
  ['南门空拍', 485, 1265, 0.035, 64, -0.516, 50],
  ['教一天井', 467, 1221, 0.535, 53, -0.645, 50],
  ['校史馆屋顶', 552, 1225, 0.712, 48, -0.52, 49],
  ['连廊下方', 481, 1219, 0, 7.7, 0.09, 54],
  ['体育馆西侧', 302, 475, -1.314, 38, -0.367, 51],
  ['学科楼外廊', 349, 660, 1.15, 32, -0.392, 55],
  ['梅兰竹菊', 575, 938, -0.44, 72, -0.582, 59],
  ['桃李柳桂荷', 638, 533, 0.48, 93, -0.605, 57],
  ['教学楼天井', 417, 1010, Math.PI - 0.035, 65, -0.61, 60],
  ['梧桐苑折翼', 291, 669, 0.65, 78, -0.701, 60],
  ['柔性电子屋顶', 308, 524, 4.11, 52, -0.658, 51],
  ['柔性电子庭院', 347, 547, 3.62, 8.8, -0.47, 81],
  ['大草坪东望', 381, 843, -Math.PI / 2, 4.8, -0.03, 62],
  ['湖岸芦苇', 522, 1121, -1.99, 3.75, -0.16, 65],
  ['鼎新路口', 468, 1108, -0.17, 3.82, 0.01, 62],
  ['菊苑西路', 576, 777, -0.085, 14, -0.19, 60],
]
const vistas = new Map(overlooks.map((s) => [s[0], s]))
// North-up aerial cameras. Keep the flight ceiling and return to the same place on resume.
const aerial = [
  ['南门与中博湖', 505, 1190, 182],
  ['教学楼群', 411, 1060, 216],
  ['图书馆与草坪', 450, 849, 200],
  ['东区宿舍', 611, 934, 202],
  ['南操场与球场', 666, 666, 156],
  ['鼎山与战邮广场', 517, 670, 217],
  ['西区学科楼', 326, 665, 189],
  ['北操场与场馆', 381, 405, 202],
  ['北区球场', 481, 291, 148],
  ['北区宿舍', 567, 453, 210],
  ['梧桐苑与樱苑', 228, 559, 178],
  ['梧桐苑与四食堂', 233, 625, 148],
  ['柔性电子内院', 350, 553, 85],
  ['战邮广场全景', 562, 642, 98],
  ['行政楼与教一', 392, 1225, 157],
  ['荷苑与南三食堂', 550, 413, 170],
].map(([name, x, z, h]) => [name, x, z, 0, h, -Math.PI / 2, 58])
const categories = [
  ['打卡', []],
  [
    '教学',
    [
      '教一',
      '教二',
      '教三',
      '教四',
      '材料学科楼',
      '图书馆西广场',
      '大草坪',
      '行政北楼',
      '行政南楼',
      '计算机学科楼',
      '柔性电子大楼',
      '文科楼',
      '集成电路学院',
      '中兴报告厅',
      '工程训练中心',
      '自动化学科楼',
      '地生学科楼',
      '光电学科楼',
    ],
  ],
  [
    '宿舍',
    [
      '梅苑',
      '兰苑',
      '竹苑',
      '菊苑',
      '桃苑',
      '李苑',
      '柳苑',
      '桂苑',
      '荷苑南',
      '荷苑北',
      '樱苑',
      '梧桐苑',
      '青教公寓',
    ],
  ],
  [
    '文体',
    ['体育馆', '训练馆', '青春剧场', '北网球场', '北篮球场', '南网球场', '南篮球场', '手球场'],
  ],
  [
    '生活',
    [
      ...vistas.keys(),
      '南一食堂',
      '南二食堂',
      '南三食堂',
      '第四食堂',
      '梅兰西街',
      '东门',
      '西门',
      '事务中心',
      '门诊部',
      '无涯亭',
      '大学生邮局',
      '栗子山',
    ],
  ],
  ['低飞', []],
  ['航拍', aerial.map((v) => v[0])],
]
for (const v of [...views, ...aerial]) vistas.set(v[0], v)
const clearPhotos = photoEditor(
  photos,
  open,
  visit,
  () => {
    resetWeather = true
  },
  toast,
)
const guide = new Map([...land.sites, ...overlooks, ...aerial].map((s) => [s[0], s]))
let pins = []
const tabs = $('areas')
categories.forEach(([label], i) => {
  const tab = document.createElement('button')
  tab.textContent = label
  tab.onclick = () => chart(i)
  tabs.append(tab)
})
function visitRange(name, framing) {
  const court = name.endsWith('球场')
  return framing ? framing[0] : court ? 0 : /(苑|操场|体育馆|草坪|公寓)/.test(name) ? 94 : 72
}
function visit([name, x, z, a, , framing]) {
  const view = vistas.get(name)
  if (view) {
    const extra = name === '南门花境' ? clamp(25 / cam.aspect - 27, 0, 39) : 0
    const h =
      view[4] +
      extra * 0.13 +
      (name === '梧桐苑折翼'
        ? clamp(43 / cam.aspect - 45, 0, 55)
        : name === '柔性电子屋顶'
          ? clamp(24 / cam.aspect - 26, 0, 28)
          : 0)
    if (
      cam.aspect < 1 &&
      [
        '体育馆西侧',
        '学科楼外廊',
        '梅兰竹菊',
        '桃李柳桂荷',
        '教学楼天井',
        '梧桐苑折翼',
        '柔性电子屋顶',
      ].includes(name)
    ) {
      const offset = clamp(24 / cam.aspect - 25, 0, 31) * (name === '梧桐苑折翼' ? 2.3 : 1)
      x += sin(a) * offset
      z += cos(a) * offset
    }
    if (name === '南门空拍' && cam.aspect < 1) z += Math.min(89, 63 / cam.aspect - 53)
    if (name === '梅苑门厅') x += clamp((1 - cam.aspect) * 4, 0, 2.2)
    if (name === '柔性电子入口') {
      const r = clamp(11 / cam.aspect - 18, 0, 6)
      x += sin(a) * r
      z += cos(a) * r
    }
    if (name === '彩虹阶梯') x -= clamp(13 / cam.aspect - 20, 0, 17)
    if (name === views[0][0]) x -= clamp(46 / cam.aspect - 55, 0, 48)
    if (name === views[1][0]) z += clamp(24 / cam.aspect - 29, 0, 26)
    pos.set(x, Math.max(h, land.floor(x, z + extra, h) + 3.65), z + extra)
    heading = -a
    clearMotion()
    azimuth = polar = courtTilt = previewTilt = 0
    start()
    hold(true)
    previewName = name
    toast(name + ' · 已悬停')
    return
  }
  const court = name.endsWith('球场')
  const range = visitRange(name, framing)
  courtTilt = court ? 1 : 0
  let sx = x + sin(a) * range,
    sz = z + cos(a) * range
  pos.set(
    sx,
    Math.max(
      framing ? framing[1] : court ? (cam.aspect < 0.85 ? 65 : 49) : range > 80 ? 52 : 42,
      land.floor(sx, sz, 0) + 15,
    ),
    sz,
  )
  heading = -a
  clearMotion()
  start()
  hold(true)
  previewName = name
  previewTilt = 1
  toast(name + ' · 已悬停')
}
function walkAnchor(data, j, i, launch) {
  const entry = data[j],
    name = entry[0]
  if (!i) return [entry[6] ?? entry[1], entry[3], name]
  if (launch || vistas.has(name)) return [entry[1], entry[2], name]
  const a = entry[3],
    range = visitRange(name, entry[5])
  return [entry[1] + sin(a) * range, entry[2] + cos(a) * range, name]
}
function mapSelect(go, spot) {
  return () => {
    if (walk.active) {
      if (!walk.teleportTo(spot[0], spot[1], spot[2])) {
        $('hint').textContent = walk.picking
          ? '先选一位同学，再点目的地传送。'
          : '这个地点附近没有适合站立的位置，换个地点试试。'
        return
      }
      dismiss()
      return
    }
    go()
  }
}
function chart(i = 0) {
  Array.from(tabs.children).forEach((b, k) => b.setAttribute('aria-pressed', String(i === k)))
  $('hint').textContent = i
    ? mobile
      ? '点地名或编号前往，点前进键继续飞行。'
      : '点地名或编号前往，按空格键继续飞行。'
    : '点地名或编号传送，飞近地标自动打卡。'
  const launch = categories[i][0] === '低飞'
  if (categories[i][0] === '航拍')
    $('hint').textContent = '上北下南。点选区域俯瞰，拖动画面环视，前进可恢复飞行。'
  if (launch) $('hint').textContent = '点选路线直接低空起飞，沿途可自由转向。'
  if (walk.active)
    $('hint').textContent = walk.person
      ? '点地名或编号，把当前同学传送到那里；按 M 或 Esc 收起。'
      : '先选一位同学，再点目的地传送。'
  let data = launch ? flights : i ? categories[i][1].map((n) => guide.get(n)) : spots
  let xs = data.map((s) => s[1]),
    zs = data.map((s) => s[2])
  let cx = i ? (Math.min(...xs) + Math.max(...xs)) * 0.5 : 409,
    cz = i ? (Math.min(...zs) + Math.max(...zs)) * 0.5 : 746
  let k = i
    ? Math.min(460 / (Math.max(...xs) - Math.min(...xs)), 742 / (Math.max(...zs) - Math.min(...zs)))
    : 0.681
  let project = (x, z) => [280 + (x - cx) * k, 435 + (z - cz) * k]
  let ctx = chartCtx
  ctx.fillStyle = '#d2e8c2'
  ctx.fillRect(0, 0, 560, 870)
  ctx.drawImage(land.map, ...project(-64, 0), 1080 * k, 1440 * k)
  let list = $('destinations')
  list.classList.toggle('stamps', i === 0)
  list.replaceChildren()
  list.scrollTop = 0
  pins = []
  data.forEach(([name, x, z], j) => {
    const anchor = walkAnchor(data, j, i, launch)
    let [u, v] = project(x, z),
      ok = !i && seen.has(j),
      select = mapSelect(
        launch ? () => takeoff(data[j]) : i ? () => visit(data[j]) : () => jump(j),
        anchor,
      )
    // 近邻标记错开，细线回指原坐标。
    let ox = u,
      oy = v
    for (let n = 0; n < 38 && pins.some(([x, y]) => Math.hypot(u - x, v - y) < 44); n++) {
      const a = n * 2.39996,
        r = 10 + 10 * Math.sqrt(n)
      u = clamp(ox + r * cos(a), 23, 537)
      v = clamp(oy + r * sin(a), 23, 847)
    }
    if (ox !== u) {
      ctx.strokeStyle = '#436778'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(ox, oy)
      ctx.lineTo(u, v)
      ctx.stroke()
    }
    pins.push([u, v, select])
    ctx.fillStyle = ok ? '#10a487' : '#2876d7'
    ctx.beginPath()
    ctx.arc(u, v, 20, 0, tau)
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fff'
    ctx.font = 'bold 23px Arial'
    ctx.fillText(j + 1, u, v + 8)
    let b = document.createElement('button')
    b.innerHTML =
      '<b>' +
      (j + 1) +
      '</b><span>' +
      (!i && j === 7 ? '大活中心' : name) +
      '</span>' +
      (ok ? '<i>' + icon('check') + '</i>' : '')
    b.title = '传送至' + name
    b.classList.toggle('seen', ok)
    b.onclick = select
    list.appendChild(b)
  })
  let [x, y] = project(pos.x, pos.z)
  if (x > 0 && y > 0 && x < 560 && y < 870) marker(ctx, x, y, 19)
}
$('chart').onclick = (e) => {
  let r = $('chart').getBoundingClientRect(),
    x = ((e.clientX - r.x) / r.width) * 560,
    y = ((e.clientY - r.y) / r.height) * 870
  let select = null,
    min = 52
  for (let [u, v, go] of pins) {
    let d = Math.hypot(x - u, y - v)
    if (d < min) {
      select = go
      min = d
    }
  }
  if (select) select()
}

function updateHUD() {
  setGauge()
  $('height').textContent = Math.round(pos.y)
  $('speed').textContent = Math.round(Math.hypot(forward, vert))
  drawMap()
  drawCompass()
  let near = Infinity,
    title = '仙林校区'
  spots.forEach(([name, x, z], i) => {
    let d = Math.hypot(pos.x - x, pos.z - z)
    if (d < near && d < 130) {
      near = d
      title = name
    }
    if (active && d < (i === 3 ? 24 : i === 0 ? 32 : 35) && !seen.has(i)) {
      seen.add(i)
      try {
        localStorage.setItem('njupt-stamps-v1', JSON.stringify([...seen]))
      } catch {}
      chime([659, 784, 988])
      toast(
        seen.size === spots.length
          ? '仙林校区 · 全部地标已打卡'
          : '打卡 ' + name + '　' + seen.size + ' / ' + spots.length,
      )
    }
  })
  if (pos.x > 344 && pos.x < 462 && pos.z > 914 && pos.z < 1160 && near > 42) title = '教学区'
  if (pos.x > 494 && pos.x < 559 && pos.z > 901 && pos.z < 1106 && near > 40) title = '栗子山'
  if (pos.z < 1180 && pos.z > 896 && Math.abs(pos.x - 481) < 14) title = '鼎新大道'
  else {
    for (const [name, x, z, a, radius] of land.sites) {
      let d = Math.hypot(pos.x - x, pos.z - z)
      if (d < near && d < radius) {
        near = d
        title = name
      }
    }
  }
  const [[rx, rz], [ex, ez]] = eastRoad
  const dRoad = ((pos.x - rx) * (ex - rx) + (pos.z - rz) * (ez - rz)) / Math.hypot(ex - rx, ez - rz)
  if (
    dRoad > -14 &&
    dRoad < 56 &&
    Math.abs((pos.x - rx) * (ez - rz) - (pos.z - rz) * (ex - rx)) < 450
  )
    title = '东门路口'
  $('place').textContent = previewName || title
}
let pointerId = null,
  cx = 0,
  cy = 0
function moving(e) {
  // Edge 等浏览器可在网页收到事件之前处理右键手势。按住 Z 只需移动鼠标。
  if (keys.has('KeyZ') && orbitId === null && pointerId === null && e.pointerType === 'mouse') {
    aimX = clamp(aimX - (e.movementX * tau) / innerWidth, -pi, pi)
    aimY = clamp(aimY + (e.movementY * 2.55) / innerHeight, -0.81, 1.05)
    return
  }
  if (e.pointerId === orbitId) {
    aimX = clamp(((orbitX - e.clientX) * tau) / innerWidth, -pi, pi)
    aimY = clamp(((e.clientY - orbitY) * 2.55) / innerHeight, -0.81, 1.05)
    return
  }
  if (e.pointerId !== pointerId) return
  let stick = e.currentTarget === $('stick'),
    r = stick ? $('stick').offsetWidth * 0.33 : Math.min(130, innerWidth * 0.18),
    x = (e.clientX - cx) / r,
    y = (cy - e.clientY) / r
  let len = Math.max(1, Math.hypot(x, y))
  dragX = x / len
  dragY = y / len
  if (stick)
    $('stick').firstElementChild.style.transform =
      'translate(' + dragX * r + 'px,' + -dragY * r + 'px)'
}
for (let el of [$('stick'), canvas]) {
  el.onpointerdown = (e) => {
    if (!active || paused) return
    const look =
      e.button === 2 || ((mobile || e.pointerType === 'touch') && e.clientX > innerWidth * 0.48)
    if (el === canvas && look) {
      if (orbitId !== null) return
      orbitId = e.pointerId
      orbitX = e.clientX
      orbitY = e.clientY
      el.setPointerCapture(orbitId)
      return
    }
    if (pointerId !== null || e.button !== 0) return
    el.setPointerCapture(e.pointerId)
    pointerId = e.pointerId
    if (el === canvas) {
      cx = e.clientX
      cy = e.clientY
    } else {
      let r = el.getBoundingClientRect()
      cx = r.left + r.width / 2
      cy = r.top + r.height / 2
    }
    moving(e)
  }
  el.onpointermove = moving
  el.onpointercancel =
    el.onlostpointercapture =
    el.onpointerup =
      (e) => {
        if (e.pointerId === orbitId) {
          orbitId = null
          aimX = aimY = 0
        }
        if (e.pointerId === pointerId) {
          pointerId = null
          dragX = dragY = 0
          $('stick').firstElementChild.style.transform = ''
        }
      }
}
$('boost').onpointerdown = (e) => {
  if (!active || paused || fast) return
  if (hover) hold(false)
  const now = performance.now()
  if (now - lastTap < 340) {
    stunt()
    lastTap = -1000
  } else lastTap = now
  e.currentTarget.setPointerCapture(e.pointerId)
  fast = true
  e.currentTarget.style.background = '#0f4cda'
}
$('boost').onpointercancel =
  $('boost').onlostpointercapture =
  $('boost').onpointerup =
    () => {
      fast = false
      $('boost').style.background = ''
    }
const controls = [
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
]
addEventListener('keydown', (e) => {
  let k = e.code
  if (e.metaKey || e.altKey) return
  // 鼠标隐藏是全局开关：步行、暂停面板、飞行里都只有再按 L 才会把光标还出来。
  if (!e.repeat && k === 'KeyL') {
    e.preventDefault()
    walk.toggleLock()
    return
  }
  // 只有步行视角接收 Ctrl 移动组合，保留其他模式和浏览器快捷键。
  if (e.ctrlKey) {
    if (walk.active && !paused && !walk.picking && walk.person?.kind !== 2) walk.key(e)
    return
  }
  if (paused) {
    // 地图打开时 M / Tab 收起，Esc 先关面板；不要把这些按键传给步行角色。
    if (k === 'Escape' || ((k === 'KeyM' || k === 'Tab') && !$('map').hidden)) {
      if (k !== 'Escape') e.preventDefault()
      if (!e.repeat) dismiss()
    }
    return
  }
  if (walk.active) {
    if (!e.repeat && k !== 'Escape' && k !== 'KeyG' && k !== 'KeyM') walk.ensureLookLock?.()
    if (!e.repeat && k === 'KeyM') {
      e.preventDefault()
      open('map')
      return
    }
    if (!e.repeat && k === 'KeyY') setSound()
    if (!e.repeat && k === 'KeyP') setSnow(!snow)
    if (!e.repeat && k === 'KeyT') setTime()
    walk.key(e)
    return
  }
  if (!e.repeat && k === 'KeyO') {
    walk.pick()
    return
  }
  if (k === 'Escape') {
    if (hidden) {
      hidden = false
      $('hud').hidden = false
    } else open('menu')
    return
  }
  if (k === 'Tab' || k === 'KeyM') {
    e.preventDefault()
    if (!e.repeat) open('map')
    return
  }
  if (e.target.nodeName === 'BUTTON' && k === 'Enter') return
  if (k === 'Space' || k === 'Enter' || controls.includes(k)) {
    e.preventDefault()
    if (e.repeat) return
  }
  if (k === 'Space' || k === 'Enter') {
    active ? brake() : start()
    return
  }
  if (controls.includes(k)) {
    if (!active) start()
    if (hover && k.startsWith('Shift')) hold(false)
    keys.add(k)
  }
  if (!e.repeat && ['Digit1', 'Digit2', 'Digit3'].includes(k)) setMode(Number(k[5]) - 1)
  if (e.repeat) return
  if (k === 'KeyP') $('snow').onclick()
  if (active) {
    if (k === 'KeyZ') keys.add(k)
    if (k === 'KeyN') fire()
    if (k === 'KeyQ' || k === 'KeyE') stunt(k === 'KeyQ' ? -1 : 1)
    if (k === 'KeyX') stunt(0, true)
  }
  if (k === 'KeyC') setCam()
  if (k === 'KeyY') setSound()
  if (k === 'KeyT') setTime()
  if (k === 'KeyH' && active && !mobile) {
    hidden = !hidden
    $('hud').hidden = hidden
  }
  if (k === 'KeyR') {
    hidden = false
    $('hud').hidden = false
    jump(0, true)
  }
})
addEventListener('keyup', (e) => {
  if (e.code === 'KeyZ' && orbitId === null) aimX = aimY = 0
  keys.delete(e.code)
})
addEventListener('blur', () => {
  clearInput()
  if (walk.active) {
    walk.release()
    return
  }
  if (active && !paused) {
    hidden = false
    $('hud').hidden = false
    open('menu')
  }
})
document.addEventListener('visibilitychange', () => {
  if (walk.active) {
    walk.release()
    return
  }
  if (document.hidden && active && !paused) {
    hidden = false
    $('hud').hidden = false
    open('menu')
  }
})
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  $('load').hidden = false
  $('loadText').textContent = '画面暂时中断，正在恢复…'
})
canvas.addEventListener('webglcontextrestored', () => {
  renderer.shadowMap.needsUpdate = true
  $('load').hidden = true
})
const smooth = (old, target, rate, dt) => old + (target - old) * (1 - Math.exp(-rate * dt))
const pressed = (k, alt) => (keys.has(k) || keys.has(alt) ? 1 : 0)
const vec = new T.Vector3(),
  offset = new T.Vector3()
// 稳定的时间步长让触屏和键盘使用同一套转向、升降曲线。
const profiles = [
  { name: '漫游', cruise: 14, dash: 32, yaw: 1.11, lift: 10, tilt: 0.42, zoom: 3 },
  { name: '自由', cruise: 22, dash: 54, yaw: 1.52, lift: 16, tilt: 0.64, zoom: 9 },
  { name: '疾速', cruise: 32, dash: 70, yaw: 1.79, lift: 21, tilt: 0.79, zoom: 13 },
]
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
let mode = 1
try {
  const saved = localStorage.getItem('njupt-flight-mode')
  if (['0', '1', '2'].includes(saved)) mode = Number(saved)
} catch {}
function setMode(i, notify = true) {
  mode = i
  if (notify)
    try {
      localStorage.setItem('njupt-flight-mode', String(mode))
    } catch {}
  Array.from($('modes').children).forEach((button, n) =>
    button.setAttribute('aria-pressed', String(mode === n)),
  )
  const m = profiles[mode]
  $('pace').textContent = m.name
  $('modeHint').textContent = [
    '适合低空看风景，转弯时保持地平线平稳。',
    '升降和转弯均衡，适合自由探索校园。',
    '转弯更灵敏，加速时视野更开阔。',
  ][mode]
  if (notify && !paused) toast(m.name + ' · 巡航 ' + m.cruise + ' m/s')
}
profiles.forEach((m, i) => {
  const b = document.createElement('button')
  b.innerHTML = '<strong>' + m.name + '</strong><span>' + m.cruise + '–' + m.dash + ' m/s</span>'
  b.onclick = () => setMode(i)
  $('modes').append(b)
})
setMode(mode, false)
function axis(x) {
  const u = clamp((Math.abs(x) - 0.085) / 0.915, 0, 1)
  return Math.sign(x) * u * (0.48 + 0.52 * u)
}
const shortest = (a) => Math.atan2(sin(a), cos(a))
let returning = 0,
  thrust = 0,
  forward = 0,
  energy = 0,
  rigYaw = 0,
  rigPitch = 0,
  reach = 1
function clearMotion() {
  resetTricks()
  returning = thrust = forward = energy = 0
  v = turn = pitch = bank = vert = roll = 0
  reset = true
}
function simulate(dt) {
  actionStep(dt)
  const m = profiles[mode]
  let horizontal = clamp(
    pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft') + axis(dragX),
    -1,
    1,
  )
  let rise = clamp(pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown') + axis(dragY), -1, 1)
  let boost = !hover && (nitro > 0 || fast || pressed('ShiftLeft', 'ShiftRight'))
  if (previewName && (horizontal || rise)) previewName = ''
  thrust = smooth(thrust, boost ? 1 : 0, boost ? 4.2 : 2.55, dt)
  // 俯冲积累少量速度，拉升或收杆后逐渐消散。
  energy = smooth(energy, hover ? 0 : clamp(-vert / m.lift, -0.6, 1), hover ? 6 : 1.55, dt)
  let speed = hover
    ? 0
    : nitro > 0
      ? m.dash * 1.32
      : boost
        ? m.dash
        : m.cruise * (1 + 0.27 * energy)
  v = smooth(v, speed, hover ? 9.2 : boost ? 3.25 : v > speed ? 1.98 : 3.36, dt)
  if (v < 0.025) v = 0
  // 在边界前预留转弯半径，持续朝校内转到顺向后交还控制。
  let dx = sin(heading),
    dz = -cos(heading),
    margin = 6 + v * 0.94
  const outward =
    (pos.x < margin && dx < -0.08) ||
    (843 - pos.x < margin && dx > 0.08) ||
    (pos.z - 61 < margin && dz < -0.08) ||
    (1433 - pos.z < margin && dz > 0.08)
  const bearing = shortest(Math.atan2(430 - pos.x, pos.z - 746) - heading)
  if (hover || trick === '回旋') returning = 0
  else if (!returning && outward && v > 1) {
    returning =
      Math.abs(bearing) > 2.94 && Math.abs(turn) > 0.12 ? Math.sign(turn) : Math.sign(bearing) || 1
    toast('接近校区边缘 · 正在转回校园')
  }
  if (returning && Math.abs(bearing) < 0.35) returning = 0
  let wanted =
    trick === '回旋'
      ? 0
      : returning
        ? returning * 2.18
        : horizontal * (hover ? 1.78 : m.yaw * (1 - 0.17 * thrust))
  let response = Math.abs(wanted) < Math.abs(turn) || wanted * turn < 0 ? 16 : 9.6
  turn = smooth(turn, wanted, response, dt)
  heading = (heading + turn * dt + tau) % tau
  const lean = clamp(turn / m.yaw, -1, 1)
  bank = smooth(bank, -lean * (hover ? 0.12 : m.tilt + 0.08 * thrust), 8.4, dt)
  roll = smooth(roll, reduced || mode === 0 ? 0 : bank * (fp ? 0.086 : 0.115), 5.6, dt)
  dx = sin(heading)
  dz = -cos(heading)
  // 按转弯弧线分段探测，把前方楼顶所需的高度换算成爬升速度。
  let drive = v * cos(pitch),
    vertical = rise * (hover ? 9 : m.lift * (1 + 0.82 * thrust))
  const clearance = 3.65,
    span = 1.45,
    n = Math.max(2, Math.ceil((drive * span) / 2.7))
  let lift = -Infinity,
    braking = 1
  if (drive > 0.18)
    for (let j = 1; j <= n; j++) {
      const sec = (span * j) / n,
        arc = turn * sec * 0.5,
        dist = drive * sec * (Math.abs(arc) < 0.001 ? 1 : sin(arc) / arc)
      const h = land.floor(
        pos.x + sin(heading + arc) * dist,
        pos.z - cos(heading + arc) * dist,
        pos.y,
      )
      const deficit = h + clearance - pos.y
      if (deficit > 0) {
        lift = Math.max(lift, deficit / Math.max(0.12, sec * 0.76))
        if (deficit > sec * 31 + 1) braking = Math.min(braking, (sec * 31) / deficit)
      } else lift = Math.max(lift, deficit / (sec + 0.08))
    }
  // 贴着墙角急转时，弧线采样可能掠过障碍物，只在最后一步命中。
  // 先减速爬升，禁止用一次大幅度的高度修正穿过楼角。
  const next = land.floor(pos.x + dx * drive * dt, pos.z + dz * drive * dt, pos.y) + clearance
  if (next > pos.y + 0.02) {
    const need = (next - pos.y) / dt
    lift = Math.max(lift, Math.min(need, 32))
    if (need > 35) braking = 0
  }
  let here = land.floor(pos.x, pos.z, pos.y) + clearance
  vertical = Math.min((258 - pos.y) * 4, Math.max(vertical, (here - pos.y) * 5, Math.min(lift, 35)))
  vert = smooth(
    vert,
    vertical,
    vertical > vert && lift > 0 ? 11 : Math.abs(vertical) < Math.abs(vert) ? 10 : 6.8,
    dt,
  )
  forward = drive * braking
  const nx = clamp(pos.x + dx * forward * dt, 0, 843),
    nz = clamp(pos.z + dz * forward * dt, 61, 1433)
  const guard = land.floor(nx, nz, pos.y) + clearance
  if (guard - pos.y > 35 * dt) {
    forward = 0
    vert = Math.max(vert, Math.min(32, (guard - pos.y) * 6))
  } else {
    pos.x = nx
    pos.z = nz
  }
  // 圆楼连廊下保留低飞通道，穿过桥面后才允许继续上升。
  if (pos.y <= 13 && Math.abs(pos.x - 484) < 26 && Math.abs(pos.z - 1186) < 7.7) {
    vert = Math.min(vert, (12.5 - pos.y) * 6)
  }
  pos.y += vert * dt
  let floor = forward ? guard : here
  if (pos.y < floor) {
    pos.y = floor
    vert = Math.max(0, vert)
  }
  if (pos.y > 258) {
    pos.y = 258
    vert = Math.min(0, vert)
  }
  let attitude = hover ? (0.22 * vert) / 9 : Math.atan2(vert, Math.max(12, forward))
  pitch = smooth(pitch, clamp(attitude, -0.69, 0.69), 9.6, dt)
}
function follow(dt) {
  const m = profiles[mode],
    amount = reduced ? 0 : thrust
  // 把机身固定在构图下部，镜头绕机身俯仰。同一角度用于镜头和相机臂。
  if (reset) {
    rigYaw = heading
    rigPitch = pitch
    reach = 1
  }
  rigYaw += shortest(heading - rigYaw) * (1 - Math.exp(-dt * (fp ? 23 : 14)))
  rigPitch = smooth(rigPitch, pitch, fp ? 12 : 8.6, dt)
  let look = rigPitch * (mode === 0 ? 0.45 : 0.65)
  let angle =
    look -
    0.239 -
    (!active && cam.aspect > 1 ? clamp(120 / innerHeight - 0.12, 0, 0.15) : 0) -
    0.295 * previewTilt -
    1.029 * courtTilt
  const orbitRate = orbitId !== null || keys.has('KeyZ') ? 18 : 5.8
  azimuth = smooth(azimuth, aimX, orbitRate, dt)
  polar = smooth(polar, aimY, orbitRate, dt)
  let ang = rigYaw + azimuth
  const view = vistas.get(previewName)
  if (view) {
    plane.visible = false
    flyer.hideTrails()
    cam.position.copy(pos)
    cam.rotation.set(clamp(view[5] - polar, -Math.PI / 2, 1.38), -ang, 0, 'YXZ')
    cam.fov = aerial.includes(view)
      ? Math.max(58, (360 / pi) * Math.atan(0.52 / Math.max(0.45, cam.aspect)))
      : views.includes(view)
        ? Math.max(view[6], (360 / pi) * Math.atan(0.84 / Math.max(1, cam.aspect)))
        : view[6] + (cam.aspect < 1 ? (previewName === '柔性电子入口' ? 42 : 18) : 0)
    cam.updateProjectionMatrix()
    return
  }
  if (!fp) {
    let dist =
      clamp(1.44 / cam.aspect, 1, 1.86) * (16.5 + v * 0.018 + amount * 1.4) * (1 + courtTilt * 0.58)
    let elev =
      (innerHeight <= 530 && !active ? 0.414 : 0.456) -
      look +
      0.258 * previewTilt +
      0.849 * courtTilt
    const tilt = clamp(elev + polar, -0.4, 1.565) - elev
    elev += tilt
    angle -= tilt
    offset.set(-sin(ang) * cos(elev), sin(elev), cos(ang) * cos(elev)).multiplyScalar(dist)
    let limit = 1,
      steps = Math.ceil(dist / 1.35)
    for (let i = 1; i <= steps; i++) {
      vec.copy(pos).addScaledVector(offset, i / steps)
      if (land.floor(vec.x, vec.z, vec.y, true) + 0.75 > vec.y) {
        limit = Math.max(0.08, (i - 1) / steps)
        break
      }
    }
    // 越过楼角后缓慢拉远，近距离时折叠相机臂。
    reach = Math.min(limit, smooth(reach, 1, 4.6, dt))
    cam.position.copy(pos).addScaledVector(offset, reach)
    cam.position.y = Math.max(1.45, cam.position.y)
    if (reach < 0.48) {
      plane.visible = false
      cam.position.copy(pos)
      cam.position.y += 0.33
      flyer.hideTrails()
    }
  } else {
    cam.position.copy(pos)
    cam.position.y += sin(t * 1.7) * 0.045
    angle = rigPitch * (mode === 0 ? 0.64 : 0.89) - 0.125 - 0.405 * previewTilt - 1.033 * courtTilt
  }
  if (fp) angle = clamp(angle - polar, -1.56, 1.38)
  cam.rotation.set(angle, -ang, roll, 'YXZ')
  const wide = (fp ? 68 : 58) + (cam.aspect < 1 ? 8 : 0) + amount * (m.zoom + (nitro > 0 ? 5 : 0))
  cam.fov = reset ? wide : smooth(cam.fov, wide, 5.6, dt)
  cam.updateProjectionMatrix()
}
// 高速气流只画在画面外圈，缓慢巡航及减少动态效果模式不绘制。
const airCanvas = $('slipstream'),
  airCtx = airCanvas.getContext('2d')
let windPhase = 0,
  windActive = false
function slipstream(dt) {
  const power = reduced || mode === 0 || !active ? 0 : thrust * clamp((forward - 19) / 25, 0, 1)
  if (power < 0.03) {
    if (windActive) airCtx.clearRect(0, 0, airCanvas.width, airCanvas.height)
    windActive = false
    return
  }
  windActive = true
  const k = Math.min(1.4, 1100 / Math.max(innerWidth, innerHeight))
  const w = Math.round(innerWidth * k),
    h = Math.round(innerHeight * k)
  if (airCanvas.width !== w || airCanvas.height !== h) {
    airCanvas.width = w
    airCanvas.height = h
  }
  const cx = w * (0.5 + 0.053 * turn),
    cy = h * (0.36 - 0.13 * rigPitch)
  airCtx.clearRect(0, 0, w, h)
  windPhase += dt * (0.94 + forward * 0.016)
  for (let i = 0; i < 32; i++) {
    let f = (windPhase * (0.85 + ((i * 17) % 31) / 73) + i * 0.618) % 1,
      a = i * 2.39996
    const s = sin(a),
      c = cos(a)
    const d = Math.min((c < 0 ? -cx : w - cx) / c, (s < 0 ? -cy : h - cy) / s)
    const r = d * (0.62 + 0.46 * f * f),
      l = d * (0.036 + 0.17 * f * f) * power
    const x = cx + c * r,
      y = cy + s * r,
      u = -s * k * 0.8,
      v = c * k * 0.8
    airCtx.fillStyle = 'rgba(245,253,255,' + 0.38 * sin(pi * f) * power + ')'
    airCtx.beginPath()
    airCtx.moveTo(x + u, y + v)
    airCtx.lineTo(x - u, y - v)
    airCtx.lineTo(x - c * l, y - s * l)
    airCtx.fill()
  }
}
// 地面探索仅推进场景时钟，飞行状态、技巧计时和打卡保持不变。
let extraTime = 0
function paint() {
  photos?.update(light, snow)
  const swimming = !!walk.person?.swimming
  if (swimming !== swimView) {
    swimView = swimming
    resize()
  }
  land.setSwim(swimming)
  let vis = plane.visible
  plane.visible = false
  land.linearPass.value = 1
  land.reflect(cam)
  plane.visible = vis
  // Direct output keeps bright snow out of the bloom and color grading passes.
  const enhanced = !snow && lens && graphics !== 0 && (graphics === 2 || quality > 0.9)
  land.linearPass.value = enhanced ? 1 : 0
  if (enhanced) lens(scene, cam, light, snow)
  else renderer.render(scene, cam)
  if (checkExposure) {
    checkExposure = false
    if (washedOut(canvas)) {
      // Retain snow particles and the user's saved preference. Only the scene
      // materials and lights revert, until the next explicit weather change.
      land.season(false)
      land.atmosphere(t + extraTime, light)
      renderer.render(scene, cam)
    }
  }
}
const walk = groundMode({
  cam,
  land,
  life,
  keys,
  reduced,
  audio: () => (sound ? audio : null),
  enter() {
    clearInput()
    plane.visible = false
    flyer.hideTrails()
    $('slipstream').hidden = true
    $('hud').hidden = true
    if (audio) wind.gain.setTargetAtTime(0, audio.currentTime, 0.06)
  },
  leave() {
    clearInput()
    last = lastStill = performance.now()
    reset = resetWeather = true
    $('slipstream').hidden = false
    $('hud').hidden = hidden
    resize()
  },
})
function explore(dt) {
  if (renderer.software && lowPower === walk.picking) {
    lowPower = !walk.picking
    resize()
  }
  const realDt = dt
  dt = walk.scaleTime(dt)
  if (!walk.picking) extraTime += dt
  const time = t + extraTime
  life.crowd.update(time)
  if (!walk.frame(dt, resetWeather, realDt)) return
  light = smooth(light, Number(dusk), 2.65, dt)
  land.atmosphere(time, light)
  land.breeze(time, cam.position.x, cam.position.z)
  life(time, dt, cam.position, 0, 0, light, snow, true, walk.skip, walk.person)
  flakes(snow, time, cam)
  paint()
  if (walk.picking) walk.project()
  resetWeather = false
}
let lastStill = -1000,
  prevHUD = -1,
  dtAvg = 0.02,
  count = 0
function loop(now) {
  requestAnimationFrame(loop)
  let raw = (now - last) / 1000,
    dt = clamp(raw, 0, renderer.software ? 0.18 : 0.09)
  last = now
  if (walk.active) {
    if (!paused) explore(dt)
    return
  }
  if (
    !resetWeather &&
    (paused || (!active && renderer.software && now - lastStill < (snow ? 80 : 225) && !reset)) &&
    Math.abs(light - Number(dusk)) < 0.003
  )
    return
  if (!active) {
    dt = Math.min(0.15, (now - lastStill) / 1000)
    lastStill = now
  }
  if (!paused) {
    t += dt
    if (active) {
      age += dt
      let steps = Math.ceil(dt / 0.016)
      for (let i = 0; i < steps; i++) simulate(dt / steps)
    }
  }
  light = smooth(light, Number(dusk), 2.65, dt)
  land.atmosphere(t + extraTime, light)
  if (audio && sound && !paused) {
    let air = Math.hypot(forward, vert),
      rush = thrust + 0.23 * Math.abs(bank)
    wind.gain.setTargetAtTime(0.013 + air * 0.0018 + rush * 0.037, audio.currentTime, 0.13)
    windFilter.frequency.setTargetAtTime(290 + air * 19 + 450 * rush, audio.currentTime, 0.115)
  }
  if (renderer.software) {
    const moving = active && (!hover || v > 0.2 || Math.abs(turn) > 0.015 || Math.abs(vert) > 0.2)
    if (lowPower !== moving) {
      lowPower = moving
      resize()
    }
  }
  if (!paused) land.breeze(t + extraTime, pos.x, pos.z)
  let swing = active ? 0.025 : 0.065
  plane.position.copy(pos)
  plane.position.y += sin(t * 1.67) * swing * 2.75
  plane.rotation.set(
    pitch * 0.88 + 0.032 + sin(t * 1.45) * 0.016,
    -heading,
    spin + bank + sin(t * 1.15) * swing,
    'YXZ',
  )
  plane.visible = !fp
  flyer.tick(t, dt, active ? forward : 23, reset || !active, thrust, light)
  previewTilt = smooth(previewTilt, previewName && !vistas.has(previewName) ? 1 : 0, 4.3, dt)
  courtTilt = smooth(courtTilt, previewName.endsWith('球场') ? 1 : 0, 4.3, dt)
  follow(dt)
  life.crowd.update(t + extraTime)
  const zone = life(
    t + extraTime,
    paused ? 0 : dt,
    pos,
    heading,
    paused ? 0 : forward,
    light,
    snow,
    reset,
  )
  skills(dt, zone)
  flakes(snow, t + extraTime, cam)
  resetWeather = false
  slipstream(dt)
  if (t - prevHUD > 0.064 || reset || prevHUD < 0) {
    updateHUD()
    prevHUD = t
  }
  if (active) $('flyUI').querySelector('.keys').style.opacity = age > 9 ? 0.7 : 1
  reset = false
  paint()
  if (count === 0) {
    $('load').hidden = true
    $('hud').hidden = false
  }
  if (raw > 0 && raw < 1) dtAvg = 0.95 * dtAvg + 0.05 * raw
  if (++count % 55 === 0 && !renderer.software && active && graphics === 1) {
    if (dtAvg > 0.039 && quality > 0.82) {
      quality = Math.max(0.82, quality * 0.85)
      resize()
    } else if (dtAvg < 0.019 && quality < maxQuality()) {
      quality = Math.min(maxQuality(), quality * 1.08)
      resize()
    }
  }
}
// Optional inspection links start in hover mode. The homepage still starts at South Gate.
const arrival = new URLSearchParams(window.location.search).get('view')
const viewpoints = {
  juyuan: '菊苑西路',
  lawn: '大草坪东望',
  reeds: '湖岸芦苇',
  crossing: '鼎新路口',
  lake: '中博湖畔',
  avenue: '鼎新花道',
  wutong: '梧桐苑折翼',
  lobby: '梧桐苑门厅',
  flex: '柔性电子屋顶',
  labdoor: '柔性电子入口',
  garden: '柔性电子庭院',
  sports: '体育馆西侧',
  labs: '学科楼外廊',
  south: '梅兰竹菊',
  north: '桃李柳桂荷',
  classes: '教学楼天井',
  gate: '南门空拍',
  atrium: '教一天井',
  museum: '校史馆屋顶',
  bridge: '连廊下方',
}
if (Object.hasOwn(viewpoints, arrival)) visit(vistas.get(viewpoints[arrival]))
if (arrival === 'library') visit(views[0])
if (arrival === 'steps') visit(vistas.get('彩虹阶梯'))
requestAnimationFrame(loop)
