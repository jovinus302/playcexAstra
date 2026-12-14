import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validateBytes } from 'gltf-validator'
import { NodeIO } from '@gltf-transform/core'
import { world, pack, unpack, examples, albumKey, initial } from '../atlas/recipe.js'
import { binary } from '../atlas/export.js'
import { landmark } from '../atlas/landmark.js'
import { setLandscape, height, trail } from '../highlands/land.js'
import { walkable } from '../highlands/pilot.js'
const unseen = JSON.parse(readFileSync('examples/atlas/held-out.json', 'utf8'))
const more = [
  { ...examples[1], memory: '바닷가에서 찍은 필름 사진을 전시하다.' },
  { ...examples[1], memory: '봄에 장미 정원을 가꾸다.' },
]
const encode = (p) => binary(landmark(p).root)
test('world export round-trips while forged geometry and oversized controls do not', () => {
  const packed = pack(initial)
  assert.deepEqual(unpack({ ...packed, seed: 0, tiers: 90000 }), initial)
  assert.throws(() => unpack({ ...packed, format: 'v9' }))
  for (const edit of [
    { memory: '' },
    { memory: 'x'.repeat(181) },
    { title: null },
    { friend: '0' },
    { scale: 3 },
    { climate: 'toString' },
  ])
    assert.throws(() => world({ ...examples[1], ...edit }))
  assert.equal(world({ ...examples[0], memory: examples[0].memory.normalize('NFD') }).seed, initial.seed)
})
test('text, weather, collaborator and size have distinct effects', () => {
  const friend = world({ ...examples[0], friend: 1 }),
    winter = world({ ...examples[0], climate: 'ice' }),
    bigger = world({ ...examples[0], scale: 1 })
  const instrument = world({ ...examples[0], memory: '겨울 숲에서 피아노를 쳤다.' })
  const stars = world({ ...examples[0], memory: '겨울 숲에서 별을 보았다.' })
  assert.equal(instrument.zone.id, 'ice')
  assert.equal(instrument.zone.id, stars.zone.id)
  assert.notEqual(instrument.form, stars.form)
  assert.deepEqual(initial.islands, friend.islands)
  assert.notDeepEqual(initial.notes, friend.notes)
  assert.equal(albumKey(initial), albumKey(friend))
  assert.notEqual(
    landmark(initial).root.children[3].geometry.index.count,
    landmark(friend).root.children[3].geometry.index.count,
  )
  assert.ok(landmark(bigger).top > landmark(initial).top)
  assert.equal(winter.form, initial.form)
  setLandscape(initial)
  const h = height(83, 63)
  setLandscape(winter)
  assert.notEqual(height(83, 63), h)
})
test('footpath and pier stay connected across 24 unrelated inputs', () => {
  for (let i = 0; i < 24; i++) {
    setLandscape(world({ ...examples[i % 3], memory: 'new input ' + i }))
    for (let z = 89; z > 55; z -= 0.25) assert.ok(walkable(trail(z), z))
    for (let z = 55; z > 28; z -= 0.25) assert.ok(walkable(-12, z))
  }
})
test('each family and an unrecognized memory make distinct portable meshes', async () => {
  const digests = new Set()
  for (const input of [...examples, ...more, unseen]) {
    const p = world(input)
    const glb = encode(p)
    const { issues } = await validateBytes(glb)
    assert.equal(issues.numErrors + issues.numWarnings, 0, JSON.stringify(issues.messages.slice(0, 3)))
    const decoded = await new NodeIO().readBinary(glb)
    assert.equal(decoded.getRoot().listMeshes().length, 4)
    assert.ok(glb.byteLength < 6000000)
    assert.ok(!new TextDecoder().decode(glb.subarray(0, 3000)).includes(input.memory))
    digests.add((await import('node:crypto')).createHash('sha256').update(glb).digest('hex'))
  }
  assert.equal(digests.size, 6)
  const p = world(unseen)
  assert.equal(p.cue.length, 0)
  assert.ok(Buffer.from(encode(p)).equals(Buffer.from(encode(unpack(pack(p))))))
  assert.ok(
    !Buffer.from(encode(p)).equals(
      Buffer.from(encode(world({ ...unseen, memory: unseen.memory + '...' }))),
    ),
  )
})

import { purpose, plan, advance, feedback, restore } from '../atlas/activity.js'
import { address } from '../atlas/places.js'
import { place, freeSlot } from '../atlas/recipe.js'
import { preference } from '../atlas/rides.js'
const photo = 'data:image/jpeg;base64,/9j/AA=='
const colors = ['#84ef54', '#9876ab', '#1a0ff2', '#4df546', '#aaff34']
const genres = ['music', 'route', 'stars', 'gallery', 'garden']
test('external memories and the same photograph lead to five different artifacts', () => {
  const results = new Set()
  for (const [i, item] of [...examples, ...more].entries()) {
    const p = place(item, i, '외부 일정')
    assert.equal(purpose(p), genres[i])
    const work = plan(p, photo, colors)
    const first = advance(work, p),
      final = advance(first, p)
    assert.equal(work.actions.length, 0)
    assert.equal(first.actions[0].actor, [0, 1, 0, 1, 1][i])
    assert.notEqual(first.actions[0].actor, final.actions[1].actor)
    assert.equal(final.actions[1].prior, first.actions[0].id)
    results.add(final.actions[1].result)
    assert.deepEqual(advance(final, p), final)
    assert.equal(final.id, plan(p, photo, colors).id)
    assert.throws(() => advance(work, place({ ...item, title: '다른 장소' }, 5)))
    const resumed = restore(JSON.parse(JSON.stringify([first])), [p])
    assert.deepEqual(advance(resumed[0], p), final)
    const calm = advance(feedback(final, 'calm'), p)
    assert.deepEqual(calm.actions[0], first.actions[0])
    assert.ok(calm.actions[1].count < final.actions[1].count)
    assert.deepEqual(advance(feedback(calm, 'bright'), p), final)
    assert.deepEqual(restore([null, {}, calm, calm, { ...first, photo: 'https://example.org' }], [p]), [
      calm,
    ])
    assert.deepEqual(restore([calm], []), [])
    assert.deepEqual(p.input, item)
  }
  assert.equal(results.size, 5)
})
test('activity is overridable, portable and uses the preceding palette result', () => {
  const p = world({ ...examples[0], activity: 'gallery' })
  assert.equal(p.form, '필름 사진관')
  assert.deepEqual(unpack(pack(p)), p)
  assert.throws(() => world({ ...examples[0], activity: 'constructor' }))
  const first = advance(plan(p, photo, colors), p)
  const second = advance(plan(p, photo, colors.toReversed()), p)
  assert.notDeepEqual(first.actions[0].pattern, second.actions[0].pattern)
  assert.notEqual(advance(first, p).actions[1].seed, advance(second, p).actions[1].seed)
  assert.deepEqual(restore([{ ...first, actions: [{ id: 'forged', pattern: [] }] }], [p]), [first])
})
test('reusing a vacant shore does not relocate other places or change travel context', () => {
  const group = examples.map((x, i) => place(x, i))
  const before = address(group[2].slot)
  group.splice(1, 1)
  assert.equal(freeSlot(group), 1)
  group.push(place(more[0], freeSlot(group)))
  assert.deepEqual(address(group[1].slot), before)
  for (const [text, result] of [
    ['페라리가 좋아요', 'car'],
    ['말을 좋아해요', 'horse'],
    ['산책', 'walk'],
    ['기타', null],
  ])
    assert.equal(preference(text), result)
})
