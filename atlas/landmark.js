import * as T from 'three'
import { Batch, vec, rgb, sin, cos, PI, tau, matte } from '../highlands/land.js'
import { random } from '../src/memory.js'
const gold = '#e5a449',
  plaster = '#ffe6bd',
  wood = '#582735',
  navy = '#203249'
const polar = (r, a, y) => vec(r * sin(a), y, r * cos(a))
// A swept concave eave. Corners turn up independently of the roof slope.
function eave(base, y, r, rise, color, curl) {
  for (let side = 0; side < 4; side++) {
    const a = (side * PI) / 2
    function p(u, v) {
      const w = r * (1 - 0.74 * v)
      return vec(u * w, y + rise * v * v + curl * u ** 4 * (1 - v) ** 2, w).applyAxisAngle(
        vec(0, 1, 0),
        a,
      )
    }
    const points = [],
      index = []
    for (let j = 0; j <= 7; j++)
      for (let k = 0; k <= 24; k++) {
        const u = k / 12 - 1,
          v = j / 7,
          n = points.length / 3
        points.push(...p(u, v))
        if (k && j) index.push(n - 26, n - 1, n, n - 26, n, n - 25)
        if (k && j === 0) {
          base.beam(p(u, 0), p(u - 1 / 12, 0), 0.12, color)
          base.beam(p(u, 0).add(vec(0, -0.102, 0)), p(u - 1 / 12, 0).add(vec(0, -0.102, 0)), 0.055, gold)
        }
        if (j && k % 3 === 0)
          base.beam(
            p(u, v),
            p(u, v - 1 / 7),
            k === 0 ? 0.079 : 0.036,
            k === 0 ? gold : rgb(color).multiplyScalar(1.6),
          )
      }
    const roof = new T.BufferGeometry()
    roof.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    roof.setIndex(index)
    roof.computeVertexNormals()
    base.add(roof, 0, 0, 0, 1, 1, 1, color)
  }
}
export function landmark(recipe) {
  const { family, width, tiers, curvature, accent, zone, sides, wings, input } = recipe
  const rng = random(recipe.seed)
  const body = new Batch(),
    lit = new Batch(),
    wheel = new Batch(),
    crown = new Batch()
  const root = new T.Group()
  const trim = rgb(zone.accent).lerp(rgb('#44271a'), 0.72)
  let pivot = 0,
    top = 0
  const raised = family === 0
  const baseWidth = 4.78 * width
  body.tube(0, 0.35, 0, baseWidth, baseWidth + 0.5, 1.7, '#70606a', null, raised ? 8 : 24)
  for (const y of [0.9, 1.19])
    body.tube(0, y, 0, baseWidth + 0.12, baseWidth + 0.15, 0.19, plaster, null, raised ? 8 : 24)
  if (raised) {
    for (let i = 0; i < tiers; i++) {
      const y = 1.34 + i * 4.12,
        r = (3.15 - i * 0.435) * width
      body.box(0, y + 1.5, 0, r * 1.84, 3.08, r * 1.84, plaster)
      for (const s of [-1, 1]) {
        for (let j = -2; j <= 2; j++) {
          const x = j * r * 0.378
          for (let axis = 0; axis < 2; axis++) {
            const point = (x, z, h) => (axis ? [s * z, y + h, x] : [x, y + h, s * z])
            const box = (part, h, w, d, l, col, off = 0) =>
              part.box(
                ...point(x + off, l, h),
                axis ? d : w,
                h === 1.58 ? 1.94 : 0.115,
                axis ? w : d,
                col,
              )
            box(lit, 1.58, r * 0.32, 0.1, r * 0.94, accent)
            box(body, 1.58, 0.048, 0.05, r * 0.965, wood)
            for (const h of [0.54, 1.94, 2.6]) box(body, h, r * 0.38, 0.12, r * 0.97, wood)
            body.tube(...point(x, r * 1.35, 1.51), 0.084, 0.115, 3.02, trim, null, 8)
            body.box(
              ...point(x, r * 1.29, 1.1),
              axis ? 0.12 : r * 0.4,
              0.135,
              axis ? r * 0.4 : 0.12,
              trim,
            )
          }
        }
        for (const d of [-1, 1]) {
          body.tube(s * r, y + 1.52, d * r, 0.16, 0.21, 3.05, trim)
          const l = r + 1.32
          const sy = y + 2.66 + curvature * 0.62
          body.tube(s * l, sy, d * l, 0.03, 0.03, 1.1, gold)
          lit.orb(s * l, sy - 0.53, d * l, 0.236, 0.39, 0.236, accent, null, true)
          body.tube(s * l, sy - 0.95, d * l, 0.067, 0.038, 0.38, trim)
        }
      }
      for (const h of [0.12, 2.83]) body.box(0, y + h, 0, r * 2.84, 0.27, r * 2.84, trim)
      eave(
        body,
        y + 3.1,
        r + 1.88,
        i === tiers - 1 ? 2.5 : 1.47,
        rgb(zone.roof).lerp(rgb('#1f2329'), 0.78),
        curvature,
      )
    }
    pivot = tiers * 4.12 + 2.83
    body.tube(0, pivot, 0, 0.075, 0.39, 3.5, gold)
    for (let j = 0; j < 6; j++)
      wheel.tube(0, j * 0.32, 0, 0.61 - j * 0.077, 0.67 - j * 0.075, 0.105, gold)
    top = pivot + 2.4
  } else if (family === 1) {
    pivot = 11.75 + rng() * 2
    body.tube(0, pivot / 2, 0, 2.44, 4.28 * width, pivot, plaster, null, 20)
    for (const y of [1.6, 5.9, pivot - 1.2, pivot]) {
      const r = 4.28 * width + ((2.44 - 4.28 * width) * y) / pivot
      body.tube(0, y, 0, r + 0.1, r + 0.15, 0.33, trim, null, 20)
    }
    for (let i = 0; i < 16; i++) {
      const a = (tau * i) / 16
      const r = 4.28 * width + (2.44 - 4.28 * width) * 0.5
      body.beam(polar(4.23 * width, a, 1.3), polar(2.43, a, pivot), 0.064, wood)
      if (i % 2 === 0) lit.box(...polar(r, a, pivot * 0.5), 0.72, 1.84, 0.14, accent, [0, a, 0])
      body.tube(...polar(4.37, a, 5.12), 0.061, 0.061, 1.43, wood)
      body.beam(polar(4.37, a, 5.79), polar(4.37, a + tau / 16, 5.79), 0.085, wood)
    }
    body.tube(0, 4.44, 0, 4.66, 4.45, 0.29, wood, null, 24)
    body.tube(0, pivot + 1.55, 0, 0.26, 3.31, 3.85, zone.roof, null, 16)
    body.beam(vec(0, pivot, 0), vec(0, pivot, 4.53), 0.35, wood)
    for (let j = 0; j < wings; j++) {
      const a = (tau * j) / wings
      const pt = (x, y, z = 0) => vec(x, y, z).applyAxisAngle(vec(0, 0, 1), a)
      const l = 7.46 * width + 0.58
      wheel.beam(pt(0, 0), pt(0, l), 0.13, wood)
      for (let i = 0; i < 12; i++) {
        const r = 1.55 + ((l - 1.55) * (i + 0.5)) / 12,
          w = (1 + i * 0.092) * curvature
        wheel.box(...pt(w / 2, r), w, (l - 1.55) / 12, 0.127, i === 10 || i === 1 ? trim : '#fff9de', [
          0,
          0,
          a,
        ])
        wheel.beam(pt(-0.13, r, 0.13), pt(w, r, 0.13), 0.031, gold)
      }
      wheel.beam(pt(curvature, 1.55), pt(curvature * 2, l), 0.062, wood)
    }
    wheel.orb(0, 0, 0, 0.72, 0.72, 0.52, gold, null, true)
    top = pivot + 3.7
  } else if (family === 3) {
    // A small analog camera pavilion. Film perforations and an articulated lens.
    pivot = 9.4
    body.tube(0, 3.36, 0, 3.9, 4.42, 5.35, zone.roof, null, 14)
    body.box(0, pivot, 0, 11.75, 7.68, 6.2, wood)
    body.box(0, pivot, 0, 12, 5.32, 6.39, zone.roof)
    body.box(0, pivot + 3.75, 0, 12.3, 0.63, 6.49, plaster)
    for (const side of [-1, 1]) {
      body.box(5.77 * side, pivot, 0, 0.51, 7.73, 6.48, gold)
      for (let i = 0; i < 8; i++)
        lit.box(6.08 * side, pivot + (i - 3.5) * 0.8, 0, 0.12, 0.44, 4.7, accent)
    }
    body.tube(-3.87, pivot + 4.6, 0, 1.17, 1.17, 1.38, navy)
    body.box(0.49, pivot + 4.61, 0, 3.85, 1.63, 3.71, navy)
    lit.box(0.49, pivot + 4.6, 1.89, 2.81, 0.91, 0.26, accent)
    for (let i = 0; i < 7; i++)
      body.tube(
        0,
        pivot,
        3.36 + i * 0.32,
        3.2 - i * 0.14,
        3.32 - i * 0.14,
        0.36,
        i === 0 || i === 5 ? gold : navy,
        [PI / 2, 0, 0],
        36,
      )
    lit.tube(0, pivot, 5.47, 1.94, 1.94, 0.28, accent, [PI / 2, 0, 0], 36)
    wheel.orb(0, 0, 5.74, 1.52, 1.52, 0.22, '#185770', null, true)
    wheel.orb(-0.46, 0.55, 5.94, 0.47, 0.31, 0.05, plaster)
    for (let k = 0; k < sides * 3; k++) {
      const a = (k * tau) / (sides * 3)
      wheel.box(2.23 * cos(a), 2.23 * sin(a), 5.51, 0.29, 0.073, 0.12, plaster, [0, 0, a])
    }
    top = 15
  } else if (family === 4) {
    pivot = 8.35
    body.tube(0, 4.4, 0, 3.47, 4.3, 6.4, '#337767', null, 16)
    for (let k = 0; k < 14; k++) {
      const a = (k * tau) / 14
      lit.box(...polar(3.93, a, 4.54), 1.12, 4.72, 0.14, accent, [-0.11 * cos(a), a, 0])
      body.beam(polar(4.44, a, 1.4), polar(3.52, a, 7.59), 0.126, gold)
      let post = polar(3.52, a, 7.59)
      for (let n = 1; n <= 7; n++) {
        const f = (n * PI) / 14
        const tip = polar(3.52 * cos(f), a, 7.59 + 4.41 * sin(f))
        body.beam(post, tip, 0.072, gold)
        if (n % 2 === 1) body.beam(tip, polar(3.52 * cos(f), a + tau / 14, tip.y), 0.041, wood)
        post = tip
      }
      for (let j = 0; j < 2; j++) {
        const r = j ? 2.63 : 4.1
        wheel.orb(
          ...polar(r, a, 1.12 + j),
          1.05,
          0.68,
          3.57,
          j ? zone.crown[1] : zone.crown[0],
          [-0.29, a, 0],
          true,
        )
      }
    }
    body.tube(0, 11.5, 0, 0.34, 0.48, 8, '#37926b')
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12
      wheel.orb(...polar(2.65, a, 7.3), 1.26, 0.63, 3.13, zone.crown[j % 3], [-0.43, a, 0], true)
    }
    lit.orb(0, 16.52, 0, 1.77, 1.46, 1.77, '#ffab22', null, true)
    top = 18
  } else {
    pivot = 12.58 + 1.57 * width
    for (let i = 0; i < sides; i++) {
      const a = (tau * i) / sides
      const h = 4.7 + rng() * 5.2
      body.tube(...polar(3.34, a, h / 2), 0.7, 1.36, h, zone.roof, null, 5)
      body.tube(...polar(3.34, a, h + 1), 0.016, 0.74, 2, i % 2 ? '#ace3ff' : trim, null, 5)
      lit.tube(...polar(3.94, a, h / 2), 0.042, 0.145, h, accent, null, 6)
    }
    for (let i = 0; i < 3; i++) {
      const r = 3.57 + i * 0.935 * width
      wheel.add(new T.TorusGeometry(r, 0.145, 8, 64), 0, 0, 0, 1, 1, 1, gold, [
        0.14 + i * 0.39,
        0.09 + i * 0.6,
        0,
      ])
      for (let k = 0; k < 32; k++) {
        const pt = vec(r * cos((k * tau) / 32), r * sin((k * tau) / 32), 0).applyEuler(
          new T.Euler(0.14 + i * 0.39, 0.09 + i * 0.6, 0),
        )
        wheel.orb(...pt, 0.115, 0.115, 0.115, plaster)
      }
    }
    lit.orb(0, pivot, 0, 2.37, 2.37, 2.37, accent, null, true)
    const barrel = (u) => vec(u * 3.19, 7.67 + 1.68 * u, 1.35 * u)
    body.beam(barrel(-1.03), barrel(0.64), 0.49, gold, 22)
    body.beam(barrel(0.64), barrel(1.18), 0.58, wood, 22)
    for (const s of [-1, -0.76, 0, 0.31, 0.65, 1.16])
      body.beam(barrel(s), barrel(s + 0.033), 0.639, gold, 22)
    lit.beam(barrel(1.19), barrel(1.21), 0.507, '#66bedd', 22)
    body.tube(0, 6.41, 0, 0.24, 0.61, 2.65, gold, null, 18)
    body.tube(0, 3, 0, 1.69, 2.24, 5.75, navy)
    top = pivot + 6
  }
  // An outer ring of keys or hanging bells belongs to the collaborator.
  const n = input.friend ? 16 : 12
  for (let j = 0; j < n; j++) {
    const a = (tau * j) / n,
      r = 5.94
    const v = recipe.notes[j] - 59
    const h = 0.48 + v * 0.051
    const y = 1.83
    crown.beam(polar(r, a, y), polar(r, a + tau / n, y), 0.059, gold)
    if (input.friend) {
      crown.tube(...polar(r, a, y + h * 0.5), 0.035, 0.04, h, gold)
      crown.tube(...polar(r, a, y + h), 0.085, 0.31, 0.48, accent, null, 8)
      crown.orb(...polar(r, a, y + h - 0.23), 0.14, 0.14, 0.14, plaster)
    } else {
      crown.box(...polar(r, a, y + h * 0.5), 0.85, h, 0.41, j % 3 === 0 ? navy : plaster, [0, a, 0])
      crown.box(...polar(r, a, y + h), 0.87, 0.08, 0.46, gold, [0, a, 0])
    }
  }
  const shell = body.flush(root, matte())
  const glow = lit.flush(root, new T.MeshBasicMaterial({ vertexColors: true }), false)
  const rotor = wheel.flush(root, matte(), false),
    chimes = crown.flush(root, matte(), false)
  rotor.position.set(0, pivot, family === 1 ? 4.53 : 0)
  shell.name = 'Structure'
  glow.name = 'Lights'
  rotor.name = 'Rotor'
  chimes.name = input.friend ? 'Bells' : 'Keys'
  root.scale.setScalar(recipe.size)
  return {
    root,
    top: top * recipe.size,
    step(t, phase, beat, energy) {
      glow.material.color.setScalar(0.17 + phase ** 2 * 2.71 + beat * 2.1)
      if (family === 3) rotor.rotation.z = sin(t * 0.74) * 0.53 + energy * 0.3
      else if (family === 1) rotor.rotation.z = t * 0.42 + energy * 0.48
      else rotor.rotation.y = t * (family === 0 ? 0.3 : 0.53) + energy * 0.58
      chimes.rotation.y = t * 0.106 + energy * 0.36
      chimes.position.y = beat * 0.63
      chimes.scale.setScalar(1 + beat * 0.057)
    },
  }
}
