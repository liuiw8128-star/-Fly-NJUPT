// Run with Node.js 22.12+ from the source package.
import assert from 'node:assert/strict'
import { bikeZones, nearestParkedBike, parkedBikes } from '../src/bikes.js'
import { shells } from '../src/panorama.js'
import { walkingSurfaces } from '../src/surfaces.js'

const surfaces = walkingSurfaces()
for (const [x, z, w, d, h, , angle, , bottom] of shells)
  surfaces.add(x, z, w, d, angle, bottom, bottom + h)

assert.equal(parkedBikes.length, 800)
assert.deepEqual(bikeZones, [{ name: '路边', count: parkedBikes.length }])
for (const paint of [0, 1]) assert.equal(parkedBikes.filter(b => b.paint === paint).length, 400)
let minGap = Infinity
for (const [id, bike] of parkedBikes.entries()) {
  const { x, z, y, a } = bike
  assert.equal(bike.id, id)
  assert.equal(y, 0, 'Elevated initial bike ' + id)
  assert.ok(Number.isFinite(x + z + a))
  assert.equal(nearestParkedBike(x, z, 0), bike)
  assert.equal(nearestParkedBike(x, z, 5), null)
  // Check the frame and both wheels against the building footprints.
  for (const t of [-0.86, -0.45, 0, 0.45, 0.86]) {
    const u = x + t * Math.sin(a), v = z + t * Math.cos(a)
    assert.ok(!surfaces.solid(u, v, 0, 2.05, 0.39), 'Bike inside a building ' + id)
  }
  for (let j = 0; j < id; j++) {
    const other = parkedBikes[j]
    minGap = Math.min(minGap, Math.hypot(x - other.x, z - other.z))
  }
}
assert.ok(minGap >= 7.2 - 1e-6)
console.log('PASS · 800 ground bikes, 400 per color, minimum spacing ' + minGap.toFixed(1) + ' m')
