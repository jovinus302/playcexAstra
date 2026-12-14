import * as T from 'three'
import { Batch, vec, PI, sin, cos, rgb, smooth } from '../highlands/land.js'
import { random } from '../src/memory.js'
import { weave } from '../highlands/weave.js'

export const cast = [
  { name: '소리', role: '유나의 토끼 · 친구', color: '#ffda9d', trait: '재즈 · 피아노' },
  { name: '초점', role: '이든의 너구리 · 동료', color: '#9bded8', trait: '사진 · 여행' },
  { name: '나루', role: '나의 여우', color: '#ff9266', trait: '이동 · 초대' },
]
const ivory = '#f5e6cd',
  ink = '#16161c',
  brass = '#d1994b',
  coal = '#382821'
const oval = new T.SphereGeometry(1, 24, 16)
const ell = (b, x, y, z, w, h, d, c, r) => b.add(oval, x, y, z, w, h, d, c, r)
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
function detail(batch, parent, roughness = 0.46, metalness = 0.09) {
  return batch.flush(parent, new T.MeshStandardMaterial({ vertexColors: true, roughness, metalness }))
}
// Strokes sit on the actual ellipsoid, with their direction following the surface.
function pelt(b, rng, x, y, z, w, h, d, c, count = 320, size = 0.027, dir = 0) {
  ell(b, x, y, z, w, h, d, c)
  const tone = rgb(c)
  for (let i = 0; i < count; i++) {
    const theta = 2 * PI * rng(),
      v = rng() * 2 - 1,
      a = Math.sqrt(1 - v * v)
    const n = vec(a * sin(theta), v, a * cos(theta))
    const p = vec(x + n.x * w, y + n.y * h, z + n.z * d)
    const tangent = vec(n.z, 0, -n.x)
      .normalize()
      .multiplyScalar(size * (0.105 + 0.147 * rng()))
    const growth = n.clone().multiplyScalar(0.46)
    growth.y -= 0.72
    growth.z -= dir
    const tip = p.clone().addScaledVector(growth, size * (0.4 + 0.75 * rng()))
    const base = p.addScaledVector(n, -0.003)
    const start = b.p.length / 3
    b.p.push(...base.clone().add(tangent), ...base.sub(tangent), ...tip)
    b.n.push(...n, ...n, ...n)
    const tint = tone.clone().multiplyScalar(0.64 + 0.59 * rng())
    b.c.push(...tint, ...tint, ...tint.multiplyScalar(1.18))
    b.i.push(start, start + 1, start + 2)
  }
}
export function avatar(id, parent) {
  const hare = id === 0,
    mask = id === 1,
    fox = id === 2
  const rng = random(21454 + id)
  const coat = ['#dcb383', '#8d8278', '#ba541a'][id],
    dark = hare ? '#b08a58' : mask ? '#282123' : '#36211c'
  const fur = (b, g) => b.flush(g, weave([1, 2, 0][id], 0.285, 0.53))
  const root = group(parent),
    body = group(root),
    skull = group(body, 0, 0.233, 0.146)
  const chest = new Batch(),
    face = new Batch(),
    features = new Batch(),
    eyes = new Batch(),
    paws = [],
    ears = []
  const fluff = (b, ...a) => pelt(b, rng, ...a)
  fluff(chest, 0, 0.02, -0.028, mask ? 0.224 : 0.179, 0.309, 0.205, coat, 1350, 0.038)
  fluff(chest, 0, -0.083, -0.125, mask ? 0.218 : 0.196, 0.219, 0.201, coat, 690, 0.039)
  fluff(chest, 0, 0.036, 0.115, fox ? 0.135 : 0.14, 0.211, 0.119, mask ? '#75675b' : ivory, 690, 0.043)
  fluff(chest, 0, 0.186, 0.093, 0.135, 0.18, 0.137, coat, 312)
  fur(chest, body)
  const neck = new Batch()
  if (fox) {
    neck.add(new T.TorusGeometry(0.161, 0.022, 9, 36), 0, 0.171, 0.084, 1, 1, 1, '#812719', [
      PI * 0.5 + 0.23,
      0,
      0,
    ])
    neck.tube(0, 0.126, 0.266, 0.048, 0.048, 0.021, brass, [PI / 2, 0, 0], 28)
    neck.tube(0, 0.126, 0.28, 0.04, 0.04, 0.013, ivory, [PI / 2, 0, 0], 28)
    neck.box(0, 0.126, 0.29, 0.008, 0.065, 0.005, '#762711', [0, 0, 0.41])
    detail(neck, body)
  }
  const size = hare ? 0.154 : mask ? 0.186 : 0.172
  fluff(face, 0, 0.028, 0, size, 0.166, 0.16, coat, 1200, 0.023)
  for (const s of [-1, 1]) {
    fluff(
      face,
      s * size * 0.477,
      -0.031,
      0.027,
      size * 0.598,
      0.073,
      0.111,
      mask ? '#e2d4bb' : ivory,
      570,
      0.025,
    )
    if (mask) {
      ell(face, s * 0.087, 0.027, 0.119, 0.107, 0.052, 0.043, '#2a2324', [0, s * 0.475, s * 0.242])
      ell(face, s * 0.089, 0.083, 0.112, 0.085, 0.013, 0.022, ivory, [0, s * 0.45, -s * 0.19])
    }
    const x = s * (hare ? 0.092 : 0.078),
      z = hare ? 0.124 : mask ? 0.153 : 0.142
    ell(eyes, x, 0.038, z, 0.029, 0.028, 0.024, ink)
    ell(eyes, x, 0.037, z + 0.015, 0.021, 0.021, 0.016, fox ? '#b26a28' : '#62412a')
    ell(eyes, x, 0.037, z + 0.027, 0.013, 0.018, 0.009, ink)
    ell(eyes, x - 0.006, 0.047, z + 0.033, 0.006, 0.006, 0.004, '#fffeee')
    if (fox) ell(face, s * 0.08, 0.083, 0.133, 0.032, 0.009, 0.012, '#eab579', [0, s * 0.43, -s * 0.2])
    const ear = group(skull, s * (mask ? 0.13 : 0.087), 0.122, -0.017),
      b = new Batch()
    if (hare) {
      fluff(b, 0, 0.154, 0, 0.056, 0.205, 0.031, coat, 213, 0.015)
      ell(b, 0, 0.161, 0.019, 0.037, 0.166, 0.019, '#b87561')
      ell(b, 0, 0.161, 0.033, 0.026, 0.131, 0.008, '#edba92')
    } else if (mask) {
      fluff(b, 0, 0.028, 0, 0.061, 0.078, 0.034, ivory, 132, 0.015)
      ell(b, 0, 0.028, 0.011, 0.052, 0.065, 0.032, ink)
    } else {
      b.tube(0, 0.072, 0, 0.006, 0.084, 0.209, coat, [0, 0, 0], 14)
      b.tube(0, 0.078, 0.025, 0.003, 0.061, 0.156, coal, null, 15)
      b.tube(0, 0.055, 0.044, 0.003, 0.045, 0.116, '#edb67d', null, 14)
      b.tube(0, 0.152, 0, 0.006, 0.025, 0.05, dark, null, 14)
    }
    fur(b, ear)
    ears.push({ s, ear })
  }
  const muzzle = fox ? 0.251 : mask ? 0.203 : 0.169
  ell(face, 0, -0.012, 0.135, 0.073, 0.073, muzzle - 0.117, coat, [0.185, 0, 0])
  for (const s of [-1, 1]) {
    ell(face, s * 0.031, -0.044, muzzle - 0.042, 0.058, 0.045, 0.067, ivory)
    for (let i = -1; i < 2; i++)
      features.beam(
        vec(s * 0.054, -0.04 + i * 0.008, muzzle - 0.004),
        vec(s * 0.192, -0.049 + i * 0.054, muzzle + 0.038),
        0.00095,
        '#c8b69c',
      )
  }
  ell(features, 0, -0.021, muzzle + 0.016, 0.034, 0.023, 0.025, hare ? '#875645' : ink)
  ell(features, 0, -0.072, muzzle - 0.042, 0.059, 0.007, 0.052, coal)
  fur(face, skull)
  detail(features, skull)
  const lids = group(skull, 0, 0.038, 0)
  detail(eyes, lids, 0.196).position.y = -0.038
  const tail = group(body, 0, -0.123, -0.219),
    plume = new Batch()
  if (hare) fluff(plume, 0, 0.024, -0.061, 0.084, 0.091, 0.095, ivory, 390)
  else
    for (let j = 0; j < 10; j++) {
      const r = (mask ? 0.079 : 0.105) * (0.64 + 0.42 * sin(j * 0.339))
      const tone = mask ? (j % 3 === 0 ? dark : '#aa9986') : j >= 7 ? ivory : coat
      fluff(plume, 0, -0.018 * j + 0.0019 * j * j, -j * 0.063, r, r, 0.099, tone, 145, 0.033, 0.88)
    }
  fur(plume, tail)
  for (const s of [-1, 1])
    for (const front of [false, true]) {
      const leg = group(
        body,
        s * (front ? 0.106 : 0.147),
        front ? 0.009 : -0.056,
        front ? 0.108 : -0.124,
      )
      const lower = group(leg, 0, front ? -0.156 : -0.129, 0)
      const top = new Batch(),
        foot = new Batch()
      const base = hare ? '#edc896' : dark
      ell(top, 0, -0.066, 0, front ? 0.052 : 0.099, front ? 0.113 : 0.153, front ? 0.06 : 0.13, coat)
      ell(foot, 0, -0.065, 0.003, 0.039, 0.106, 0.046, base)
      ell(foot, 0, -0.149, 0.039, 0.045, 0.038, hare && !front ? 0.149 : 0.074, base)
      for (let j = -1; j <= 1; j++) ell(foot, 0.021 * j, -0.152, 0.089, 0.018, 0.022, 0.029, base)
      fur(top, leg)
      fur(foot, lower)
      paws.push({ leg, lower, front, s })
    }

  const tool = group(body),
    gear = new Batch()
  if (hare) {
    gear.box(0, 0, 0, 0.52, 0.063, 0.205, '#5a2b14')
    for (let i = 0; i < 15; i++) {
      const x = (i - 7) * 0.031
      gear.box(x, 0.04, 0, 0.03, 0.025, 0.186, ivory)
      if (![2, 6, 9, 13, 14].includes(i)) gear.box(x + 0.014, 0.06, 0.044, 0.016, 0.022, 0.097, ink)
    }
    gear.box(0, 0.063, 0.091, 0.52, 0.059, 0.032, coal)
    gear.box(0, 0.003, -0.11, 0.041, 0.029, 0.014, brass)
    detail(gear, tool)
  } else if (mask) {
    gear.box(0, 0, 0, 0.252, 0.139, 0.105, '#17191b')
    gear.box(0, 0.073, 0, 0.254, 0.031, 0.108, '#bbb4a8')
    gear.tube(-0.075, 0.097, 0, 0.019, 0.019, 0.022, brass)
    for (let k = 0; k < 4; k++)
      gear.tube(
        0,
        0,
        0.066 + 0.021 * k,
        0.068 - k * 0.005,
        0.068 - k * 0.005,
        0.029,
        [ink, brass, ink, '#294c61'][k],
        [PI / 2, 0, 0],
        24,
      )
    detail(gear, tool, 0.25, 0.48)
  }
  let previous = -1,
    turn = 0,
    walk = 0,
    work = 0,
    greet = 0,
    stride = 0
  function pose(t, p, yaw, act = 'idle', scale = 1, mode = 'walk', sit = act === 'ride' ? 1 : 0) {
    const snap = previous < 0 || !t || t < previous
    const dt = snap ? 1 : t - previous
    previous = t
    const blend = 1 - Math.exp(-dt * 10)
    const isWalking = act === 'walk'
    const handling = act === 'work' && !fox
    work = T.MathUtils.clamp(work + (handling ? 1 : -1) * dt * 2.15, 0, 1)
    const use = smooth(0, 1, work) * (1 - sit)
    greet += ((act === 'wave' ? 1 : 0) - greet) * blend
    walk += ((isWalking ? 1 : 0) - walk) * blend
    turn += Math.atan2(sin(yaw - turn), cos(yaw - turn)) * blend
    if (isWalking && !snap)
      stride += (Math.min(0.55, p.distanceTo(root.position)) * 2 * PI) / [0.94, 1.07, 1.27][id]
    const beat = sin(t * 5.2 + id),
      cycle = sin(stride)
    const hop = hare ? walk * 0.098 * Math.max(0, cycle) : walk * 0.027 * Math.abs(cycle)
    root.position.copy(p)
    root.rotation.set(0, turn, 0)
    root.scale.setScalar(scale * [1.08, 1.17, 1.31][id])
    body.position.y = 0.352 + hop + 0.006 * beat + 0.026 * greet * Math.max(0, beat) - 0.024 * sit
    body.rotation.set(
      0.56 * walk + 0.23 * use * (hare ? 1 : -0.25) + 0.19 * sin(sit * PI),
      0.04 * walk * cycle,
      0.045 * walk * cycle,
    )
    skull.rotation.set(
      -0.52 * walk +
        beat * (hare ? 0.075 : 0.027) +
        0.22 * greet * sin(t * 6) +
        0.14 * use * (hare ? 1 : -0.55),
      (1 - use) * (1 - walk) * (0.17 + 0.22 * mask) * sin(t * (mask ? 0.94 : 1.45) + id),
      greet * 0.21 + beat * 0.026,
    )
    for (const { s, ear } of ears) {
      ear.rotation.z = -s * ((hare ? 0.27 : fox ? 0.32 : 0.48) + 0.082 * sin(t * 3 + s) + 0.23 * greet)
      ear.rotation.x =
        -(hare ? 0.23 : 0.07) - 0.33 * walk + 0.1 * cos(t * 3 + s) + (hare ? 0.123 * beat * use : 0)
    }
    lids.scale.y = 1 - 0.96 * smooth(0.977, 1, sin(t * 2.07 + id))
    tail.rotation.set(
      0.76 * walk + 0.12 * sin(t * 2),
      (fox ? -0.43 : 0.91) + (0.17 + greet * 0.25) * sin(t * (fox ? 3.5 : 2.3)),
      0,
    )
    tail.scale.setScalar((1 - 0.91 * sit) * (fox ? 0.84 : 1))
    for (const { leg, lower, s, front } of paws) {
      const gait = hare ? (front ? cycle : -cycle) : cycle * s * (front ? 1 : -1)
      const reach = front ? (mask ? 1.83 : 1.0 + 0.15 * sin(t * 11 + s)) * use : 0
      const lift = front && s > 0 ? 0.98 * greet : 0
      leg.rotation.x =
        -0.55 * walk +
        0.61 * gait * walk -
        (front ? 0 : 0.39) * (1 - walk) -
        reach -
        lift -
        sit * (front && fox ? 1.37 : 0.46)
      lower.rotation.x =
        0.41 * Math.max(0, gait) * walk +
        (front ? 0.11 : 0.43) * (1 - walk) -
        lift * 0.49 +
        (mask && front ? -0.39 * use : 0)
    }
    tool.visible = !fox && use > 0.01 && act !== 'enter'
    tool.position.set(
      0,
      mask ? -0.14 + 0.307 * use : -0.27 + 0.045 * use,
      0.141 + (mask ? 0.234 : 0.196) * use,
    )
    tool.scale.set(0.06 + 0.94 * use, 0.21 + 0.79 * use, 0.24 + 0.76 * use)
    tool.rotation.set(mask ? -0.098 : 0.03, 0, 0.84 * (1 - use))
    root.userData.pose = act
    root.userData.instrument = tool.visible
    if (fox) neckMode(mode)
  }
  const tag = fox ? body.children.find((o) => o.material?.metalness === 0.09) : null
  function neckMode(mode) {
    if (tag) tag.material.color.set(mode === 'horse' ? '#c4ab8b' : mode === 'car' ? '#ff8e69' : 'white')
  }
  return {
    root,
    pose,
    step(t, p, working, cam) {
      const scale = working ? 3.1 : 2.24
      pose(
        t,
        p.clone().add(vec(0, -0.46 * scale, 0)),
        Math.atan2(cam.position.x - p.x, cam.position.z - p.z),
        working ? 'work' : 'idle',
        scale,
      )
    },
  }
}
