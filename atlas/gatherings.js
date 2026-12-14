import { weave } from '../highlands/weave.js'
import { finish } from '../highlands/finishes.js'
import * as T from 'three'
import {
  Batch,
  vec,
  tau,
  PI,
  sin,
  cos,
  smooth,
  matte,
  height,
  roadPoint,
  stops,
} from '../highlands/land.js'
import { address, release } from './places.js'
import { random } from '../src/memory.js'
const lamp = () => new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(2.6, 2.3, 1.65) })
const wood = '#583521',
  cream = '#ffeac2',
  gold = '#ffbe63',
  teal = '#354045'
export const addresses = { hill: '내 언덕', house: '유나의 집', village: '노을 빌리지' }
export function meetAt(id) {
  const a = stops[id]
  if (id === 'hill') return { point: vec(0.55, height(0.55, 80.1), 80.1), yaw: 0 }
  const point = roadPoint(a, -7.45)
  point.y += 0.41
  return { point, yaw: -a }
}
export function terrace(scene, id) {
  const house = id === 'house'
  const { point, yaw } = meetAt(id)
  const g = new T.Group(),
    b = new Batch(),
    l = new Batch()
  g.position.copy(point)
  g.rotation.y = yaw
  scene.add(g)
  b.box(0, -2.71, -3, 15, 5.2, 10, '#69554c')
  for (let i = 0; i < 38; i++)
    b.box((i - 18.5) * 0.39, -0.089, -3, 0.376, 0.174, 10, i % 3 ? '#b78460' : '#bd9367')
  for (const side of [-1, 1])
    for (let i = 0; i < 6; i++) {
      b.tube(7.2 * side, 0.51, 1.44 - i * 1.74, 0.088, 0.099, 1.09, wood)
      b.box(7.2 * side, 1, 1.44 - i * 1.74, 0.111, 0.128, 1.78, wood)
      if (i % 2 === 0) l.orb(7.2 * side, 1.16, 1.44 - i * 1.74, 0.144, 0.19, 0.144, gold)
    }
  if (house) {
    b.box(0, 1.97, -5.72, 8.5, 3.95, 4.8, '#513320')
    const tile = new Batch(),
      siding = new Batch()
    for (const s of [-1, 1]) {
      for (let k = 0; k < 12; k++)
        siding.box(s * (0.07 + k * 0.143), 1.21, -3.221, 0.135, 2.42, 0.052, '#633f29')
      for (let k = 0; k < 8; k++)
        siding.box(s * (0.086 + k * 0.168), 0.025, -2.98, 0.164, 0.053, 0.81, '#69412d')
      b.box(s * 0.707, 1.29, -3.157, 0.123, 2.64, 0.155, '#3d2b21')
      b.box(s * 0.612, 1.204, -3.11, 0.046, 2.33, 0.018, '#93663d')
      for (const y of [0.5, 1.47, 2.25]) b.box(s * 0.33, y, -3.12, 0.596, 0.054, 0.132, wood)
      for (const [x, y, z, size] of [
        [0.93, 1.91, -2.95, 0.63],
        [1.69, 0.389, -1.67, 0.76],
        [3.7, 0.4, -1.59, 0.61],
      ]) {
        const pos = vec(x * s, y, z)
        for (const sign of [-1, 1]) {
          for (const j of [-1, 1])
            b.box(
              pos.x + j * size * 0.19,
              y,
              z + sign * size * 0.19,
              size * 0.027,
              size * 0.68,
              size * 0.027,
              '#38261c',
            )
          b.box(pos.x, y + sign * 0.339 * size, z, size * 0.472, size * 0.061, size * 0.47, wood)
        }
        b.add(new T.TorusGeometry(size * 0.128, 0.012, 6, 15), pos.x, y + 0.41 * size, z, 1, 1, 1, wood)
        l.orb(pos.x, y, z, size * 0.128, size * 0.239, size * 0.128, '#ffac47', null, true)
      }
      const fire = new T.PointLight('#ffac53', 1.97, 3.98, 2)
      fire.position.set(1.58 * s, 0.72, -1.47)
      g.add(fire)
    }
    b.box(0, 2.54, -3.17, 1.68, 0.173, 0.173, wood)
    b.box(0, 0.04, -2.86, 1.73, 0.098, 0.97, '#65503a')
    b.box(0, 4.14, -5.72, 5.4, 1.95, 4.6, wood)
    b.box(0, 5.54, -5.72, 2.84, 0.93, 4.6, wood)
    b.box(0, 1.21, -3.29, 1.3, 2.42, 0.15, teal)
    l.orb(0.42, 1.17, -3.172, 0.053, 0.053, 0.063, gold)
    for (const s of [-1, 1]) {
      tile.box(s * 2.26, 5.04, -5.72, 5.77, 0.33, 5.83, teal, [0, 0, -s * 0.55])
      for (let i = 0; i < 8; i++)
        b.box(s * (0.21 + i * 0.615), 6.43 - i * 0.38, -5.72, 0.128, 0.11, 5.87, '#463d39', [
          0,
          0,
          -s * 0.55,
        ])
      b.box(s * 4.11, 1.91, -3.32, 0.25, 4.03, 0.27, wood)
      b.box(s * 2.41, 1.94, -3.27, 2.25, 1.77, 0.16, wood)
      for (const j of [-1, 1])
        for (const k of [-1, 1]) {
          const x = s * 2.41 + j * 0.502,
            y = 1.94 + k * 0.38
          const glass = new T.Mesh(
            new T.BoxGeometry(0.959, 0.727, 0.024),
            new T.MeshStandardMaterial({
              color: '#566065',
              roughness: 0.16,
              metalness: 0.58,
              emissive: k < 0 ? '#b66424' : '#744521',
            }),
          )
          glass.position.set(x, y, -3.163)
          g.add(glass)
          for (let n = -2; n <= 2; n++) b.box(x + n * 0.181, y, -3.13, 0.014, 0.73, 0.04, wood)
          for (let n = -1; n <= 1; n++) b.box(x, y + n * 0.228, -3.13, 0.97, 0.015, 0.04, wood)
        }
      for (let i = 0; i < 19; i++)
        siding.box(2.39 * s, 0.11 + i * 0.164, -3.311, 3.39, 0.155, 0.04, i % 3 ? '#95623b' : '#a67148')
      b.box(s * 2.41, 0.932, -3.07, 2.5, 0.257, 0.46, wood)
      for (let i = 0; i < 64; i++) {
        const x = s * 2.41 + sin(71 * i) * 1.09
        const y = 1.14 + 0.093 * cos(13 * i) + 0.043 * sin(8 * i)
        const z = -2.85 + 0.09 * sin(i)
        b.beam(vec(x, 1.01, -3), vec(x, y + 0.15, z), 0.006, '#305928')
        for (let k = 0; k < 3; k++)
          b.orb(
            x + 0.038 * sin(2 * k),
            y - 0.042 * k,
            z + 0.018 * k,
            0.049,
            0.081,
            0.034,
            i % 2 ? '#5a782f' : '#2f5434',
            [k * 0.69, i, 1.2],
          )
        for (let j = 0; j < 5; j++)
          b.orb(
            x + 0.024 * sin(j * 1.257),
            y + 0.161 + 0.022 * cos(j * 1.257),
            z,
            0.021,
            0.024,
            0.013,
            i % 3 ? '#ed9991' : '#fff3db',
          )
      }
    }
    tile.flush(g, weave(5, 1.47, 0.94))
    siding.flush(g, weave(6, 1.56, 0.89))
    b.box(0, 3.36, -3.183, 8.88, 0.32, 1.23, wood)
    b.box(-3, 5.47, -6.1, 0.611, 2.92, 0.71, '#7a4433')
    for (let i = -7; i <= 7; i++) {
      b.box(0.18 * i, 3.89, -3.165, 0.169, 0.63, 0.094, cream)
      if ((i + 7) % 7 !== 2 && (i + 7) % 7 !== 6)
        b.box(0.18 * i + 0.09, 4.024, -3.072, 0.089, 0.332, 0.061, '#161328')
    }
  } else {
    for (const s of [-1, 1]) {
      const x = s * 4.4
      for (const j of [-1, 1]) b.tube(x + j * 2, 1.694, -3.1, 0.082, 0.127, 3.39, wood)
      for (let i = 0; i < 10; i++)
        b.box(
          x + (i - 4.5) * 0.52,
          3.17,
          -3.2,
          0.523,
          0.114,
          3.117,
          i % 2 ? cream : s === 1 ? '#298f98' : '#de6445',
          [0.255, 0, 0],
        )
      b.box(x, 0.54, -2.971, 4.15, 1.08, 1, wood)
      for (let n = 0; n < 6; n++) {
        b.box(x + (n - 2.5) * 0.654, 1.159, -2.68, 0.612, 0.176, 0.57, '#754427')
        b.box(x + (n - 2.5) * 0.653, 0.612, -2.446, 0.622, 0.982, 0.032, '#72422b')
        for (let j = 0; j < 8; j++)
          b.orb(
            x + (n - 2.5) * 0.654 + 0.192 * sin(j * 3.3),
            1.32 + 0.073 * cos(j * 2.6),
            -2.65 + 0.151 * sin(j),
            0.083,
            0.077,
            0.076,
            n % 2 ? '#9f3526' : '#d27922',
            null,
            true,
          )
      }
      for (let i = 0; i < 21; i++)
        b.orb(
          x + (i - 10) * 0.188,
          1.34 + 0.062 * sin(i * 4),
          -2.71,
          0.146,
          0.167,
          0.19,
          i % 2 ? gold : '#df593b',
        )
    }
  }
  b.flush(g, finish('grain', 3.18, 0.7))
  l.flush(g, lamp(), false)
}
function line(group, result, sites) {
  const start = address(sites[0].slot),
    end = address(sites[1].slot)
  if (start.equals(end)) start.set(-25, 2, 27)
  const axis = end.clone().sub(start).setY(0).normalize()
  start.addScaledVector(axis, 7.6)
  end.addScaledVector(axis, -7.6)
  start.y += 20
  end.y += 20
  const curve = (u) => {
    const point = start.clone().lerp(end, u)
    point.y -= 4.15 * sin(PI * u)
    return point
  }
  const wire = new Batch(),
    bulbs = new Batch()
  for (let i = 0; i < 64; i++) wire.beam(curve(i / 64), curve((i + 1) / 64), 0.052, wood)
  for (let i = 0; i <= result.count; i++) {
    const p = curve(i / result.count),
      tip = p.clone()
    tip.y -= 0.61 + 0.084 * result.pattern[i % 5]
    wire.beam(p, tip, 0.024, wood)
    bulbs.orb(...tip, 0.19, 0.235, 0.19, i % 2 ? gold : result.colors[i % 3], null, true)
  }
  for (const p of [start, end]) {
    wire.tube(p.x, p.y - 10, p.z, 0.128, 0.35, 20, teal, null, 8)
    wire.tube(p.x, p.y, p.z, 0.48, 0.48, 0.552, wood)
    bulbs.orb(p.x, p.y + 0.46, p.z, 0.28, 0.57, 0.28, gold)
  }
  const cable = wire.flush(group, matte()),
    shine = bulbs.flush(group, lamp(), false)
  const cabin = new T.Group(),
    hull = new Batch(),
    silk = new Batch()
  group.add(cabin)
  const wicker = new Batch(),
    canvas = new Batch()
  wicker.tube(0, -1.09, 0, 1.25, 1.04, 1.17, '#bd8750', null, 24)
  hull.tube(0, -0.513, 0, 1.328, 1.31, 0.159, gold, null, 12)
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16,
      x = sin(a),
      z = cos(a)
    if (i % 2 === 0) hull.beam(vec(x * 1.19, -0.5, z * 1.19), vec(x * 1.67, 2.73, z * 1.67), 0.043, wood)
    canvas.add(
      new T.SphereGeometry(1, 28, 24),
      1.09 * x,
      4.26,
      1.09 * z,
      1.268,
      2.84,
      1.27,
      i % 2 ? '#f2e4c7' : new T.Color(result.colors[(i / 2) % 3]).lerp(new T.Color('#a73f19'), 0.51),
      [0, a, 0],
      true,
    )
    if (i % 2 === 0) {
      hull.beam(vec(1.22 * x, -0.51, 1.22 * z), vec(2.32 * x, 4.22, 2.32 * z), 0.018, '#78542d')
      hull.beam(vec(x, -1.62, z), vec(1.25 * x, -0.44, 1.25 * z), 0.031, wood)
    }
    silk.orb(1.22 * x, -0.86, 1.22 * z, 0.112, 0.134, 0.115, gold)
  }
  for (const [r, y] of [
    [2.36, 4.24],
    [2.05, 2.49],
    [1.222, -0.599],
    [1.099, -1.615],
  ]) {
    hull.add(new T.TorusGeometry(r, 0.031, 6, 64), 0, y, 0, 1, 1, 1, wood, [PI / 2, 0, 0])
  }
  wicker.flush(cabin, weave(4, 0.98, 0.94))
  canvas.flush(cabin, weave(3, 1.01, 0.59))
  hull.tube(0, 1.8, 0, 1.38, 0.57, 1.23, teal)
  hull.tube(0, 7.03, 0, 0.103, 0.682, 0.29, wood)
  hull.flush(cabin, finish('grain', 2, 0.39))
  silk.flush(cabin, lamp(), false)
  return {
    subject: cabin,
    animate(age, still) {
      const growth = still ? 1 : smooth(0, 2, age)
      for (const m of [cable, shine])
        m.geometry.setDrawRange(0, 3 * Math.floor((m.geometry.index.count / 3) * growth))
      const phase = Math.max(0, age - 2) / result.pace
      const u = still ? (phase >= 1 ? 1 : 0) : 0.5 - 0.5 * cos(PI * phase)
      cabin.position.copy(curve(u))
      cabin.rotation.z = still ? 0 : 0.05 * sin(age * 1.6)
      cabin.scale.setScalar(0.01 + 0.95 * growth)
      return phase >= 1 ? 'arrival' : null
    },
  }
}
// Reuse one curved blade at three pitches. Each offset whorl approaches the stamens.
function lilyBlade() {
  const mesh = new T.PlaneGeometry(1, 1, 4, 7)
  const { position, uv } = mesh.attributes
  for (let i = 0; i < position.count; i++) {
    const side = uv.getX(i) * 2 - 1,
      u = uv.getY(i)
    const width = Math.pow(sin(PI * u), 0.71) * (0.22 + 0.11 * u) + 0.006
    position.setXYZ(i, side * width, 0.24 * u * u + width * side * side * 0.42, u)
  }
  mesh.computeVertexNormals()
  return mesh
}
const blade = lilyBlade()
const pad = new T.CylinderGeometry(1, 0.98, 0.024, 34, 1, false, 0.16, tau - 0.32)
function lily(b, l, x, z, angle, color) {
  b.add(pad, x, 0, z, 1.09, 1, 0.94, '#397049', [0.023, angle, 0.018])
  for (let j = 1; j <= 12; j++) {
    const a = angle + (tau * j) / 13
    b.beam(vec(x, 0.022, z), vec(x + 0.91 * sin(a), 0.022, z + 0.91 * cos(a)), 0.006, '#779457', 4)
  }
  for (let row = 0; row < 3; row++) {
    const count = 10 - row * 2
    for (let i = 0; i < count; i++) {
      const a = angle + (tau * i) / count + 0.39 * row
      const tint = new T.Color(color).lerp(
        new T.Color('#fff5dc'),
        0.025 + 0.09 * row + 0.035 * sin(a * 5),
      )
      b.add(blade, x, 0.085 + row * 0.03, z, 0.97 - row * 0.13, 1, 0.87 - row * 0.125, tint, [
        -0.18 - 0.37 * row + 0.059 * cos(3 * a),
        a,
        0,
        'YXZ',
      ])
    }
  }
  l.orb(x, 0.34, z, 0.13, 0.1, 0.13, gold)
  for (let i = 0; i < 12; i++)
    b.orb(x + 0.13 * sin(i * 0.524), 0.406, z + 0.13 * cos(i * 0.524), 0.026, 0.067, 0.026, '#ffc954')
}
// The colored paper is dimmer than the burning wick and retains its hue in the bloom pass.
const shade = new T.LatheGeometry(
  Array.from({ length: 21 }, (_, i) => {
    const y = i / 10 - 1
    return new T.Vector2((0.17 + 0.16 * Math.sqrt(1 - y * y)) * (i % 2 ? 0.97 : 1), y * 0.405)
  }),
  16,
)
function paperLantern(b, l, q, color) {
  const { x, y, z } = q
  b.tube(x, y - 0.04, z, 0.15, 0.176, 0.08, wood)
  l.add(shade, x, y - 0.45, z, 1, 1, 1, new T.Color(color).multiplyScalar(0.47))
  b.tube(x, y - 0.88, z, 0.18, 0.144, 0.056, wood)
  l.orb(x, y - 0.922, z, 0.098, 0.048, 0.098, gold)
  b.tube(x, y - 1.05, z, 0.022, 0.044, 0.23, color)
}
export function buildResult(scene, job, restored) {
  const { result, work, places } = job
  const root = new T.Group(),
    rng = random(result.seed),
    b = new Batch(),
    l = new Batch()
  scene.add(root)
  let custom = null,
    age = restored ? 2 : 0
  const flowers = []
  const colors = result.colors
  const site = job.event.at
    ? (places.find((p) => job.event.at.startsWith(p.slot + '-')) ?? places[0])
    : places[0]
  const pivot = address(site.slot)
  let target = pivot.clone()
  if (work === 'line') custom = line(root, result, places)
  else if (work === 'lotus' || work === 'garden') {
    const lotus = work === 'lotus'
    target = lotus ? vec(1, 0.13, 26) : pivot
    root.position.copy(target)
    for (let j = 0; j < result.count * 2; j++) {
      const a = j * 2.4,
        r = lotus ? 2 + 10 * rng() : 8.15 + 1.4 * rng(),
        x = r * sin(a),
        z = r * cos(a)
      const h = lotus ? 0.38 : 1.03 + 1.7 * rng(),
        w = 0.4
      if (lotus) {
        flowers.push({ position: vec(x, h, z), index: j % 3 })
        lily(b, l, x, z, a, colors[j % 3])
        continue
      }
      b.tube(x, h * 0.5, z, 0.047, 0.07, h, '#336f48')
      for (let k = 0; k < 16; k++) {
        const u = (k * PI) / 4 + (k >= 8 ? 0.39 : 0)
        b.orb(
          x + w * (k >= 8 ? 0.44 : 0.73) * sin(u),
          h + (k >= 8 ? 0.13 : 0),
          z + w * (k >= 8 ? 0.44 : 0.73) * cos(u),
          w * 0.457,
          0.094,
          w,
          colors[j % 3],
          [k >= 8 ? -0.84 : -0.37, u, 0],
          true,
        )
      }
      l.orb(x, h + 0.13, z, 0.227, 0.247, 0.227, gold)
    }
  } else if (work === 'arch') {
    const base = job.event.kind === 'horse' ? 1.04 : 0.12
    target = roadPoint(base + 0.26)
    for (let i = 0; i < 6; i++) {
      const a = base + i * 0.116
      let last
      for (let j = 0; j <= 18; j++) {
        const theta = (PI * j) / 18,
          q = roadPoint(a, 4.22 * cos(theta))
        q.y += 6.21 * sin(theta)
        if (last) b.beam(last, q, 0.115, wood)
        if (j % 2 === 0) l.orb(...q, 0.2, 0.19, 0.2, colors[(j + i) % 3])
        last = q
      }
    }
  } else if (work === 'festival' || work === 'lights') {
    target = work === 'festival' ? meetAt('village').point.clone() : vec(5, 9, 5)
    root.position.copy(target)
    if (work === 'festival') {
      const yaw = meetAt('village').yaw
      for (const sign of [-1, 1])
        for (const end of [1, 2, 3]) {
          const x = sign * 10.284,
            z = -3.3 * end
          b.tube(
            x * cos(yaw) + z * sin(yaw),
            0.31,
            z * cos(yaw) - x * sin(yaw),
            0.068,
            0.13,
            11 + end * 1.39,
            wood,
          )
        }
      for (let row = 1; row <= 3; row++) {
        let previous
        for (let i = -12; i <= 12; i++) {
          const x = 0.857 * i,
            z = -3.3 * row
          const q = vec(
            x * cos(yaw) + z * sin(yaw),
            2.9 + row * 0.79 + 0.013 * i * i,
            z * cos(yaw) - x * sin(yaw),
          )
          if (previous) b.beam(previous, q, 0.022, wood)
          if (i % 2 === 0) {
            paperLantern(b, l, q, job.flower != null ? colors[0] : colors[(row + i / 2 + 6) % 3])
          }
          previous = q
        }
      }
    }
    for (let i = 0; i < result.count * 5; i++) {
      const x = (rng() - 0.5) * 54,
        y = 6 + rng() * 20,
        z = (rng() - 0.5) * 33
      l.tube(
        x,
        y,
        z,
        0.302,
        0.425,
        0.92,
        work === 'festival'
          ? new T.Color(colors[job.flower == null ? i % 3 : 0]).multiplyScalar(0.58)
          : i % 3
            ? gold
            : colors[i % 3],
        null,
        8,
      )
      b.tube(x, y - 0.49, z, 0.263, 0.219, 0.122, wood)
    }
  } else {
    root.position.copy(pivot)
    let previous
    for (let i = 0; i < result.count; i++) {
      const a = (i * tau) / result.count
      const q = vec(10 * sin(a), 13 + result.pattern[i % 5] * 0.39, 10 * cos(a))
      if (work === 'kites' || work === 'flags') {
        b.beam(vec(q.x * 0.57, 1, q.z * 0.57), q, 0.047, wood)
        b.box(...q, 1.46, 2.35, 0.145, colors[i % 3], [0, a, 0.71])
      } else if (work === 'chimes') {
        b.tube(q.x, q.y - 1.6, q.z, 0.22, 0.3, 2 + result.pattern[i % 5] * 0.22, gold)
      }
      l.orb(...q, 0.354, 0.354, 0.354, colors[i % 3])
      if (previous && work === 'stars') l.beam(q, previous, 0.048, cream)
      previous = q
    }
  }
  if (b.p.length) b.flush(root, matte())
  if (l.p.length) l.flush(root, lamp(), false)
  return {
    root,
    flowers,
    target,
    subject: custom?.subject,
    dispose: () => release(root),
    step(dt, still) {
      age += dt
      if (custom) return custom.animate(age, still)
      if (work === 'lights' || work === 'festival')
        root.position.y = target.y + (still ? 0 : sin(age * 0.61) * (work === 'festival' ? 0.17 : 1.7))
      if (work !== 'arch') root.scale.setScalar(still ? 1 : 0.01 + 0.99 * smooth(0, 2.8, age))
      return work === 'lotus' && age >= 3 ? 'bloom' : null
    },
  }
}
