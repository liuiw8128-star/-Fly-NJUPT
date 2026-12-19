import * as T from '../vendor/three.js'

const PI = Math.PI
const Y_AXIS = new T.Vector3(0, 1, 0)

// 把许多辆停着的车压成一个 InstancedMesh。近处少数仍用 people.js 的精细车模，
// 其余 800 辆用这套同一轮廓的轻量单车：只画顶点色 × 实例色，不占角色顶点批次。
export function createParkedBikeInstances(bikes) {
  const positions = [],
    colors = []
  const add = (geometry, shade = 1, matrix = null) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    if (matrix) g.applyMatrix4(matrix)
    const p = g.attributes.position.array
    for (let i = 0; i < p.length; i++) positions.push(p[i])
    for (let i = 0; i < p.length; i += 3) colors.push(shade, shade, shade)
    g.dispose()
  }
  const box = (w, h, d, x, y, z, shade = 1, rx = 0) => {
    const g = new T.BoxGeometry(w, h, d).toNonIndexed()
    if (rx) g.rotateX(rx)
    g.translate(x, y, z)
    add(g, shade)
  }
  const tube = (ax, ay, az, bx, by, bz, radius, shade = 1) => {
    const from = new T.Vector3(ax, ay, az),
      to = new T.Vector3(bx, by, bz),
      middle = new T.Vector3().addVectors(from, to).multiplyScalar(0.5),
      dir = new T.Vector3().subVectors(to, from),
      len = dir.length()
    dir.normalize()
    const g = new T.CylinderGeometry(radius, radius, len, 4, 1, true)
    const m = new T.Matrix4().compose(
      middle,
      new T.Quaternion().setFromUnitVectors(Y_AXIS, dir),
      new T.Vector3(1, 1, 1),
    )
    add(g, shade, m)
  }

  // 车轮：轮圈和辐条跟车架同色，只是深浅有别。
  for (const z of [-0.585, 0.585]) {
    const wheel = new T.TorusGeometry(0.342, 0.04, 3, 10).rotateY(PI / 2)
    wheel.translate(0, 0.38, z)
    add(wheel, 0.34)
    for (const angle of [0, PI / 2]) {
      const spoke = new T.BoxGeometry(0.018, 0.61, 0.018).toNonIndexed()
      spoke.rotateX(angle)
      spoke.translate(0, 0.38, z)
      add(spoke, 0.9)
    }
    const hub = new T.CylinderGeometry(0.065, 0.065, 0.11, 6)
    hub.rotateZ(PI / 2)
    hub.translate(0, 0.38, z)
    add(hub, 0.6)
  }

  // 车架、前叉、后叉、车把立管。
  tube(0, 0.38, 0, 0, 0.88, 0.46, 0.055)
  tube(0, 0.38, 0, 0, 0.955, -0.17, 0.055)
  tube(0, 0.87, -0.14, 0, 0.89, 0.45, 0.048)
  tube(0, 0.89, 0.45, 0, 1.25, 0.42, 0.047, 0.82)
  for (const side of [-1, 1]) {
    tube(side * 0.045, 0.38, 0, side * 0.058, 0.38, -0.585, 0.025, 0.95)
    tube(side * 0.048, 0.88, -0.15, side * 0.058, 0.38, -0.585, 0.026, 0.95)
    tube(side * 0.052, 0.38, 0.585, side * 0.035, 0.88, 0.45, 0.026, 0.95)
  }
  box(0.63, 0.045, 0.045, 0, 1.25, 0.42, 0.8)
  for (const side of [-1, 1]) box(0.11, 0.058, 0.058, side * 0.28, 1.25, 0.42, 0.2)
  box(0.24, 0.08, 0.35, 0, 0.977, -0.17, 0.2)
  // 车筐。
  box(0.46, 0.26, 0.29, 0, 1.185, 0.635, 1)

  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.computeBoundingSphere()
  const mesh = new T.InstancedMesh(
    geometry,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
    bikes.length,
  )
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled = false
  mesh.name = 'parked-qingju-bikes'
  const cyan = new T.Color(0x14d0b4),
    orange = new T.Color(0xff7a1f)
  for (let i = 0; i < bikes.length; i++) mesh.setColorAt(i, bikes[i].paint ? orange : cyan)
  mesh.instanceColor.needsUpdate = true
  mesh.userData.bikeCount = bikes.length
  mesh.userData.verticesPerBike = geometry.attributes.position.count

  const dummy = new T.Object3D()
  function sync(detailed) {
    for (let i = 0; i < bikes.length; i++) {
      const bike = bikes[i]
      const hide = bike.taken || detailed.has(bike)
      dummy.position.set(bike.x, bike.y || 0, bike.z)
      dummy.rotation.set(0, bike.a, 0)
      dummy.scale.setScalar(hide ? 0 : 1)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }

  return { mesh, sync }
}
