import * as T from 'three'
import { Batch, vec, rgb, sin, cos, tau, matte, height } from '../highlands/land.js'
import { random } from '../src/memory.js'
import { landmark } from './landmark.js'
import { notes } from './notes.js'

// Coordinates remain attached to a record when other records are removed.
const shores = [
  [17, 49],
  [-34, 25],
  [43, -21],
  [-48, -10],
  [10, -53],
  [-23, -54],
  [45, 24],
  [-48, 12],
]
export function address(slot) {
  if (slot < shores.length) {
    const [x, z] = shores[slot]
    return vec(
      x,
      slot === 0 ? 3.42 : slot === 4 || slot === 5 ? 31 : Math.max(2.4, height(x, z) + 1.4),
      z,
    )
  }
  const k = slot - shores.length,
    a = ((k % 16) * tau) / 16 + 0.245
  return vec(87 * sin(a), 50 + Math.floor(k / 16) * 35, 87 * cos(a))
}
export function viewpoint(slot) {
  const p = address(slot)
  if (!slot) return { eye: [-2, 16, 73], at: [17, 13.4, 49] }
  const a = Math.atan2(-p.x, -p.z - 7) + 0.19
  return { eye: [p.x + 37 * sin(a), p.y + 14, p.z + 37 * cos(a)], at: [p.x, p.y + 10, p.z] }
}
export function release(root) {
  root.removeFromParent()
  root.traverse((o) => {
    if (o.geometry) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
}
export function buildPlace(scene, profile, slot) {
  const root = new T.Group(),
    m = landmark(profile),
    r = random(profile.seed),
    zone = profile.zone
  const stones = new Batch(),
    lights = new Batch()
  root.position.copy(address(slot))
  scene.add(root)
  root.add(m.root)
  if (profile.family === 3 || profile.family === 1) {
    const view = vec(...viewpoint(slot).eye).sub(root.position)
    m.root.rotation.y = Math.atan2(view.x, view.z)
  }
  const radius = 7.8 + r() * 1.24
  stones.tube(0, -1.93, 0, radius, slot >= 8 ? 4.37 : radius + 1, 3.5, zone.roof, null, 16)
  stones.tube(0, -0.3, 0, radius, radius + 0.19, 0.55, zone.ground[1], null, 24)
  for (let i = 0; i < 27; i++) {
    const a = (i * tau) / 27,
      x = radius * sin(a),
      z = radius * cos(a)
    const h = 0.65 + 2 * r()
    stones.orb(x, -0.53, z, 1.34, h, 1.63, i % 3 ? zone.ground[0] : zone.ground[1], [a, 0, 0.15])
    if (i % 4 === 0) {
      const t = 2.3 + 3 * r()
      stones.tube(x, t * 0.5, z, 0.083, 0.19, t, zone.bark)
      for (let j = 0; j < 7; j++) {
        const b = (j * tau) / 7
        if (zone.id === 'ice')
          stones.tube(
            x + 0.35 * sin(b),
            t + j * 0.24,
            z + 0.35 * cos(b),
            0.025,
            1.34 - 0.146 * j,
            1.77,
            zone.crown[j % 3],
            null,
            6,
          )
        else
          stones.orb(
            x + 0.94 * sin(b),
            t + 0.85 * r(),
            z + 0.94 * cos(b),
            1.26,
            0.98,
            1.09,
            zone.crown[j % 3],
            [b, 0.2, 0],
            true,
          )
      }
    } else lights.orb(x, 1.6, z, 0.117, 0.21, 0.117, profile.accent)
  }
  if (slot >= 8 || slot === 4 || slot === 5) stones.tube(0, -5.8, 0, 6, 0.1, 8, zone.roof, null, 8)
  const env = new T.Group()
  root.add(env)
  stones.flush(env, matte())
  lights.flush(env, new T.MeshBasicMaterial({ vertexColors: true }), false)
  const pulses = notes(root, vec(0, 0, 0))
  return {
    profile,
    slot,
    root,
    pulses,
    step(t, phase, on, beat, dt) {
      m.step(t, phase, on ? beat : 0, on ? t : 0)
      pulses.step(t, on && dt > 0)
    },
    dispose() {
      release(root)
    },
  }
}
export function grove(scene, catalog, home) {
  const all = new Map()
  let preview = null
  function refresh() {
    for (const [id, v] of all)
      if (!catalog.library.some((p) => p.id === id)) {
        v.dispose()
        all.delete(id)
      }
    catalog.library.forEach((p) => {
      if (all.has(p.id)) return
      all.set(p.id, p.slot === 0 ? { ...home, profile: p, slot: 0 } : buildPlace(scene, p, p.slot))
    })
  }
  refresh()
  return {
    all,
    refresh,
    clear() {
      preview?.dispose()
      preview = null
    },
    preview(p) {
      if (preview?.profile.id === p.id) return
      this.clear()
      if (!all.has(p.id)) preview = buildPlace(scene, p, p.slot)
    },
    step(t, phase, on, beat, dt, active) {
      all.forEach((v) =>
        v.step(t, phase, on && v.profile.id === active.id, v.profile.id === active.id ? beat : 0, dt),
      )
      preview?.step(t, phase, false, 0, dt)
    },
  }
}
