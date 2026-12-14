import test from 'node:test'
import assert from 'node:assert/strict'
import { floor, trail } from '../highlands/land.js'
import { locations, landing, walkable, angleTo } from '../highlands/pilot.js'
test('the meadow footpath meets the pier and continues to the front row', () => {
  const route = []
  for (let z = 89; z > 55; z -= 0.1) route.push([trail(z), z])
  for (let z = 55; z > 28; z -= 0.1) route.push([-12, z])
  let previous = 0
  for (const [x, z] of route) {
    assert.ok(walkable(x, z), 'blocked at ' + x + ',' + z)
    const y = floor(x, z)
    if (previous) assert.ok(Math.abs(previous - y) < 0.35)
    previous = y
  }
  assert.ok(!walkable(-23, 1))
  assert.ok(!walkable(-12, 25.6))
  assert.ok(!walkable(17, 49))
})
test('entering walk mode above water, buildings and viewpoints has a dry exit', () => {
  for (const [x, , z] of [...locations.map((l) => l.eye), [0, 100, 0], [20, 32, 54], [-12, 8, 25.6]]) {
    const p = landing(x, z)
    assert.ok(walkable(p.x, p.z))
    assert.ok(Math.hypot(x - p.x, z - p.z) < 55)
    assert.ok(p.y >= floor(p.x, p.z) + 2)
  }
})
test('a transition over the yaw seam does not spin through the whole scene', () => {
  assert.ok(Math.abs(angleTo(-Math.PI + 0.05, Math.PI - 0.05) + 0.1) < 1e-6)
  assert.ok(Math.abs(angleTo(Math.PI - 0.05, -Math.PI + 0.05) - 0.1) < 1e-6)
})
