import { random } from './memory.js'

const { sin, cos, PI, pow } = Math,
  tau = 2 * PI
// Batched parametric surfaces. The last three floats are local UV and tissue type.
// Pure data so a headless authoring tool can generate the same rest pose.
export function anatomy(g, detail = 2) {
  const rng = random(g.seed)
  const positions = [],
    tissue = [],
    indices = []
  function patch(uCount, vCount, kind, fn) {
    const offset = positions.length / 3,
      stride = uCount + 1
    for (let j = 0; j <= vCount; j++)
      for (let i = 0; i <= uCount; i++) {
        const u = i / uCount,
          v = j / vCount
        const [x, y, z] = fn(u, v)
        positions.push(x, y, z)
        tissue.push(u, v, kind)
        if (i && j) {
          const k = offset + j * stride + i
          indices.push(k - stride - 1, k - stride, k, k - stride - 1, k, k - 1)
        }
      }
  }
  // Umbrella, scalloped veil and nested luminous stomach.
  const n = [5, 10, 22][detail] * g.lobes
  patch(n, [14, 28, 56][detail], 0, (u, v) => {
    const a = tau * u,
      t = v * 1.79,
      f = a * g.lobes
    const r =
      sin(t) *
      (1 + v * v * (g.petals * cos(f) + g.flare * v + 0.008 * cos(3 * f) + 0.016 * cos(3 * a + v * 4)))
    const y =
      g.height * cos(t) +
      pow(v, 5) * ((0.046 + g.petals * 0.5) * cos(f) + 0.021 * sin(f * 4) + 0.058 * sin(a * 3)) +
      0.013 * v * sin(a * 7)
    return [cos(a) * r, y, sin(a) * r]
  })
  patch(n, [5, 10, 20][detail], 1, (u, v) => {
    const a = tau * u,
      f = g.lobes * a
    const r =
      (0.95 + g.flare - 0.24 * v + 0.065 * sin(v * PI)) *
      (1 + g.petals * cos(f) + 0.032 * sin(f * 4 + v * 3))
    return [
      cos(a) * r,
      -g.height * 0.19 -
        g.veil * v +
        (0.06 + 0.5 * g.petals) * cos(f) +
        0.05 * sin(3 * a) +
        0.04 * sin(f * 5 + v * 5),
      sin(a) * r,
    ]
  })
  patch(Math.floor(n / 2), [10, 18, 35][detail], 2, (u, v) => {
    const a = u * tau,
      r = (0.56 + 0.095 * cos(4 * a + v * 3) + 0.04 * sin(g.lobes * a)) * sin(v * PI)
    return [cos(a) * r, 0.47 * cos(v * PI) + 0.045 * sin(a * 4) * sin(v * PI), sin(a) * r]
  })
  // Ruffled oral arms. The edges travel farther than the spine, folding like tulle.
  for (let i = 0; i < g.arms; i++) {
    const a = (tau * i) / g.arms,
      q = rng() * tau,
      len = 1.25 + 1.65 * rng(),
      radius = 0.16 + 0.33 * rng()
    if (detail === 0 && i % 2) continue
    patch([3, 6, 12][detail], [30, 72, 146][detail], 3 + (i % 3) * 0.22, (u, v) => {
      const d = v * len,
        s = u * 2 - 1,
        twist = a + d * 1.55 + 0.4 * sin(4 * d + q)
      const r = radius * (1 - 0.7 * v) + 0.09 * sin(5 * d + q) + 0.08 * cos(2 * d)
      const frill = s * s * (0.07 * sin(23 * d + q + s * 3) + 0.024 * cos(54 * d + s * 4))
      const w = (0.155 * s + 0.028 * sin(8 * d + s * 3)) * pow(1 - v, 0.48)
      const fl = sin(v * PI) * frill
      return [
        r * cos(twist) + w * cos(twist * 2) + fl,
        0.01 - d + fl + 0.035 * sin(d * 9 + q) * s,
        r * sin(twist) + w * sin(twist * 2) + fl * cos(a),
      ]
    })
  }
  // Fine tentacles: paired edge vertices, widened in view space in the live material.
  for (let i = 0; i < g.filaments; i++) {
    const a = i * 2.399963,
      q = rng() * tau,
      len = 1.6 + 2.55 * rng(),
      r = 0.4 + 0.5 * rng(),
      size = 0.0015 + 0.004 * rng()
    if (i % [5, 2, 1][detail]) continue
    patch(1, [22, 48, 105][detail], 4 + (i % 5) * 0.19, (u, v) => {
      const d = v * len,
        theta = a + 0.21 * d + 0.21 * sin(2.4 * d + q),
        w = size * (u - 0.5) * 2 * (1 - 0.76 * v)
      const spread = r * (1 - 0.54 * sin(v * 3.1)) + 0.08 * sin(3 * d + q) + 0.075 * sin(5 * d + q * 0.7)
      return [cos(theta) * spread + w, -0.11 - d, sin(theta) * spread + w * 0.6]
    })
  }
  return {
    positions: new Float32Array(positions),
    tissue: new Float32Array(tissue),
    indices: positions.length / 3 > 65535 ? new Uint32Array(indices) : new Uint16Array(indices),
  }
}
