import fs from 'node:fs'
import {
  Object3D,
  AnimationClip,
  AnimationMixer,
  VectorKeyframeTrack,
  QuaternionKeyframeTrack,
  Vector3,
  Quaternion,
} from '../vendor/three.js'
export function source(file) {
  const d = fs.readFileSync(file),
    end = d.readUInt32LE(12) + 20
  const { nodes, animations, accessors, bufferViews } = JSON.parse(d.toString('utf8', 20, end))
  const base = new Object3D(),
    map = {}
  const objects = nodes.map((n, i) => {
    const o = new Object3D()
    o.name = 'node' + i
    if (n.rotation) o.quaternion.fromArray(n.rotation)
    if (n.translation) o.position.fromArray(n.translation)
    if (n.scale) o.scale.fromArray(n.scale)
    map[n.name] = o
    return o
  })
  nodes.forEach((n, i) => n.children?.forEach((c) => objects[i].add(objects[c])))
  objects.forEach((o) => {
    if (!o.parent) base.add(o)
  })
  const arr = (i) => {
    const a = accessors[i],
      view = bufferViews[a.bufferView]
    if (a.componentType !== 5126 || view.byteStride) throw Error(a.type)
    return new Float32Array(
      d.buffer,
      d.byteOffset + end + 8 + (a.byteOffset || 0) + (view.byteOffset || 0),
      a.count * { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type],
    )
  }
  const mixer = new AnimationMixer(base)
  function clip(name) {
    const a = animations.find((a) => a.name === name)
    const tracks = a.channels.map(({ sampler, target: { node, path } }) => {
      const { input, output, interpolation } = a.samplers[sampler]
      if (interpolation !== 'LINEAR') throw Error(interpolation)
      const C = path === 'rotation' ? QuaternionKeyframeTrack : VectorKeyframeTrack
      return new C(
        'node' +
          node +
          '.' +
          { rotation: 'quaternion', translation: 'position', scale: 'scale' }[path],
        arr(input),
        arr(output),
      )
    })
    mixer.stopAllAction()
    const c = new AnimationClip(name, -1, tracks),
      action = mixer.clipAction(c)
    action.clampWhenFinished = true
    action.loop = 2200
    action.play()
    function sample(t) {
      action.reset()
      mixer.setTime(t * c.duration)
      base.updateMatrixWorld(true)
    }
    sample(0)
    return { sample, duration: c.duration }
  }
  return {
    clip,
    pos: (name) => new Vector3().setFromMatrixPosition(map[name].matrixWorld),
    quat: (name) => map[name].getWorldQuaternion(new Quaternion()),
    map,
  }
}

// node tools/bake-motions.mjs UAL1_Standard.glb Knight.glb
// 仅导出骨骼运动，保留校园人物自己的比例和外观。
import { Matrix4 } from '../vendor/three.js'
const [ual, kay] = process.argv.slice(2)
const result = {}
function bake(file, small, names) {
  const { pos, quat, clip } = source(file)
  const legs = small ? 'upperleg.' : 'thigh_',
    shins = small ? 'lowerleg.' : 'calf_',
    feet = small ? 'foot.' : 'foot_'
  const arms = small ? 'upperarm.' : 'upperarm_',
    fore = small ? 'lowerarm.' : 'lowerarm_',
    wrists = small ? 'wrist.' : 'hand_'
  const head = small ? 'head' : 'Head',
    hips = small ? 'hips' : 'pelvis',
    neck = small ? 'head' : 'neck_01'
  clip(small ? 'T-Pose' : 'A_TPose')
  const inverse = {}
  for (const n of [head, hips, feet + 'l', feet + 'r']) inverse[n] = quat(n).invert()
  function rotation(n) {
    return quat(n).multiply(inverse[n]).normalize()
  }
  function dir(a, b) {
    return pos(b).sub(pos(a)).normalize()
  }
  function frame() {
    const pelvis = pos(legs + 'l').lerp(pos(legs + 'r'), 0.5)
    const y = pos(neck).sub(pelvis).normalize()
    const z = dir(arms + 'r', arms + 'l')
      .cross(y)
      .normalize()
    const x = y.clone().cross(z)
    const chest = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z))
    const vec = [pelvis, rotation(hips), chest, rotation(head)]
    for (const s of ['r', 'l'])
      vec.push(
        dir(arms + s, fore + s),
        dir(fore + s, wrists + s),
        dir(legs + s, shins + s),
        dir(shins + s, feet + s),
        rotation(feet + s),
      )
    return vec.flatMap((v) => v.toArray().map((x) => (v.isQuaternion && v.w < 0 ? -x : x)))
  }
  for (const [key, name] of Object.entries(names)) {
    const { sample, duration } = clip(name),
      count = Math.ceil(duration * 24)
    const data = Buffer.alloc((count + 1) * 47 * 2)
    for (let j = 0; j <= count; j++) {
      sample(j / count)
      const values = frame()
      values.forEach((v, i) => data.writeInt16LE(Math.round(v * 16000), (47 * j + i) * 2))
    }
    result[key] = [Math.round(duration * 1000), data.toString('base64')]
  }
}
bake(ual, false, {
  idle: 'Idle_Loop',
  walk: 'Walk_Loop',
  formal: 'Walk_Formal_Loop',
  jog: 'Jog_Fwd_Loop',
  sprint: 'Sprint_Loop',
  low: 'Crouch_Idle_Loop',
  creep: 'Crouch_Fwd_Loop',
  talk: 'Idle_Talking_Loop',
  dance: 'Dance_Loop',
  up: 'Jump_Start',
  land: 'Jump_Land',
  jab: 'Punch_Jab',
  cross: 'Punch_Cross',
  hurt: 'Hit_Chest',
  stagger: 'Hit_Head',
})
bake(kay, true, {
  cheer: 'Cheer',
  down: 'Sit_Floor_Down',
  sit: 'Sit_Floor_Idle',
  rise: 'Sit_Floor_StandUp',
  ready: 'Unarmed_Idle',
  kick: 'Unarmed_Melee_Attack_Kick',
  guard: 'Block',
  dodge: 'Dodge_Left',
  fall: 'Death_A',
})
fs.writeFileSync(
  new URL('../src/motion-data.js', import.meta.url),
  '// Quaternius & Kay Lousberg · CC0 1.0 · generated by tools/bake-motions.mjs\nexport default ' +
    JSON.stringify(result, null, 2) +
    '\n',
)
