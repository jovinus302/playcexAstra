import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { validateBytes } from 'gltf-validator'
import { generate, starters, readRecipe } from '../src/memory.js'
import { anatomy } from '../src/anatomy.js'
import { makeGlb } from './export.js'

const [input, dir = 'artifacts/generated'] = process.argv.slice(2)
const payload = input ? JSON.parse(await readFile(input, 'utf8')) : starters[0]
const start = performance.now()
const recipe = payload.format ? readRecipe(payload) : generate(payload)
const mesh = anatomy(recipe.genes)
const made = performance.now()
const json = JSON.stringify(recipe, null, 2) + '\n'
const glb = await makeGlb(recipe, mesh)
const exported = performance.now()
const { issues } = await validateBytes(glb)
if (issues.numErrors) throw Error(JSON.stringify(issues.messages))
const digest = createHash('sha256').update(mesh.positions).update(mesh.indices).digest('hex')
const summary = {
  node: process.version,
  vertices: mesh.positions.length / 3,
  triangles: mesh.indices.length / 3,
  positionIndexSha256: digest,
  glbBytes: glb.length,
  recipeBytes: Buffer.byteLength(json),
  validation: { errors: issues.numErrors, warnings: issues.numWarnings, info: issues.numInfos },
  generationMs: +(made - start).toFixed(2),
  encodingMs: +(exported - made).toFixed(2),
}
await mkdir(dir, { recursive: true })
await writeFile(join(dir, 'drift.json'), json)
await writeFile(join(dir, 'drift.glb'), glb)
console.log(JSON.stringify(summary, null, 2))
