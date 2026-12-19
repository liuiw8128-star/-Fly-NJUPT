import { walkingSurfaces } from './surfaces.js'
import { lawnDetail, finishSurfaces, fieldSurface, avenue, planting, repeat } from './landscape.js'
import { shells, details, rings } from './panorama.js'
import { gardens, drawGardens } from './gardens.js'
import { architecture, theatrePaving } from './architecture.js'
import { zhanyou, squarePin, eastRoad, courtDistance, local as plazaXY } from './zhanyou.js'
import {
  TorusGeometry,
  CanvasTexture,
  SRGBColorSpace,
  Group,
  Mesh,
  PlaneGeometry,
  MeshLambertMaterial,
  BoxGeometry,
  IcosahedronGeometry,
  Color,
  CylinderGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  DoubleSide,
  RepeatWrapping,
  MeshBasicMaterial,
  Path,
  ShaderMaterial,
  Matrix4,
  Shape,
  ShapeGeometry,
  WebGLRenderTarget,
  PerspectiveCamera,
  Vector3,
  SphereGeometry,
  BackSide,
  DirectionalLight,
  HemisphereLight,
  FogExp2,
  TextureLoader,
} from '../vendor/three.js'
import { foliageTexture, pave, roofTexture, treeShadow, glazing } from './scenery.js'
export { canvas, spots, campus, roads as campusRoads }
var PI = Math.PI,
  tau = 2 * PI,
  sin = Math.sin,
  cos = Math.cos,
  seed = 44674
function rnd(i = 0, e = 1) {
  return ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0), i + ((e - i) * seed) / 4294967296)
}
function pick(i) {
  return i[Math.floor(rnd(0, i.length))]
}
function canvas(i, e) {
  let t = document.createElement('canvas')
  return ((t.width = i), (t.height = e), t.getContext('2d'))
}
function tex(i) {
  let e = new CanvasTexture(i.canvas)
  return ((e.colorSpace = SRGBColorSpace), (e.anisotropy = 4), e)
}
var angle = 0.48
function rotated(i, e, t, n, r = angle) {
  return [i + t * cos(r) + n * sin(r), e - t * sin(r) + n * cos(r)]
}
var north = (i, e) => rotated(500, 423, i, e),
  trackN = north(-89, -119),
  stadiums = [
    [644, 667, 0],
    [...trackN, angle],
  ],
  spots = [
    ['南门', 480, 1240, 1286, 42, 0],
    ['圆楼', 516, 1186, 1244, 31, 0],
    ['中博湖', 545, 1151, 1196, 25, 0],
    ['鼎新大道', 481, 1035, 1118, 29, 0],
    ['图书馆', 509, 843, 843, 28, PI / 2, 417],
    ['鼎山', 464, 676, 792, 82, 0],
    ['南操场', ...stadiums[0].slice(0, 2), 757, 43, 0],
    ['大学生活动中心', ...north(-57, 52), 571, 48, 0],
    ['北操场', ...trackN, trackN[1] + 86 * cos(angle), 49, -angle, trackN[0] + 86 * sin(angle)],
    ['北门', ...north(-174, -196), 255, 45, PI],
    squarePin,
  ],
  Fc = [
    [339, 1215],
    [354, 505],
    [500, 423],
    [597, 618],
    [616, 1158],
  ],
  roads = []
function road(i, e, t = 2.2, n = !1) {
  roads.push({
    points: e,
    lane: i,
    width: i + t * 2,
    striped: n,
  })
}
road(
  17,
  [
    [480, 1217],
    [480, 1190],
    [483, 936],
    [483, 889],
  ],
  2.6,
)
road(
  7,
  [
    [483, 889],
    [483, 798],
    [483, 780],
  ],
  2,
)
road(
  9,
  [
    [267, 1215],
    [339, 1215],
    [480, 1217],
    [513, 1217],
    [553, 1204],
    [587, 1184],
    [616, 1158],
    [707, 1105],
  ],
  2.3,
  !0,
)
road(
  9,
  [
    [339, 1215],
    [340, 889],
    [321, 841],
    [300, 797],
    [281, 757],
    [261, 719],
    [255, 673],
    [263, 627],
    [284, 590],
    [300, 558],
    [321, 529],
    [354, 505],
    [500, 423],
  ],
  2.3,
  !0,
)
road(
  9,
  [
    [264, 849],
    [323, 849],
  ],
  2.3,
  !0,
)
road(
  8,
  [
    [340, 889],
    [483, 889],
    [560, 890],
    [608, 891],
    [654, 892],
  ],
  1.8,
  !0,
)
road(
  9,
  [
    [616, 1158],
    [589, 1100],
    [574, 1053],
    [565, 1002],
    [561, 947],
    [561, 889],
    [564, 836],
    [568, 812],
    // Route around the west balconies at 菊苑, with clearance for both sidewalks.
    [574, 789],
    [578, 767],
    [579, 749],
    [580, 737],
    [583, 727],
    [590, 719],
    [597, 716],
    [601, 672],
    [597, 618],
    [500, 423],
  ],
  2.3,
  !0,
)
road(9, [north(-174, -196), north(-170, -132), [354, 505]], 2.2, !0)
road(8, [...eastRoad, north(102, 215), north(178, 215)], 2.3, !0)
road(7, [
  [483, 798],
  [535, 798],
  [568, 812],
  [612, 812],
  [671, 812],
])
road(
  12,
  [
    [68, 437],
    north(-174, -196),
    [443, 221],
    [585, 151],
    [646, 273],
    [735, 422],
    [751, 473],
    [755, 504],
    [756, 561],
    [747, 619],
    [731, 668],
    [720, 703],
    [697, 774],
    [679, 848],
    [668, 919],
    [668, 973],
    [678, 1035],
    [700, 1091],
    [727, 1141],
    [756, 1193],
    [479, 1290],
    [270, 1359],
    [266, 1197],
    [274, 1075],
    [278, 1002],
    [282, 949],
    [276, 903],
    [265, 851],
    [234, 781],
    [178, 668],
    [123, 556],
    [68, 437],
  ],
  2.8,
  !0,
)
road(6, [north(100, -181), north(0, -181), north(0, -109), north(0, 0)])
road(6, [north(100, -181), north(100, -61), north(105, 102), north(108, 181), north(107, 215)])
road(6, [
  north(0, -63),
  north(100, -63),
  north(174, -63),
  north(169, 18),
  north(165, 102),
  north(161, 183),
  north(108, 183),
])
road(6, [north(0, 20), north(103, 20), north(169, 18)])
road(6, [north(0, 102), north(105, 102), north(165, 102)])
road(6, [north(0, 183), north(108, 183)])
road(5, [north(-85, -61), north(-85, 3)], 1.6)
road(6, [north(-378, -136), north(-264, -136), north(-170, -132)])
road(5, [north(-263, -184), north(-264, -136), north(-264, -72)], 1.5)
road(
  6,
  [
    [583, 726],
    [695, 726],
    [671, 812],
    [653, 897],
    [651, 976],
    [662, 1041],
    [650, 1057],
    [574, 1057],
  ],
  1.7,
)
road(
  5,
  [
    [564, 975],
    [651, 976],
  ],
  1.4,
)
road(
  4,
  [
    [615, 812],
    [614, 891],
  ],
  1.2,
)
road(
  4,
  [
    [589, 1101],
    [640, 1101],
    [650, 1056],
  ],
  1.2,
)
road(
  5,
  [
    [457, 1298],
    [457, 1246],
  ],
  1.5,
)
road(
  5,
  [
    [503, 1282],
    [503, 1246],
  ],
  1.5,
)
road(
  5,
  [
    [258, 691],
    [313, 660],
    [355, 637],
  ],
  1.6,
)
road(
  5,
  [
    [281, 757],
    [335, 724],
    [378, 701],
    [378, 763],
  ],
  1.6,
)
road(
  4,
  [
    [315, 660],
    [332, 699],
    [342, 720],
  ],
  1.3,
)
road(
  4,
  [
    [299, 548],
    [328, 600],
    [350, 640],
    [355, 637],
    [390, 618],
  ],
  1.4,
)
road(
  5,
  [
    [293, 784],
    [341, 763],
    [377, 763],
    [426, 778],
    [483, 780],
  ],
  1.5,
)
road(4, [north(-169, -94), north(-134, -94)], 1.2)
road(4, [north(-42, -129), north(0, -129)], 1.2)
road(5, [north(0, -87), north(100, -87)], 1.5)
road(4, [north(-78, 24), north(-7, 24), north(0, 24)], 1.3)
road(4, [north(-78, 24), north(-115, 24), north(-115, 83), north(-74, 83)], 1)
road(
  3,
  [
    [340, 932],
    [482, 932],
  ],
  0.8,
)
road(
  4,
  [
    [309, 1215],
    [309, 1285],
    [384, 1285],
    [408, 1268],
    [416, 1248],
    [409, 1231],
    [339, 1231],
  ],
  1,
)
road(4, [north(-377, -75), north(-264, -75), north(-169, -75)], 1.2)
// 西侧生活区，以樱苑北侧的路为基准，折线内侧留出步行庭院。
road(4, [north(-373, -4), north(-247, -4), [305, 551]], 1.1)
road(3, [north(-247, -75), north(-247, -4)], 0.8)
road(2.5, [north(-370, -34), north(-247, -34)], 0.6)
road(2.4, [north(-330, -75), north(-330, -4)], 0.6)
road(2.4, [north(-290, -75), north(-290, -4)], 0.6)
road(3, [north(-371, 24), north(-299, 24), north(-278, 25)], 0.8)
road(3, [north(-371, 52), north(-325, 52), north(-295, 24)], 0.8)
road(3, [north(-371, -4), north(-371, 76), [197, 667], [218, 721], [248, 747], [281, 757]], 0.8)
road(2.4, [north(-295, 25), north(-267, 23), [295, 568]], 0.6)
road(
  2.6,
  [
    [327, 594],
    rotated(350, 553, -25, 25),
    rotated(350, 553, 26, 25),
    rotated(350, 553, 26, -25),
    [354, 505],
  ],
  0.6,
)
road(
  2.5,
  [
    [400, 1216],
    [400, 1232],
  ],
  0.6,
)
for (let [i, e, t, n] of [
  [397, 937, 397, 949],
  [411, 1032, 411, 1058],
  [411, 1094, 411, 1161],
  [340, 988, 483, 988],
  [340, 1046, 482, 1046],
  [340, 1104, 481, 1104],
  [340, 1161, 481, 1161],
  [350, 1177, 411, 1177],
  [468.75, 939, 468.75, 1209],
  [468.75, 1133, 471, 1133],
  [468.75, 1074, 471, 1074],
  [468.75, 1016, 471, 1016],
  [431, 962, 470, 962],
  [403, 1190, 415, 1190],
  [346, 799, 346, 880],
  [346, 880, 474, 880],
  [346, 802, 474, 802],
  [471, 802, 471, 881],
  [570, 897, 570, 973],
  [570, 973, 581, 1047],
  [581, 1047, 595, 1086],
])
  road(
    2.4,
    [
      [i, e],
      [t, n],
    ],
    0.28,
  )
var segments = roads.flatMap(({ points: i, width: e }) =>
  i.slice(1).map(([t, n], r) => {
    let [s, a] = i[r],
      o = t - s,
      l = n - a
    return {
      x: s,
      z: a,
      dx: o,
      dz: l,
      inv: 1 / (o * o + l * l),
      r: e / 2,
      left: Math.min(s, t),
      right: Math.max(s, t),
      top: Math.min(a, n),
      bottom: Math.max(a, n),
    }
  }),
)
function roadGap(i, e, t = 24) {
  let n = t
  for (let r of segments) {
    let s = n + r.r
    if (i < r.left - s || i > r.right + s || e < r.top - s || e > r.bottom + s) continue
    let a = i - r.x,
      o = e - r.z,
      l = Math.max(0, Math.min(1, (a * r.dx + o * r.dz) * r.inv))
    if (((n = Math.min(n, Math.sqrt((a - r.dx * l) ** 2 + (o - r.dz * l) ** 2) - r.r)), n <= 0))
      return n
  }
  for (let [r, s] of Fc) n = Math.min(n, Math.hypot(i - r, e - s) - 15)
  return n
}
function inPlot(i, e, t, n) {
  let r = i - n.x,
    s = e - n.z
  if (Math.abs(r) > n.w + n.d + t || Math.abs(s) > n.w + n.d + t) return !1
  let a = Math.abs(r * cos(n.a) - s * sin(n.a)) - n.w * 0.5,
    o = Math.abs(r * sin(n.a) + s * cos(n.a)) - n.d * 0.5
  return Math.max(0, a) ** 2 + Math.max(0, o) ** 2 < t * t
}
var fields = []
function field(i, e, t, n, r, s = 0) {
  fields.push({
    kind: i,
    x: e,
    z: t,
    w: n,
    d: r,
    a: s,
  })
}
// Calibrated footprints. Each playing surface, fence, net, and teleport uses these same fields.
for (let col = 0; col < 3; col++)
  for (let row = 0; row < 2; row++)
    field('tennis', ...north(12.9 + col * 13, -144 + row * 25), 13, 25, angle)
for (let col = 0; col < 4; col++)
  for (let row = 0; row < 3; row++)
    field('basket', ...north(51.9 + col * 10.8, -148 + row * 16.5), 10.8, 16.5, angle)
for (let i = 0; i < 2; i++) field('hand', ...north(39 + 36 * i, 197), 35, 15, angle)
for (let i = 0; i < 5; i++)
  for (let e = 0; e < 2; e++) field('tennis', 681.5 + 9.6 * i, 598 + e * 18.5, 9.6, 18.5)
for (let i = 0; i < 5; i++)
  for (let e = 0; e < [4, 4, 3, 3, 2][i]; e++)
    field('basket', 681.9 + e * 10.4, 635.25 + i * 18.5, 10.4, 18.5)
const mainLawn = { x: 406, z: 844, w: 115, d: 72, a: 0 }
var plots = [
  ...fields,
  {
    x: 516,
    z: 1186,
    w: 35,
    d: 35,
    a: 0,
  },
  {
    x: 480,
    z: 1259,
    w: 41,
    d: 12,
    a: 0,
  },
  mainLawn,
  {
    x: 489,
    z: 843,
    w: 45,
    d: 26,
    a: 0,
  },
  ...stadiums.map(([i, e, t], n) => ({
    x: i,
    z: e,
    w: n ? 96 : 62,
    d: 111,
    a: t,
  })),
]
function centerOf(i, e) {
  let t = fields.filter((r) => r.kind === i && (i === 'hand' || (r.a === angle) === e)),
    n = (r) => t.reduce((s, a) => s + a[r], 0) / t.length
  return [n('x'), n('z'), t[0].a]
}
function courtGrid(i, e, t = fields) {
  for (let { kind: n, x: r, z: s, w: a, d: o, a: l } of t) {
    ;(i.save(), i.translate(r, s), i.rotate(-l))
    let c = n === 'hand',
      h = n === 'tennis'
    ;(rect(i, 0, 0, a, o, '#508d85'),
      rect(i, 0, 0, a - 0.45, o - 0.45, h ? '#409882' : c ? '#64aca4' : '#be6a50'),
      h && rect(i, 0, 0, a * 0.72, o * 0.806, '#3475aa'),
      c && (i.rotate(PI / 2), ([a, o] = [o, a])))
    let d = a * 0.36,
      u = o * 0.403
    if (
      ((i.lineWidth = e ? 0.54 : 0.23),
      (i.strokeStyle = '#fff7de'),
      i.strokeRect(-d, -u, d * 2, u * 2),
      stroke(
        i,
        [
          [-d, 0],
          [d, 0],
        ],
        '#fff9ed',
        e ? 0.46 : 0.22,
      ),
      h)
    )
      (i.strokeRect(-d * 0.76, -u, 1.52 * d, u * 2),
        i.strokeRect(-d * 0.76, -u * 0.53, 1.52 * d, u * 1.06),
        stroke(
          i,
          [
            [0, -u * 0.53],
            [0, u * 0.53],
          ],
          '#fff',
          0.16,
        ))
    else {
      ;(ellipse(i, 0, 0, a * 0.118, a * 0.118, '#65a598'), i.stroke())
      for (let f of [-1, 1])
        (rect(i, 0, f * u * 0.815, 0.64 * d, u * 0.37, '#5d978d'),
          i.strokeRect(-0.32 * d, f * u * 0.63, d * 0.64, f * u * 0.37),
          i.beginPath(),
          i.arc(0, f * u * 0.93, d * 0.9, f > 0 ? PI : 0, f > 0 ? tau : PI),
          i.stroke())
    }
    i.restore()
  }
}
var lake = [
    [496, 1130],
    [501, 1120],
    [519, 1115],
    [538, 1126],
    [568, 1131],
    [590, 1152],
    [581, 1171],
    [558, 1187],
    [540, 1196],
    [513, 1194],
    [493, 1171],
  ],
  qs = [
    [514, 1230],
    [538, 1229],
    [578, 1206],
    [608, 1183],
    [626, 1199],
    [610, 1220],
    [577, 1227],
    [526, 1252],
    [513, 1264],
  ]
const waterLevel = 0.165,
  waterMaxDepth = 8
// 湖底是向中心倾斜的碗形：岸边 0 米，离岸越远越深，最深 8 米。
function waterDepth(x, z) {
  let deepest = 0
  for (const poly of [lake, qs]) {
    let inside = false,
      nearest = Infinity
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [ax, az] = poly[j],
        [bx, bz] = poly[i],
        ex = bx - ax,
        ez = bz - az
      if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside
      const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)))
      nearest = Math.min(nearest, Math.hypot(x - ax - ex * t, z - az - ez * t))
    }
    if (inside) deepest = Math.max(deepest, Math.min(waterMaxDepth, nearest * 0.42))
  }
  return deepest
}
function shoreline(i, e) {
  let t = e[e.length - 1]
  i.moveTo((t[0] + e[0][0]) / 2, (t[1] + e[0][1]) / 2)
  for (let n = 0; n < e.length; n++) {
    let r = e[n],
      s = e[(n + 1) % e.length]
    i.quadraticCurveTo(...r, (r[0] + s[0]) / 2, (r[1] + s[1]) / 2)
  }
}
function poly(i, e, t, n = !1) {
  ;((i.fillStyle = t), i.beginPath())
  let r = e[e.length - 1]
  if (n) shoreline(i, e)
  else for (let s of e) i.lineTo(...s)
  ;(i.closePath(), i.fill())
}
function stroke(i, e, t, n) {
  ;((i.strokeStyle = t),
    (i.lineWidth = n),
    i.beginPath(),
    e.forEach((r) => i.lineTo(...r)),
    i.stroke())
}
function ellipse(i, e, t, n, r, s) {
  ;(i.beginPath(), i.ellipse(e, t, n, r, 0, 0, tau), (i.fillStyle = s), i.fill())
}
function rect(i, e, t, n, r, s) {
  ;((i.fillStyle = s), i.fillRect(e - n / 2, t - r / 2, n, r))
}
function track(i, e, t, n) {
  ;(i.save(), i.translate(e, t), i.rotate(-n))
  for (let r = 0; r < 9; r++)
    (i.beginPath(),
      i.roundRect(-30 + r, -54 + r, 60 - r * 2, 108 - r * 2, 30 - r),
      (i.fillStyle = r === 8 ? '#53a96a' : '#d66955'),
      i.fill(),
      (i.lineWidth = 0.25),
      (i.strokeStyle = '#fff4d3'),
      i.stroke())
  for (let r = -4; r <= 4; r++) rect(i, 0, r * 8, 41, 7.9, r % 2 ? '#69b970' : '#79c470')
  ;((i.strokeStyle = '#fff'),
    (i.lineWidth = 0.5),
    i.strokeRect(-19, -36, 38, 72),
    i.strokeRect(-19, 0, 38, 0.1),
    i.beginPath(),
    i.arc(0, 0, 7, 0, tau),
    i.stroke())
  for (let r of [-1, 1])
    (i.strokeRect(-11, r * 36, 22, -r * 10), i.strokeRect(-5, r * 36, 10, -r * 4))
  for (let r of [-1, 1]) {
    for (let s = 0; s < 8; s++) {
      let a = r * (22.5 + s)
      ;(rect(i, a, r * 21, 0.96, 0.22, '#fff'),
        i.canvas.width > 1080 &&
          (i.save(),
          i.translate(a, r * 19.8),
          i.rotate(r > 0 ? PI : 0),
          (i.font = 'bold 1.45px sans-serif'),
          (i.fillStyle = 'white'),
          (i.textAlign = 'center'),
          i.fillText(s + 1, 0, 0),
          i.restore()))
    }
    for (let s of [-1, 1]) (i.beginPath(), i.arc(s * 19, r * 36, 1.35, 0, tau), i.stroke())
  }
  i.restore()
}
function ground(i, e = !1) {
  ;((i.fillStyle = e ? '#c9e2b9' : '#91b978'),
    i.fillRect(-65, -1, 1082, 1442),
    (i.lineJoin = 'round'),
    (i.lineCap = 'round'))
  if (!e) i.turf = fieldSurface(i, canvas)
  for (let [t, n, r, s] of [
    [480, 1224, 131, 90],
    [481, 1035, 38, 335],
    [407, 1061, 123, 262],
    [522, 843, 72, 88],
    [423, 1216, 171, 23],
    [336, 687, 126, 130],
    [402, 500, 80, 78],
    [545, 1158, 115, 79],
  ])
    rect(i, t, n, r, s, e ? '#eeeacf' : '#d7d4c2')
  for (let [t, n, r, s] of [
    [226, 680, 38, 56],
    [350, 553, 51, 49],
  ])
    (i.save(),
      i.translate(t, n),
      i.rotate(-angle),
      rect(i, 0, 0, r, s, e ? '#efe8d1' : '#dcd7c7'),
      i.restore())
  for (let t of [lake, qs])
    (poly(i, t, '#66c9df', !0),
      (i.lineWidth = e ? 2 : 3),
      (i.strokeStyle = e ? '#e3eac8' : '#e6d7ac'),
      i.stroke())
  for (let [t, n, r, s] of [
    [470, 672, 86, 97],
    [527, 1009, 29, 92],
    [318, 1037, 16, 165],
  ])
    ellipse(i, t, n, r, s, e ? '#8ac889' : '#73a358')
  if (!e) {
    for (let t = 0; t < 27e3; t++)
      ellipse(
        i,
        rnd(0, 850),
        rnd(100, 1420),
        rnd(0.8, 5),
        rnd(0.4, 2.5),
        pick(['#376b300b', '#ffffff0a', '#fff4a310']),
      )
    ;(i.save(),
      i.beginPath(),
      i.rect(421, 1203, 114, 76),
      i.rect(387, 936, 42, 213),
      i.rect(488, 871, 69, 33),
      i.clip())
    for (let t = 0; t < 1; t++) {
      ;((i.strokeStyle = '#fcfff532'), (i.lineWidth = 0.13), i.beginPath())
      for (let n = 330; n < 640; n += 3) (i.moveTo(n, 800), i.lineTo(n, 1290))
      for (let n = 800; n < 1290; n += 3) (i.moveTo(330, n), i.lineTo(640, n))
      i.stroke()
    }
    i.restore()
  }
  theatrePaving(i, north, angle, e)
  for (let t = 0; t < 2; t++)
    roads.forEach(({ points: n, lane: r, width: s }, a) => {
      stroke(
        i,
        n,
        e
          ? t
            ? '#fffcf4'
            : '#e3e7ca'
          : t
            ? r < 3
              ? '#ded9ce'
              : a === 0
                ? '#c4bdae'
                : '#68737a'
            : '#cec8ba',
        t ? r : s,
      )
    })
  if (!e)
    for (let { points: t, striped: n } of roads)
      n && (i.setLineDash([3.5, 4]), stroke(i, t, '#f8efc3', 0.28), i.setLineDash([]))
  for (let [t, n] of Fc)
    (ellipse(i, t, n, 14, 14, e ? '#fff' : '#91989c'),
      ellipse(i, t, n, 8.4, 8.4, '#fff2cf'),
      ellipse(i, t, n, 7.9, 7.9, '#78ad58'))
  drawGardens(i)
  for (let t of [1207, 1167, 1099, 1040, 983, 924])
    for (let n = -5; n <= 5; n++)
      rect(i, (t < 937 ? 481 : 480 + (1190 - t) / 84) + n * 1.25, t, 0.62, 4, '#f1eadd')
  if ((rect(i, 408, 841, 121, 75, '#8fbf68'), !e))
    for (let t = 0; t < 10; t++)
      rect(i, 354 + t * 11.6, 841, 11.6, 74, t % 2 ? '#6d984e' : '#80a857')
  if (!e) {
    i.save()
    i.beginPath()
    i.rect(348, 804, 119, 74)
    i.clip()
    i.globalAlpha = 0.52
    i.scale(0.076, 0.076)
    i.fillStyle = i.createPattern(i.turf.canvas, 'repeat')
    i.fillRect(4500, 10500, 1800, 1200)
    i.restore()
  }
  ;(rect(i, 409, 884, 137, 2.1, '#f3e4c5'),
    rect(i, 411, 802, 118, 2.2, '#e7dbba'),
    rect(i, 471, 844, 8, 85, '#d8d4bf'),
    rect(i, 494, 843, 11, 19, '#d9d9cd'))
  for (let [t, n, r, s] of [
    [446, 1133, 18, 16],
    [446, 1074, 18, 14],
    [446, 1016, 18, 14],
    [375, 1016, 26, 16],
    [375, 1074, 26, 16],
    [375, 1133, 26, 16],
    [371, 956, 25, 15],
  ])
    rect(i, t, n, r, s, '#80b363')
  for (let t of [1049, 1058, 1097, 1108, 1123, 1143, 1154]) rect(i, 402, t, 12, 5.5, '#80aa60')
  for (let [t, n, r] of [
    [619, 768, 32],
    [634, 853, 29],
    [613, 934, 31],
    [616, 1016, 29],
  ])
    rect(i, t, n, 5, r, '#8cba62')
  ;(stroke(
    i,
    [
      [300, 1326],
      [393, 1299],
      [451, 1280],
    ],
    '#64bfd0',
    6,
  ),
    stroke(
      i,
      [
        [268, 332],
        [444, 231],
        [577, 169],
        [637, 280],
        [713, 442],
        [733, 508],
      ],
      '#71c0d1',
      4,
    ),
    courtGrid(i, e))
  for (let [t, n, r] of stadiums) track(i, t, n, r)
}
async function campus(scene, renderer, mobile) {
  let group = new Group()
  scene.add(group)
  let sites = [
      ['图书馆西广场', 476, 843, -PI / 2, 24, [33, 27]],
      ['大草坪', 409, 843, -PI / 2, 65],
      ['栗子山', 528, 997, 0, 52],
      ['行政北楼', 374, 1243, 0, 34],
      ['行政南楼', 352, 1273, 0, 34],
      ['材料学科楼', 413, 963, PI / 2, 32],
      ['无涯亭', 393, 1182, 0, 21],
      ['教一', 443, 1186, 0.21, 27, [59, 36]],
      ['教二', 446, 1133, 1.19, 25, [51, 33]],
      ['教三', 446, 1074, 1.19, 25, [51, 33]],
      ['教四', 446, 1016, 1.19, 25, [51, 33]],
      ['北网球场', ...centerOf('tennis', !0), 32],
      ['北篮球场', ...centerOf('basket', !0), 32],
      ['南网球场', ...centerOf('tennis', !1), 32],
      ['南篮球场', ...centerOf('basket', !1), 32],
      ['手球场', ...centerOf('hand', !0), 32],
    ],
    groundCtx = canvas(mobile ? 2304 : 3072, mobile ? 3072 : 4096),
    map = canvas(1080, 1440)
  ;(groundCtx.scale(groundCtx.canvas.width / 1080, groundCtx.canvas.height / 1440),
    groundCtx.translate(64, 0),
    map.translate(64, 0),
    ground(groundCtx),
    pave(groundCtx, canvas, roads),
    ground(map, !0))
  const granite = avenue(group, canvas)
  let groundCanvas = groundCtx,
    disk = new Mesh(
      new PlaneGeometry(1080, 1440, 24, 32),
      new MeshLambertMaterial({
        map: tex(groundCanvas),
      }),
    )
  ;((disk.rotation.x = -PI / 2),
    disk.position.set(476, 0, 720),
    (disk.receiveShadow = !0),
    group.add(disk))
  let grass = new Mesh(
    new PlaneGeometry(5500, 5500, 48, 48),
    new MeshLambertMaterial({
      map: repeat(groundCtx.turf, 79),
      color: '#e4efd9',
    }),
  )
  ;((grass.rotation.x = -PI / 2), grass.position.set(470, -0.4, 700), group.add(grass))
  let dorms = [],
    d = [],
    u = [],
    canopy = new Map(),
    walls = new Map(),
    litFacades = [],
    materials = {},
    geo = new BoxGeometry().toNonIndexed(),
    ico = new IcosahedronGeometry(1, 0),
    ball = new IcosahedronGeometry(1, 1),
    colorCache = new Map()
  function tint(m) {
    return (colorCache.has(m) || colorCache.set(m, new Color(m)), colorCache.get(m))
  }
  const surfaces = walkingSurfaces()
  let C = 'campus'
  function batch(m) {
    let _ = walls.get(m)
    return (
      _ ||
        ((_ = {
          pos: [],
          col: [],
          uv: [],
          norm: [],
        }),
        walls.set(m, _)),
      _
    )
  }
  function emit(m, _, b, E, F, L, O, q, re = 0, de = 'flat', me = 1, xe = 1, we = 0) {
    if (m === geo && (C === 'campus' || C === 'detail'))
      surfaces.add(_, E, F, O, re, b - Math.abs(L) / 2, b + Math.abs(L) / 2)
    if (m === ico && (C === 'campus' || C === 'detail') && b < 1.8 && L > 0.2 && Math.min(F,O) > 0.62)
      surfaces.shrub(m, _, b, E, F, L, O, re)
    let Ne = renderer.software ? de + '|' + (_ >> 7) + '|' + (E >> 7) + '|' + C : de,
      Re = batch(Ne),
      Ue = cos(re),
      Ie = sin(re),
      qe = tint(q),
      Le = m.attributes,
      Se = Le.normal.array,
      Ye = Le.position.array,
      ct = de === 'flat' ? null : Le.uv.array
    for (let Jt = 0, pn = 0; Jt < Ye.length; Jt += 3, pn += 2) {
      let pa = Ye[Jt] * F,
        fa = Ye[Jt + 2] * O,
        _s = 1 + we * (Ye[Jt + 1] - 0.65)
      ;(Re.pos.push(_ + pa * Ue + fa * Ie, b + Ye[Jt + 1] * L, E - pa * Ie + fa * Ue),
        Re.col.push(qe.r * _s, qe.g * _s, qe.b * _s),
        Re.norm.push(Se[Jt] * Ue + Se[Jt + 2] * Ie, Se[Jt + 1], -Se[Jt] * Ie + Se[Jt + 2] * Ue),
        de !== 'flat' &&
          Re.uv.push(
            ct[pn] * (Math.abs(Se[Jt]) > 0.5 ? Math.max(1, Math.round(O / 3)) : me),
            ct[pn + 1] * xe,
          ))
    }
  }
  function box(m, _, b, E, F, L, O, q = 0) {
    emit(geo, m, _, b, E, F, L, O, q)
  }
  function cyl(m, _, b, E, F, L, O = 16, q = E) {
    if (C === 'campus' || C === 'detail') surfaces.cylinder(m, _, b, (E + q) / 2, F)
    emit(new CylinderGeometry(E, q, F, O).toNonIndexed(), m, _, b, 1, 1, 1, L)
  }
  function flush(m = !1, _ = !0) {
    for (let [b, E] of walls) {
      let F = new BufferGeometry()
      for (let [O, q, re] of [
        ['position', 'pos', 3],
        ['normal', 'norm', 3],
        ['color', 'col', 3],
        ['uv', 'uv', 2],
      ])
        E[q].length && F.setAttribute(O, new Float32BufferAttribute(E[q], re))
      if (renderer.software && litFacades.includes(materials[b.split('|')[0]])) {
        let O = F.attributes.uv
        for (let q = 0; q < O.count; q++) O.setXY(q, O.getX(q) / 4, O.getY(q) / 3)
      }
      let L = new Mesh(F, materials[b.split('|')[0]])
      ;((L.userData.part = b.split('|')[3]),
        (L.castShadow = _),
        (L.receiveShadow = !m && _),
        (L.frustumCulled = !0),
        group.add(L))
    }
    walls.clear()
  }
  materials.flat = new MeshLambertMaterial({
    vertexColors: !0,
  })
  let leaves = foliageTexture(canvas),
    roofMap = roofTexture(canvas),
    Y = new PlaneGeometry().rotateX(-0.52).toNonIndexed(),
    Z = new PlaneGeometry().rotateX(-1.39).toNonIndexed()
  ;((materials.crown = new MeshLambertMaterial({
    vertexColors: !0,
    side: DoubleSide,
    map: leaves,
    alphaTest: 0.46,
  })),
    (materials.roof = new MeshLambertMaterial({
      vertexColors: !0,
      map: roofMap,
    })),
    (materials.lamp = new MeshLambertMaterial({
      vertexColors: !0,
      emissive: 16759648,
      emissiveIntensity: 0,
    })))
  function windows(m, _, b, E, F) {
    let L = canvas(192, 224),
      O = L.createLinearGradient(0, 0, 0, 224)
    ;((L.fillStyle = _), L.fillRect(0, 0, 192, 224))
    for (let [Ie, qe] of [
      [0, b],
      [0.65, '#5486a4'],
      [1, '#94bcc8'],
    ])
      O.addColorStop(Ie, qe)
    let q = E,
      re = F,
      de = 192 - E * 2,
      me = 224 - F * 2
    ;((L.fillStyle = '#93a0a2'),
      L.fillRect(q - 4, re - 4, de + 8, me + 9),
      (L.fillStyle = O),
      L.fillRect(q, re, de, me),
      (L.fillStyle = '#18375688'),
      L.fillRect(q, re, de, 8),
      (L.fillStyle = '#bcd7d854'),
      L.fillRect(q + 5, re, de * 0.35, me),
      (L.fillStyle = m === 'glass' ? '#29506a' : '#e2e7df'),
      L.fillRect(94, re, 4, me),
      L.fillRect(q, re + me * 0.29, de, 4),
      (m === 'lab' || m === 'dorm') &&
        ((L.fillStyle = '#faf7ed'),
        L.fillRect(q - 6, re + me + 2, de + 12, 6),
        (L.fillStyle = '#2b446938'),
        L.fillRect(q - 6, re + me + 8, de + 12, 7)),
      m === 'dorm' &&
        ((L.fillStyle = '#eef0e2'),
        L.fillRect(129, 154, 57, 38),
        (L.fillStyle = '#859599'),
        L.beginPath(),
        L.arc(147, 173, 15, 0, tau),
        L.fill()))
    let xe = canvas(576, 504),
      we = canvas(576, 504)
    ;(xe.scale(0.75, 0.75),
      we.scale(0.75, 0.75),
      (we.fillStyle = 'black'),
      we.fillRect(0, 0, 768, 672))
    for (let Ie = 0; Ie < 3; Ie++)
      for (let qe = 0; qe < 4; qe++) {
        let Le = 192 * qe,
          Se = 224 * Ie,
          Ye = (qe * 7 + Ie * 5 + m.length) % 12
        if (
          (xe.drawImage(L.canvas, Le, Se),
          (xe.fillStyle = ['#7dc5ff1f', '#19355640', '#162d491b', '#f4faff19'][Ye % 4]),
          xe.fillRect(Le + q, Se + re, de, me),
          m !== 'glass' &&
            Ye % 3 &&
            ((xe.fillStyle = Ye % 2 ? '#fbefd783' : '#bfd7ec99'),
            xe.fillRect(Le + q + 3, Se + re + 6, de - 6, 8 + Ye * 2.7)),
          m === 'dorm')
        ) {
          ;((xe.fillStyle = '#182d4660'),
            xe.fillRect(Le, Se + 176, 192, 14),
            (xe.fillStyle = '#faf2df'),
            xe.fillRect(Le, Se + 170, 192, 6),
            (xe.fillStyle = '#415568'),
            xe.fillRect(Le, Se + 125, 192, 5))
          for (let ct = 7; ct < 192; ct += 16) xe.fillRect(Le + ct, Se + 129, 2, 42)
        }
        ;(glazing(xe, Le + q, Se + re, de, me, m, Ye),
          Ye % 3 !== 1 &&
            ((we.fillStyle = Ye % 2 ? '#ffcc89' : '#fff1cd'),
            we.fillRect(Le + q + 7, Se + re + 9, de * 0.44, me * 0.21),
            we.fillRect(Le + q + 7, Se + re + me * 0.34, de * 0.44, me * 0.6),
            Ye < 7 && we.fillRect(Le + 100, Se + re + me * 0.34, de * 0.39, me * 0.6)))
      }
    let Ne = tex(xe),
      Re = tex(we)
    for (let Ie of [Ne, Re])
      ((Ie.wrapS = Ie.wrapT = RepeatWrapping), renderer.software || Ie.repeat.set(0.25, 1 / 3))
    let Ue = (materials[m] = new MeshLambertMaterial({
      vertexColors: !0,
      map: Ne,
      emissiveMap: Re,
      emissive: 16763526,
      emissiveIntensity: 0,
    }))
    ;(renderer.software ||
      (Ue.onBeforeCompile = (Ie) => {
        ;((Ie.uniforms.cityDusk = Ge),
          (Ie.vertexShader =
            `varying vec3 cityPoint;
` +
            Ie.vertexShader.replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
cityPoint=(modelMatrix*vec4(position,1.)).xyz;`,
            )),
          (Ie.fragmentShader =
            `varying vec3 cityPoint;uniform float cityDusk;
` +
            Ie.fragmentShader.replace(
              '#include <map_fragment>',
              `#include <map_fragment>
      float glassMask=smoothstep(.021,.12,diffuseColor.b-diffuseColor.r);
      vec3 ray=normalize(cityPoint-cameraPosition);
      float band=smoothstep(-.35,.26,-ray.y);
      vec3 skyTint=mix(vec3(.135,.37,.59),vec3(.76,.33,.205),cityDusk);
      float cloudBand=.5+.5*sin(ray.x*18.+ray.y*30.+ray.z*25.);
      vec3 sunRay=normalize(mix(vec3(-.59,.734,.346),vec3(-.85,.19,.43),cityDusk));
      vec3 refl=reflect(ray,normalize(inverseTransformDirection(vNormal,viewMatrix)));
      float flare=pow(max(dot(refl,sunRay),0.),82.);
      diffuseColor.rgb+=glassMask*(skyTint*(.115+.29*band+.09*cloudBand)+flare*vec3(1.3,.87,.48));`,
            )))
      }),
      litFacades.push(Ue))
  }
  ;(windows('lab', '#f4eee2', '#193950', 18, 42),
    windows('tower', '#f4f2e9', '#1d3c51', 54, 19),
    windows('glass', '#234763', '#1d4c74', 3, 4),
    windows('dorm', '#f4eddc', '#335062', 26, 47),
    windows('band', '#eae7df', '#094478', 7, 30))
  function sign(m, _, b, E, F, L, O = '#243e62', q = null, re = 0, de = 'sans-serif') {
    let me = canvas(Math.round(Math.min(1550, (188 * F) / L)), 188)
    ;(q && rect(me, me.canvas.width / 2, 94, me.canvas.width, 188, q),
      (me.font = 'bold 148px ' + '"Noto Sans CJK SC","PingFang SC","Microsoft YaHei",' + de),
      (me.fillStyle = O),
      (me.textAlign = 'center'),
      (me.textBaseline = 'middle'),
      me.fillText(m, me.canvas.width / 2, 98, me.canvas.width * 0.96))
    let xe = new Mesh(
      new PlaneGeometry(F, L),
      new MeshBasicMaterial({
        map: tex(me),
        transparent: !0,
        depthWrite: !1,
        alphaTest: 0.03,
      }),
    )
    ;(xe.position.set(_, b, E), (xe.rotation.y = re), group.add(xe))
  }
  const facades = architecture({
    box,
    emit,
    geo,
    ico,
    cyl,
    sign,
    blocks: u,
    rotated,
    north,
    angle,
    roadGap,
    ground: groundCanvas,
  })
  let z = '#fff8e9',
    V = '#e7e2d4',
    j = '#c2c7c1',
    ae = '#337cb2',
    te = '#275884',
    T = '#4c6371'
  // 建筑贴图、小地图与碰撞共用 Blender 导出的尺寸
  const key = (x, z) => Math.round(x * 100) + ',' + Math.round(z * 100)
  const baked = new Map(shells.map((row) => [key(...row), row]))
  function building(m, _, b, E, F, L = 'lab', O = 0, q = '#fffcf5', re = 0, de = !0) {
    const shell = baked.get(key(m, _))
    if (shell) [m, _, b, E, F, L, O, q, re] = shell
    // 航拍校对的平屋面采用模型中的机房、设备和格栅。
    if (
      shell &&
      (L === 'dorm' ||
        (m > 350 && m < 470 && _ > 980 && _ < 1160) ||
        m === 594 ||
        Math.abs(m - 592.92) < 0.02 ||
        Math.abs(m - 373.073) < 0.02 ||
        (_ > 580 && _ < 760 && m < 395))
    )
      de = false
    L === 'dorm' && dorms.push([m, _, b, E, F, O])
    let me = re + F
    if (
      (emit(
        geo,
        m,
        re + F / 2,
        _,
        b,
        F,
        E,
        q,
        O,
        L,
        Math.round(b / (L === 'tower' ? 2.4 : 3.1)),
        Math.max(1, Math.round(F / 3.55)),
      ),
      box(m, me + 0.17, _, b + 0.9, 0.46, E + 0.9, z, O),
      emit(
        geo,
        m,
        me + 0.49,
        _,
        b - 0.7,
        0.26,
        E - 0.7,
        '#f2f5f5',
        O,
        'roof',
        Math.max(1, Math.round(b / 8)),
        Math.max(1, Math.round(E / 8)),
      ),
      b > 16 && E > 8)
    ) {
      for (let Re of [-1, 1]) {
        let [Ue, Ie] = xe(0, Re * (E * 0.5 - 0.55))
        box(Ue, me + 0.633, Ie, b - 1, 0.035, 0.54, '#859699', O)
      }
      let [we, Ne] = xe(-b * 0.24, -E * 0.14)
      de && box(we, me + 0.641, Ne, b * 0.24 + 0.84, 0.038, E * 0.31 + 0.84, '#87959e', O)
    }
    re || box(m, 0.54, _, b + 0.2, 1.08, E + 0.2, '#999fa3', O)
    function xe(we, Ne) {
      return [m + we * cos(O) + Ne * sin(O), _ - we * sin(O) + Ne * cos(O)]
    }
    for (let we of [-1, 1]) {
      let [Ne, Re] = xe(we * (b / 2 - 0.15), 0),
        [Ue, Ie] = xe(0, we * (E / 2 - 0.15))
      ;(box(Ne, me + 0.72, Re, 0.32, 0.62, E, V, O), box(Ue, me + 0.72, Ie, b, 0.62, 0.32, V, O))
      for (let qe of [-1, 1]) {
        let [Le, Se] = xe(we * (b / 2 - 0.34), qe * (E / 2 - 0.31))
        box(Le, re + F / 2, Se, 0.84, F, 0.82, V, O)
      }
    }
    if (de && b > 12 && E > 6) {
      let [we, Ne] = xe(-b * 0.24, -E * 0.14)
      ;(box(we, me + 1.52, Ne, b * 0.24, 2.2, E * 0.31, V, O),
        box(we, me + 2.68, Ne, b * 0.24 + 0.6, 0.28, E * 0.31 + 0.6, '#aab9bc', O))
      for (let Re = 0; Re < Math.min(b / 6, 5); Re++) {
        let [Ue, Ie] = xe(b * 0.08 + Re * 1.9, -E * 0.23)
        ;(box(Ue, me + 1.12, Ie, 1.53, 1, 2.1, '#fcf9e9', O),
          box(Ue, me + 1.66, Ie, 1, 0.12, 1.25, '#8e9998', O))
      }
    }
    u.push({
      x: m,
      z: _,
      w: b,
      d: E,
      a: O,
      y: me + 1,
      lower: re,
    })
    for (let we of [map, groundCanvas]) {
      if ((we.save(), we.translate(m, _), we.rotate(-O), we === map))
        (rect(we, 0, 0, b + 3, E + 3, '#f5f2e3'),
          rect(we, 0, 0, b, E, L === 'dorm' ? '#f4bc7e' : '#a1b6c7'))
      else if (!re)
        for (let Ne = 1; Ne <= 10; Ne++)
          rect(
            we,
            0,
            0,
            b + 0.88 * Ne,
            E + 0.88 * Ne,
            'rgba(26,44,60,' + 0.104 * (1 - Ne / 11) + ')',
          )
      we.restore()
    }
  }
  // 教一四翼围合，内院露天
  for (const z1 of [1175.5, 1197.5]) building(441, z1, 46, 9, 17, 'band', 0, '#fffdf7', 0, false)
  building(423, 1186.5, 10, 13, 17, 'tower', 0, '#fffdf9', 0, false)
  building(458, 1186.5, 12, 13, 17, 'lab', 0, '#fffdf9', 0, false)
  u.push({ x: 428, z: 1186.5, w: 5.2, d: 5.2, a: 0, y: 18.15, lower: 0 })
  rect(groundCanvas, 440, 1186.5, 24, 13, '#b4baa1')
  rect(groundCanvas, 481, 1202, 33, 20, '#d4cebf')
  for (let i = 0; i <= 12; i++) rect(groundCanvas, 464.5 + i * 2.75, 1202, 0.12, 20, '#988f83')
  for (let i = 0; i <= 7; i++) rect(groundCanvas, 481, 1192 + i * 2.78, 33, 0.15, '#a89e8e')
  sign('求 是 楼', 452, 16.02, 1203.03, 8, 1.45, '#f8e8c2', '#8b3529', 0, 'serif')
  let W = 516,
    ee = 1186,
    B = 15.4
  cyl(W, 10.1, ee, B, 20.2, te, 56)
  for (let m = 0; m < 48; m++) {
    let _ = (m * tau) / 48
    ;(emit(geo, W + B * sin(_), 10, ee + B * cos(_), 2.06, 19.4, 0.19, '#c0d7e7', _, 'glass', 1, 5),
      box(W + 15.5 * sin(_), 10, ee + 15.5 * cos(_), 0.145, 19.96, 0.23, '#90a7b6', _))
  }
  for (let m = 0; m <= 5; m++)
    cyl(W, m * 3.86 + 0.82, ee, 15.81, m === 0 ? 1.5 : 1.02, m === 0 ? V : z, 56)
  ;(cyl(W, 20.43, ee, 15.88, 0.39, j, 56), building(516, 1184, 18, 25, 19.5, 'tower', 0, z, 0, !1))
  for (let m of [502, 530]) for (let _ of [1177, 1195]) box(m, 11.9, _, 0.52, 23.8, 0.7, z)
  for (let m = 0; m < 10; m++) box(516, 23.55, 1177 + m * 2, 34, 0.58, 0.53, V)
  ;(box(516, 23.88, 1186, 34.7, 0.58, 19.62, z), box(516, 24.18, 1186, 32, 0.21, 18.77, j))
  for (let m = 0; m < 36; m++) {
    let _ = (m * tau) / 36
    ;(box(W + 15.58 * sin(_), 21.18, ee + 15.58 * cos(_), 0.125, 1.8, 0.16, V, _),
      box(W + 15.58 * sin(_), 21.86, ee + 15.58 * cos(_), 2.75, 0.105, 0.14, '#718695', _))
  }
  ;(cyl(532.7, 2.37, 1186, 9, 4.74, '#427090', 36), cyl(532.7, 4.84, 1186, 9.66, 0.61, z, 36))
  for (let m = 0; m < 14; m++) {
    let _ = (m * PI) / 13
    box(532.7 + 9 * sin(_), 2.2, 1186 + 9 * cos(_), 0.36, 4.8, 0.42, V, _)
  }
  box(536, 15.83, 1186, 15.5, 0.73, 12.2, '#454948')
  for (let m of [1180.5, 1191.5]) for (let _ of [532, 537, 542]) box(_, 8, m, 0.67, 15.8, 0.67, z)
  ;(u.push({
    x: 537,
    z: 1186,
    w: 14,
    d: 13,
    a: 0,
    y: 16.6,
    lower: 0,
  }),
    box(516, 4.43, 1201.68, 8.5, 0.42, 2.6, z),
    sign('校 史 馆', 516, 3.1, 1202, 8, 1.85, '#fedd9e', '#204873', 0, 'serif'),
    ellipse(map, W, ee, 16, 16, '#99b6cc'),
    rect(map, 534, 1186, 16, 11, '#bac4c8'))
  ;(u.push({
    x: 484,
    z: 1186,
    w: 48,
    d: 11.6,
    a: 0,
    y: 18.8,
    lower: 14.8,
  }),
    rect(map, 483, 1186, 42, 10, '#9daebb'))
  for (const x of [466.3, 496.8])
    for (const z of [1181.63, 1190.37]) u.push({ x, z, w: 0.84, d: 1.04, y: 15.2, a: 0, lower: 0 })
  sign('南 京 邮 电 大 学', 482, 16.82, 1192.29, 21.2, 1.95, '#f5b853', '#873525', 0, 'serif')
  for (let m of [-1, 1]) {
    let _ = 480 + m * 24
    if (
      (building(_, 1235, 11, 7, 4.2, 'glass', 0, z, 0, !1),
      box(_, 5.1, 1235, 14, 0.65, 9, z),
      box(_ + m * 4.3, 4, 1235, 2, 8, 6, V),
      m < 0)
    )
      for (let b = 0; b < 10; b++)
        box(480 + m * (26 + b * 3.8), 0.68, 1240, 3.4, 1.35, 1.8, b % 2 ? '#ce5847' : '#ec8c47')
  }
  for (let m of [491, 494, 497]) cyl(m, 8.6, 1234, 0.11, 17.2, '#ebefef', 8)
  ;(box(489.73, 15.77, 1234, 2.55, 1.71, 0.06, '#3467a4'),
    box(495.73, 15.77, 1234, 2.55, 1.71, 0.06, '#fafae8'),
    box(492.72, 16, 1234, 2.55, 1.71, 0.06, '#ee3636'),
    sign('★', 493.45, 16.41, 1234.06, 0.93, 1, '#ffe784'))
  for (let [m, _] of [
    [493.04, 16.75],
    [492.81, 16.54],
    [492.81, 16.16],
    [493.04, 15.95],
  ])
    sign('★', m, _, 1234.065, 0.3, 0.36, '#ffe784')
  for (let m of [-1, 1])
    for (let _ = 0; _ < 6; _++) {
      let b = 480 + m * (9 + _ * 3.3)
      box(b, 0.27, 1231, 3.1, 0.53, 5.8, '#87ad45')
      for (let E = 0; E < 4; E++)
        emit(
          ico,
          b + 1.52 * cos(E * 1.57),
          0.85,
          1231 + 1.8 * sin(E * 1.57),
          1.45,
          0.72,
          1.3,
          E % 2 ? '#e1b141' : '#e58064',
        )
    }
  building(375, 1242, 56, 12, 17, 'lab')
  building(351, 1271, 63, 12, 16, 'lab')
  building(351, 1256, 9, 17, 12, 'glass')
  building(393, 1251, 16, 8, 13, 'band')
  sign('行政北楼', 375, 14.1, 1248.22, 12, 2.54, T, z)
  sign('行政南楼', 351, 13.15, 1277.23, 12, 2.54, T, z)
  for (let k = 0; k < 4; k++) cyl(393, 0.16 + k * 0.17, 1182, 5.2 - k * 0.47, 0.31, '#c3bda9', 8)
  for (let k = 0; k < 8; k++) {
    const a = (k * PI) / 4
    cyl(393 + 3.13 * cos(a), 2.57, 1182 + 3.13 * sin(a), 0.19, 4, '#823d30', 8)
  }
  for (let k = 0; k < 9; k++)
    cyl(393, 4.66 + k * 0.25, 1182, 5.32 - k * 0.56, 0.29, k % 2 ? '#485768' : '#364955', 8)
  cyl(393, 7.04, 1182, 0.29, 1, '#bd914c', 8)
  sign('无涯亭', 393, 4, 1185.27, 3, 1, '#ffe497', '#613125')
  u.push({ x: 393, z: 1182, w: 10, d: 10, a: 0, y: 7.55, lower: 4 })
  ellipse(map, 393, 1182, 5.4, 5.4, '#485768')
  for (let [m, _] of [
    [2, 1133],
    [3, 1074],
    [4, 1016],
    [5, 955],
  ]) {
    for (let b of m === 5 ? [371] : [375, 446]) {
      let E = b === 446 ? 36 : 39,
        F = b === 446 ? 20.5 : 18
      for (let L of [-1, 1])
        (building(b, _ + 12.6 * L, E, 8.7, F, 'lab', 0, '#faf8ed'),
          building(
            b + L * (E / 2 - 3.2),
            _,
            6.45,
            17.5,
            F - 0.24,
            L === 1 ? 'band' : 'lab',
            0,
            z,
            0,
            !1,
          ))
      C = 'detail'
      facades.classroom(b, _, E, F)
      C = 'campus'
      b === 446 &&
        (box(b + 18.1, 10.7, _, 0.7, 21.4, 11, V),
        sign('教 ' + m, b + 18.55, 16.2, _, 7, 3.1, '#114981', '#fffef4', PI / 2))
    }
    m === 5
      ? (building(412, 962, 34, 19, 16, 'band'),
        sign('材料学科楼', 429.09, 13, 962, 15, 3, '#114981', z, PI / 2),
        building(393, 962, 9, 8, 7, 'glass'))
      : (m === 3 || m === 4) &&
        (building(411, _ + (m === 3 ? 7 : -7), 34, 20, 14, 'band'),
        building(411, _ + (m === 3 ? -5 : 5), 27, 6, 9, 'glass'))
  }
  for (let m of [393, 429]) building(m, 1103, 3.2, 34, 3.1, 'glass', 0, z, 4.1, !1)
  for (const x of [400, 422])
    for (const z0 of [1035, 1056]) {
      box(x, 2.23, z0, 2.9, 4.46, 10.8, '#b8c9ca')
      u.push({ x, z: z0, w: 2.9, d: 10.8, y: 4.46, a: 0, lower: 0 })
      rect(map, x, z0, 2.9, 10.8, '#a1b6c7')
    }
  for (const z0 of [1031, 1058, 1144]) {
    for (const sign of [-1, 1]) box(411 + sign * 6, 0.42, z0, 2, 0.84, 5, '#689847')
    for (let j = 0; j < 3; j++)
      box(411, 0.15 * (3 - j), z0 + (z0 === 1058 ? -1 : 1) * j * 0.64, 9, 0.3 * (3 - j), 0.7, V)
  }
  // Central raised passage visible between the two courtyard wings.
  building(411, 1133, 34, 12, 9, 'band', 0, z, 4.8, false)
  for (const x of [397, 425])
    for (const side of [-1, 1]) box(x, 2.4, 1133 + side * 5, 0.75, 4.8, 0.75, V)
  for (const side of [-1, 1]) {
    box(411, 14.09, 1133 + side * 5, 25, 0.34, 1.2, z)
    box(411, 13.45, 1133 + side * 5, 24, 0.85, 0.85, '#778f98')
  }
  for (let m = 0; m < 5; m++)
    (box(461, 0.85, 1096 + m * 2.75, 0.38, 1.7, 2.4, T),
      box(461.17, 1.55, 1096 + m * 2.75, 0.32, 1.2, 2.32, m % 2 ? '#427498' : '#f9f6dd'))
  facades.rotunda()
  let Q = -PI / 2
  building(531, 844, 65, 32, 22, 'tower', Q)
  for (let m of [-1, 1]) {
    let _ = 843 + m * 24
    ;(building(518, _, 22, 23, 22, 'tower', Q, z),
      building(508, _ + m * 4, 16, 11, 13, 'tower', Q, z, 0, !1),
      box(508, 13.45, _ + m * 4, 12, 0.55, 17, z))
    for (let b = 0; b <= 8; b++) box(502.43, 6.8, _ + m * 4 - 7.6 + b * 1.9, 0.32, 12.4, 0.34, V)
    ;(box(519, 22.7, _, 26, 0.91, 24, z),
      building(509, 843 + m * 10.2, 3.5, 11.8, 26, 'tower', Q, z, 0, !1),
      box(502.94, 14, 843 + m * 8.98, 1.3, 26, 0.62, V))
    for (let b = 0; b < 7; b++) box(523, 23.6, _ - 8.4 + b * 2.8, 3, 1.5, 1.7, V)
  }
  ;(building(515, 843, 17.5, 23.5, 26, 'glass', Q, '#badced', 0, !1),
    box(514, 27.3, 843, 27, 0.86, 26, z),
    box(518, 27.9, 843, 13, 0.3, 17, '#507993'))
  for (let m = -4; m <= 4; m++) box(518, 28.14, 843 + m * 1.97, 13.2, 0.14, 0.16, V)
  for (let m = -3; m <= 3; m++) box(518 + m * 2, 28.15, 843, 0.12, 0.13, 17, V)
  for (let m = -4; m <= 4; m++) box(503.13, 14, 843 + m * 1.88, 0.24, 17.6, 0.125, '#92b3c2')
  for (let m of [-1, 1]) {
    for (let _ = 0; _ < 5; _++)
      box(506.18, 11.35, 843 + m * (13.65 + 2.95 * _), 0.73, 22.6, 0.23, z)
    box(502.9, 20.89, 843 + m * 9.51, 1.2, 0.47, 2.21, V)
    for (let _ = 0; _ < 8; _++) {
      let b = 843 + m * (13 + _ * 2.65)
      ;(emit(ico, 497, 1.38, b, 1.05, 0.68, 1.43, _ % 2 ? '#739941' : '#56824c'),
        emit(ico, 499.1, 1.25, b, 1.38, 0.44, 1.26, _ % 3 ? '#f68e99' : '#ffd455'))
    }
  }
  for (let m = -2; m <= 2; m++)
    (box(502.91, 7.89, 843 + m * 2.1, 0.34, 3.48, 2, '#345670'),
      box(502.64, 7.89, 843 + m * 2.1, 0.09, 3.48, 0.12, V))
  for (let m of [-1, 1])
    for (let _ = 0; _ < 8; _++)
      rect(groundCanvas, 483 + m * 2.02, 843 - 5.25 + _ * 1.5, 3.8, 0.65, '#fff9e6')
  ;(sign('图 书 馆', 503.06, 24.93, 843, 13, 3.14, '#fff7dc', null, Q, 'serif'),
    sign('L I B R A R Y', 502.5, 11.26, 843, 9.6, 1.52, z, null, Q),
    box(501.9, 9.85, 843, 4, 0.31, 13, '#89b6cb'))
  let G = ['#e54a4a', '#fc9234', '#f7cb32', '#3ec096', '#1fadc2', '#2877d6', '#9155bc']
  for (let m = 0; m < 23; m++) {
    let _ = (23 - m) * 0.262,
      b = 503.26 - m * 0.455
    box(b, _ / 2, 843, 0.48, _, 13.6, '#589fcb')
    for (let E = 0; E < 7; E++) box(b, _ + 0.015, 843 + (E - 3) * 1.43, 0.488, 0.091, 1.437, G[E])
    for (let E of [-1, 1]) box(b, _ + 0.5, 843 + E * 6.68, 0.46, 1.13, 0.23, T)
  }
  // 把云和飞鸟分绘在各级踏面与踢面上，低视角也可读。
  function paintStep(n, c, w) {
    const x = 503.26 - n * 0.455,
      h = (23 - n) * 0.262
    box(x, h + 0.078, 843 + c, 0.49, 0.022, w, '#fffefa')
    box(x - 0.251, h - 0.069, 843 + c, 0.021, 0.279, w, '#fffefa')
  }
  for (const [n, c, size] of [
    [5, -1.55, 1],
    [10, 1.9, 0.85],
    [16, -0.88, 1.23],
  ]) {
    for (const side of [-1, 1]) {
      paintStep(n, c + side * 0.92 * size, 0.52 * size)
      paintStep(n + 1, c + side * 0.59 * size, 0.61 * size)
      paintStep(n + 2, c + side * 0.22 * size, 0.46 * size)
    }
  }
  for (const [n, c] of [
    [3, 3.7],
    [12, -3.76],
    [19, 3.6],
  ]) {
    paintStep(n, c, 0.83)
    paintStep(n + 1, c - 0.15, 1.69)
    paintStep(n + 2, c, 2.09)
  }
  for (let j = -5; j <= 5; j++) box(501.84, 10.09, 843 + 1.24 * j, 4.14, 0.17, 0.094, '#d9e7ea')
  for (let j = -2; j <= 2; j++) box(501.8 + j * 0.91, 10.03, 843, 0.09, 0.13, 12.96, '#607882')
  for (let side of [-1, 1]) box(500.22, 7.91, 843 + side * 6.15, 0.19, 3.81, 0.19, '#c6d5db')
  u.push({
    x: 498,
    z: 843,
    w: 11,
    d: 14,
    a: 0,
    y: 7.3,
    lower: 0,
  })
  for (let m of [-1, 1])
    for (let _ = 0; _ < 3; _++)
      box(497 + _ * 1.7, 0.47, 843 + 23 * m, 1.7, 0.94, 23, _ === 0 ? '#c96c44' : '#619645')
  ;(box(412, 0.3, 843, 1.3, 0.6, 15, V),
    sign('I ♥ NJUPT', 412, 1.79, 843, 14, 3, '#fffef4', '#df674f', Q))
  facades.library()
  function dorm(m, _, b, E, F = 0, L = '#ffddbb') {
    let O = (Ne, Re) => rotated(_, b, Ne, Re, F)
    for (let [Ne, Re, Ue, Ie] of E) {
      let [qe, Le] = O(Re, Ue)
      building(qe, Le, Ie, 8.4, 18.8, 'dorm', F, L)
      C = 'detail'
      facades.dorm(qe, Le, Ie, F, Ne > 21 ? '#b28c7b' : '#cfb8a6')
      C = 'campus'
      for (let Se of [-1, 1]) {
        let [Ye, ct] = O(Re + Se * (Ie / 2 - 2), Ue - 1)
        box(Ye, 9.54, ct, 3.1, 19.08, 6.6, z, F)
      }
      if (Ie > 40)
        for (let Se of [-1, 1]) {
          let [Ye, ct] = O(Re + Se * Ie * 0.26, Ue + 0.4)
          ;(box(Ye, 9.52, ct, 3.55, 19.04, 8.85, '#d3cabb', F),
            box(Ye, 19.8, ct, 3.7, 1.3, 4.4, V, F))
        }
      for (let Se = 0; Se < 5; Se++) {
        let [Ye, ct] = O(Re, Ue + 4.25)
        ;(box(Ye, 0.78 + Se * 3.69, ct, Ie - 0.12, 0.22, 0.69, z, F),
          renderer.software || box(Ye, 1.69 + Se * 3.69, ct, Ie - 0.32, 0.095, 0.86, '#677984', F))
      }
    }
    for (let [, Ne, Re, Ue] of E) {
      let [Ie, qe] = O(Ne, Re + 4.56)
      ;(box(Ie, 1.76, qe, 3.32, 3.52, 1.2, te, F), box(Ie, 3.63, qe, 4.75, 0.33, 2.55, V, F))
      for (let s of [-1, 1]) {
        const [dx, dz] = O(Ne + s * 0.71, Re + 5.192)
        box(dx, 1.397, dz, 1.34, 2.795, 0.074, '#254559', F)
        const [hx, hz] = O(Ne + s * 0.165, Re + 5.272)
        box(hx, 1.376, hz, 0.079, 0.881, 0.118, '#beb980', F)
      }
      for (let Le of [-1, 1]) {
        let [Se, Ye] = O(Ne + Le * 1.92, Re + 5.21)
        box(Se, 1.75, Ye, 0.22, 3.5, 0.24, V, F)
      }
    }
    let [q, re, de, me] = E[0],
      [xe, we] = O(re, de + 5.03)
    if (m === '梅苑') {
      for (const [id, l, d, w] of E) {
        const [x, y] = O(l + 4.22, d + 4.84)
        box(x, 2.25, y, 3.83, 2.33, 0.26, '#e8e7de', F)
        sign('梅 苑', x, 2.6, y + 0.17, 3.35, 1.32, '#ad3027', null, F, 'serif')
        sign('学生公寓 ' + id + ' 栋', x, 1.7, y + 0.17, 3.31, 0.54, '#283b55', null, F)
      }
    }
    ;(sign(
      m,
      xe,
      15.93,
      we,
      8.9,
      3.29,
      m === '梅苑' ? '#ae342b' : '#fffdf3',
      m === '梅苑' ? '#f6f3ea' : '#87543e',
      F,
      'serif',
    ),
      sites.push([m, _, b, F, 45]))
  }
  function $(m, _, b, E) {
    return [
      [m, 0, b, _],
      [m + 1, E, b / 3, E * 1.43],
      [m + 2, -E, b / 3, E * 1.43],
      [m + 3, E, -b / 3, E * 1.43],
      [m + 4, -E, -b / 3, E * 1.43],
      [m + 5, 0, -b, _],
    ]
  }
  ;(dorm('梅苑', 616, 1016, $(1, 54, 26, 15), 0, '#d9dcdb'),
    dorm('兰苑', 613, 934, $(7, 59, 27, 16), 0, '#ffe9c9'),
    dorm(
      '竹苑',
      634,
      851,
      [
        [13, 0, 22, 26],
        [14, 0, 0, 26],
        [15, 0, -22, 26],
      ],
      0,
      '#ffdfad',
    ),
    dorm('菊苑', 619, 768, $(16, 56, 27, 15), 0, '#ffefd0'),
    dorm('桃苑', ...north(57, 142), $(22, 68, 25.5, 18), angle, '#ffd4a3'),
    dorm('李苑', ...north(135, 142), $(28, 40, 25.5, 11), angle, '#ffdfb5'),
    dorm('柳苑', ...north(136, 61), $(34, 43, 25.5, 12), angle, '#ffe4c7'),
    dorm('桂苑', ...north(137, -21), $(40, 46, 26, 12.5), angle, '#ffdfb8'),
    dorm(
      '荷苑南',
      ...north(55, -1),
      [
        [46, 0, 9, 72],
        [47, 0, -8, 72],
      ],
      angle,
      '#ffedcf',
    ),
    dorm(
      '荷苑北',
      ...north(52, -42),
      [
        [48, 0, 8.5, 77],
        [49, 0, -8.5, 77],
      ],
      angle,
      '#ffedcf',
    ))
  for (let m of [-169, -150, -119, -100])
    for (let _ = 0; _ < 3; _++) {
      let b = -361 + _ * 35
      building(...north(b, m), 29, 10, 20, 'dorm', angle, '#e7dac8')
      for (let E = -1; E <= 1; E++) {
        let [F, L] = north(b + E * 8, m - 5)
        box(F, 10, L, 4.3, 20, 2.6, V, angle)
      }
    }
  sites.push(['青教公寓', ...north(-321, -136), angle, 72])
  function dining(m, _, b, E, F, L, O) {
    building(_, b, E, F, 12.8, 'band', L, '#fff5d7')
    facades.dining(_, b, E, F, L, O)
    for (let de of [-1, 1]) {
      let [me, xe] = rotated(_, b, de * (E / 2 - 1), 0, L)
      box(me, 7, xe, 2, 14, F + 0.65, V, L)
    }
    for (let de = 0; de < 3; de++) box(_, 4.3 * (de + 1), b, E + 1.5, 0.54, F + 1.5, O, L)
    let [q, re] = rotated(_, b, -E / 2 - 0.42, 0, L)
    ;(box(q, 5.66, re, 4, 0.53, 16, O, L),
      sign(m, q - 0.05, 10, re, 14, 3.43, '#fffdf4', O, L - PI / 2, 'serif'),
      sites.push([m, _, b, L - PI / 2, 27]))
  }
  ;(dining('南一食堂', 615.4, 1077, 32, 25, 0, '#be7145'),
    dining('南二食堂', 594, 851, 26, 58, 0, '#a16f51'),
    dining('南三食堂', ...north(73, 61), 31, 57, angle, '#398e76'),
    building(620, 1092, 18, 7.5, 9, 'lab'))
  for (let m = 0; m < 2; m++) {
    let _ = m ? 582 : 574,
      b = m ? 1017 : 933,
      E = m ? 0.137 : 0
    building(_, b, 4, 56, 4.12, 'glass', E, z, 0, !1)
    for (let F = -4; F < 5; F++) {
      let [L, O] = rotated(_, b, -2.25, F * 6, E)
      box(L, 3.28, O, 1.39, 0.45, 5.8, ['#44918a', '#a15342', '#245d7c', '#e9c281'][(F + 4) % 4], E)
    }
  }
  box(599, 2.2, 821.68, 12, 4.4, 0.73, te)
  box(599, 4.6, 821, 13, 0.34, 2.5, z)
  sign('大学生邮局', 599, 3.1, 821.25, 10.6, 2.1, '#fff9da', '#15604d', PI)
  sites.push(['大学生邮局', 599, 822, PI, 19])
  for (const x of [587, 641]) building(x, 934, 4.1, 44, 4, 'glass', 0, z, 0, false)
  for (const x of [593, 639]) building(x, 1016, 3.8, 42, 4, 'glass', 0, z, 0, false)
  if ((sites.push(['梅兰西街', 573, 975, -PI / 2, 19]), !renderer.software))
    for (let [m, _, b, E, F] of [
      [...north(49, -132), 86, 54, angle],
      [700.7, 607.25, 48, 37, 0],
      [697.5, 672.25, 41.6, 92.5, 0],
      [...north(57, 197), 71, 15, angle],
    ]) {
      let L = fields.filter((re) =>
          inPlot(re.x, re.z, 0.01, {
            x: m,
            z: _,
            w: b,
            d: E,
            a: F,
          }),
        ),
        O = canvas(Math.round(b * 12), Math.round(E * 12))
      ;(O.scale(O.canvas.width / b, O.canvas.height / E),
        O.translate(b / 2, E / 2),
        O.rotate(F),
        O.translate(-m, -_),
        courtGrid(O, !1, L))
      let q = new Mesh(
        new PlaneGeometry(b, E),
        new MeshLambertMaterial({
          map: tex(O),
          alphaTest: 0.6,
        }),
      )
      ;((q.rotation.order = 'YXZ'),
        (q.rotation.y = F),
        (q.rotation.x = -PI / 2),
        q.position.set(m, 0.095, _),
        (q.receiveShadow = !0),
        group.add(q))
    }
  for (let m of fields.filter((_) => _.kind === 'tennis')) {
    let { x: _, z: b, w: E, d: F, a: L } = m
    for (let O of [-1, 1])
      for (let q of [!1, !0]) {
        let Re = function (Ue, Ie, qe, Le, Se) {
            let [Ye, ct] = rotated(_, b, re * 0.49 + (q ? Ue : 0), de * 0.49 + (q ? 0 : Ue), L)
            box(Ye, Ie, ct, qe, Le, 0.095, Se, L + (q ? 0 : PI / 2))
          },
          [re, de] = q ? [0, O * F] : [O * E, 0],
          [me, xe] = rotated(_, b, re, de, L)
        if (fields.some((Ue) => Ue.kind === 'tennis' && Math.hypot(Ue.x - me, Ue.z - xe) < 0.2))
          continue
        let we = q ? E : F,
          Ne = Math.ceil(we / 3.6)
        for (let Ue = 0; Ue <= Ne; Ue++) Re(we * (Ue / Ne - 0.5), 1.57, 0.115, 3.14, '#175566')
        for (let Ue of [0.18, 1.56, 3.08]) Re(0, Ue, we, 0.075, '#246158')
      }
  }
  for (let [m, _, b] of stadiums)
    for (let E of [-1, 1]) {
      let F = (L, O, q, re, de, me) => {
        let [xe, we] = rotated(m, _, L, E * (36 + O), b)
        box(xe, q, we, re, de, me, z, b)
      }
      for (let L of [-1, 1])
        (F(3.65 * L, 0, 1.22, 0.14, 2.44, 0.14), F(3.65 * L, 1, 0.07, 0.12, 0.14, 2))
      F(0, 0, 2.44, 7.45, 0.14, 0.14)
      for (let L = -8; L <= 8; L++) F(0.45 * L, 1.8, 1.05, 0.038, 2.1, 0.038)
      for (let L of [0.1, 0.8, 1.5, 2.1]) F(0, 1.8, L, 7.32, 0.04, 0.04)
    }
  for (let { kind: m, x: _, z: b, w: E, d: F, a: L } of fields)
    if (m === 'tennis') {
      ;(box(_, 0.5, b, E * 0.87, 0.96, 0.07, '#284763', L),
        box(_, 1.02, b, E * 0.9, 0.085, 0.09, z, L))
      for (let O of [-1, 1])
        box(_ + 0.43 * E * O * cos(L), 0.55, b - 0.43 * E * O * sin(L), 0.13, 1.1, 0.13, T, L)
    } else if (m === 'basket')
      for (let O of [-1, 1]) {
        let [q, re] = rotated(_, b, 0, O * F * 0.41, L),
          [de, me] = rotated(_, b, 0, O * F * 0.375, L)
        ;(box(q, 1.52, re, 0.19, 3.04, 0.19, '#267566', L),
          box(de, 3.08, me, 1.69, 1, 0.105, '#eaf6fb', L),
          box(
            de - 0.34 * O * sin(L),
            2.79,
            me - 0.34 * O * cos(L),
            0.52,
            0.092,
            0.53,
            '#bd4e36',
            L,
          ))
      }
  for (let m of [-1, 1]) {
    for (let E = 0; E < 12; E++) {
      let [F, L] = rotated(...trackN, m * (31 + E), 0)
      box(F, E * 0.35, L, 1.07, 0.71 * E + 0.58, 62, E % 3 ? '#8299b5' : '#efefed', angle)
    }
    if (m === -1)
      for (let E = -32; E <= 32; E += 2) {
        let [F, L] = rotated(...trackN, -37, E),
          O = 15.6 - 0.005 * E * E
        if ((box(F, O, L, 15.7, 1.36, 2.15, '#b8c4c9', angle), E % 8 === 0)) {
          let [q, re] = rotated(...trackN, -42, E)
          box(q, O / 2, re, 0.58, O, 0.58, T, angle)
        }
      }
    for (let E of [-1, 1]) {
      let [F, L] = rotated(...trackN, m * 29, E * 43)
      ;(cyl(F, 11, L, 0.32, 22, T, 6), box(F, 22, L, 5, 2, 0.8, z, angle))
    }
    let [_, b] = rotated(...trackN, m * 38, 0)
    ;(u.push({
      x: _,
      z: b,
      w: 15,
      d: 66,
      y: m < 0 ? 16.6 : 8.6,
      lower: 0,
      a: angle,
    }),
      map.save(),
      map.translate(_, b),
      map.rotate(-angle),
      rect(map, 0, 0, 13, 64, '#8195ac'),
      map.restore())
  }
  function hall(m, _, b, E, F, L = 'lab', O = z) {
    building(...north(m, _), b, E, F, L, angle, O)
  }
  function wallTitle(m, _, b, E, F, L = angle) {
    let [O, q] = north(_, b)
    sign(m, O, E, q, F, 3.1, '#fff5d2', '#23517a', L, 'serif')
  }
  ;(hall(-128, -29, 58, 42, 18, 'glass', '#bcd6ea'), hall(-46, -29, 49, 35, 13, 'band'))
  for (let [m, _, b, E] of [
    [-128, 58, 19, 46],
    [-46, 49, 14, 39],
  ]) {
    if (m !== -128)
      for (let F = -10; F <= 10; F++) {
        let [L, O] = north(m + (F * _) / 21, -29)
        box(L, b + 2.2 - F * F * 0.02, O, _ / 21 + 0.1, 0.98, E, '#e5ebec', angle)
      }
    for (let F = -9; F <= 9; F++) {
      let [L, O] = north(m + (F * _) / 20, -29)
      box(L, b / 2, O, 0.47, b, E - 2.4, '#ebeff2', angle)
    }
  }
  ;(wallTitle('体 育 馆', -128, -7.8, 14.3, 16),
    wallTitle('训 练 馆', -46, -11.3, 10, 14),
    sites.push(
      ['体育馆', ...north(-128, -29), angle, 36],
      ['训练馆', ...north(-46, -29), angle, 28],
    ),
    hall(-73, 54, 48, 23, 19, 'band'),
    hall(-41, 54, 19, 24, 16, 'glass'),
    hall(-31, 73, 39, 14, 13, 'tower'),
    hall(-21, 53, 9, 18, 16),
    hall(-66, 40, 54, 8, 17, 'glass'))
  for (let m = 0; m < 9; m++) {
    let [_, b] = north(-66, 35.7 - m * 0.45)
    box(_, 0.15 * (9 - m), b, 25, 0.3 * (9 - m), 0.47, V, angle)
  }
  // 体育馆西端面朝草坪，保留正门文字和现有球场。
  u.push({ x: 373.073, z: 456.385, w: 60.2, d: 42.5, y: 20.64, a: angle, lower: 0 })
  for (const [x, y, z, r, t, c, a] of rings)
    emit(new TorusGeometry(r, t, 7, 40).toNonIndexed(), x, y, z, 1, 1, 1, c, a)
  facades.sports()
  facades.theatre()
  ;(hall(-41, 102, 46, 18, 13, 'band'),
    wallTitle('大学生事务中心', -41, 111.13, 10.6, 20),
    sites.push(
      ['青春剧场', ...north(-66, 36), angle + PI, 19, [37, 19]],
      ['事务中心', ...north(-41, 102), angle, 24],
    ))
  hall(-74, 101, 18, 16, 12.9, 'band', '#f0e8db')
  wallTitle('门诊部', -74, 109.28, 9.1, 10)
  sites.push(['门诊部', ...north(-74, 101), angle, 20])
  // 50–55 栋两排朝向一致，长条阳台面向院内。
  for (let row = 0; row < 2; row++)
    for (let col = 0; col < 3; col++) {
      const a = -350 + col * 40,
        b = -54 + row * 30,
        num = 50 + row * 3 + col
      hall(a, b, 34, 13, 16, 'dorm', '#f4f0e5')
      for (const side of [-1, 1]) hall(a + side * 14.5, b + 7, 5, 3, 16, 'band')
      for (let k = 1; k < 6; k++) localBox(a, k * 3.12, b + 6.87, 28, 0.23, 1.4, V)
      wallTitle(num + '栋', a, b + 7.74, 12.8, 7)
    }
  sites.push(['樱苑', ...north(-310, -39), angle, 62])
  for (let m of [-188, -156]) {
    let [_, b] = north(m, -178)
    ;(building(_, b, 10, 8, 4, 'glass', angle), box(_, 5, b, 13, 0.5, 10, z, angle))
  }
  ;(hall(126, 196, 21, 8, 6, 'band'),
    hall(120, 230, 17, 8, 6, 'lab'),
    wallTitle('中国邮政', 120, 234.09, 4.47, 13))
  function gate(m, _, b, E) {
    for (let F of [-1, 1]) {
      let [L, O] = rotated(_, b, F * 12.6, 0, E)
      ;(building(L, O, 6, 6, 3.6, 'glass', E, z, 0, !1), box(L, 4.1, O, 8, 0.61, 8, V, E))
    }
    sites.push([m, _, b, E, 28])
  }
  ;(gate('东门', ...north(146, 215), angle + PI / 2), gate('西门', 289, 849, -PI / 2))
  function institute(m, _, b, E, F, L = 19, O = angle) {
    building(_, b, E, F, L, 'lab', O)
    facades.institute(m, _, b, E, F, L, O)
    let [q, re] = rotated(_, b, 0, F / 2 + 0.15, O)
    ;(sign(
      m,
      q + 0.84 * sin(O),
      L - 2.05,
      re + 0.84 * cos(O),
      Math.min(17, 0.78 * E),
      2.53,
      '#174373',
      z,
      O,
      'serif',
    ),
      sites.push([m, _, b, O, E * 0.49]))
  }
  institute('计算机学科楼', 301, 642, 38, 13, 22)
  building(315, 628, 22, 11, 16, 'glass', 1.22)
  institute('中兴报告厅', 311, 609, 24, 15, 11, -1.09)
  institute('文科楼', 372, 606, 43, 12, 19)
  building(364, 590, 46, 11, 19, 'lab', angle)
  building(351, 605, 20, 10, 19, 'tower', angle - PI / 2)
  institute('集成电路学院', 298, 687, 41, 13, 19)
  institute('工程训练中心', 348, 662, 31, 12, 13)
  institute('自动化学科楼', 310, 718, 46, 13)
  institute('地生学科楼', 355, 696, 25, 12)
  institute('光电学科楼', 347, 746, 44, 14, 20, 0)
  building(316, 751, 22, 12, 18, 'lab', angle)
  function localBox(m, _, b, E, F, L, O, q = north, re = angle) {
    let [de, me] = q(m, b)
    box(de, _, me, E, F, L, O, re)
  }
  // 梧桐苑北侧长排，南侧围合折翼。位置来自卫星图，层高沿用原模型。
  function wing(a, b, w, turn = 0) {
    const [x, y] = north(a, b),
      r = angle + turn
    building(x, y, w, 12, 17.5, 'dorm', r, '#f1eee7', 0, false)
    if (a === -343 || a === -346) {
      const [X, Z] = rotated(x, y, 0, 9.91, r)
      sign('梧 桐 苑', X, 3.76, Z, 5.3, 0.91, '#fff9dc', '#815d43', r)
    }
  }
  for (const a of [-346, -308, -270]) wing(a, 10, 36)
  wing(-343, 38, 38)
  wing(-342, 65, 38)
  wing(-310, 51, 38, 0.76)
  wing(-285, 37, 22)
  for (const j of [-327, -289]) hall(j, 10, 4, 8, 14, 'glass')
  wallTitle('梧桐苑', -346, 17.65, 12.2, 10)
  sites.push(['梧桐苑', ...north(-311, 34), angle + 0.1, 60, [102, 72]])
  // 第四食堂沿学海路，南端附楼随道路转折。
  dining('第四食堂', 225, 678, 27, 40, angle, '#ad7954')
  building(233, 703, 21, 12, 9.4, 'band', angle, '#f4e9d2')
  for (let q = -2; q <= 2; q++) {
    const [x, y] = rotated(225, 678, q * 4.48, 0, angle)
    box(x, 13.66, y, 3.68, 0.37, 31, '#d6dee0', angle)
  }
  // 四翼独立占地，中央露天庭院保留可通行空间。
  {
    const frame = (x, y) => rotated(350, 553, x, y, angle)
    for (const [x, y, w, d, H] of [
      [0, -14.5, 40, 10, 16],
      [0, 15, 40, 9, 13],
      [-15, 0.5, 10, 20, 16],
      [15, 0.5, 10, 20, 14],
    ]) {
      building(...frame(x, y), w, d, H, 'band', angle, '#eeeae1', 0, false)
    }
    const [x, y] = frame(0, -21.42)
    sign('柔性电子全国重点实验室', x, 12.38, y, 19.7, 2.32, '#fff6df', '#294963', angle + PI)
    for (const i of [map, groundCanvas]) {
      i.save()
      i.translate(350, 553)
      i.rotate(-angle)
      rect(i, 0, 0, 15, 14, '#79a768')
      rect(i, 0, 0, 2, 14, '#e3d7c4')
      i.restore()
    }
    for (const [l, v, w, d, y, lower] of [
      [-15, 0.5, 8.62, 18.7, 18.82, 16],
      [15, 4.79, 6.75, 8.23, 16.7, 14],
      [0, -22, 15.55, 4.68, 4.88, 4.26],
    ]) {
      const [x, z] = frame(l, v)
      u.push({ x, z, w, d, a: angle, y, lower })
    }
    sites.push(['柔性电子大楼', 350, 553, angle + PI, 36, [62, 42]])
  }
  for (const part of details) {
    C = part[2] > 1160 || Math.max(part[3], part[4], part[5]) > 9 ? 'campus' : 'detail'
    box(...part)
  }
  C = 'campus'
  zhanyou({ box, emit, cyl, ico, ball, group, canvas, tex, blocks: u, map, ground: groundCanvas })
  C = 'detail'
  // 留出入口到路边的铺装与通行空间
  const entries = [
    [...rotated(350, 553, 0, -24.55), angle, 15.5, 10.2],
    [616, 1049, 0, 9, 6],
    [...north(-343, 49), angle, 12, 6],
    [...north(-346, 21), angle, 12, 6],
  ]
  for (const [x, y, a, w, d] of entries) {
    groundCanvas.save()
    groundCanvas.translate(x, y)
    groundCanvas.rotate(-a)
    rect(groundCanvas, 0, 0, w, d, '#c6c2b9')
    for (let j = -1; j <= 1; j++) rect(groundCanvas, j * w * 0.31, 0, 0.23, d, '#aaa69f')
    for (let j = -2; j <= 2; j++) rect(groundCanvas, 0, j * d * 0.18, w, 0.09, '#aba99f')
    groundCanvas.restore()
  }
  const firstPlanter = u.length
  gardens({ emit, ico, geo, box, cyl, sign, blocks: u, roadGap, materials })
  // 花带用模型中的种植区包络面承重，叶片不单独阻挡角色。
  for (const p of u.slice(firstPlanter))
    if (p.planter) surfaces.add(p.x, p.z, p.w, p.d, p.a, 0, p.y)
  ;(flush(), (C = 'city'))
  let ge = ['#cbd5db', '#bdcbd5', '#e0dfd5', '#b6ced9', '#e0e4e1', '#aebfc5']
  for (let m = 0; m < 680; m++) {
    let _ = rnd(-740, 1600),
      b = rnd(-490, 1990)
    if (_ > 27 && _ < 780 && b > 125 && b < 1380) continue
    let E = rnd(11, 39),
      F = rnd(15, 28),
      L = rnd(12, 69)
    roadGap(_, b, 30) < Math.hypot(E, F) / 2 + 1 ||
      (b < 100 && _ > 240 && _ < 740 && (L *= 0.62),
      emit(geo, _, L / 2, b, E, L, F, pick(ge), 0, 'tower', Math.round(E / 3), Math.round(L / 3.6)),
      box(_, L + 1, b, E * 0.6, 3, F * 0.7, pick(ge)),
      m % 3 === 0 && box(_, L - 0.3, b, E + 0.45, 0.74, F + 0.45, '#dbe1e2'))
  }
  flush(!0, !1)
  for (let m = 0; m < 3; m++) {
    let E = function (L, O) {
        let q = (L * tau) / 220,
          re = 925 + m * 339 + (0.27 * sin(7 * q + m) + 0.05 * cos(q * 35)) * 420 + O * 260,
          de =
            64 +
            m * 61 +
            sin(q * 7 + m * 3) * 32 +
            sin(q * 15 + m) * 27 +
            sin(q * 41 + m) * 19 +
            sin(q * 66) * 9
        _.push(480 + sin(q) * re, [-8, de * 0.65, de, -10][O], 740 - cos(q) * (re + 230))
        let me = tint(['#7aa5b9', '#6898a6', '#427391', '#6284a7'][O])
        b.push(me.r, me.g, me.b)
      },
      _ = [],
      b = []
    for (let L = 0; L < 220; L++)
      for (let O = 0; O < 3; O++)
        (E(L, O), E(L + 1, O), E(L, O + 1), E(L + 1, O), E(L + 1, O + 1), E(L, O + 1))
    let F = new BufferGeometry()
    ;(F.setAttribute('position', new Float32BufferAttribute(_, 3)),
      F.setAttribute('color', new Float32BufferAttribute(b, 3)),
      F.computeVertexNormals(),
      scene.add(
        new Mesh(
          F,
          new MeshLambertMaterial({
            side: DoubleSide,
            vertexColors: !0,
          }),
        ),
      ))
  }
  function hills(m, _) {
    let b = ((m - 470) / 86) ** 2 + ((_ - 672) / 97) ** 2,
      E = ((m - 527 - 3 * sin(_ * 0.029)) / 29) ** 2 + ((_ - 1009) / 92) ** 2,
      F = Math.max(
        0,
        (1 - b) * (54 + 4 * sin(m * 0.09) + 3 * cos(_ * 0.11)),
        (1 - E) * (14 + 2 * sin(_ * 0.12)),
      )
    return F > 0
      ? F *
          Math.min(1, Math.max(0, (courtDistance(m, _) - 4) / 43)) *
          Math.max(0, Math.min(1, (roadGap(m, _) - 4) / 10))
      : 0
  }
  for (let [m, _, b, E] of [
    [463, 672, 200, 215],
    [528, 995, 86, 224],
  ]) {
    let F = new PlaneGeometry(b, E, 48, 64)
    F.rotateX(-PI * 0.5)
    let L = F.attributes.position
    for (let q = 0; q < L.count; q++) L.setY(q, hills(m + L.getX(q), _ + L.getZ(q)) - 0.4)
    surfaces.terrain(m, _, b, E, F)
    F.computeVertexNormals()
    let O = new Mesh(
      F,
      new MeshLambertMaterial({
        color: '#609c50',
      }),
    )
    ;(O.position.set(m, 0, _), (O.receiveShadow = !0), (O.castShadow = !0), group.add(O), d.push(O))
  }
  C = 'tree'
  const plants = planting({ emit, ico, materials })
  let Te = [
    [
      '#436f49',
      '#637d3f',
      '#395f4a',
      '#78944f',
      '#55783c',
      '#507854',
      '#4a7250',
      '#849a49',
      '#6e914a',
    ],
    ['#ecc2bd', '#d79098', '#e5a2aa', '#f5d2c7'],
    ['#eec555', '#ed9e45', '#ffcd58', '#f3a54a'],
  ]
  function Ce(m, _, b) {
    return sin(_ + b * 4) > 0.33 ? '#8fa45f' : sin(_ - b) > 0.36 ? '#669456' : m
  }
  // 行道树复用锥形树干和斜分枝，林区内部保留较低面数。
  const trunkGeo = new CylinderGeometry(0.019, 0.036, 0.57, 7, 1, true).toNonIndexed()
  const forkGeo = new CylinderGeometry(0.006, 0.017, 0.3, 5, 1, true).rotateZ(-0.73).toNonIndexed()
  const core = new IcosahedronGeometry(1, 0)
  core.setAttribute('normal', core.attributes.position.clone())
  const branchCard = new PlaneGeometry().rotateX(-0.27).toNonIndexed()
  const flowering = []
  const theatreCourt = { x: north(-66, 12)[0], z: north(-66, 12)[1], w: 44, d: 40, a: angle }
  function tree(m, _, b = rnd(5.5, 11), E = 0, F = 1, lawnTree = false) {
    let L = hills(m, _),
      O = b * rnd(0.29, 0.44),
      q = rnd(0, 6.28),
      re = pick(Te[E])
    if (F !== 3 && Math.hypot(m - 350, _ - 553) < 15) return
    if (
      (_ > 1118 && _ < 1260 && Math.abs(m - 480) < 11.7) ||
      (Math.abs(_ - 1234) < 6 && Math.abs(Math.abs(m - 480) - 26) < 8)
    )
      return
    if (_ > 1105 && m > 488 && m < 636)
      for (let xe of [lake, qs]) {
        let we = !1
        for (let Ne = 0, Re = xe.length - 1; Ne < xe.length; Re = Ne++) {
          let [Ue, Ie] = xe[Ne],
            [qe, Le] = xe[Re],
            Se = qe - Ue,
            Ye = Le - Ie,
            ct = Math.max(0, Math.min(1, ((m - Ue) * Se + (_ - Ie) * Ye) / (Se * Se + Ye * Ye)))
          if (Math.hypot(m - Ue - Se * ct, _ - Ie - Ye * ct) < O * 0.64 + 1.12) return
          Ie > _ != Le > _ && m < ((qe - Ue) * (_ - Ie)) / (Le - Ie) + Ue && (we = !we)
        }
        if (we) return
      }
    let de = O * (F ? 1.43 : 1)
    if (courtDistance(m, _) < de + 0.6) return
    if (m > 485 && m < 503 && Math.abs(_ - 843) < 10 + de) return
    if (inPlot(m, _, de, theatreCourt)) return
    if (Math.abs(m - 480) < 18 + de && _ > 1254 && _ < 1283 + de) return
    if (
      entries.some(
        ([x, y, a, w, d]) =>
          Math.abs((m - x) * cos(a) - (_ - y) * sin(a)) < w / 2 + de &&
          Math.abs((m - x) * sin(a) + (_ - y) * cos(a)) < d / 2 + de,
      )
    )
      return
    if (
      roadGap(m, _, de + 1) < de + 0.32 ||
      (m - 463) ** 2 + (_ - 673) ** 2 < (8 + de) ** 2 ||
      (m - 532) ** 2 + (_ - 925) ** 2 < (7 + de) ** 2 ||
      plots.some((xe) => !(lawnTree && xe === mainLawn) && inPlot(m, _, de + 0.4, xe)) ||
      u.some((xe) => inPlot(m, _, de + 0.45, xe))
    )
      return
    if (F && E === 1 && _ > 900 && _ < 1230) flowering.push([m, _, b + L, O])
    let me = (m >> 4) * 256 + (_ >> 4)
    if (!canopy.has(me)) canopy.set(me, [])
    canopy.get(me).push([m, _, L + b, O, de])
    surfaces.cylinder(m, L + b * 0.33, _, Math.max(0.15,b * 0.028), b * 0.66)
    if (F > 0) {
      C = 'treeDetail'
      if (F === 2 || (!L && roadGap(m, _, 6) < 5.6)) {
        emit(trunkGeo, m, L + 0.285 * b, _, b, b, b, '#735846', q)
        for (let j = 0; j < 3; j++) {
          const a = q + j * 2.094
          emit(
            forkGeo,
            m + 0.099 * b * cos(a),
            L + b * (0.394 + 0.028 * j),
            _ - 0.099 * b * sin(a),
            b,
            b,
            b,
            '#624938',
            a,
          )
        }
      } else box(m, L + b * 0.29, _, b * 0.061, b * 0.58, b * 0.061, '#705642', q)
      if (!L) {
        treeShadow(groundCanvas, m, _, O)
        ellipse(groundCanvas, m, _, O * 0.33, O * 0.33, '#12231b3a')
      }
    }
    C = 'tree'
    if (!F) box(m, L + b * 0.18, _, b * 0.062, b * 0.38, b * 0.062, '#715d49', q)
    const fine = F && m > 103 && m < 740 && _ > 235 && _ < 1295
    const radius = fine ? O * 0.65 : O
    emit(
      core,
      m,
      L + b * 0.651,
      _,
      radius,
      b * (fine ? 0.273 : 0.42),
      radius * 0.97,
      re,
      q,
      'flat',
      1,
      1,
      0.34,
    )
    if (fine) {
      // Retain a foliage silhouette when small detail batches are culled.
      for (let k = 0; k < 3; k++) {
        const a = q + (k * PI) / 3
        emit(branchCard, m, L + b * 0.672, _, O * 2.48, b * 0.91, 1, re, a, 'crown')
      }
    }
    C = 'treeDetail'
    if (fine && F === 2 && L < 0.1 && roadGap(m, _, 4) > 2.2) plants.verge(m, L, _, O)
    for (let xe = 0; xe < (F === 2 ? 4 : F * 2); xe++) {
      let we = q + 2.24 * xe,
        Ne = rnd(0.49, 0.81) * O
      const h = L + b * rnd(0.45, 0.84),
        stretch = rnd(0.9, 1.26),
        col = xe % 2 ? pick(Te[E]) : re
      const x = m + cos(we) * O * 0.61,
        z = _ + sin(we) * O * 0.61
      if (fine)
        emit(branchCard, x, h, z, Ne * 2.12, Ne * 2.15 * stretch, 1, col, PI / 2 - we, 'crown')
      else
        emit(
          core,
          x,
          h,
          z,
          Ne * 0.61,
          Ne * 0.69 * stretch,
          Ne * 0.61,
          col,
          q + xe,
          'flat',
          1,
          1,
          0.28,
        )
    }
    if (fine) {
      let xe = E !== 0,
        we = xe ? re : Ce(re, m, _)
      for (let Ne = 0; Ne < 3; Ne++) {
        let Re = q + Ne * 2.0944
        emit(
          Y,
          m + O * 0.68 * cos(Re),
          L + b * (0.68 + 0.048 * sin(Re * 4)),
          _ + O * 0.68 * sin(Re),
          O * 1.85,
          b * 0.72,
          1,
          we,
          PI / 2 - Re,
          'crown',
        )
      }
      if (
        (emit(Z, m, L + 0.938 * b, _, 2.38 * O, 2.32 * O, 1, xe ? re : '#94af68', q, 'crown'),
        F === 2)
      )
        for (let Ne = 0; Ne < 3; Ne++) {
          let Re = q + 0.72 + Ne * 2.094
          emit(
            Y,
            m + O * 0.68 * cos(Re),
            L + b * 0.86,
            _ + O * 0.68 * sin(Re),
            O * 1.58,
            b * 0.51,
            1,
            xe ? re : '#97ae62',
            PI / 2 - Re,
            'crown',
          )
        }
    }
    !renderer.software && walls.get('flat')?.pos.length > 37e4 && flush(!0)
  }
  for (let m of [-1, 1])
    for (let _ = 0; _ < 37; _++) {
      let b = 914 + _ * 8.5,
        E = 480 + (1190 - b) / 84 + m * 16.4
      b < 925 ||
        b > 1164 ||
        (tree(E, b, rnd(7.6, 8.7), _ % 6 < 3 ? 1 : 0, 2),
        m < 0 && _ % 3 === 0 && tree(E - 3, b + 3, 6.3, 1, 2))
    }
  for (let m of [-1, 1])
    for (let _ = 0; _ < 13; _++)
      (tree(480 + m * (34 + _ * 6), 1229 + rnd(-2, 2), rnd(6, 11), _ % 4 < 2 ? 1 : 0, 2),
        tree(480 + m * (25 + _ * 6), 1250 + rnd(-2, 2), rnd(6, 11), _ % 4 === 0 ? 1 : 0, 2))
  function grove(m, _, b, E, F, L = 10, O = 1, q = 0.05) {
    for (let re = 0; re < F; re++) {
      let de = rnd(0, tau),
        me = Math.sqrt(rnd())
      tree(
        m + b * cos(de) * me,
        _ + E * sin(de) * me,
        rnd(0.6, 1.3) * L,
        rnd() < q ? 1 : rnd() < 0.055 ? 2 : 0,
        O,
      )
    }
  }
  ;(grove(462, 670, 90, 98, 620, 10),
    grove(527, 1015, 30, 85, 245, 10, 1, 0.025),
    grove(528, 1107, 32, 7, 18, 8, 2, 0.45),
    grove(392, 1181, 25, 21, 24, 9, 2, 0.38),
    grove(412, 1271, 39, 16, 32, 9, 2, 0.14),
    grove(564, 1233, 37, 7, 16, 7, 2, 0.28),
    grove(591, 1192, 13, 5, 13, 6, 2, 0.35),
    grove(319, 1046, 16, 179, 220, 12),
    grove(670, 1145, 41, 46, 80),
    grove(195, 590, 57, 78, 105),
    grove(391, 455, 30, 23, 21),
    grove(369, 541, 22, 19, 17),
    grove(545, 567, 28, 18, 26),
    grove(519, 216, 32, 13, 24),
    grove(269, 432, 24, 28, 22))
  for (let m of [941, 981, 1052, 1110, 1154])
    for (let _ = 352; _ < 462; _ += 8) tree(_, m, rnd(5, 9), _ > 436 ? 1 : 0, 1)
  for (let m of [392, 423]) for (let _ = 942; _ < 1184; _ += 12) tree(m, _, 7, 0)
  for (let m = 345; m < 655; m += 10)
    (m < 470 || m > 494) &&
      Math.abs(m - 526) > 11 &&
      tree(m, 909, rnd(6, 9), m > 561 && m < 615 ? 1 : 0)
  for (let m = 498; m < 559; m += 7) Math.abs(m - 526) > 9 && tree(m, 885, 6, 1, 2)
  for (let { points: m, width: _ } of roads.slice(1, 26))
    for (let b = 1; b < m.length; b++) {
      let [E, F] = m[b - 1],
        L = m[b][0] - E,
        O = m[b][1] - F,
        q = Math.hypot(L, O)
      for (let re of [-1, 1])
        for (let de = 8; de < q - 5; de += 11) {
          let me = (_ / 2 + 5.4) * re,
            xe = E + (L * de + O * me) / q,
            we = F + (O * de - L * me) / q
          tree(xe, we, rnd(5.6, 9.2), rnd() > 0.91 ? 1 : 0)
        }
    }
  for (let i = 0; i < 4; i++)
    for (let j = -4; j <= 4; j++) {
      tree(
        ...plazaXY(j * 5.4 + 1.7 * sin(i * 5 + j), -27.5 - i * 4.7),
        5.2 + 1.4 * cos(j * 2.8 + i),
        0,
        1,
      )
    }
  // 按广场边线留出步行空间，补种早樱。
  for (const side of [-1, 1])
    for (let k = 0; k < 7; k++) tree(...plazaXY(side * 26.3, -19 + 6.6 * k), 6.1, 1, 2)
  flush(!0)
  for (let m = 0; m < 3e3; m++) {
    let _ = rnd(-330, 1120),
      b = rnd(-150, 1680)
    ;(_ > 66 && _ < 743 && b > 206 && b < 1313) || tree(_, b, rnd(10, 24), 0, 0)
  }
  ;(grove(238, 997, 65, 185, 310, 15, 0),
    grove(223, 787, 86, 120, 110, 13, 1),
    grove(699, 965, 39, 176, 240, 11, 0),
    grove(228, 690, 48, 132, 82, 10, 1),
    grove(349, 1282, 60, 8, 38, 10, 2, 0.48),
    grove(540, 1271, 35, 8, 25, 9, 2, 0.45))
  for (let [m, _] of [
    [393, 814],
    [448, 811],
    [394, 864],
    [428, 869],
    [443, 853],
  ]) {
    let b = 5.3
    tree(m, _, b * 1.7, 0, 2, true)
  }
  for (let m = 0; m < 18; m++) tree(361 + m * 7, 1231, rnd(6, 11), m % 5 === 2 ? 1 : 0, 2)
  for (let m = 0; m < 26; m++)
    tree(567 + m * 4, 1227 - m * 0.55, rnd(6, 11), m % 4 === 1 ? 1 : 0, 2)
  for (let m of [-168, -123, -100, -81])
    for (let _ of [-254, -247, -235, -229, -213, -207, -195, -189])
      tree(...north(_, m), 4.6, _ === -207 || _ === -247 ? 2 : 0)
  for (let m of [-232, -225, -198, -191]) tree(...north(m, -66), 7, 0)
  for (const k of [-1, 1])
    tree(...rotated(350, 553, k * 5, k * 1.65), k < 0 ? 5.5 : 4.7, k < 0 ? 0 : 1, 3)
  for (let m of [-29, -23, -17, 4, 10, 16, 22, 28]) tree(...rotated(350, 553, m, -22), 6.7, 0)
  for (let [m, _] of Fc)
    for (let b = 0; b < 24; b++) {
      let E = (b * tau) / 24
      ;(emit(
        ico,
        m + cos(E) * 5.82,
        0.48,
        _ + sin(E) * 5.82,
        1.13,
        0.76,
        1.08,
        b % 3 ? '#568848' : '#7ca855',
      ),
        emit(
          ico,
          m + cos(E) * 6.91,
          0.48,
          _ + sin(E) * 6.91,
          0.8,
          0.42,
          0.72,
          b % 2 ? '#fb9979' : '#ffd570',
        ))
    }
  // Only on grass verges. Keep clear of all field reservations and entrances.
  C = 'detail'
  for (const [x, z, w, d] of [
    [434, 1274, 47, 12],
    [528, 1277, 39, 8],
    [407, 875, 111, 4],
    [456, 854, 4, 35],
    [317, 1074, 17, 191],
    [541, 1103, 56, 8],
    [608, 977, 14, 130],
  ]) {
    for (let j = 0; j < Math.ceil(w * d * 0.108); j++) {
      const m = x + w * 0.48 * sin(154.23 * j + x),
        n = z + d * 0.48 * cos(71.436 * j + z)
      if (
        roadGap(m, n, 4) < 2 ||
        inPlot(m, n, 1.8, theatreCourt) ||
        plots.some((k) => k !== mainLawn && inPlot(m, n, 1.8, k)) ||
        u.some((k) => inPlot(m, n, 1.8, k)) ||
        hills(m, n) > 0.03
      )
        continue
      plants.verge(m, 0, n, 0.55 + 0.4 * cos(j))
    }
  }
  for (let m of [lake, qs]) {
    let _ = new Path()
    shoreline(_, m)
    let b = _.getSpacedPoints(112),
      lastPost = -1
    for (let E = 1; E < b.length; E++) {
      let F = b[E - 1],
        L = b[E],
        O = (F.x + L.x) / 2,
        q = (F.y + L.y) / 2
      if (
        roadGap(O, q) < 1.6 ||
        u.some((de) => inPlot(O, q, 1.6, de)) ||
        Math.hypot(O - 516, q - 1186) < 18
      )
        continue
      let re = Math.atan2(F.y - L.y, L.x - F.x)
      C = 'detail'
      plants.shore(O, q, re, E)
      const len = F.distanceTo(L)
      box(O, 0.26, q, len + 0.04, 0.57, 0.82, '#c7bca8', re)
      box(O, 0.59, q, len - 0.04, 0.17, 0.98, '#efe5cc', re)
      if (E % 16 < 9) {
        for (const j of [E - 1, E]) {
          if (lastPost === j) continue
          lastPost = j
          box(b[j].x, 1.19, b[j].y, 0.14, 1.13, 0.14, '#614f43', re)
          box(b[j].x, 1.78, b[j].y, 0.18, 0.065, 0.18, '#947451', re)
        }
        for (const h of [1.15, 1.65]) box(O, h, q, len + 0.035, 0.09, 0.095, '#755a43', re)
      }
    }
  }
  C = 'tree'
  for (let [m, _] of [
    [463, 673],
    [532, 925],
  ]) {
    let b = hills(m, _) + 1
    cyl(m, b, _, 6, 2, V, 8)
    for (let E = 0; E < 8; E++)
      cyl(m + cos((E * PI) / 4) * 4, b + 3.2, _ + sin((E * PI) / 4) * 4, 0.3, 6, '#bd4535', 6)
    ;(cyl(m, b + 7, _, 1.9, 3, '#323e5b', 8, 7.7),
      cyl(m, b + 9.7, _, 0.2, 3, '#4c5262', 8, 3.8),
      cyl(m, b + 11.6, _, 0.22, 0.95, '#fbd574', 6))
  }
  flush(!0)
  let Ae = {
      value: 0,
    },
    Ge = {
      value: 0,
    },
    ut = {
      value: 0,
    },
    linearPass = {
      value: 0,
    },
    swimLod = {
      value: 0,
    },
    watermat = new ShaderMaterial({
      side: DoubleSide,
      uniforms: {
        time: Ae,
        sunset: Ge,
        frost: ut,
        linearPass: linearPass,
        swimLod: swimLod,
        mirror: {
          value: null,
        },
        viewProj: {
          value: new Matrix4(),
        },
        reflecting: {
          value: 0,
        },
      },
      vertexShader: `varying vec3 p;
 void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform float time,sunset,reflecting,frost,linearPass,swimLod;
 uniform mat4 viewProj;
 uniform sampler2D mirror;
 varying vec3 p;
 float hash(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.545);}
 float noise(vec2 v){vec2 a=floor(v),b=fract(v);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
 void main(){
 vec3 d=normalize(cameraPosition-p);vec2 v=p.xz*vec2(.72,2.91);
 float f=pow(1.-abs(d.y),2.);
 if(swimLod>.5){
  float n0=noise(v+vec2(time*.5,time*1.5));
  vec3 c0=mix(vec3(.026,.34,.436),vec3(.13,.61,.632),n0);
  c0=mix(c0,vec3(.52,.83,.94),f);
  c0=mix(c0,vec3(.22,.31,.51)+f*vec3(.63,.31,.21),sunset);
  c0=mix(c0,vec3(.50,.70,.82),frost*.24);
  c0+=((n0-.5)*.095+smoothstep(.77,.97,n0)*.48)*(1.-smoothstep(90.,310.,distance(p,cameraPosition)));
  gl_FragColor=vec4(mix(c0,pow(max(c0,vec3(.0001)),vec3(2.2)),linearPass),1.);
  return;
 }
 float n=noise(v+vec2(time*.5,time*1.5))*.67+noise(v*.55-time)*.33;
 float broad=noise(p.xz*.082+vec2(time*.018,-time*.032));
 vec3 c=mix(vec3(.095,.285,.295),vec3(.214,.48,.482),broad);
 c=mix(c,vec3(.55,.759,.846),f);
 c=mix(c,vec3(.22,.31,.51)+f*vec3(.63,.31,.21),sunset);
 vec4 q=viewProj*vec4(p,1.);
 vec2 uv=q.xy/q.w*.5+.5+vec2(n-.5,noise(v*.54-time)-.5)*vec2(.009,.031);
 float edge=smoothstep(.0,.04,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
 vec3 reflection=pow(max(texture2D(mirror,clamp(uv,.001,.999)).rgb,vec3(0.)),vec3(.45455));
 c=mix(c,reflection,edge*reflecting*(.22+.67*sqrt(f)));
 c=mix(c,vec3(.50,.70,.82),frost*.24);
 vec3 lightDir=normalize(mix(vec3(-.59,.734,.346),vec3(-.85,.19,.43),sunset));
 vec3 normal=normalize(vec3(.085*(broad-.5),1.,.21*(n-.5)));
 float glint=pow(max(dot(reflect(-d,normal),lightDir),0.),52.);
 float detail=noise(v*vec2(2.,3.)+vec2(-.34,.75)*time);
 float ripple=n+.22*(detail-.5);
 c+=((ripple-.5)*.095+smoothstep(.77,.97,ripple)*.58)*(1.-smoothstep(90.,310.,distance(p,cameraPosition)));
 c+=vec3(1.,.76,.44)*sunset*.54*smoothstep(.48,.92,ripple)*pow(max(dot(reflect(-d,normal),lightDir),0.),7.);
 c+=mix(vec3(.99,.99,.87),vec3(1.,.64,.33),sunset)*glint*(.42+n);
 gl_FragColor=vec4(mix(c,pow(max(c,vec3(.0001)),vec3(2.2)),linearPass),1.);}`,
    }),
    He = new Group()
  group.add(He)
  for (let m of [lake, qs]) {
    let _ = new Shape()
    shoreline(_, m)
    let b = new ShapeGeometry(_)
    b.rotateX(PI / 2)
    let E = new Mesh(b, watermat)
    ;((E.position.y = 0.165), He.add(E))
  }
  // 水下湖底：近岸浅、湖心深的格网水盆，潜到水下后能看到斜坡与深色湖底。
  let lakeBed = null
  {
    const pos = [],
      col = [],
      shallow = new Color('#8ca98f'),
      deep = new Color('#0b3145'),
      c = new Color(),
      step = 2.2
    const vert = (x, z, d) => {
      pos.push(x, waterLevel - d + 0.035, z)
      c.copy(shallow).lerp(deep, Math.min(1, d / waterMaxDepth))
      col.push(c.r, c.g, c.b)
    }
    for (const poly of [lake, qs]) {
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
      for (const [x, z] of poly) {
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        z0 = Math.min(z0, z)
        z1 = Math.max(z1, z)
      }
      for (let z = z0; z < z1; z += step)
        for (let x = x0; x < x1; x += step) {
          const a = waterDepth(x, z),
            b = waterDepth(x + step, z),
            d = waterDepth(x, z + step),
            e = waterDepth(x + step, z + step)
          if (a < 0.16 || b < 0.16 || d < 0.16 || e < 0.16) continue
          vert(x, z, a)
          vert(x, z + step, d)
          vert(x + step, z, b)
          vert(x + step, z, b)
          vert(x, z + step, d)
          vert(x + step, z + step, e)
        }
    }
    const bed = new BufferGeometry()
    bed.setAttribute('position', new Float32BufferAttribute(pos, 3))
    bed.setAttribute('color', new Float32BufferAttribute(col, 3))
    bed.computeVertexNormals()
    lakeBed = new Mesh(bed, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }))
    lakeBed.visible = false
    group.add(lakeBed)
  }
  let reflectionTarget = new WebGLRenderTarget(mobile ? 384 : 640, mobile ? 256 : 384)
  reflectionTarget.texture.colorSpace = SRGBColorSpace
  let mirrorCam = new PerspectiveCamera(),
    un = new Vector3()
  watermat.uniforms.mirror.value = reflectionTarget.texture
  let zt = -1
  function setSwim(value) {
    const on = value ? 1 : 0
    if (swimLod.value === on) return
    swimLod.value = on
    if (lakeBed) lakeBed.visible = !!on
    if (on) {
      watermat.uniforms.reflecting.value = 0
      zt = -1
    }
  }
  function reflect(m) {
    if (renderer.software) return
    let _ = m.position
    if (swimLod.value > 0.5 || Math.hypot(_.x - 555, _.z - 1170) > 340) {
      watermat.uniforms.reflecting.value = 0
      return
    }
    Ae.value - zt < (mobile ? 0.12 : 0.069) ||
      ((zt = Ae.value),
      (watermat.uniforms.reflecting.value = 1),
      mirrorCam.copy(m),
      (mirrorCam.position.y = 0.33 - _.y),
      m.getWorldDirection(un),
      (un.y *= -1),
      mirrorCam.up.set(0, 1, 0).applyQuaternion(m.quaternion),
      (mirrorCam.up.y *= -1),
      mirrorCam.lookAt(un.add(mirrorCam.position)),
      mirrorCam.updateMatrixWorld(),
      watermat.uniforms.viewProj.value.multiplyMatrices(
        mirrorCam.projectionMatrix,
        mirrorCam.matrixWorldInverse,
      ),
      (He.visible = !1),
      (disk.visible = !1),
      (grass.visible = !1),
      renderer.setRenderTarget(reflectionTarget),
      renderer.render(scene, mirrorCam),
      renderer.setRenderTarget(null),
      (He.visible = disk.visible = grass.visible = !0))
  }
  let Vi = await cloudTexture()
  Vi.wrapS = RepeatWrapping
  let ce = new Mesh(
    new SphereGeometry(3300, 48, 24),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: !1,
      uniforms: {
        time: Ae,
        sunset: Ge,
        frost: ut,
        linearPass: linearPass,
        cloud: {
          value: Vi,
        },
      },
      vertexShader: `varying vec3 dir;
  void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
      fragmentShader: `varying vec3 dir;uniform sampler2D cloud;uniform float time,sunset,frost,linearPass;
  void main(){
   vec3 d=normalize(dir);float h=max(0.,d.y);float a=atan(d.x,-d.z)/6.2831853;
   vec3 v=texture2D(cloud,vec2(a+.455+time*.00042,asin(h)/1.570796)).rgb;
   vec3 c=mix(vec3(.853,.912,.951),vec3(.169,.484,.795),1.-exp(-h*4.25));
   c=mix(c,vec3(.103,.338,.684),smoothstep(.29,1.,h)*.61);
   vec3 evening=mix(vec3(1.,.743,.536),vec3(.755,.43,.606),smoothstep(.0,.29,h));
   evening=mix(evening,vec3(.088,.154,.447),smoothstep(.07,.77,h));
   c=mix(c,evening,sunset);
   c+=v.b*.127;
   float l=v.r/max(.01,v.g);
   vec3 clouds=mix(mix(vec3(.70,.84,.98),vec3(1.055,1.05,1.),l),mix(vec3(.53,.42,.64),vec3(1.22,.80,.54),l),sunset);
   c=mix(c,clouds,v.g*smoothstep(.012,.112,h));
   vec3 sun=normalize(mix(vec3(-.59,.734,.346),vec3(-.85,.19,.43),sunset));float r=distance(d,sun);
   c+=vec3(1.,.72,.34)*exp(-r*6.2)*(.34+sunset*.35);
   c=mix(c,vec3(.795,.855,.934),frost*(.26-.10*sunset));
   c=mix(c,vec3(1.,.985,.864),1.-smoothstep(.025,.028,r));
   gl_FragColor=vec4(mix(c,pow(max(c,vec3(.0001)),vec3(2.2)),linearPass),1.);
  }`,
    }),
  )
  ;((ce.frustumCulled = !1), (ce.renderOrder = -100), scene.add(ce))
  let sun = new DirectionalLight('#fff3d9', 2.1)
  ;(sun.position.set(-245, 860, 1140),
    sun.target.position.set(443, 0, 735),
    (sun.castShadow = !0),
    Object.assign(sun.shadow.camera, {
      left: -760,
      right: 760,
      top: 767,
      bottom: -767,
      near: 15,
      far: 2200,
    }),
    sun.shadow.camera.updateProjectionMatrix(),
    sun.shadow.mapSize.setScalar(mobile ? 2048 : 4096),
    (sun.shadow.bias = -21e-5),
    (sun.shadow.normalBias = 0.19),
    (sun.shadow.radius = 1.2))
  let hemisphere = new HemisphereLight('#f3fbff', '#cddef8', 1.94)
  ;(scene.add(sun, sun.target, hemisphere),
    (scene.background = new Color('#ceefff')),
    (scene.fog = new FogExp2('#caeaff', 0.00114)))
  const closeLawn = renderer.software ? lawnDetail(group, canvas, groundCanvas) : null
  const outerTurf = grass.material.map
  if (!renderer.software)
    finishSurfaces({ disk, materials, turf: groundCtx.turf, time: Ae, frost: ut })
  else {
    const uv = grass.geometry.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 79, uv.getY(i) * 79)
  }
  let St = ['#ffefd7', '#e3f0ff', '#aeb9c8', '#d4e4ee'].map((m) => new Color(m)),
    ca = ['#ff9558', '#c3c0ff', '#8094ca', '#f8ae97'].map((m) => new Color(m)),
    ha = disk.material.map,
    ua = new Color(14477301),
    xr = null,
    kn = !1,
    Gn = null,
    Hn = new Map(),
    fs = []
  group.traverse((m) => {
    if (!renderer.software || !m.isMesh || m.material !== materials.flat) return
    let _ = m.geometry.attributes.position.array,
      b = []
    for (let E = 0; E < _.length; E += 3)
      _[E] < 406 ||
        _[E] > 548 ||
        _[E + 2] < 575 ||
        _[E + 2] > 770 ||
        _[E + 1] < 6 ||
        m.geometry.attributes.color.array[E + 1] <= m.geometry.attributes.color.array[E] ||
        b.push(E, _[E], _[E + 2])
    b.length && fs.push([m.geometry.attributes.position, new Float32Array(b)])
  })
  function season(m) {
    if (m !== kn) {
      if (((kn = m), (ut.value = m ? 1 : 0), (scene.userData.winter = m), m && !xr)) {
        let _ = canvas(1536, 2048)
        _.drawImage(groundCtx.canvas, 0, 0, 1536, 2048)
        let b = _.getImageData(0, 0, 1536, 2048),
          E = b.data
        for (let F = 0; F < E.length; F += 4) {
          let L = E[F],
            O = E[F + 1],
            q = E[F + 2]
          if (O > L + 8 && O > q + 10) {
            let re = Math.max(0.32, Math.min(1, O / 188)) * (0.96 + 0.04 * sin(F * 7))
            ;((E[F] = 194 * re), (E[F + 1] = 211 * re), (E[F + 2] = 227 * re))
          } else
            L > 170 &&
              O > 160 &&
              q > 130 &&
              ((E[F] = 0.78 * L + 36), (E[F + 1] = 0.78 * O + 43), (E[F + 2] = 0.78 * q + 53))
        }
        ;(_.putImageData(b, 0, 0), (xr = tex(_)))
      }
      ;(m && !Gn && (Gn = foliageTexture(canvas, !0)),
        (materials.crown.map = m ? Gn : leaves),
        materials.roof.color.set(m ? '#ffffff' : '#f7fafa'),
        (disk.material.map = m ? xr : ha),
        grass.material.color.set(m ? '#d8e8f3' : '#e4efd9'))
      if (closeLawn) closeLawn.visible = !m
      granite.color.set(m ? '#ebf4ff' : '#ffffff')
      grass.material.map = m ? null : outerTurf
      grass.material.needsUpdate = true
      for (let _ of d) _.material.color.set(m ? '#cbdfea' : '#587d47')
      ;(group.traverse((_) => {
        if (
          _.material === materials.sedge ||
          _.material === materials.lotus ||
          _.material === materials.bloom
        ) {
          _.visible = !m
          return
        }
        if (!_.isMesh || (_.material !== materials.flat && _.material !== materials.crown)) return
        let b = _.geometry.attributes.color,
          E = b.array,
          F = _.geometry.attributes.normal.array
        if (!m) {
          Hn.has(b) && (E.set(Hn.get(b)), (b.needsUpdate = !0))
          return
        }
        Hn.set(b, E.slice())
        for (let L = 0; L < E.length; L += 3) {
          let O = E[L + 1] > E[L] * 1.1 && E[L + 1] > E[L + 2] * 1.08,
            q =
              _.material === materials.crown
                ? clamp01(0.34 + 0.46 * F[L + 1])
                : clamp01(O ? 0.22 + 0.58 * F[L + 1] : (F[L + 1] - 0.72) * 2.65)
          if (!q) continue
          let re = 0.72 + 0.21 * F[L + 1]
          ;((E[L] += (0.78 * re - E[L]) * q),
            (E[L + 1] += (0.92 * re - E[L + 1]) * q),
            (E[L + 2] += (re - E[L + 2]) * q))
        }
        b.needsUpdate = !0
      }),
        m || Hn.clear())
    }
  }
  function clamp01(m) {
    return Math.min(1, Math.max(0, m))
  }
  let gs = -1
  function breeze(m, _, b) {
    if (!(m - gs < 0.07 || Math.hypot(_ - 470, b - 672) > 270)) {
      gs = m
      for (let [E, F] of fs) {
        for (let L = 0; L < F.length; L += 3) {
          let O = F[L],
            q = F[L + 1],
            re = F[L + 2]
          E.array[O] =
            q + 0.24 * sin(m * 2.2 + q * 0.11 + re * 0.082) + 0.08 * sin(m * 3.7 + re * 0.22)
        }
        E.needsUpdate = !0
      }
    }
  }
  function surface(m, _, b) {
    let E = !1,
      F = !1
    if (m > 491 && m < 630 && _ > 1108 && _ < 1270)
      for (let O of [lake, qs]) {
        let q = !1
        for (let re = 0, de = O.length - 1; re < O.length; de = re++) {
          let [me, xe] = O[re],
            [we, Ne] = O[de]
          xe > _ != Ne > _ && m < ((we - me) * (_ - xe)) / (Ne - xe) + me && (q = !q)
        }
        q && (E = !0)
      }
    if (!E && b < 82)
      for (let O = -1; O <= 1; O++)
        for (let q = -1; q <= 1; q++) {
          let re = canopy.get(((m >> 4) + O) * 256 + (_ >> 4) + q)
          re &&
            re.some(
              ([de, me, xe, we]) =>
                b > xe - 1 && b < xe + 7.4 && (de - m) ** 2 + (me - _) ** 2 < (we + 2.6) ** 2,
            ) &&
            (F = !0)
        }
    let L = !1
    if (b < 27 && !E) {
      let O = !1,
        q = !1
      for (let re of dn.get(vs(m, _)) || N) {
        if (re.y <= b || re.lower) continue
        let de = m - re.x,
          me = _ - re.z,
          xe = de * re.co - me * re.si,
          we = de * re.si + me * re.co
        Math.abs(xe) < re.w / 2 + 12 &&
          Math.abs(we) < re.d / 2 + 5 &&
          (xe < 0 ? (O = !0) : (q = !0))
      }
      L = O && q
    }
    return {
      water: E,
      leaves: F,
      alley: L,
      bridge: b < 13 && Math.abs(m - 484) < 16 && Math.abs(_ - 1186) < 5.6,
    }
  }
  function atmosphere(m, _) {
    ;((Ae.value = m), (Ge.value = _))
    for (let E of litFacades) E.emissiveIntensity = Math.max(_ * _ * 0.82, kn ? 0.24 : 0)
    ;((materials.lamp.emissiveIntensity = Math.max(_ * 2.2, kn ? 0.72 : 0)),
      [sun.color, hemisphere.color, hemisphere.groundColor, scene.fog.color].forEach((E, F) =>
        E.copy(St[F]).lerp(ca[F], _),
      ),
      (hemisphere.intensity = 1.59 - _ * 0.48),
      (sun.intensity = 2.41 - _ * 0.3),
      (scene.fog.density = kn ? 0.0013 : 0.00155))
    if (kn) {
      scene.fog.color.lerp(ua, 0.34)
      hemisphere.intensity *= 0.91
      sun.intensity *= 0.82
    }
  }
  let dn = new Map(),
    vs = (m, _) => Math.floor(m / 32) * 512 + Math.floor(_ / 32)
  for (let m of u) {
    let _ = Math.cos(m.a),
      b = Math.sin(m.a),
      E = m.w / 2 + 1.61,
      F = m.d / 2 + 1.61,
      L = Math.abs(_) * E + Math.abs(b) * F,
      O = Math.abs(_) * F + Math.abs(b) * E
    for (let q = Math.floor((m.x - L - 16) / 32); q <= Math.floor((m.x + L + 16) / 32); q++)
      for (let re = Math.floor((m.z - O - 16) / 32); re <= Math.floor((m.z + O + 16) / 32); re++) {
        let de = q * 512 + re
        ;(dn.has(de) || dn.set(de, []),
          dn.get(de).push({
            ...m,
            co: _,
            si: b,
          }))
      }
  }
  let N = []
  function floor(m, _, b, E = !1, walking = false) {
    let F = hills(m, _)
    if (_ < 630)
      for (let L of fields) L.kind === 'tennis' && inPlot(m, _, 1.4, L) && (F = Math.max(F, 3.25))
    for (let L = -1; L <= 1; L++)
      for (let O = -1; O <= 1; O++) {
        let q = canopy.get(((m >> 4) + L) * 256 + (_ >> 4) + O)
        if (q)
          for (let re of q) {
            if (re[2] < F || (E && re[2] < b - 6)) continue
            let de = (m - re[0]) ** 2 + (_ - re[1]) ** 2,
              me = walking ? 0.74 : re[3] + 1.1
            de < me * me && (F = Math.max(F, re[2] - (0.65 * de) / me))
          }
      }
    for (let L of dn.get(vs(m, _)) || N) {
      let O = m - L.x,
        q = _ - L.z,
        re = L.co,
        de = L.si,
        me = E ? 0.5 : 1.6
      Math.abs(O * re - q * de) < L.w / 2 + me &&
        Math.abs(O * de + q * re) < L.d / 2 + me &&
        (!L.lower || b > L.lower - 2) &&
        (F = Math.max(F, L.y))
    }
    return (
      (Math.hypot(m - 532, _ - 925) < 8 || Math.hypot(m - 463, _ - 673) < 8) && (F += 13),
      Math.hypot(m - 516, _ - 1186) < 17 && (F = Math.max(28.1, F)),
      Math.abs(m - 480) < 18 && Math.abs(_ - 1259) < 2 && (F = Math.max(5.5, F)),
      F
    )
  }
  return {
    map: map.canvas,
    sites: sites,
    floor: floor,
    surfaces,
    atmosphere: atmosphere,
    reflect: reflect,
    linearPass: linearPass,
    flowering,
    stadiums: stadiums,
    dorms: dorms,
    season: season,
    surface: surface,
    breeze: breeze,
    water: {
      level: waterLevel,
      maxDepth: waterMaxDepth,
      depth: waterDepth,
    },
    setSwim: setSwim,
  }
}
async function cloudTexture() {
  try {
    return await Promise.race([
      new TextureLoader().loadAsync('./assets/clouds.webp'),
      new Promise((i, e) => setTimeout(() => e(Error('sky')), 3200)),
    ])
  } catch {
    let i = canvas(512, 128)
    ;((i.fillStyle = '#000'), i.fillRect(0, 0, 512, 128))
    for (let e = 0; e < 58; e++) {
      ;(i.save(), i.translate((e * 137) % 512, 74 + 19 * sin(e * 3.75)), i.scale(1, 0.36))
      let t = i.createRadialGradient(0, 0, 0, 0, 0, 28)
      ;(t.addColorStop(0, 'rgba(160,195,20,.52)'),
        t.addColorStop(1, 'rgba(0,0,0,0)'),
        (i.fillStyle = t),
        i.fillRect(-28, -28, 56, 56),
        i.restore())
    }
    return new CanvasTexture(i.canvas)
  }
}
