import {
  Group,
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  DoubleSide,
  CanvasTexture,
  SRGBColorSpace,
  ShaderMaterial,
  BufferAttribute,
  Vector3,
} from '../vendor/three.js'
import { canvas } from './campus.js'
export { glider }
var { sin: fd, cos: Sm } = Math
function glider(scene) {
  let plane = new Group(),
    panels = []
  scene.add(plane)
  let n = [0, 0, -3.5],
    r = [0, -1.02, 1.52]
  function triangle(d, u, f = null, g = null) {
    let y = new BufferGeometry()
    ;(y.setAttribute('position', new Float32BufferAttribute(d.flat(), 3)),
      g && y.setAttribute('uv', new Float32BufferAttribute(g, 2)))
    let p = new Mesh(
      y,
      new MeshBasicMaterial({
        color: u,
        map: f,
        side: DoubleSide,
      }),
    )
    ;(plane.add(p), f && panels.push(p))
  }
  for (let d of [-1, 1]) {
    let u = [d * 0.29, 0.06, 1.2],
      f = [d * 3.47, 0.35, 2.22],
      g = [d * 3.34, 0.49, 2.28],
      y = [d * 2.16, 0.26, 2.04],
      p = canvas(1024, 1024),
      M = p.createLinearGradient(0, 0, 906, 390)
    // The UV triangle runs from the nose to the root and out to the wingtip.
    M.addColorStop(0, '#7399d4')
    M.addColorStop(0.13, '#d2edff')
    M.addColorStop(0.32, '#ffffff')
    M.addColorStop(1, '#e6f5ff')
    p.fillStyle = M
    p.fillRect(0, 0, 1024, 1024)
    function stripe(c, ...xy) {
      p.beginPath()
      for (let i = 0; i < xy.length; i += 2) p.lineTo(xy[i], xy[i + 1])
      p.closePath()
      p.fillStyle = c
      p.fill()
    }
    const ink = '#092865',
      blue = '#0854e2',
      ice = '#39e9ff',
      gold = '#ffb21c'
    stripe(ink, 0, 0, 1024, 1024, 0, 1024, 0, 972, 722, 891)
    stripe(blue, 0, 0, 855, 919, 412, 939, 708, 886)
    stripe(ice, 0, 0, 960, 987, 843, 938)
    stripe('#ffffff', 200, 983, 649, 935, 524, 956)
    stripe(ice, 0, 997, 633, 989, 494, 1010, 0, 1011)
    stripe(gold, 0, 935, 361, 909, 0, 970)
    stripe(ink, 0, 0, 98, 653, 58, 878, 0, 917)
    stripe(blue, 0, 0, 48, 659, 0, 883)
    stripe(ice, 0, 140, 13, 620, 0, 766)
    for (let i = 0; i < 3; i++) {
      const b = 688 + i * 52
      stripe(i === 2 ? gold : '#fff', b, 972, b + 32, 972, b + 59, 1012, b + 27, 1012)
    }
    p.save()
    p.translate(375, 795)
    p.rotate(-0.065)
    p.scale(d, 1)
    p.fillStyle = ink
    p.textAlign = 'center'
    p.font = d > 0 ? 'italic 900 121px Arial' : 'italic 900 145px Arial'
    p.fillText(d > 0 ? 'NJUPT' : '1942', 0, 17, 471)
    p.fillStyle = blue
    p.fillRect(-169, 45, 338, 12)
    p.restore()
    // Turned-up tips, valley fold and narrow lit crease.
    const tip = [d * 3.61, 0.99, 2.55],
      crease = [d * 2.52, 0.28, 1.39]
    triangle([crease, f, tip], ink)
    triangle([crease, tip, [d * 3.59, 1.065, 2.57]], ice)
    triangle([n, u, [d * 0.38, 0.175, 1.29]], d > 0 ? '#196af3' : '#1255cf')
    triangle([n, [d * 0.38, 0.175, 1.29], [d * 0.405, 0.165, 1.31]], '#71f6ff')
    let x = new CanvasTexture(p.canvas)
    ;((x.colorSpace = SRGBColorSpace),
      (x.anisotropy = 8),
      triangle([n, u, f], 16777215, x, [0, 1, 0, 0, 1, 0]),
      triangle([n, f, g], d > 0 ? '#0d69e4' : '#459dff'),
      triangle([n, r, u], d > 0 ? '#3d94ef' : '#163d91'),
      triangle([r, u, [d * 0.66, -0.18, 1.39]], d > 0 ? '#508adb' : '#225ba7'))
  }
  let a = new ShaderMaterial({
      transparent: !0,
      depthWrite: !1,
      side: DoubleSide,
      uniforms: {
        rush: { value: 0 },
        power: {
          value: 1,
        },
      },
      vertexShader:
        'attribute float alpha;varying float v;varying float across;void main(){v=alpha;across=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying float v;varying float across;uniform float power,rush;void main(){float r=abs(across*2.-1.);float core=1.-smoothstep(.02,.28,r);vec3 c=mix(vec3(.65,.88,1.),vec3(.01,.84,1.),rush);gl_FragColor=vec4(mix(c,vec3(1.),core),v*power*(1.-smoothstep(.15,1.,r)));}',
    }),
    o = [],
    l = [-1, 1].map((d) => {
      let u = new BufferGeometry(),
        f = 54,
        g = new BufferAttribute(new Float32Array(f * 6), 3),
        y = [],
        p = []
      u.setAttribute('position', g)
      for (let P = 0; P < f; P++) {
        let C = (1 - P / f) ** 1.6
        ;(y.push(C, C), P && p.push(P * 2 - 2, P * 2 - 1, P * 2, P * 2, P * 2 - 1, P * 2 + 1))
      }
      u.setAttribute(
        'uv',
        new Float32BufferAttribute(Array.from({ length: f }, () => [0, 0, 1, 0]).flat(), 2),
      )
      ;(u.setIndex(p), u.setAttribute('alpha', new Float32BufferAttribute(y, 1)))
      let M = new Mesh(u, a)
      ;((M.frustumCulled = !1), scene.add(M), o.push(M))
      let v = [],
        x = !1
      function A(P, C, I, k) {
        if (((M.visible = plane.visible && C > 0.4), C <= 0.4)) {
          x = !0
          return
        }
        let w = new Vector3(d * 3.58, 1.02, 2.54).applyMatrix4(plane.matrixWorld)
        if (I || !v.length || x) {
          ;((x = !1), (v = []))
          let se = new Vector3(d * 0.085, -0.047, 0.42).applyQuaternion(plane.quaternion)
          for (let U = 0; U < f; U++) v.push(w.clone().addScaledVector(se, U))
        } else if (C > 0.3) {
          let se = v[0],
            U = w.distanceTo(se)
          if (U > 0.29) {
            let J = Math.min(f, Math.ceil(U / (0.31 + 0.2 * k)))
            for (let Y = 1; Y <= J; Y++) v.unshift(se.clone().lerp(w, Y / J))
            v.length = f
          }
        }
        let H = new Vector3(1, 0.22 * d, 0).applyQuaternion(plane.quaternion)
        for (let se = 0; se < f; se++) {
          let U = se / (f - 1),
            J = se === 0 ? w : v[se],
            Y = (0.056 + 0.14 * k + U * 0.12) * (1 + Math.min(1, C / 45))
          ;(g.setXYZ(se * 2, J.x - H.x * Y, J.y - H.y * Y, J.z - H.z * Y),
            g.setXYZ(se * 2 + 1, J.x + H.x * Y, J.y + H.y * Y, J.z + H.z * Y))
        }
        g.needsUpdate = !0
      }
      return A
    }),
    c = []
  for (let d = 0; d < 27; d++) {
    let u = Math.floor(d / 9),
      f = d % 9,
      g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(72), 3))
    let y = new Mesh(
      g,
      new MeshBasicMaterial({
        color: u === 0 ? '#364e69' : '#fdfcfa',
        side: DoubleSide,
      }),
    )
    ;(scene.add(y), c.push([y, u, f]))
  }
  function h(d, u, f, g, y = 0, p = 0) {
    let M = plane.rotation.y,
      v = plane.rotation.z
    ;(panels.forEach((x, A) => {
      let P = 0.85 + (A ? 1 : -1) * (0.082 * Sm(M) + 0.14 * fd(v)) + 0.04 * fd(M + v)
      x.material.color.setRGB(P * (1 + 0.09 * p), P * (1 - 0.23 * p), P * (1 - 0.38 * p) + 0.045)
    }),
      plane.updateMatrixWorld(),
      (a.uniforms.rush.value = y),
      (a.uniforms.power.value = Math.min(0.43, f / 55) + y * 0.54))
    for (let x of l) x(u, f, g, y)
    for (let [x, A, P] of c) {
      let C = d * 0.075 + 2 * A + P * 0.021,
        I = x.geometry.attributes.position
      ;(x.position.set(
        [434, 530, 432][A] + Math.sin(C) * (96 + P * 3.8),
        [65, 31, 104][A] + Math.sin(P * 4.21) * 5 + Math.sin(d * 0.5 + P) * 2,
        [1048, 1070, 614][A] + Math.cos(C) * (73 + P * 3.4),
      ),
        (x.rotation.y = -C + Math.PI * 0.5))
      let k = 0.18 + Math.sin(d * 4.5 + P) * 0.3
      for (let w of [-1, 1]) {
        let H = [0, 0, -0.16],
          se = [w * 0.82, 0.41, 0],
          U = [w * 1.75, k, 0.33],
          J = [w * 0.81, 0.41, 0.25],
          Y = [0, 0, 0.32]
        I.array.set([H, se, J, H, J, Y, se, J, U, Y, J, U].flat(), w > 0 ? 36 : 0)
      }
      I.needsUpdate = !0
    }
  }
  return {
    plane: plane,
    tick: h,
    hideTrails() {
      for (let d of o) d.visible = !1
    },
  }
}
