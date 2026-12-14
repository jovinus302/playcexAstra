import assert from 'node:assert/strict'
import test from 'node:test'
import { place, examples } from '../atlas/recipe.js'
import { exchange, ref } from '../atlas/exchange.js'
import { coast, height, roadPoint, tau, clearRoad } from '../highlands/land.js'

const world = () => examples.map((p, i) => place(p, i))
const finish = (state, kind, value = 35, p) => {
  assert.equal(state.observe({ kind, value, at: p && ref(p) }), true)
  const a = state.advance(),
    b = state.advance(),
    c = state.advance()
  assert.equal(a.step, 1)
  assert.equal(b.step, 2)
  assert.notEqual(a.offer.actor, b.reply.actor)
  assert.equal(b.reply.prior, a.offer.id)
  assert.equal(c.result.prior, b.reply.id)
  return c
}
test('Nothing is built without evidence. Each participant contributes to an independent reply.', () => {
  const sites = world(),
    b = exchange(sites)
  assert.equal(b.advance(), undefined)
  assert.equal(b.observe({ kind: 'arrival', value: 2 }), false)
  const first = finish(b, 'pod')
  assert.deepEqual(
    first.places.map((p) => p.actor),
    [1, 0],
  )
  assert.deepEqual(
    first.places.map((p) => p.slot),
    [1, 0],
  )
  for (const i of [0, 1]) {
    const alt = world()
    alt[i] = place({ ...alt[i].input, memory: alt[i].input.memory + ' 그날의 기록.' }, i)
    const other = finish(exchange(alt), 'pod')
    assert.notEqual(first.result.seed, other.result.seed)
    assert.equal(first.offer.seed === other.offer.seed, i === 0)
  }
  assert.equal(b.observe({ kind: 'pod', value: 47 }), false)
  assert.equal(b.advance(), undefined)
  const second = finish(b, 'arrival')
  const third = finish(b, 'bloom')
  assert.equal(second.offer.prior, first.result.id)
  assert.equal(third.offer.prior, second.result.id)
  assert.equal(b.jobs.length, 3)
  b.undo('pod')
  assert.equal(b.jobs.length, 1)
  assert.equal(b.observe({ kind: 'pod', value: 35 }), false)
  assert.equal(b.observe({ kind: 'bloom', value: 35 }), false)
  b.replay('pod')
  b.advance()
  b.advance()
  assert.deepEqual(b.advance().result, first.result)
})
test('A paused or interrupted exchange resumes at most once, despite competing observations', () => {
  const sites = world()
  const b = exchange(sites)
  b.observe({ kind: 'horse', value: 23 })
  b.observe({ kind: 'car', value: 16 })
  const offer = b.advance().offer
  assert.equal(offer.actor, 0)
  b.pause(true)
  assert.equal(b.advance(), undefined)
  assert.equal(b.observe({ kind: 'dusk', value: 1 }), false)
  const raw = JSON.parse(JSON.stringify(b.snapshot()))
  raw.jobs.push(null, { event: { kind: 'constructor', value: 0 } }, ...raw.jobs)
  raw.jobs[0].result = { count: 999999 }
  const replay = exchange(sites, raw)
  assert.equal(replay.paused, true)
  assert.equal(replay.jobs.length, 2)
  replay.pause(false)
  assert.equal(replay.advance().reply.prior, offer.id)
  assert.ok(replay.advance().result.count <= 19)
  assert.equal(replay.advance().offer.actor, 1)
})
test('A new memory changes who initiates a meeting and what gets built. Deletion invalidates the evidence.', () => {
  for (const [activity, friend, work] of [
    ['gallery', 1, 'kites'],
    ['music', 0, 'chimes'],
    ['garden', 1, 'garden'],
    ['stars', 0, 'stars'],
    ['route', 1, 'flags'],
  ]) {
    const sites = world(),
      p = place({ ...examples[0], friend, activity }, 3)
    sites.push(p)
    const b = exchange(sites)
    const job = finish(b, 'place', p.seed % 256, p)
    assert.equal(job.offer.actor, friend)
    assert.equal(job.work, work)
    assert.equal(job.offer.site, ref(p))
    sites.pop()
    assert.equal(exchange(sites, b.snapshot()).jobs.length, 0)
    b.erase(p)
    assert.equal(b.jobs.length, 0)
  }
})
test('Both shoulders stay on graded land over the full circuit', () => {
  let minShore = Infinity,
    maxGrade = 0
  for (let i = 0; i < 1024; i++) {
    const angle = (tau * i) / 1024
    for (const side of [-4, 0, 4]) {
      const p = roadPoint(angle, side),
        q = roadPoint(angle + 0.001, side)
      minShore = Math.min(minShore, coast(p.x, p.z))
      maxGrade = Math.max(maxGrade, Math.abs((p.y - q.y) / p.distanceTo(q)))
      assert.ok(height(p.x, p.z) > 0)
      assert.ok(Math.abs(p.y - height(p.x, p.z) - 0.092) < 0.0001)
      assert.ok(clearRoad(p.x, p.z))
    }
  }
  console.log('minimum land margin', minShore, 'maximum vertical change per path unit', maxGrade)
  assert.ok(minShore > 5)
  assert.ok(maxGrade < 0.36)
})

test('A pair needs independently scoped evidence, even on restore. Withdrawal cascades.', () => {
  const items = world()
  for (const single of [items.slice(0, 1), items.filter((p) => p.input.friend === 1), []]) {
    assert.equal(exchange(single).observe({ kind: 'pod', value: 24 }), false)
  }
  const b = exchange(items)
  const job = finish(b, 'pod')
  assert.equal(job.relation, 'complement')
  for (const p of items)
    for (const v of [p.input.memory, p.input.title]) assert.ok(!JSON.stringify(job).includes(v))
  const forged = structuredClone(b.snapshot())
  forged.jobs[0].sites.reverse()
  assert.equal(exchange(items, forged).jobs.length, 0)
  finish(b, 'arrival')
  finish(b, 'bloom')
  const orig = b.get('bloom').result.colors
  assert.ok(b.tint(1))
  assert.equal(b.get('bloom').result.colors[0], orig[1])
  assert.deepEqual(exchange(items, b.snapshot()).get('bloom').result, b.get('bloom').result)
  assert.ok(b.tint(null))
  assert.deepEqual(b.get('bloom').result.colors, orig)
  b.share(items[1], false)
  const after = exchange(items, b.snapshot())
  assert.equal(after.jobs.length, 0)
  assert.equal(after.observe({ kind: 'place', value: 33, at: ref(items[1]) }), false)
  assert.equal(after.observe({ kind: 'pod', value: 33 }), false)
  after.share(items[1], true)
  assert.deepEqual(finish(after, 'pod').result, job.result)
})
