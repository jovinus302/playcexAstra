import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { validateBytes } from 'gltf-validator'
import { NodeIO } from '@gltf-transform/core'
import { world, examples, pack, unpack } from '../atlas/recipe.js'
import { landmark } from '../atlas/landmark.js'
import { binary } from '../atlas/export.js'
const [path, dir = 'artifacts/atlas'] = process.argv.slice(2)
const input = path ? JSON.parse(await readFile(path, 'utf8')) : examples[0]
const start = performance.now()
const recipe = input.format ? unpack(input) : world(input)
const { root } = landmark(recipe)
const generated = performance.now()
const bytes = binary(root)
const json = JSON.stringify(pack(recipe), null, 2) + '\n'
const encoded = performance.now()
const { issues } = await validateBytes(bytes)
if (issues.numErrors) throw Error(JSON.stringify(issues.messages.slice(0, 3)))
const loaded = await new NodeIO().readBinary(bytes)
const count = loaded.getRoot().listMeshes().length
if (count !== root.children.length) throw Error('Incomplete geometry')
const metrics = {
  node: process.version,
  zone: recipe.zone.id,
  form: recipe.form,
  meshCount: count,
  triangles: root.children.reduce((n, v) => n + v.geometry.index.count / 3, 0),
  sha256: createHash('sha256').update(bytes).digest('hex'),
  bytes: bytes.length,
  recipeBytes: Buffer.byteLength(json),
  generationMs: +(generated - start).toFixed(2),
  encodingMs: +(encoded - generated).toFixed(2),
  errors: issues.numErrors,
  warnings: issues.numWarnings,
}
await mkdir(dir, { recursive: true })
await writeFile(join(dir, 'world.drift.json'), json)
await writeFile(join(dir, 'landmark.glb'), bytes)
await writeFile(join(dir, 'metrics.json'), JSON.stringify(metrics, null, 2) + '\n')
console.log(metrics)
