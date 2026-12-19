// 绿化带两端给路口、过街线、行人和单车的回转区留空。
import { CylinderGeometry, BufferGeometry, Float32BufferAttribute } from '../vendor/three.js'
const { sin, cos, PI } = Math,
  sides = [-1, 1]
const bands = [
  [940, 961],
  [966, 978],
  [996, 1009],
  [1019, 1035],
  [1047, 1066],
  [1077, 1094],
  [1105, 1125],
  [1137, 1155],
]
const center = (z) => 480 + ((1190 - z) * 3) / 254
export function drawGardens(g) {
  g.save()
  for (const s of sides)
    for (const [a, b] of bands) {
      const z = (a + b) / 2
      g.save()
      g.translate(center(z) + s * 7.36, z)
      g.rotate(0.0118)
      g.fillStyle = '#e6ddbe'
      g.fillRect(-1.22, (a - b) * 0.5, 2.44, b - a)
      g.fillStyle = '#71994d'
      g.fillRect(-1, (a - b) * 0.5 + 0.19, 2, b - a - 0.38)
      g.restore()
    }
  g.translate(480, 1259)
  g.fillStyle = '#cbc6b8'
  g.fillRect(-18, -5, 36, 20)
  for (let i = -17; i <= 17; i += 2)
    for (let j = -4; j < 15; j += 2) {
      g.fillStyle = (i + j) % 3 ? '#e6dece' : '#dad1bf'
      g.fillRect(i - 1, j - 0.97, 1.91, 1.92)
    }
  for (let i = 0; i < 3; i++) {
    g.beginPath()
    g.moveTo(-17, 5 + i * 1.5)
    g.quadraticCurveTo(0, 14 + i * 1.5, 17, 5 + i * 1.5)
    g.lineWidth = 0.31
    g.strokeStyle = i === 1 ? '#ba9359' : '#708385'
    g.stroke()
  }
  g.restore()
}
function flowerShape(n, height) {
  const p = []
  function edge(j) {
    const a = (j * PI) / n,
      r = j % 2 ? 1 : 0.53
    return [cos(a) * r, j % 2 ? height : height * 0.56, sin(a) * r]
  }
  for (let k = 0; k < n * 2; k++) p.push(0, -0.031, 0, ...edge(k + 1), ...edge(k))
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2))
  g.computeVertexNormals()
  return g
}
export function gardens({ emit, ico, geo, box, cyl, sign, blocks, roadGap, materials }) {
  let state = 7442
  const rand = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  const metal = '#28465a',
    sand = '#f1e6ce',
    brass = '#c99d61'
  materials.bloom = materials.flat.clone()
  materials.lotus = materials.flat.clone()
  const sprout = (x, y, z, r, h, d, c) => emit(ico, x, y, z, r, h, d, c, rand() * 6, 'flat', 1, 1, 0.29)
  const light = (x, y, z, w, h, d, a = 0) => emit(geo, x, y, z, w, h, d, '#ffe5a1', a, 'lamp')
  const pink = ['#eb5478', '#ff8397', '#ffd4c6'],
    gold = ['#fb8b36', '#ffd568', '#fff1bc'],
    violet = ['#8671d5', '#b59bef', '#f1d6fa']
  const petals = flowerShape(5, 0.31),
    lotus = flowerShape(8, 0.69)
  function cluster(x, y, z, r, palette, num = 7) {
    sprout(x, y, z, r, 0.58 * r, r, rand() > 0.4 ? '#4b9346' : '#2b7957')
    for (let i = 0; i < num; i++) {
      const a = 2.4 * i,
        rr = r * 0.78 * Math.sqrt(i / num),
        w = r * (0.28 + 0.18 * rand())
      emit(
        petals,
        x + cos(a) * rr,
        y + r * 0.5 - rr * 0.18,
        z + sin(a) * rr,
        w,
        w,
        w,
        palette[i % 3],
        a,
        'bloom',
      )
    }
  }
  // 南门石墙，金属收口和弧形花境。
  box(480, 0.42, 1259, 36, 0.84, 5.7, '#8c9998')
  box(480, 0.94, 1259, 35.3, 0.22, 4.45, sand)
  box(480, 2.93, 1259, 33.56, 3.92, 2.6, '#233e50')
  box(480, 4.98, 1259, 34.13, 0.28, 3.1, '#46606d')
  box(480, 5.18, 1259, 34.38, 0.146, 3.23, '#939f9d')
  for (const y of [1.18, 4.75]) box(480, y, 1260.329, 32.59, 0.044, 0.035, brass)
  for (const s of sides) {
    const x = 480 + s * 16.32
    for (let k = 0; k < 4; k++)
      box(x - s * k * 0.19, 2.95, 1260.348, 0.102, 3.49, 0.109, k % 2 ? brass : '#6f8894')
    box(480 + s * 14.16, 1.82, 1260.346, 2.14, 0.04, 0.032, brass)
    for (let k = 0; k < 4; k++) {
      const xx = 480 + s * (1.82 + k * 4.05)
      box(xx, 1.094, 1260.67, 1.56, 0.12, 0.32, metal)
      light(xx, 1.17, 1260.67, 1.37, 0.039, 0.19)
    }
  }
  sign('南 京 邮 电 大 学', 480, 3.327, 1260.39, 27.5, 2.83, '#ffdf96', null, 0, 'serif')
  sign('NANJING UNIVERSITY OF POSTS AND TELECOMMUNICATIONS', 480, 1.82, 1260.39, 24.2, 0.69, '#ead4ad')
  sign('南 京 邮 电 大 学', 480, 3.04, 1257.63, 24.7, 2.87, '#ffdf96', null, PI, 'serif')
  blocks.push({ x: 480, z: 1259, w: 36, d: 5.72, y: 5.26, a: 0, lower: 0 })
  for (let j = -20; j <= 20; j++) {
    const x = 480 + j * 0.813,
      f = j / 20,
      z = 1267.27 - 3.93 * f * f
    box(x, 0.144, z, 0.91, 0.28, 0.286, sand, Math.atan(0.487 * f))
    const width = z - 1261.51,
      rows = Math.ceil(width / 0.79)
    for (let k = 0; k < rows; k++) {
      const t = (k + 0.5) / rows,
        col = t < 0.28 ? pink : t < 0.55 + 0.18 * sin(f * 7) ? gold : pink
      const h = 0.27 + 0.51 * (1 - t)
      if (t > 0.84) sprout(x, h, z - 0.52, 0.62, 0.33, 0.51, '#358357')
      else cluster(x, h, 1261.4 + width * t, 0.69, col, 9)
    }
    if (j % 2 === 0)
      blocks.push({ x, z: 1261.51 + width / 2, w: 1.64, d: width, y: 0.88, a: 0, planter: true, lower: 0 })
  }
  for (const s of sides) {
    for (const k of [0, 1, 2]) {
      const x = 480 + s * (16.66 - 1.42 * k),
        z = 1268.05 + k * 0.79
      cyl(x, 0.29, z, 0.93, 0.54, '#dbd1c0', 12, 1)
      cyl(x, 0.59, z, 1, 0.109, sand, 12)
      cluster(x, 0.86, z, 1.04, k % 2 ? gold : violet, 15)
      blocks.push({ x, z, w: 1.65, d: 1.65, y: 1.43, a: 0, planter: true, lower: 0 })
    }
    for (const x of [480 + s * 17.28, 480 + s * 11.26]) {
      const z = 1271.8
      cyl(x, 0.553, z, 0.118, 1.1, metal, 8, 0.168)
      light(x, 1.24, z, 0.239, 0.28, 0.239)
      cyl(x, 1.43, z, 0.195, 0.09, brass, 8)
    }
  }
  // 鼎新大道两侧分段花带。
  for (const s of sides)
    for (let i = 0; i < bands.length; i++) {
      const [a, b] = bands[i],
        z = (a + b) * 0.5,
        x = center(z) + 7.36 * s
      box(x, 0.136, z, 1.96, 0.269, b - a, '#c6bfad', -0.0118)
      box(x, 0.28, z, 2.05, 0.075, b - a + 0.04, sand, -0.0118)
      box(x, 0.343, z, 1.84, 0.062, b - a - 0.25, '#527941', -0.0118)
      blocks.push({ x, z, a: -0.0118, w: 1.96, d: b - a, y: 0.77, planter: true, lower: 0 })
      const count = Math.floor((b - a) / 0.96)
      for (let j = 0; j < count; j++) {
        const Z = a + ((0.5 + j) * (b - a)) / count,
          X = center(Z) + s * 7.36
        const col = [pink, gold, violet][(i + Math.floor(j / 6)) % 3]
        const off = 0.265 * sin(j * 0.69)
        cluster(X + off, 0.54 + 0.033 * sin(j), Z, 0.684, col, 8)
        sprout(X + (off > 0 ? -0.54 : 0.54), 0.477, Z, 0.465, 0.288, 0.66, j % 2 ? '#84b841' : '#449053')
      }
    }
  for (const s of sides)
    for (let z = 949; z < 1196; z += 22) {
      const x = center(z) + s * 11.65
      if (roadGap(x, z) < 0.2) continue
      cyl(x, 3.42, z, 0.067, 6.84, metal, 8, 0.121)
      cyl(x, 0.43, z, 0.164, 0.86, metal, 8, 0.249)
      for (const y of [0.84, 3.32, 5.84]) cyl(x, y, z, 0.142, 0.061, brass, 8)
      box(x - s * 0.792, 6.784, z, 1.84, 0.106, 0.176, metal)
      box(x - s * 1.4, 6.771, z, 0.954, 0.196, 0.4, metal)
      light(x - s * 1.4, 6.653, z, 0.837, 0.075, 0.341)
      box(x - s * 0.572, 5.78, z, 1.263, 0.064, 0.074, brass)
      box(x - s * 0.634, 4.69, z, 0.898, 2.098, 0.054, s > 0 ? '#136c94' : '#cb623e')
      for (const y of [3.801, 5.534]) box(x - s * 0.634, y, z, 0.879, 0.043, 0.079, sand)
      for (const e of [-1, 1])
        for (let k = 0; k < 3; k++)
          box(
            x - s * 0.634,
            4.39 + 0.18 * k,
            z + e * 0.039,
            0.44 - 0.096 * k,
            0.065,
            0.024,
            k === 0 ? '#ffc95a' : sand,
          )
      if (z > 1174 || roadGap(x + 2 * s, z + 3) < 1.7) continue
      const X = x + s * 1.51,
        Z = z + 3
      for (let j = 0; j < 5; j++) box(X + s * (j - 2) * 0.124, 0.531, Z, 0.11, 0.079, 2.7, '#ac623b')
      for (let j = 0; j < 3; j++) box(X + s * 0.311, 0.705 + j * 0.155, Z, 0.096, 0.118, 2.7, '#bd7648')
      for (const e of [-1, 1]) {
        box(X, 0.24, Z + e, 0.57, 0.48, 0.105, metal)
        box(X + s * 0.351, 0.6, Z + e, 0.075, 1.03, 0.086, metal)
      }
      blocks.push({ x: X, z: Z, w: 0.71, d: 2.7, y: 1.06, a: 0, lower: 0 })
    }
  // 湖边的荷叶，外沿避开天鹅的路径。
  const leaf = new CylinderGeometry(0.98, 0.96, 0.035, 10).toNonIndexed()
  const groups = [
    [508, 1130, 3],
    [516, 1123, 3.45],
    [539, 1133, 2.6],
    [553, 1135, 2.15],
    [574, 1150, 4.13],
    [571, 1169, 3.89],
    [555, 1177, 3.69],
    [543, 1183, 3.42],
    [505, 1162, 3.23],
    [514, 1170, 2.11],
    [529, 1238, 2.56],
    [551, 1231, 2.37],
    [589, 1214, 4],
  ]
  for (const [cx, cz, R] of groups) {
    for (let j = 0; j < 28; j++) {
      const a = j * 2.4,
        rr = Math.sqrt(j / 28) * R,
        X = cx + rr * cos(a),
        Z = cz + rr * sin(a),
        w = 0.29 + 0.412 * rand()
      if (((X - 548) / 21.9) ** 2 + ((Z - 1151) / 13.49) ** 2 < 1.1) continue
      emit(
        leaf,
        X,
        0.205 + 0.031 * rand(),
        Z,
        w,
        0.79,
        w * 0.843,
        ['#177865', '#519950', '#80b54d', '#378551'][j % 4],
        a,
        'lotus',
      )
      if (j % 5) continue
      const h = 0.41 + 0.321 * rand()
      emit(geo, X, 0.19 + h / 2, Z, 0.043, h, 0.043, '#578747', a, 'lotus')
      for (let k = 0; k < 3; k++) {
        const r = (0.381 - 0.072 * k) * (0.93 + w * 0.24)
        emit(
          lotus,
          X,
          h + 0.19 + 0.062 * k,
          Z,
          r,
          0.4 + 0.07 * k,
          r,
          ['#e6477d', '#ff84aa', '#ffe2cd'][k],
          a + 0.21 * k,
          'lotus',
        )
      }
      emit(ico, X, h + 0.39, Z, 0.112, 0.131, 0.112, '#fdb92e', a, 'lotus')
    }
  }
}
