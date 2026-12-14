import * as T from 'three'
import { random } from '../src/memory.js'
import { cos, sin, tau, noise, vec, rgb, height, trail, geometry, put, matte } from './land.js'
export function meadow(scene, compact, profile) {
  const rng = random(profile.seed ^ 7384),
    zone = profile.zone
  const p = [],
    c = [],
    idx = [],
    bend = []
  const vertex = (x, y, z, col, s) => {
    p.push(x, y, z)
    c.push(col.r, col.g, col.b)
    bend.push(s)
  }
  const blade = (x, y, z, h, w, a, col) => {
    const k = p.length / 3,
      dx = cos(a) * w,
      dz = sin(a) * w
    const base = col.clone().multiplyScalar(0.28)
    vertex(x - dx, y, z - dz, base, 0)
    vertex(x + dx, y, z + dz, base, 0)
    vertex(x + h * 0.32 * sin(a), y + h, z - h * 0.4 * cos(a), col, h)
    idx.push(k, k + 2, k + 1)
  }
  const palette = [
    '#fff6c6',
    '#f5f5ef',
    '#ffc129',
    '#ff6530',
    '#fe4d49',
    '#faaacf',
    '#8867f0',
    '#ab8cff',
  ].map(rgb)
  for (let i = 0; i < (compact ? 17500 : 43000); i++) {
    const close = i % 3 === 0
    const x = (rng() - 0.5) * (close ? 26 : 92),
      z = close ? 67 + rng() * 28 : 53 + rng() * 57
    const d = Math.abs(x - trail(z)),
      y = height(x, z) - 0.035
    if (d < 1.25 + rng() * 0.23 || y < 0.43) continue
    const h = 0.1 + rng() ** 1.4 * 0.44,
      tone = rgb(zone.ground[0]).lerp(rgb(zone.ground[1]), 0.31 * noise(x * 0.6, z * 0.6) + rng() * 0.46)
    for (let j = 0; j < 3; j++)
      blade(
        x + 0.07 * j,
        y,
        z - 0.05 * j,
        h * (0.63 + rng() * 0.6),
        0.025 + rng() * 0.046,
        j * 2.4 + rng(),
        tone,
      )
    const field = noise(x * 0.38, z * 0.32)
    if (rng() > (close ? 0.29 : 0.057) || field < 0.26) continue
    const a = rng() * tau,
      H = h * 0.63 + 0.22 + field * 0.35,
      r = 0.052 + rng() * 0.071,
      f = p.length / 3
    const leaf = rgb('#709028')
    vertex(x, y, z, leaf, 0)
    vertex(x + 0.02, y, z + 0.012, leaf, 0)
    vertex(x + 0.011, y + H, z, leaf, H)
    vertex(x - 0.008, y + H, z - 0.014, leaf, H)
    idx.push(f, f + 2, f + 1, f + 2, f, f + 3)
    blade(x, y + H * 0.34, z, H * 0.45, 0.046, a, leaf)
    const t = Math.floor(noise(x * 0.25, z * 0.205) * 10 + rng() * 1.35) % 8
    const color = (rng() < 0.46 ? rgb(zone.crown[t % 3]) : palette[t].clone()).multiplyScalar(
      1.15 + rng() * 0.72,
    )
    const base = rgb('#ffad24').multiplyScalar(1.78)
    const petals = close ? 6 : 4
    for (let j = 0; j < petals; j++) {
      const u = a + (j * tau) / petals,
        dx = r * cos(u),
        dz = r * sin(u),
        k = p.length / 3
      const v = H + dz * 0.75 + dx * 0.35
      vertex(x, y + H, z, base, H)
      vertex(x + 0.64 * dx - 0.43 * dz, y + v + 0.014, z + 0.64 * dz + 0.43 * dx, color, H)
      vertex(x + dx, y + v + 0.038, z + dz, color, H)
      vertex(x + 0.64 * dx + 0.43 * dz, y + v + 0.014, z + 0.64 * dz - 0.43 * dx, color, H)
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
  }
  const geo = geometry(p, c, idx)
  geo.setAttribute('sway', new T.Float32BufferAttribute(bend, 1))
  const mat = matte(),
    t = { value: 0 }
  mat.onBeforeCompile = (s) => {
    s.uniforms.windTime = t
    s.vertexShader =
      'attribute float sway;uniform float windTime;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
   transformed.x+=sway*(.19*sin(position.x*.84+position.z*.48+windTime*1.9)+.064*cos(position.z*1.2-windTime*3.));
   transformed.z+=sway*.096*cos(position.z+windTime*1.7);`,
      )
  }
  const flowers = put(scene, geo, mat, false)
  flowers.layers.set(1)
  return (time) => (t.value = time)
}
