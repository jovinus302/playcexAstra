import { Document, NodeIO } from '@gltf-transform/core'
import { Color } from 'three'

// A portable rest pose for tools without the Drift shaders. No journal text in GLB.
export async function makeGlb(recipe, { positions, tissue, indices }) {
  const doc = new Document()
  const buffer = doc.createBuffer()
  const attr = (type, array) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer)
  const palette = recipe.genes.colors.map((hex) => new Color(hex))
  const colors = new Float32Array((positions.length / 3) * 4)
  const color = new Color()
  for (let i = 0; i < positions.length; i += 3) {
    const u = tissue[i],
      v = tissue[i + 1],
      k = tissue[i + 2]
    const stripe = 0.5 + 0.5 * Math.cos(u * recipe.genes.lobes * Math.PI * 2)
    if (k === 0) color.copy(palette[0]).lerp(palette[1], stripe ** 5)
    else if (k < 3) color.copy(palette[1])
    else color.copy(palette[2]).lerp(palette[3], v)
    colors.set(
      [color.r, color.g, color.b, k === 0 ? 0.32 + stripe ** 5 * 0.44 : k < 3 ? 0.63 : 0.81],
      (i / 3) * 4,
    )
  }
  const silk = doc
    .createMaterial('Translucent veil')
    .setDoubleSided(true)
    .setAlphaMode('BLEND')
    .setMetallicFactor(0)
    .setRoughnessFactor(0.44)
    .setEmissiveFactor(palette[0].clone().multiplyScalar(0.15).toArray())
  const primitive = doc
    .createPrimitive()
    .setAttribute('POSITION', attr('VEC3', positions))
    .setAttribute('COLOR_0', attr('VEC4', colors))
    .setIndices(attr('SCALAR', indices))
    .setMaterial(silk)
  const mesh = doc.createMesh('Drift').addPrimitive(primitive)
  doc.createScene().addChild(doc.createNode('Jellyfish').setMesh(mesh))
  return new NodeIO().writeBinary(doc)
}
