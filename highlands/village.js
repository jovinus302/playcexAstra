import * as T from 'three'
import { random } from '../src/memory.js'
import { Batch, sin, cos, tau, PI, rgb, height, trail, vec, put, smooth } from './land.js'
const wood = '#64382a',
  dark = '#302336',
  brass = '#cd8441',
  white = '#ffeecc',
  tile = '#bb4624',
  teal = '#277073'
export function village(scene) {
  const town = new Batch(),
    windows = new Batch(),
    lamps = new Batch(),
    trim = new Batch(),
    rng = random(2254)
  function home(x, z, s, tower = false) {
    const y = height(x, z) - 0.3,
      h = tower ? 8 : 2.6
    const roof = rng() < 0.68 ? tile : teal,
      clay = rgb('#f0c18a').lerp(rgb('#fff6d9'), rng())
    town.box(x, y + ((h - 2) * s) / 2, z, 3.86 * s, (h + 2) * s, 3.54 * s, clay)
    for (const sign of [-1, 1]) {
      town.box(x + sign * 1.03 * s, y + (h + 0.67) * s, z, 2.72 * s, 0.29 * s, 4.44 * s, roof, [
        0,
        0,
        -sign * 0.71,
      ])
      for (const side of [-1, 1]) {
        town.box(
          x + sign * s * 0.94,
          y + (h - 1.3) * s,
          z + side * 1.8 * s,
          0.86 * s,
          1.23 * s,
          0.14 * s,
          wood,
        )
        windows.box(
          x + sign * s * 0.94,
          y + (h - 1.26) * s,
          z + side * 1.9 * s,
          0.64 * s,
          0.94 * s,
          0.084 * s,
          '#ffba5c',
        )
        town.box(
          x + sign * s * 1.87,
          y + h * s * 0.5,
          z + side * 1.75 * s,
          0.17 * s,
          h * s,
          0.17 * s,
          wood,
        )
      }
    }
    town.box(x, y + (h + 0.21) * s, z, 2.19 * s, 1.12 * s, 3.55 * s, clay)
    for (const side of [-1, 1]) {
      town.box(x, y + h * s, z + side * 1.816 * s, 3.82 * s, 0.14 * s, 0.16 * s, wood)
      for (const v of [-0.87, 0.87]) {
        town.box(x + side * 1.94 * s, y + (h - 1.26) * s, z + v * s, 0.12 * s, 1.18 * s, 0.94 * s, wood)
        windows.box(
          x + side * 2.02 * s,
          y + (h - 1.26) * s,
          z + v * s,
          0.08 * s,
          0.92 * s,
          0.72 * s,
          '#ffba58',
        )
        town.box(x + side * 2.09 * s, y + (h - 1.26) * s, z + v * s, 0.11 * s, 0.91 * s, 0.067 * s, wood)
        town.box(x + side * 2.08 * s, y + (h - 1.26) * s, z + v * s, 0.1 * s, 0.078 * s, 0.78 * s, wood)
        town.box(x + side * 2.12 * s, y + (h - 1.87) * s, z + v * s, 0.43 * s, 0.2 * s, 1.23 * s, wood)
        town.box(
          x + side * 2.12 * s,
          y + (h - 0.53) * s,
          z + v * s,
          0.51 * s,
          0.14 * s,
          1.17 * s,
          tile,
          [0, 0, -side * 0.36],
        )
        for (let j = -2; j < 3; j++)
          town.orb(
            x + side * 2.18 * s,
            y + (h - 1.65) * s,
            z + (v + j * 0.18) * s,
            0.1,
            0.12,
            0.16,
            j % 2 ? '#c84823' : '#6d941f',
          )
      }
      for (let j = 1; j <= 5; j++) {
        town.box(
          x + side * (j * 0.367) * s,
          y + (1.67 + h - j * 0.31) * s,
          z,
          0.13 * s,
          0.11 * s,
          4.47 * s,
          rgb(roof).multiplyScalar(0.64),
        )
      }
      town.box(x + side * 1.96 * s, y + 0.16 * s, z, 0.25 * s, 0.32 * s, 3.48 * s, wood)
    }
    town.box(x, y + (h + 1.57) * s, z, 0.28 * s, 0.27 * s, 4.6 * s, wood)
    town.box(x, y + 0.98 * s, z + 1.78 * s, 0.78 * s, 1.97 * s, 0.16 * s, teal)
    town.box(x - 1.14 * s, y + (h + 1) * s, z - 0.87 * s, 0.56 * s, 2.5 * s, 0.5 * s, '#915034')
    if (tower) {
      town.tube(x, y + (h + 1.38) * s, z, 1.56 * s, 1.83 * s, 2.6 * s, white, null, 8)
      town.tube(x, y + (h + 5.08) * s, z, 0.1, 2.45 * s, 5.15 * s, teal, null, 8)
      town.orb(x, y + (h + 7.8) * s, z, 0.38, 0.38, 0.38, brass)
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4
        windows.box(
          x + sin(a) * 1.66 * s,
          y + (h + 1.75) * s,
          z + cos(a) * 1.66 * s,
          0.65 * s,
          1.37 * s,
          0.19,
          brass,
          [0, a, 0],
        )
      }
    }
  }
  for (let i = 0; i < 36; i++) {
    const x = -43 - (i % 6) * 5.6 + rng() * 1.65,
      z = -43 + Math.floor(i / 6) * 6.1
    if (height(x, z) > 0) home(x, z, 0.71 + rng() * 0.42, i === 15 || i === 25)
  }
  for (let i = 0; i < 17; i++) home(-18 + rng() * 42, -57 - rng() * 15, 0.87 + rng() * 0.4, i === 5)
  // An arched railway crosses the head of the lake.
  for (let k = 0; k < 13; k++) {
    const x = -57 + k * 8,
      z = -39
    town.box(x, 4, z, 1.55, 12, 2.75, '#897267')
    town.box(x + 4, 9.39, z, 8.05, 1.2, 2.79, '#b48c6a')
    for (let j = 0; j < 11; j++) {
      const a = (PI * (j + 0.5)) / 11
      town.box(
        x + 4 + 3.92 * cos(a),
        5.57 + 3.87 * sin(a),
        z,
        1.7,
        1.27,
        2.88,
        j % 2 ? '#a88671' : '#c69975',
        [0, 0, a],
      )
    }
    for (let side of [-1, 1]) {
      town.box(x + 4, 10.46, z + side * 1.22, 8, 0.13, 0.13, wood)
      town.box(x, 10.4, z + side * 1.22, 0.29, 1.42, 0.29, wood)
      lamps.orb(x, 11.18, z + side * 1.22, 0.18, 0.22, 0.18, white)
    }
  }
  // Copper observatory and moving brass star chart.
  const X = 19,
    Z = 53,
    H = height(23, 55)
  const base = H + 9.8
  town.tube(X, H + 2.8, Z, 4.5, 5.4, 13.5, '#f6c585', null, 24)
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20,
      x = X + cos(a) * 4.76,
      z = Z + sin(a) * 4.76
    town.tube(x, H + 4.2, z, 0.17, 0.32, 10, wood)
    if (i % 2 === 0) {
      const u = a + 0.15
      town.box(X + 4.76 * cos(u), H + 6.4, Z + 4.76 * sin(u), 0.24, 3, 1.03, dark, [0, -u, 0])
      windows.box(X + 4.88 * cos(u), H + 6.48, Z + 4.88 * sin(u), 0.21, 2.66, 0.78, '#ffb24e', [
        0,
        -u,
        0,
      ])
    }
  }
  for (const y of [-5.4, -2.0, -0.7, 0])
    town.tube(X, base + y, Z, y === 0 ? 5.6 : 5.1, 5.07, 0.44, wood, null, 32)
  const dome = new T.SphereGeometry(1, 36, 22, 0, tau, 0, PI / 2)
  town.add(dome, X, base, Z, 5.04, 4.84, 5.04, teal)
  for (let i = 0; i < 12; i++)
    town.add(new T.TorusGeometry(5.06, 0.065, 5, 22, PI), X, base, Z, 1, 0.96, 1, brass, [
      0,
      (i * PI) / 12,
      0,
    ])
  town.tube(X, base + 5.1, Z, 0.74, 0.89, 1.15, wood)
  town.tube(X, base + 6.65, Z, 0.025, 0.98, 2.05, brass)
  const scope = vec(X - 3, base + 3, Z + 1),
    end = scope.clone().add(vec(-6, 3.4, 0.8))
  town.beam(scope, end, 0.81, '#294055', 18)
  for (let i = 0; i <= 6; i++) {
    const p = scope.clone().lerp(end, i / 6)
    town.beam(p, p.clone().add(vec(-0.22, 0.13, 0.03)), i === 6 ? 1.16 : 0.92, brass, 20)
  }
  town.beam(
    end.clone().add(vec(-0.238, 0.137, 0.032)),
    end.clone().add(vec(-0.286, 0.164, 0.039)),
    0.93,
    '#152843',
    24,
  )
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32,
      x = X + cos(a) * 5.82,
      z = Z + sin(a) * 5.82
    town.beam(vec(x, base - 2.38, z), vec(x, base - 1.24, z), 0.052, brass)
    town.beam(
      vec(x, base - 1.24, z),
      vec(X + cos(a + tau / 32) * 5.82, base - 1.24, Z + sin(a + tau / 32) * 5.82),
      0.071,
      wood,
    )
  }
  town.tube(X, base - 2.38, Z, 5.97, 5.85, 0.21, wood, null, 40)
  home(X - 4, Z + 5, 1.25)
  const rings = new T.Group()
  rings.position.set(X, base + 8.8, Z)
  for (let i = 0; i < 3; i++) {
    const ring = new T.Mesh(
      new T.TorusGeometry(2.22 + i * 0.39, 0.062, 5, 54),
      new T.MeshStandardMaterial({ color: '#fdad42', emissive: '#bc5624', emissiveIntensity: 0.54 }),
    )
    ring.rotation.x = i * 0.66
    ring.rotation.y = i * 1.3
    rings.add(ring)
  }
  lamps.orb(X, base + 8.8, Z, 0.65, 0.65, 0.65, '#ffd577', null, true)
  scene.add(rings)
  // Hill fences, stakes and pennants.
  for (let side of [-1, 1]) {
    let a
    for (let i = 0; i < 13; i++) {
      const z = 90 - i * 2.15,
        x = trail(z) + side * (1.98 + 0.22 * sin(i)),
        y = height(x, z)
      if ((side > 0 && i < 4) || i === 7) {
        a = null
        continue
      }
      const foot = vec(x, y, z)
      trim.box(x, y + 0.48, z, 0.128, 1.16, 0.14, wood, [0.033 * sin(i), 0, 0.09 * sin(i)])
      if (a)
        for (const h of [0.34, 0.84])
          trim.beam(a.clone().add(vec(0, h, 0)), foot.clone().add(vec(0, h, 0)), 0.069, '#8a552d')
      a = foot
    }
  }
  for (let i = 0; i < 12; i++) {
    const z = 83 - i * 2.9,
      x = trail(z) + (i % 2 ? -1.86 : 1.87),
      y = height(x, z)
    trim.tube(x, y + 0.7, z, 0.055, 0.067, 1.69, wood)
    trim.tube(x, y + 1.68, z, 0.17, 0.17, 0.43, brass)
    lamps.tube(x, y + 1.7, z, 0.181, 0.187, 0.31, '#ffab35')
    trim.tube(x, y + 1.98, z, 0.04, 0.27, 0.24, dark)
  }
  const lighting = new T.MeshBasicMaterial({ vertexColors: true })
  const lampMat = new T.MeshBasicMaterial({ vertexColors: true })
  town.flush(scene)
  trim.flush(scene)
  lamps.flush(scene, lampMat, false)
  windows.flush(scene, lighting, false)
  return (time, phase) => {
    rings.rotation.y = time * 0.37
    rings.rotation.z = sin(time * 0.4) * 0.3
    lighting.color.setScalar(0.09 + smooth(0.36, 0.93, phase) * 3.5)
    lampMat.color.setScalar(0.8 + smooth(0.28, 0.8, phase) * 4)
  }
}
