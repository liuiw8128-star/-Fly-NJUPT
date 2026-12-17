// 沿东门来路依次为铺地、图腾柱、校歌墙，局部横轴与来路垂直。
import {
  Shape,
  ExtrudeGeometry,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  MeshBasicMaterial,
} from '../vendor/three.js'
// 从东门路口沿入校方向回推，让校歌墙与来路相对。
export const eastRoad = [
  [597, 618],
  [638, 590],
]
const [[x0, z0], [x1, z1]] = eastRoad
const A = Math.atan2(x1 - x0, z1 - z0),
  S = Math.sin(A),
  C = Math.cos(A)
const X = x0 - 42 * S,
  Z = z0 - 42 * C
export const local = (u, v) => [X + C * u + S * v, Z - S * u + C * v]
export function courtDistance(x, z) {
  const u = (x - X) * C - (z - Z) * S,
    v = (x - X) * S + (z - Z) * C
  return Math.min(
    Math.max(Math.abs(u) - 21, Math.abs(v) - 21),
    Math.hypot(u, v) - 28,
    Math.max(Math.abs(u) - 8, Math.abs(v - 28) - 10),
  )
}
const [sx, sz] = local(-4.7, 17)
export const squarePin = ['战邮广场', X, Z, sz, 7.25, -A + 0.05, sx]
export function zhanyou({ box, emit, cyl, ico, ball, group, canvas, tex, blocks, map, ground }) {
  const beam = (u, y, v, w, h, d, color, angle = 0) => {
    const [x, z] = local(u, v)
    box(x, y, z, w, h, d, color, A + angle)
  }
  const foliage = (u, y, v, w, h, d, color, detail = false) => {
    const [x, z] = local(u, v)
    emit(detail ? ball : ico, x, y, z, w, h, d, color, A, 'flat', 1, 1, 0.26)
  }
  const solid = (u, v, w, d, y) => {
    const [x, z] = local(u, v)
    blocks.push({ x, z, w, d, a: A, y, lower: 0 })
  }
  const plate = (ctx, u, y, v, w, h, angle = A, flat = false, lit = true) => {
    const material = lit
      ? new MeshLambertMaterial({ map: tex(ctx) })
      : new MeshBasicMaterial({ map: tex(ctx) })
    const mesh = new Mesh(new PlaneGeometry(w, h), material)
    const [x, z] = local(u, v)
    mesh.position.set(x, y, z)
    mesh.rotation.order = 'YXZ'
    mesh.rotation.y = angle
    if (flat) mesh.rotation.x = -Math.PI / 2
    mesh.receiveShadow = lit
    group.add(mesh)
  }
  // The same footprint is painted into the paper map and snow substrate.
  for (const ctx of [ground, map]) {
    ctx.save()
    ctx.translate(X, Z)
    ctx.rotate(-A)
    ctx.fillStyle = '#ded8ca'
    ctx.fillRect(-21, -21, 42, 46)
    for (let j = 0; j < 4; j++) {
      ctx.beginPath()
      ctx.arc(0, 0, 21.7 + 1.79 * j, Math.PI, 2 * Math.PI)
      ctx.strokeStyle = j % 2 ? '#aab1aa' : '#636f74'
      ctx.lineWidth = 1.75
      ctx.stroke()
    }
    ctx.fillStyle = '#c8c4b5'
    ctx.fillRect(-8, 24, 16, 13)
    ctx.fillStyle = '#eee6d8'
    ctx.fillRect(-2, 24, 4, 13)
    ctx.fillStyle = '#ac4b40'
    ctx.fillRect(-12, -17, 24, 3)
    ctx.fillStyle = '#94746a'
    for (let side of [-1, 1]) ctx.fillRect(16 * side - 2, -15, 4, 32)
    ctx.strokeStyle = '#a6a29a'
    ctx.lineWidth = 1.2
    for (let r of [6, 12]) {
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.fillStyle = '#c84335'
    ctx.fillRect(-2, -2, 4, 4)
    ctx.restore()
  }
  const g = canvas(768, 768)
  g.translate(384, 384)
  g.scale(18, 18)
  for (let j = -22; j <= 22; j++)
    for (let k = -12; k <= 12; k++) {
      const t = Math.round(204 + 6 * Math.sin(781 * j + 43 * k))
      g.fillStyle = '#aaa8a5'
      g.fillRect(2 * k + (j & 1), j, 2, 1)
      g.fillStyle = 'rgb(' + [t + 8, t + 4, t] + ')'
      g.fillRect(2 * k + (j & 1), j, 1.96, 0.965)
    }
  for (const [r, w, c] of [
    [2.6, 0.42, '#8a7671'],
    [3.7, 0.24, '#f7eee3'],
    [5.1, 0.42, '#a49b95'],
    [8.7, 0.13, '#a39187'],
    [9.2, 0.38, '#b6aba1'],
    [12.6, 0.22, '#a89b93'],
  ]) {
    g.strokeStyle = c
    g.lineWidth = w
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.stroke()
  }
  for (let i = 0; i < 16; i++) {
    g.rotate(Math.PI / 8)
    g.fillStyle = '#9b8f833f'
    g.fillRect(-0.08, 2, 0.16, 10.6)
  }
  for (let side of [-1, 1]) {
    g.fillStyle = '#8f8b87'
    g.fillRect(side * 13.8 - 0.12, -20, 0.24, 40)
    g.fillStyle = '#66595540'
    g.fillRect(side * 16 - 2.15, -14, 4.3, 31)
  }
  plate(g, 0, 0.075, 0, 42, 42, A, true)
  // 依东门来路定向，弧形看台背靠山坡。每级独立参与碰撞。
  for (let j = 0; j < 4; j++)
    for (let k = 0; k < 32; k++) {
      const t = ((k + 0.5) * Math.PI) / 32 - Math.PI / 2,
        r = 21.7 + 1.79 * j
      const a = r * Math.sin(t),
        b = -r * Math.cos(t),
        h = 0.33 + j * 0.36
      const [x, z] = local(a, b),
        w = (r * Math.PI) / 32 + 0.09
      box(x, h / 2, z, w, h, 1.83, j % 2 ? '#707d80' : '#526268', A - t)
      box(x, h + 0.025, z, w, 0.064, 1.72, '#b7c0bc', A - t)
      blocks.push({ x, z, w, d: 1.8, y: h + 0.06, a: A - t, lower: 0 })
    }
  // 暖灰石基、四面浮雕、朝东的 1942 纪年。
  const stone = '#aba29b',
    cream = '#eee9da',
    red = '#ba3020'
  for (let i = 0; i < 3; i++)
    cyl(X, 0.18 + i * 0.16, Z, 2.9 - i * 0.38, 0.19, i === 2 ? '#bdb1a5' : '#e1dbd2', 48)
  beam(0, 0.84, 0, 2.07, 0.6, 2.07, '#706664')
  beam(0, 4.68, 0, 1.65, 7.24, 1.65, '#55504f')
  for (const side of [-1, 1])
    for (const back of [-1, 1]) beam(0.818 * side, 4.68, 0.818 * back, 0.085, 7.24, 0.085, '#bea690')
  for (const h of [1.14, 8.29]) beam(0, h, 0, 1.87, 0.15, 1.87, '#afa196')
  const years = ['1942', '1958', '1978', '2005']
  for (let j = 0; j < 4; j++) {
    let a = A + (j * Math.PI) / 2,
      c = canvas(160, 640)
    let bg = c.createLinearGradient(0, 0, 146, 0)
    bg.addColorStop(0, '#63554a')
    bg.addColorStop(0.5, '#93867b')
    bg.addColorStop(1, '#625750')
    c.fillStyle = bg
    c.fillRect(0, 0, 160, 640)
    c.lineWidth = 3
    c.strokeStyle = '#baa38c'
    c.strokeRect(4, 4, 152, 632)
    c.fillStyle = '#fff2cd'
    c.textAlign = 'center'
    c.font = 'bold 49px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",serif'
    c.fillText(years[j], 80, 77, 136)
    c.font = 'bold 34px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",serif'
    for (let [i, char] of [
      ...['忠贞不渝使命必达', '勤奋求实进取创新', '厚德弘毅求是笃行', '信达天下自强不息'][j],
    ].entries())
      c.fillText(char, 80, 135 + i * 36, 38)
    for (let n = 0; n < 5; n++) {
      let h = [56, 92, 119, 92, 56][n] + j * 6
      c.fillStyle = '#594c47'
      c.fillRect(11 + n * 28, 575 - h, 26, h)
      c.fillStyle = '#ad9b88'
      c.fillRect(9 + n * 28, 573 - h, 30, 4)
      for (let row = 0; row < h - 16; row += 14) c.fillRect(14 + n * 28, 565 - row, 20, 6)
    }
    c.fillRect(12, 577, 136, 5)
    plate(c, Math.sin(a - A) * 0.841, 4.71, Math.cos(a - A) * 0.841, 1.61, 6.96, a, false, false)
  }
  // A folded red silhouette, modelled in relief so that it also reads from the side.
  function relief(shape, depth, color, u, y, v, angle = 0) {
    const geo = new ExtrudeGeometry(shape, {
      depth,
      bevelThickness: 0.035,
      bevelSize: 0.026,
      bevelSegments: 1,
      curveSegments: 7,
    })
    const [x, z] = local(u, v)
    emit(geo, x, y, z, 1, 1, 1, color, A + angle)
    geo.dispose()
  }
  const wing = new Shape()
  wing.moveTo(-1.9, 2.9)
  wing.bezierCurveTo(-1.7, 1.98, -1.06, 1.19, 0.24, 0.82)
  wing.quadraticCurveTo(1.05, 0.58, 1.63, 0.05)
  wing.lineTo(0.16, 0.12)
  wing.bezierCurveTo(-0.8, 0.34, -1.76, 0.96, -1.9, 2.9)
  relief(wing, 0.28, '#cd1914', 0, 8.28, -0.04, -0.21)
  const dove = new Shape()
  dove.moveTo(-1.36, 0.08)
  dove.lineTo(-0.52, 0.82)
  dove.lineTo(0.25, 1.09)
  dove.bezierCurveTo(1.18, 1.54, 1.28, 2.45, 2.04, 2.65)
  dove.bezierCurveTo(1.55, 2.1, 1.88, 1.35, 1.01, 0.7)
  dove.lineTo(1.99, 0.06)
  dove.quadraticCurveTo(0.59, -0.25, -1.36, 0.08)
  relief(dove, 0.33, '#f3371c', 0, 8.34, -0.31, 0.22)
  solid(0, 0, 3.9, 3, 11.25)
  // 三段折面校歌墙，朝向广场。层叠的侧翼保留高低变化。
  for (const side of [-1, 1])
    for (let j = 0; j < 3; j++) {
      let u = side * (7.8 + j * 2.82),
        h = 4.3 - j * 0.52,
        v = -15.5 + j * 0.79
      beam(u, h / 2, v, 3.47, h, 0.57, ['#ed5d3a', '#db3d21', '#fc7440'][j], -side * 0.31)
      for (let n = 0; n < 5; n++) {
        const y = 0.79 + n * 0.42
        beam(u - 0.125 * side, y, v + 0.37, 2.74, 0.046, 0.06, '#f38f51', -side * 0.31)
      }
      beam(u, h + 0.03, v, 3.5, 0.1, 0.65, '#e37249', -side * 0.31)
      solid(u, v, 3.45, 1.5, h + 0.08)
    }
  beam(0, 2.41, -16.3, 13.9, 4.76, 1, red)
  solid(0, -16.3, 14, 1, 4.82)
  beam(0, 0.32, -15.85, 15.8, 0.52, 2.2, '#8b3221')
  const mural = canvas(896, 288)
  let paint = mural.createLinearGradient(0, 0, 820, 220)
  paint.addColorStop(0, '#a72c19')
  paint.addColorStop(0.6, '#ce4124')
  paint.addColorStop(1, '#992619')
  mural.fillStyle = paint
  mural.fillRect(0, 0, 896, 288)
  for (let j = 0; j < 9; j++) {
    mural.fillStyle = '#f690562e'
    mural.beginPath()
    mural.moveTo(50, 210)
    mural.lineTo(110 * j, -8)
    mural.lineTo(110 * j + 52, -8)
    mural.fill()
  }
  mural.fillStyle = '#ffda92'
  mural.font = 'bold 32px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",serif'
  mural.fillText('南京邮电大学校歌', 54, 63)
  for (let n = 0; n < 3; n++) {
    for (let k = 0; k < 5; k++) mural.fillRect(46, 101 + k * 6 + n * 50, 335, 1.25)
    for (let k = 0; k < 17; k++) {
      let x = 58 + k * 19,
        y = 100 + n * 50 + 3 * ((k * 7 + n * 3) % 10)
      mural.beginPath()
      mural.ellipse(x, y, 4, 2.7, -0.35, 0, 7)
      mural.fill()
      mural.fillRect(x + 3, y - 15, 1.5, 15)
    }
  }
  // 读书群像的剪影与翻开的书页
  for (let i = 0; i < 5; i++) {
    let x = 453 + i * 86,
      y = 99 + 20 * Math.cos(i * 3)
    mural.fillStyle = '#84241a'
    mural.beginPath()
    mural.arc(x, y, 24, 0, 7)
    mural.fill()
    mural.fillRect(x - 29, y - 22, 60, 9)
    mural.fillRect(x - 18, y - 32, 39, 13)
    mural.beginPath()
    mural.moveTo(x - 44, 243)
    mural.lineTo(x - 34, y + 30)
    mural.lineTo(x + 12, y + 15)
    mural.lineTo(x + 45, 224)
    mural.fill()
    mural.fillStyle = '#f3974c'
    mural.beginPath()
    for (let [a, b] of [
      [-33, 47],
      [0, 59],
      [30, 44],
      [29, 78],
      [0, 92],
      [-31, 80],
    ])
      mural.lineTo(x + a, y + b)
    mural.fill()
  }
  plate(mural, 0, 2.57, -15.77, 13.8, 4.35, A, false, false)
  // 白色方柱与深色格栅，两列廊架之间留出完整的飞行通道。
  for (let side of [-1, 1]) {
    let u = side * 16.7
    for (let e of [-1, 1]) {
      beam(u + 1.47 * e, 3.28, 1, 0.29, 0.34, 31.7, '#68412f')
      for (let k = 0; k < 9; k++) {
        let v = -13.8 + 3.68 * k
        beam(u + 1.47 * e, 1.66, v, 0.48, 3.2, 0.48, cream)
        beam(u + 1.47 * e, 0.36, v, 0.64, 0.68, 0.64, stone)
        solid(u + 1.47 * e, v, 0.52, 0.52, 3.62)
      }
    }
    for (let k = 0; k < 42; k++) {
      let v = -14.5 + k * 0.76
      beam(u, 3.58, v, 4.5, 0.21, 0.23, k % 2 ? '#713f29' : '#864629')
      if (k % 3 !== 2) {
        let offset = 1.44 * Math.sin(k * 1.33)
        foliage(u + offset, 3.8, v, 1.11, 0.41, 0.89, k % 2 ? '#578a43' : '#78a44e')
        for (let n = 0; n < 2; n++)
          foliage(
            u + offset + n * 0.42 + side * 0.65,
            3.03,
            v + 0.22 * n,
            0.23,
            0.63 + 0.23 * Math.sin(k),
            0.21,
            n ? '#a26ecf' : '#d4a4f7',
          )
      }
    }
    solid(u, 1, 4.5, 32, 4.18)
    for (let k = 0; k < 8; k++) beam(u + side * 1.42, 0.57, -11.96 + k * 3.68, 0.69, 0.2, 3.2, '#83543d')
    for (let v of [-10, 1, 12, 18.6]) {
      beam(12.67 * side, 0.32, v, 1.42, 0.56, 4.95, '#b6a89d')
      for (let j = -2; j <= 2; j++)
        foliage(12.67 * side, 0.99, v + j, 0.85, 0.73, 0.81, j % 2 ? '#578131' : '#7d9d42', true)
    }
    for (let v of [-7, 8, 17.6]) {
      const [x, z] = local(side * 11.8, v)
      cyl(x, 1.78, z, 0.076, 3.48, '#474f4d', 8)
      beam(11.8 * side, 3.6, v, 0.3, 0.63, 0.3, '#ffedbd')
      beam(11.8 * side, 3.96, v, 0.48, 0.11, 0.48, '#524e4f')
      solid(11.8 * side, v, 0.48, 0.48, 4.02)
    }
  }
}
