import { weave } from './weave.js'
import { finish } from './finishes.js'
import { clearRoad } from './land.js'
import * as T from 'three'
import { random } from '../src/memory.js'
import { Batch, sin, cos, tau, PI, rgb, height, trail, vec, put, smooth } from './land.js'
const wood = '#64382a',
  dark = '#302336',
  brass = '#cd8441',
  white = '#ffeecc'
export function village(scene, profile) {
  const teal = profile.zone.roof,
    tile = profile.zone.id === 'ice' ? '#8387bb' : profile.zone.id === 'bloom' ? '#4c4745' : '#7d482a'
  const masonry = new Batch(),
    shingles = new Batch(),
    town = new Batch(),
    windows = new Batch(),
    lamps = new Batch(),
    trim = new Batch(),
    rng = random(profile.seed ^ 2254)
  function home(x, z, s, tower = false) {
    if (clearRoad(x, z)) return
    const y = height(x, z) - 0.3,
      h = tower ? 8 : 2.6
    const roof = rng() < 0.68 ? tile : teal,
      clay = rgb('#866343').lerp(rgb('#d6b68b'), rng())
    town.box(x, y + ((h - 2) * s) / 2, z, 3.86 * s, (h + 2) * s, 3.54 * s, clay)
    for (const sign of [-1, 1]) {
      shingles.box(x + sign * 1.03 * s, y + (h + 0.67) * s, z, 2.72 * s, 0.29 * s, 4.44 * s, roof, [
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
    masonry.box(x, 4, z, 1.55, 12, 2.75, '#897267')
    masonry.box(x + 4, 9.39, z, 8.05, 1.2, 2.79, '#b48c6a')
    for (let j = 0; j < 11; j++) {
      const a = (PI * (j + 0.5)) / 11
      masonry.box(
        x + 4 + 3.92 * cos(a),
        5.57 + 3.87 * sin(a),
        z,
        1.7,
        1.27,
        2.88,
        j % 2 ? '#847664' : '#9d8e72',
        [0, 0, a],
      )
    }
    for (let side of [-1, 1]) {
      masonry.box(x + 4, 10.46, z + side * 1.22, 8, 0.13, 0.13, wood)
      masonry.box(x, 10.4, z + side * 1.22, 0.29, 1.42, 0.29, wood)
      lamps.orb(x, 11.18, z + side * 1.22, 0.18, 0.22, 0.18, white)
    }
  }
  // Hill fences, stakes and pennants.
  for (let side of [-1, 1]) {
    let a
    for (let i = 0; i < 13; i++) {
      const z = 90 - i * 2.15,
        x = trail(z) + side * (1.98 + 0.22 * sin(i)),
        y = height(x, z)
      if ((side > 0 && i < 8) || i === 7) {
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
    if (z > 74 && x > -4) continue
    trim.tube(x, y + 0.7, z, 0.055, 0.067, 1.69, wood)
    trim.tube(x, y + 1.68, z, 0.17, 0.17, 0.43, brass)
    lamps.tube(x, y + 1.7, z, 0.181, 0.187, 0.31, '#ffab35')
    trim.tube(x, y + 1.98, z, 0.04, 0.27, 0.24, dark)
  }
  const lighting = new T.MeshBasicMaterial({ vertexColors: true })
  const lampMat = new T.MeshBasicMaterial({ vertexColors: true })
  masonry.flush(scene, weave(7, 2.41, 0.94))
  shingles.flush(scene, weave(5, 1.83, 0.94))
  town.flush(scene, finish('grain', 3.7, 0.54))
  trim.flush(scene, finish('bark', 2, 0.4))
  lamps.flush(scene, lampMat, false)
  windows.flush(scene, lighting, false)
  return (time, phase) => {
    lighting.color.setScalar(0.09 + smooth(0.36, 0.93, phase) * 3.5)
    lampMat.color.setScalar(0.8 + smooth(0.28, 0.8, phase) * 4)
  }
}
