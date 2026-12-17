import { BufferGeometry, Float32BufferAttribute } from '../vendor/three.js'
// 先铺石材，再画校园道路以保留交叉口、路肩和斑马线。
export function theatrePaving(g, north, angle, mini) {
  g.save()
  g.translate(...north(-66, 36))
  g.rotate(-angle - Math.PI)
  g.fillStyle = mini ? '#e6dfce' : '#c6c1b5'
  g.fillRect(-23, 0, 49, 46)
  if (!mini) {
    const stone = ['#dfd7c9', '#dcd4c8', '#ddd7ca', '#dbd1c2', '#d6d1c7']
    for (let j = 0; j < 23; j++)
      for (let k = 0; k < 19; k++) {
        g.fillStyle = stone[(j * 11 + k * 7 + k * j) % stone.length]
        g.fillRect(-23 + k * 2.56, j * 2, 2.48, 1.91)
      }
    g.fillStyle = '#8f9592'
    for (const u of [-18, -9, 9, 18]) g.fillRect(u - 0.22, 0, 0.44, 46)
    for (const v of [5, 16, 26, 42]) g.fillRect(-23, v, 49, 0.47)
  }
  g.restore()
}
// 直接并入场景的静态批次，防止空中和低视角下圆形拼花退化为像素块。
function medallion(emit, point, A) {
  const [X, Z] = point(0, 21.26)
  function stone(data, c, y) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(data, 3))
    geo.computeVertexNormals()
    emit(geo, X, y, Z, 1, 1, 1, c, A)
    geo.dispose()
  }
  const circle = (r, t) => [r * Math.cos(t), 0, r * Math.sin(t)]
  for (const [outer, inner, col] of [
    [5.03, 4.64, '#5d7480'],
    [4.64, 4.55, '#efce8a'],
    [4.55, 4.19, '#a1adaf'],
    [4.19, 3.99, '#697e85'],
    [3.99, 1.8, '#dcd4c4'],
    [1.8, 1.7, '#ecc783'],
    [1.7, 0, '#274966'],
  ]) {
    const mesh = []
    for (let k = 0; k < 96; k++) {
      const a = (k * Math.PI) / 48,
        b = ((k + 1) * Math.PI) / 48
      mesh.push(...circle(inner, a), ...circle(outer, b), ...circle(outer, a))
      if (inner) mesh.push(...circle(inner, a), ...circle(inner, b), ...circle(outer, b))
    }
    stone(mesh, col, 0.018)
  }
  for (let k = 0; k < 16; k++) {
    const t = (k * Math.PI) / 8
    stone(
      [...circle(1.81, t - 0.179), ...circle(1.81, t + 0.179), ...circle(3.98, t)],
      k % 2 ? '#788b92' : '#a5b3b4',
      0.028,
    )
  }
  stone([-0.98, 0, 0.96, 0, 0, 0.42, 0, 0, -1.36], '#fff1c4', 0.034)
  stone([0, 0, -1.36, 0, 0, 0.42, 0.98, 0, 0.96], '#dfb46c', 0.034)
}
// 立面坐标沿墙向右、向上、朝外。各入口只延伸到已有的楼前空地。
export function architecture({
  box,
  emit,
  geo,
  ico,
  cyl,
  sign,
  blocks,
  rotated,
  north,
  angle,
  roadGap,
  ground,
}) {
  const pale = '#f6f5ea',
    silver = '#a6b6be',
    ink = '#34516a',
    glass = '#42718d'
  function frame(x, z, a = 0) {
    const point = (u, v) => rotated(x, z, u, v, a)
    function part(u, y, v, w, h, d, c = pale, key) {
      const [X, Z] = point(u, v)
      if (key)
        emit(
          geo,
          X,
          y,
          Z,
          w,
          h,
          d,
          c,
          a,
          key,
          Math.max(1, Math.round(w / 2.2)),
          Math.max(1, Math.round(h / 3.7)),
        )
      else box(X, y, Z, w, h, d, c, a)
    }
    function title(text, u, y, v, w, h, fg, bg = null) {
      const [X, Z] = point(u, v)
      sign(text, X, y, Z, w, h, fg, bg, a, 'serif')
    }
    function volume(u, v, w, d, y) {
      const [X, Z] = point(u, v)
      blocks.push({ x: X, z: Z, w, d, y, a, lower: 0 })
    }
    return { part, title, point, volume }
  }
  // 圆楼顶部通透方架，外缘挑檐，玻璃圆筒与四根独立的柱子。
  function rotunda() {
    for (let side of [-1, 1]) {
      box(516, 23.72, 1186 + side * 15.52, 35.2, 1.04, 0.48, pale)
      box(516 + side * 17.32, 23.72, 1186, 0.55, 1.04, 31.6, pale)
      for (let i = 0; i < 10; i++)
        box(516 + side * 15.48, 24.29, 1172.8 + i * 2.94, 3.36, 0.19, 0.16, silver)
      for (let z of [1173.1, 1198.9]) {
        const x = 516 + side * 14.84
        box(x, 11.75, z, 1.18, 23.5, 1.3, pale)
        box(x, 0.58, z, 1.65, 1.16, 1.74, '#b6b4a6')
      }
    }
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24,
        s = Math.sin(a),
        c = Math.cos(a)
      for (let y of [4.04, 7.9, 11.76, 15.62, 19.48])
        box(516 + 15.81 * s, y, 1186 + 15.81 * c, 2.1, 0.16, 0.17, '#6a8492', a)
    }
    // 连接求是楼的架空连廊，保持下面能低飞。
    for (let k = -7; k <= 7; k++) box(481 + k * 2.46, 15.23, 1186, 0.2, 0.41, 11.6, silver)
    box(481, 15.67, 1191.88, 37, 0.91, 0.29, pale)
    for (let x of [465, 495]) box(x, 14.47, 1186, 1.6, 1.37, 11.4, pale)
    for (let x of [424, 428, 458, 462]) box(x, 11.91, 1201.29, 0.83, 23.82, 0.86, pale)
    for (let x of [427, 461]) box(x, 24.5, 1186, 1.6, 0.55, 34.1, pale)
    for (let i = 0; i < 3; i++)
      box(516, 0.15 * (3 - i), 1202.6 + i * 0.57, 10, 0.3 * (3 - i), 0.62, '#c8c7c1')
    for (let i = -3; i <= 3; i++) box(516 + i * 1.24, 1.36, 1201.78, 1.11, 2.44, 0.14, glass)
  }
  // 图书馆西侧，中间玻璃中庭和水平出挑的双翼
  function library() {
    const { part: p, volume } = frame(503, 843, -Math.PI / 2)
    p(0, 16.95, -0.04, 16.8, 13.7, 0.49, '#c7e2f5', 'glass')
    for (let i = -5; i <= 5; i++) p(i * 1.55, 17.05, 0.26, 0.085, 13.6, 0.18, silver)
    for (let i = 0; i <= 5; i++) p(0, 10.25 + i * 2.69, 0.31, 16.6, 0.114, 0.2, silver)
    p(0, 25.03, -0.4, 18, 2.63, 0.59, '#45637b')
    p(0, 26.69, 0.35, 21, 0.53, 3.4, pale)
    for (let side of [-1, 1]) {
      p(9.45 * side, 13.37, 0.42, 1.09, 26.78, 1.22, pale)
      p(11.14 * side, 13.23, 0.62, 0.29, 26.45, 0.77, silver)
      p(10.32 * side, 25.53, 0.2, 3, 1.75, 0.94, pale)
      const u = 23.68 * side
      p(u, 20.16, -2.85, 23.6, 3.36, 1.28, pale)
      p(u, 22.44, -2.68, 25.2, 0.8, 3.13, pale)
      for (let k = 0; k < 7; k++) p((13.81 + k * 3.31) * side, 20.12, -2.15, 1.64, 2.21, 0.16, glass)
      for (let k = 0; k <= 6; k++) p((12.7 + k * 3.83) * side, 9.75, 0.96, 0.44, 18.54, 0.68, pale)
      for (let k = 0; k <= 4; k++) p(23.92 * side, 1.7 + 4.07 * k, 0.34, 23.49, 0.48, 2.57, pale)
      p(u, 15.5, -0.63, 23.6, 4.1, 1.02, '#beddef', 'band')
      p(17.3 * side, 7.25, -1.69, 9.7, 12, 2.32, '#b0d0e5', 'band')
      p(35.41 * side, 9.9, 0.06, 0.52, 18.95, 1.5, pale)
      volume(u, -0.7, 23.9, 4.4, 18.55)
    }
    for (let k = 1; k < 23; k++) {
      const x = 503.26 - k * 0.455,
        y = (23 - k) * 0.262
      for (let s of [-1, 1]) box(x, y + 0.06, 843 + s * 5.65, 0.453, 0.11, 0.9, pale)
    }
    for (let row of [-1, 1]) {
      box(492.35, 0.27, 843 + row * 11.86, 2.67, 0.53, 8.2, '#d5cabe')
      for (let k = 0; k < 8; k++)
        emit(ico, 492.35, 0.88, 843 + row * (8.4 + k), 1.01, 0.79, 0.8, k % 2 ? '#749638' : '#548134')
    }
  }
  function theatre() {
    // 座北的剧场入口在广场边，前廊下方可见金色门框。
    const { part: p, title, volume, point } = frame(...north(-66, 36), angle + Math.PI)
    p(0, 9.42, 0.23, 30, 14.2, 0.52, '#abcfe7', 'glass')
    for (let col = -7; col <= 7; col++) p(col * 1.78, 9.32, 0.57, 0.13, 13.36, 0.24, silver)
    for (let h of [6.1, 8.4, 10.72, 13.04, 15.36]) p(0, h, 0.66, 28, 0.12, 0.2, silver)
    for (let side of [-1, 1]) {
      for (let k = 0; k < 8; k++) p(side * (14 + k * 1.77), 8.78, 0.37, 0.76, 16.7, 1.12, pale)
      p(12.82 * side, 6.2, 1.06, 0.92, 12.36, 1.85, '#ad3c21')
      p(11.97 * side, 6.2, 1.06, 0.19, 12.12, 1.85, '#ef993e')
      for (let k = 0; k < 4; k++) p(side * (1.35 + 2.63 * k), 4.47, 0.87, 2.42, 3.37, 0.32, '#a57b4d')
    }
    p(0, 12.55, 1.26, 29.8, 0.82, 2.7, '#c64826')
    p(0, 12.04, 1.42, 28.59, 0.24, 2.52, '#f59d4f')
    p(0, 14.49, 1.23, 21.3, 3.18, 0.83, '#b73b20')
    p(0, 6.63, 1.93, 23.5, 0.4, 3.85, '#b76337')
    title('安恒青春剧场', 0, 14.52, 1.87, 19.4, 2.55, '#ffe3b0')
    for (let i = -4; i <= 4; i++) p(2.63 * i, 4.53, 1.11, 0.12, 3.41, 0.16, '#eab967')
    volume(0, 1.2, 29.8, 3.12, 13.89)
    // 玻璃门扇，门楣，拉手和檐底灯带
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const u = side * (1.35 + 2.63 * k)
        for (const e of [-1, 1]) {
          p(u + e * 0.585, 4.52, 1.057, 1.06, 2.88, 0.064, '#30506a')
          p(u + e * 0.585, 5.49, 1.1, 1.03, 0.84, 0.04, '#608299')
          p(u + e * 0.139, 4.24, 1.17, 0.052, 0.85, 0.093, '#f8c373')
        }
        p(u, 4.65, 1.108, 2.36, 0.055, 0.06, '#d5b080')
        p(u, 6.38, 3.2, 1.39, 0.09, 0.2, '#ffe7b8', 'lamp')
      }
      p(side * 12.04, 6.04, 2.04, 1.83, 10.6, 0.11, '#77312b')
      for (let j = -2; j <= 2; j++) p(side * 12.04 + j * 0.29, 6.06, 2.13, 0.088, 10.58, 0.09, '#d5844e')
      p(side * 11.07, 14.46, 1.47, 0.18, 3.25, 0.24, '#deb178')
      for (let u of [5.28, 11.62]) {
        for (let k = 0; k < 9; k++) {
          const v = 0.3 + k * 0.45,
            y = 2.7 - 0.3 * k
          p(side * u, y + 0.87, v, 0.052, 0.068, 0.55, silver)
          if (k % 2 === 0) p(side * u, y + 0.43, v, 0.06, 0.87, 0.064, silver)
          if (k < 8) p(side * u, y + 0.723, v + 0.225, 0.056, 0.349, 0.062, silver)
        }
      }
    }
    p(0, 6.83, 3.77, 23.68, 0.14, 0.21, '#f1c77b')
    p(0, 15.99, 1.72, 21.3, 0.093, 0.092, '#f3b95d')
    volume(0, 2.58, 25, 3.66, 2.7)
    // 广场的花台、灯和座椅避开道路和台阶。
    for (const side of [-1, 1]) {
      for (const [xx, v] of [
        [16.4, 5.92],
        [13.63, 20.97],
        [13.63, 25.87],
      ]) {
        const u = side * xx
        p(u, 0.256, v, 6.3, 0.5, 1.52, '#909794')
        p(u, 0.536, v, 6.51, 0.127, 1.76, '#e4dbcf')
        p(u, 0.59, v, 6.16, 0.08, 1.43, '#594438')
        volume(u, v, 6.6, 1.84, 1.07)
        for (let k = -5; k <= 5; k++) {
          const [X, Z] = point(u + k * 0.52, v + 0.16 * Math.sin(k * 1.6))
          emit(
            ico,
            X,
            0.824 + 0.053 * Math.sin(k),
            Z,
            0.61,
            0.41,
            0.55,
            k % 2 ? '#468458' : '#70a24e',
            k,
            'flat',
            1,
            1,
            0.36,
          )
          for (let j = 0; j < 3; j++) {
            const [fx, fz] = point(u + k * 0.52 + (j - 1) * 0.209, v + 0.361 * Math.sin(k + j * 1.01))
            emit(
              ico,
              fx,
              1.14 + 0.104 * Math.cos(k + j),
              fz,
              0.144,
              0.107,
              0.151,
              ['#ea735b', '#ffdca1', '#fc91a3'][(k + 6 + j) % 3],
              k,
            )
          }
        }
        const seat = v + (v < 22 ? 1.28 : -1.28)
        volume(u, seat, 3.52, 0.7, 0.78)
        for (let j = 0; j < 5; j++)
          p(u, 0.535, seat + 0.116 * (j - 2), 3.47, 0.073, 0.095, j % 2 ? '#955235' : '#c78252')
        for (const e of [-1, 1]) {
          p(u + e * 1.33, 0.246, seat, 0.119, 0.492, 0.581, '#334958')
          p(u + e * 1.33, 0.076, seat, 0.3, 0.122, 0.671, '#526071')
        }
      }
      for (const v of [6.78, 18.16, 27.58]) {
        const u = side * (v < 9 ? 20.77 : 9.37)
        const [X, Z] = point(u, v)
        if (roadGap(X, Z, 3) < 0.94) continue
        cyl(X, 0.25, Z, 0.208, 0.5, '#223341', 10)
        cyl(X, 2.29, Z, 0.077, 4.21, '#354651', 8, 0.116)
        p(u, 4.41, v, 0.52, 0.18, 0.52, ink)
        p(u, 4.84, v, 0.369, 0.709, 0.369, '#ffe5a9', 'lamp')
        p(u, 5.226, v, 0.553, 0.116, 0.553, ink)
        for (let j of [-1, 1]) p(u + j * 0.19, 4.84, v, 0.043, 0.731, 0.438, ink)
        volume(u, v, 0.39, 0.39, 5.3)
      }
    }
    for (let k = -5; k <= 5; k++) p(0, 0.021, 12 + k * 0.61, 4.03, 0.025, 0.327, '#f8edcc')
    medallion(emit, point, angle + Math.PI)
  }
  function institute(name, x, z, w, d, h, a) {
    const { part: p, point, volume } = frame(x, z, a)
    const v = d / 2,
      count = Math.max(3, Math.round(h / 3.75))
    for (let k = 1; k < count; k++) p(0, (k * h) / count, v + 0.24, w, 0.27, 0.68, pale)
    for (let side of [-1, 1]) {
      const u = side * (w * 0.5 - 1.75)
      p(u, h * 0.5, v + 0.19, 2.81, h + 0.6, 1.04, '#d1cfc6')
      p(u, h * 0.5 + 0.12, v + 0.74, 1.37, h - 1.74, 0.16, ink)
      for (let j = 1; j < count; j++) p(u, (j * h) / count, v + 0.9, 1.53, 0.11, 0.17, pale)
      p(side * 4.33, 1.8, v + 1.32, 0.36, 3.6, 0.34, pale)
    }
    p(0, h * 0.41, v + 0.25, 7.74, h * 0.78, 0.57, '#acceeb', 'glass')
    for (let j = -2; j <= 2; j++) p(j * 1.75, h * 0.4, v + 0.62, 0.12, h * 0.79, 0.29, '#92adbc')
    const [tx, tz] = point(0, v + 1.98)
    if (roadGap(tx, tz, 4) > 1.3) {
      p(0, 3.95, v + 1.04, 10.2, 0.42, 2.83, pale)
      for (let i = 0; i < 4; i++)
        p(0, 0.09 * (4 - i), v + 1 + i * 0.42, 9.5, 0.18 * (4 - i), 0.45, '#c8c7c0')
      volume(0, v + 1.2, 10.2, 2.55, 4.18)
    }
  }
  function classroom(x, z, w, h) {
    const { part: p } = frame(x, z)
    if (x === 446) {
      const { part: entry, volume } = frame(x + w / 2 + 0.47, z, Math.PI / 2)
      entry(0, 7.15, 0.19, 9.3, 13.97, 0.42, '#c3e1f1', 'glass')
      for (let k = -2; k <= 2; k++) entry(k * 1.9, 7.32, 0.48, 0.14, 13.5, 0.27, silver)
      for (let k = 1; k <= 3; k++) entry(0, 4.1 * k, 0.57, 9.4, 0.19, 0.34, pale)
      entry(0, 3.84, 0.98, 10, 0.47, 2.41, pale)
      for (let k of [-1, 1]) entry(k * 4.6, 1.87, 1.71, 0.32, 3.69, 0.33, pale)
      volume(0, 1.02, 10, 2.32, 4.1)
    }
    for (let s of [-1, 1]) {
      for (let k = 0; k < 6; k++) p(0, (k * h) / 5 + 0.22, 17 * s, w + 0.62, 0.33, 0.76, pale)
      for (let k = -2; k <= 2; k++) p((k * w) / 5.5, h * 0.49, 17.16 * s, 0.29, h, 0.52, '#dfdac8')
      p(0, h * 0.48, 17.27 * s, 3.87, h * 0.95, 0.69, '#e5e3db')
      p(0, h * 0.47, 17.67 * s, 2.85, h * 0.9, 0.13, glass)
      for (let j = 1; j < 5; j++) p(0, (j * h) / 5, 17.76 * s, 2.86, 0.14, 0.15, pale)
      p(0, 3.57, 17.84 * s, 6.26, 0.36, 1.64, pale)
      // 教学楼窗间立柱、分层遮阳挑板和入口玻璃
      for (let level = 0; level < 5; level++) {
        const y = ((level + 0.86) * h) / 5
        for (const dir of [-1, 1]) {
          const half = w * 0.5 - 2.1
          p(dir * (half * 0.5 + 2.1), y, s * 17.44, half, 0.116, 1.12, '#ebeee6')
          p(dir * (half * 0.5 + 2.1), y - 0.11, s * 17.85, half, 0.117, 0.18, '#8098a6')
        }
      }
      for (let j = 0; j < 4; j++) {
        const u = (j - 1.5) * 0.906
        p(u, 1.676, s * 17.79, 0.873, 3.26, 0.125, '#294561')
        p(u, 2.79, s * 17.87, 0.845, 0.72, 0.06, '#587e98')
        p(u + 0.34, 1.58, s * 17.89, 0.046, 0.69, 0.068, silver)
      }
    }
  }
  function dorm(x, z, span, a, accent) {
    const { part: p } = frame(x, z, a)
    const n = Math.round(span / 4.4)
    for (let i = 1; i < n; i++) p((i / n - 0.5) * span, 9.62, 4.57, 0.17, 18.15, 0.83, '#eee6d7')
    for (let side of [-1, 1]) {
      p((span / 2 - 0.53) * side, 9.62, 4.36, 1.06, 18.61, 0.94, accent)
      p((span * side) / 2, 9.3, 0, 0.35, 18.61, 4.78, accent)
    }
    for (let j = 0; j < 5; j++) {
      const y = 1.31 + j * 3.69
      p(0, y, 4.86, span - 0.85, 0.62, 0.16, '#a5b6bb')
      p(0, y + 0.541, 4.88, span - 0.85, 0.083, 0.11, '#365970')
      p(0, y - 0.495, 4.59, span - 0.67, 0.17, 0.877, '#e0dbd1')
    }
    for (let i = 0; i < n; i++)
      p(((i + 0.5) / n - 0.5) * span, 9.61, 4.879, 0.065, 17.75, 0.083, '#738693')
    for (const side of [-1, 1]) {
      p(side * (span * 0.5 - 1.27), 9.36, 4.4, 0.124, 18.63, 0.126, '#727975')
      for (let k = 0; k < 6; k++) p(side * span * 0.5, 3.13 * k + 1.63, 0, 0.44, 2.17, 1.76, '#506881')
    }
    // 局部晾晒和空调外机留出主入口及楼梯间。
    for (let level = 1; level < 5; level++) {
      const bay = (Math.floor(x + z) + 3 * level) % n
      const u = ((bay + 0.5) / n - 0.5) * span
      if (Math.abs(u) < 2.7) continue
      const y = 1.31 + level * 3.69
      p(u, y + 0.923, 4.61, 1.165, 0.64, 0.566, '#ebeade')
      p(u - 0.186, y + 0.923, 4.914, 0.633, 0.497, 0.076, '#546e7c')
      p(u + 0.316, y + 0.921, 4.924, 0.081, 0.46, 0.064, '#8ea4a7')
      if (level % 2 === 0)
        p(-u, y + 0.118, 4.979, 1.18, 0.823, 0.066, level === 2 ? '#538fb4' : '#b56655')
    }
  }
  // 场馆的金属屋脊和多跨玻璃前厅。
  function sports() {
    for (const [x, z, w, h, d] of [
      [-128, -29, 58, 19, 46],
      [-46, -29, 49, 14, 39],
    ]) {
      const { part: p, volume } = frame(...north(x, z), angle)
      for (let k = -10; k <= 10; k++) {
        let y = h + 2.72 - 0.02 * k * k
        p((k * w) / 21, y, 0, 0.13, 0.18, d + 0.12, silver)
      }
      for (const side of [-1, 1])
        p(side * (w * 0.5 - 0.84), h * 0.49, d * 0.5 - 0.62, 1.67, h, 1.74, pale)
      let v = d * 0.5 - 0.91
      p(0, 4.4, v, 25, 8.8, 1.59, '#95c6dc', 'glass')
      p(0, 5.41, v + 1.7, 27, 0.41, 4.41, pale)
      for (let k = -4; k <= 4; k++) p(k * 2.99, 2.61, v + 2.89, 0.28, 5.22, 0.29, silver)
      for (let j = -5; j <= 5; j++) {
        p(j * 2.06, 2.56, v + 0.865, 0.087, 4.99, 0.152, '#c4dadf')
        p(j * 2.06, 5.73, v + 1.78, 0.126, 0.195, 4.22, silver)
      }
      p(0, 4.18, v + 0.844, 25, 0.082, 0.204, pale)
      for (let side of [-1, 1])
        for (let k = 0; k < 9; k++) {
          p(side * (w * 0.5 - 4.57), 8.69 + k * 0.405, d * 0.5 - 0.189, 5.95, 0.174, 0.42, silver)
        }
      for (let k = 0; k < 4; k++)
        p(0, 0.105 * (4 - k), v + 2.5 + k * 0.46, 25, 0.21 * (4 - k), 0.5, '#c6c5bd')
      volume(0, v + 1.55, 27, 4.1, 5.65)
    }
  }
  function dining(x, z, w, d, a, accent) {
    const { part: p, volume } = frame(x, z, a - Math.PI / 2)
    const v = w * 0.5
    for (let side of [-1, 1]) {
      p(side * (d / 2 - 2.5), 6.5, v + 0.34, 3.56, 13.49, 1.55, pale)
      p(side * (d / 2 - 2.5), 6.8, v + 1.18, 1.67, 11.65, 0.23, accent)
      p(side * 7.23, 2.74, v + 1.77, 0.42, 5.5, 0.46, silver)
    }
    for (let k = -4; k <= 4; k++) p(1.47 * k, 2.51, v + 0.31, 1.39, 4.9, 0.72, k % 2 ? glass : ink)
    p(0, 4.48, v + 0.79, 14.2, 0.19, 0.25, pale)
    for (let k = 0; k < 4; k++)
      p(0, 0.082 * (4 - k), v + 0.76 + k * 0.44, 14, 0.164 * (4 - k), 0.48, '#c5c2b8')
    volume(0, v + 1.1, 16, 2.82, 5.97)
  }
  return { library, rotunda, theatre, institute, classroom, dorm, sports, dining }
}
