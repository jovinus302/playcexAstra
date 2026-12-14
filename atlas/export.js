// One binary glTF encoder for the app and Node. The four colored components
// remain separate so a host can animate the keys and rotor about their pivots.
export function binary(root) {
  const model = {
    asset: { version: '2.0', generator: 'Drift' },
    scene: 0,
    scenes: [{ nodes: [] }],
    nodes: [],
    meshes: [],
    materials: [
      { doubleSided: true, pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 0.72 } },
    ],
    bufferViews: [],
    accessors: [],
    buffers: [],
  }
  const parts = []
  let offset = 0
  function write(attr, position = false) {
    let array = attr.array
    const index = attr.itemSize === 1
    if (index) array = new Uint32Array(array)
    if (!array.every(Number.isFinite)) throw Error('Invalid geometry')
    const view =
      model.bufferViews.push({
        buffer: 0,
        byteOffset: offset,
        byteLength: array.byteLength,
        target: index ? 34963 : 34962,
      }) - 1
    parts.push(new Uint8Array(array.buffer, array.byteOffset, array.byteLength))
    offset += array.byteLength
    const a = {
      bufferView: view,
      count: attr.count,
      componentType: index ? 5125 : 5126,
      type: index ? 'SCALAR' : 'VEC3',
    }
    if (position) {
      a.min = [Infinity, Infinity, Infinity]
      a.max = [-Infinity, -Infinity, -Infinity]
      for (let i = 0; i < array.length; i++) {
        const j = i % 3
        a.min[j] = Math.min(a.min[j], array[i])
        a.max[j] = Math.max(a.max[j], array[i])
      }
    }
    return model.accessors.push(a) - 1
  }
  root.children.forEach((part, i) => {
    const g = part.geometry
    const attributes = {
      POSITION: write(g.attributes.position, true),
      NORMAL: write(g.attributes.normal),
      COLOR_0: write(g.attributes.color),
    }
    model.meshes.push({
      name: part.name,
      primitives: [{ attributes, indices: write(g.index), material: 0 }],
    })
    model.scenes[0].nodes.push(i)
    model.nodes.push({
      mesh: i,
      name: part.name,
      translation: part.position.clone().multiply(root.scale).toArray(),
      scale: root.scale.toArray(),
    })
  })
  model.buffers.push({ byteLength: offset })
  const json = new TextEncoder().encode(JSON.stringify(model))
  const aligned = Math.ceil(json.byteLength / 4) * 4
  const out = new Uint8Array(28 + aligned + offset)
  const header = new DataView(out.buffer)
  const u32 = (n, v) => header.setUint32(n, v, true)
  u32(0, 0x46546c67)
  u32(4, 2)
  u32(8, out.length)
  u32(12, aligned)
  u32(16, 0x4e4f534a)
  out.fill(32, 20, 20 + aligned)
  out.set(json, 20)
  u32(20 + aligned, offset)
  u32(24 + aligned, 0x004e4942)
  let dest = 28 + aligned
  for (const part of parts) {
    out.set(part, dest)
    dest += part.length
  }
  return out
}
