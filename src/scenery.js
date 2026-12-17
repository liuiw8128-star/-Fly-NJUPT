import { CanvasTexture, SRGBColorSpace, RepeatWrapping } from '../vendor/three.js'
export { foliageTexture, pave, roofTexture, treeShadow, glazing }
function randomStream(i) {
  return () => ((i = (Math.imul(1664525, i) + 1013904223) >>> 0), i / 4294967296)
}
var { sin: To, cos: Ic, PI: vm } = Math
function foliageTexture(i, e = !1) {
  let t = i(384, 384),
    n = randomStream(3854),
    r = []
  function s(o, l, c, h) {
    let d = t.createRadialGradient(o - c * 0.4, l - c * 0.5, 0, o, l, c),
      u = (f) =>
        'rgb(' +
        Math.min(255, f) +
        ',' +
        Math.min(255, f + 4) +
        ',' +
        Math.min(255, f + (e ? 17 : 0)) +
        ')'
    ;(d.addColorStop(0, u(h + 25)),
      d.addColorStop(0.73, u(h - 9)),
      d.addColorStop(1, u(h - 35)),
      (t.fillStyle = d),
      t.beginPath(),
      t.arc(o, l, c, 0, vm * 2),
      t.fill())
    for (let f = 0; f < 74; f++) {
      let g = n() * 6.283,
        y = c * (0.24 + 0.95 * Math.sqrt(n())),
        p = o + Ic(g) * y,
        M = l + To(g) * y,
        v = h - (To(g) + Ic(g)) * 22 + n() * 50 - 29
      ;((t.fillStyle = u(v)),
        t.beginPath(),
        t.ellipse(p, M, 2.6 + n() * 7, 2 + n() * 4, g + n() * 2, 0, 6.284),
        t.fill())
    }
  }
  for (let o = 0; o < 52; o++) {
    let l = o * 2.399963,
      c = 125 * Math.sqrt(o / 52)
    r.push([192 + Ic(l) * c, 192 + To(l) * c, 22 + n() * 26])
  }
  r.sort((o, l) => l[1] - o[1])
  for (let [o, l, c] of r) s(o, l, c, (e ? 247 : 228) - 0.27 * (l - 133) + n() * 17 - 9)
  let a = new CanvasTexture(t.canvas)
  return ((a.colorSpace = SRGBColorSpace), (a.anisotropy = 2), a)
}
function pave(i, e, t) {
  let n = randomStream(79513)
  i.save()
  let r = e(512, 512)
  for (let a = 0; a < 7600; a++) {
    let o = n() * 512,
      l = n() * 512,
      c = 1 + 3 * n()
    ;((r.fillStyle = a % 3 ? '#122f3522' : '#fffcdd43'), r.fillRect(o, l, c, 1 + n() * 2))
  }
  let s = i.createPattern(r.canvas, 'repeat')
  ;(i.scale(0.36, 0.36),
    (i.globalAlpha = 0.63),
    (i.fillStyle = s),
    i.fillRect(-200, 0, 3072, 4100),
    i.restore(),
    i.save(),
    (i.lineCap = 'round'),
    (i.lineJoin = 'round'))
  for (let { lane: a, points: o } of t)
    if (!(a < 5))
      for (let l = 1; l < o.length; l++) {
        let [c, h] = o[l - 1],
          [d, u] = o[l],
          f = Math.hypot(u - h, d - c)
        ;(i.save(), i.translate(c, h), i.rotate(Math.atan2(u - h, d - c)))
        for (let g of [-1, 1]) {
          let y = g * a * 0.5
          ;((i.fillStyle = '#2f455341'),
            i.fillRect(4.5, y - 0.24, f - 9, 0.47),
            (i.fillStyle = '#fffce9bc'),
            i.fillRect(4.5, y + g * 0.21, f - 9, 0.23),
            (i.fillStyle = '#585e6429'))
          for (let p = 6; p < f - 6; p += 2.4) i.fillRect(p, y + g * 0.45, 0.13, g * 1.23)
          a >= 7 && ((i.fillStyle = '#2035530d'), i.fillRect(3, g * a * 0.25 - 0.62, f - 6, 1.24))
        }
        i.restore()
      }
  ;((i.lineWidth = 0.11), (i.strokeStyle = '#6f737420'))
  for (let [a, o, l, c] of [
    [480, 1225, 34, 37],
    [485, 841, 14, 75],
    [468, 842, 7, 74],
    [402, 1201, 110, 15],
    [480, 1044, 12, 268],
  ]) {
    i.beginPath()
    for (let h = a - l / 2; h < a + l / 2; h += 2.2) (i.moveTo(h, o - c / 2), i.lineTo(h, o + c / 2))
    for (let h = o - c / 2; h < o + c / 2; h += 2.2) (i.moveTo(a - l / 2, h), i.lineTo(a + l / 2, h))
    i.stroke()
  }
  i.restore()
}
function roofTexture(i) {
  let e = i(384, 384),
    t = randomStream(777)
  ;((e.fillStyle = '#b8c4c7'), e.fillRect(0, 0, 384, 384))
  for (let r = 0; r < 4; r++)
    for (let s = 0; s < 4; s++) {
      let a = r * 96,
        o = s * 96
      ;((e.fillStyle = '#45607960'),
        e.fillRect(a, o, 96, 96),
        (e.fillStyle = ['#c2ccca', '#c0c9c9', '#bfcac9', '#c7cecf'][Math.floor(t() * 4)]),
        e.fillRect(a + 1, o + 1, 94, 94),
        (e.fillStyle = '#f4f2df'),
        e.fillRect(a + 1, o + 1, 94, 1))
    }
  for (let r = 0; r < 3e3; r++)
    ((e.fillStyle = r % 2 ? '#2342661b' : '#ffffff39'), e.fillRect(384 * t(), 384 * t(), 3, 1.2))
  let n = new CanvasTexture(e.canvas)
  return ((n.colorSpace = SRGBColorSpace), (n.wrapS = n.wrapT = RepeatWrapping), (n.anisotropy = 4), n)
}
function treeShadow(i, e, t, n) {
  let r = i.createRadialGradient(e, t, 0.1, e, t, 1.58 * n)
  ;(r.addColorStop(0, '#10303790'),
    r.addColorStop(0.54, '#0d302e44'),
    r.addColorStop(1, '#103e2900'),
    (i.fillStyle = r),
    i.fillRect(e - 1.6 * n, t - 1.6 * n, n * 3.2, n * 3.2))
}
function glazing(i, e, t, n, r, s, a) {
  ;(i.save(), i.translate(e, t))
  let o = i.createLinearGradient(0, 0, 0, r)
  ;(o.addColorStop(0, '#082039ab'),
    o.addColorStop(0.3, '#0e426340'),
    o.addColorStop(0.64, '#b7e8ff38'),
    o.addColorStop(0.68, '#b7dbe836'),
    o.addColorStop(1, '#11405d79'),
    (i.fillStyle = o),
    i.fillRect(0, 0, n, r),
    (i.fillStyle = '#f4faff27'),
    i.beginPath(),
    i.moveTo(0, r * 0.6),
    i.lineTo(n * 0.92, 0),
    i.lineTo(n, 0),
    i.lineTo(n, 0.16 * r),
    i.lineTo(n * 0.09, r * 0.8),
    i.lineTo(0, r * 0.8),
    i.fill(),
    (i.fillStyle = '#08283f52'))
  for (let l = 0; l < 9; l++) {
    let c = (0.14 + 0.1 * To(l * 2 + a)) * r
    i.fillRect((n * l) / 9, r - c, n / 9 + 1, c)
  }
  if (
    ((i.fillStyle = '#0d304c'),
    i.fillRect(0, 0, n, 4),
    i.fillRect(0, 0, 3, r),
    (i.fillStyle = '#e1f1fd99'),
    i.fillRect(n - 3, 0, 3, r),
    i.fillRect(0, r - 3, n, 3),
    s !== 'glass')
  ) {
    ;((i.fillStyle = '#293e50'),
      i.fillRect(n * 0.5 - 3, 0, 6, r),
      (i.fillStyle = '#dbe8e8'),
      i.fillRect(n * 0.5 - 2, 2, 3, r - 2),
      i.fillRect(1, r * 0.29, n - 2, 2))
    let l = i.createLinearGradient(0, -9, 0, 1)
    ;(l.addColorStop(0, '#17273300'),
      l.addColorStop(1, '#182d4066'),
      (i.fillStyle = l),
      i.fillRect(-3, -9, n + 6, 10))
  }
  i.restore()
}
