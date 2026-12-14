import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { NodeIO } from '@gltf-transform/core'
import { validateBytes } from 'gltf-validator'
import { generate, relatives, starters, connection, readRecipe } from '../src/memory.js'
import { anatomy } from '../src/anatomy.js'
import { makeGlb } from '../scripts/export.js'

const sample = starters[0],
  all = starters.map(generate)
const held = JSON.parse(await readFile('examples/letterpress.json', 'utf8'))
test('same record and exported recipe reproduce all vertices and topology', () => {
  const replay = readRecipe(JSON.parse(JSON.stringify(all[0])))
  assert.deepEqual(anatomy(replay.genes), anatomy(generate(sample).genes))
  const nfd = generate({ ...held, title: held.title.normalize('NFD') })
  assert.deepEqual(generate(held), nfd)
})
test('membership, mood, text and subject have separable observable effects', () => {
  const original = all[0].genes
  const recolored = generate({ ...sample, mood: 'Calm' }).genes
  assert.notDeepEqual(recolored.colors, original.colors)
  assert.deepEqual(anatomy(original), anatomy(recolored))
  assert.notEqual(generate({ ...sample, person: '' }).genes.arms, original.arms)
  const alternate = generate({ ...sample, note: 'One.' })
  assert.notDeepEqual(anatomy(alternate.genes).positions, anatomy(original).positions)
  assert.ok(alternate.genes.filaments < original.filaments)
  assert.ok(all[2].genes.petals > original.petals && all[2].genes.beat > original.beat)
  assert.ok(all[1].genes.veil > original.veil)
  assert.deepEqual(generate({ ...sample, note: '노래와 파도', title: '해변' }).motifs, [
    'Ocean',
    'Music',
  ])
})
test('trace exposes exact, symmetric links only and does not equate two empty companions', () => {
  assert.deepEqual(relatives(all, 0), [
    { i: 1, reason: 'With Mina' },
    { i: 3, reason: 'Sky' },
    { i: 4, reason: 'Ocean' },
  ])
  for (const a of all) for (const b of all) assert.equal(connection(a, b), connection(b, a))
  const solo = generate({ ...sample, title: 'Quiet', note: 'New notebook', person: '' })
  assert.deepEqual(relatives([solo, all[5]], 0), [])
})
test('validation fails closed and untrusted numeric settings cannot drive allocation', () => {
  for (const dirty of [
    { title: ' ' },
    { note: 'x'.repeat(181) },
    { person: null },
    { mood: '__proto__' },
    { date: '2026-02-31' },
  ])
    assert.throws(() => generate({ ...sample, ...dirty }))
  assert.throws(() => readRecipe({ format: 'playce-drift/2', memory: sample }))
  assert.deepEqual(readRecipe({ ...all[0], genes: { lobes: 1e8 } }), all[0])
})
test('finite, bounded meshes on all tiers including minimum and maximum input', () => {
  for (const item of [
    ...all,
    generate(held),
    generate({ ...sample, note: 'x'.repeat(180), title: 'W'.repeat(40), person: 'Sol' }),
    generate({ ...sample, note: 'x', person: '' }),
  ]) {
    const sizes = []
    for (const lod of [0, 1, 2]) {
      const { positions, tissue, indices } = anatomy(item.genes, lod)
      assert.ok(positions.every(Number.isFinite) && tissue.every(Number.isFinite))
      assert.equal(positions.length, tissue.length)
      assert.equal(indices.length % 3, 0)
      assert.ok(indices.every((i) => i < positions.length / 3))
      assert.ok(indices.length / 3 < 150000)
      sizes.push(indices.length)
    }
    assert.ok(sizes[0] < sizes[1] && sizes[1] < sizes[2])
  }
})
test('unseen printmaking note works without a matching keyword, validates and round-trips to a second reader', async () => {
  const recipe = generate(held)
  assert.deepEqual(recipe.motifs, [])
  assert.deepEqual(relatives([...all, recipe], 6), [
    { i: 2, reason: 'With Theo' },
    { i: 4, reason: 'Tenderness' },
  ])
  const stored = JSON.parse(await readFile('examples/held-out/drift.json', 'utf8'))
  assert.deepEqual(stored, recipe)
  const mesh = anatomy(recipe.genes)
  const bytes = await makeGlb(recipe, mesh)
  const report = await validateBytes(bytes)
  assert.equal(report.issues.numErrors, 0)
  assert.equal(report.issues.numWarnings, 0)
  const doc = await new NodeIO().readBinary(await readFile('examples/held-out/drift.glb'))
  const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0]
  assert.deepEqual(prim.getIndices().getArray(), mesh.indices)
  assert.deepEqual(prim.getAttribute('POSITION').getArray(), mesh.positions)
  assert.ok(!Buffer.from(bytes).includes(Buffer.from(held.note)))
})
