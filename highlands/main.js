import * as T from 'three'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource/instrument-serif/latin-italic.css'
import './style.css'
import { terrain, woodland, vec, mix, smooth } from './land.js'
import { lighting } from './light.js'
import { meadow } from './field.js'
import { life } from './life.js'
import { migration } from './whale.js'
import { village } from './village.js'
import { theater } from './theater.js'
import { pilot, locations } from './pilot.js'
import { gallery, picking } from './gallery.js'
import { ui } from './ui.js'
const $ = (id) => document.getElementById(id)
const canvas = $('landscape'),
  compact = innerWidth < 760 || matchMedia('(pointer:coarse)').matches
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(53, innerWidth / innerHeight, 0.115, 680)
camera.layers.enable(1)
let renderer
try {
  renderer = new T.WebGLRenderer({ canvas, powerPreference: 'high-performance' })
} catch (err) {
  $('loading').textContent = 'WebGL 2를 지원하는 브라우저에서 열어 주세요.'
  throw err
}
renderer.info.autoReset = false
const light = lighting(scene, renderer, compact)
const player = pilot(camera, canvas, reduce, (i) => hud.mode(i))
let dirty = true,
  phase = 0.21,
  day = 0.21,
  time = 0,
  opening = null,
  showing = null,
  waiting = false,
  first = true,
  index = 0
const prints = gallery(scene, () => {
  dirty = true
})
const hud = ui({
  exhibit: prints.update,
  ...player,
  mode: () => player.mode,
  revisit(v) {
    opening = null
    day = v.phase
    player.restore(v)
    dirty = true
  },
  day(v) {
    opening = null
    day = v
    dirty = true
  },
  capture() {
    waiting = true
    dirty = true
  },
  screen(img, record) {
    showing = record
    stage.setPicture(img, record.track, time, reduce.matches)
    opening = { start: time, from: phase }
    player.travel(3, true)
    dirty = true
  },
  forget(record) {
    if (record === showing) {
      opening = null
      showing = null
      stage.setPicture(null, 0, time)
      dirty = true
    }
  },
})
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  camera.aspect = w / h
  renderer.setPixelRatio(
    Math.min(
      compact ? 1.3 : 1.35,
      Math.max(devicePixelRatio, compact ? 1 : 1.1),
      Math.sqrt((compact ? 770000 : 2150000) / (w * h)),
    ),
  )
  renderer.setSize(w, h, false)
  light.resize(canvas.width, canvas.height)
  dirty = true
}
resize()
window.addEventListener('resize', resize)
reduce.addEventListener('change', () => (dirty = true))
canvas.addEventListener('webglcontextrestored', () => (dirty = true))
terrain(scene, compact)
woodland(scene, compact)
const motion = life(scene),
  grass = meadow(scene, compact),
  town = village(scene),
  whales = migration(scene),
  stage = theater(scene)
picking(canvas, camera, whales.pod, prints.frames, () => player.join(whales.pod[0]), hud.recall)
const anchors = locations.map((l) => vec(...l.pin))
function orient(state) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  const taken = []
  let nearest = Infinity
  locations.forEach((loc, i) => {
    const sq = Math.hypot(camera.position.x - loc.eye[0], camera.position.z - loc.eye[2])
    if (sq < nearest) {
      nearest = sq
      index = i
    }
    const v = anchors[i].clone().project(camera)
    const x = Math.round(w * (v.x + 1) * 0.5),
      y = Math.round(h * (1 - v.y) * 0.5)
    const btn = hud.pins[i]
    const hit = taken.some((p) => Math.abs(x - p.x) < 133 && Math.abs(y - p.y) < 54)
    btn.hidden =
      hit ||
      state.flight ||
      v.z > 1 ||
      v.z < 0 ||
      x < 67 ||
      x > w - 67 ||
      y < 110 ||
      y > h * 0.67 ||
      sq < 13
    if (!btn.hidden) {
      taken.push({ x, y })
      btn.style.left = x + 'px'
      btn.style.top = y + 'px'
    }
  })
  if (state.flight && state.mode !== 3) index = state.latest
  hud.update(index, phase, !!showing, state.mode, day)
}
let sample,
  previous = 0
if (new URLSearchParams(location.search).has('measure')) {
  const gl = renderer.getContext(),
    dbg = gl.getExtension('WEBGL_debug_renderer_info')
  window.highlands = {
    measure: (frames = 100) =>
      new Promise((resolve) => {
        sample = { resolve, frames, ms: [] }
      }),
    read: () => ({
      time,
      phase,
      index,
      mode: player.mode,
      moving: player.moving,
      zoom: player.viewpoint().zoom,
      position: camera.position.toArray(),
      direction: camera.getWorldDirection(vec()).toArray(),
      photo: showing?.url ?? '',
      whale: whales.focus(camera),
      cards: prints.frames
        .filter((m) => m.visible)
        .map((m) => {
          const v = m.localToWorld(vec(0, -0.7, 0)).project(camera)
          return [Math.round(((1 + v.x) * innerWidth) / 2), Math.round(((1 - v.y) * innerHeight) / 2)]
        }),
      device: dbg && gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL),
      size: [canvas.width, canvas.height],
      stats: { ...renderer.info.render },
    }),
  }
}
function tick(ms) {
  requestAnimationFrame(tick)
  const elapsed = ms - previous
  previous = ms
  if (document.hidden) return
  const dt = Math.min(0.095, elapsed * 0.001)
  const still = reduce.matches
  if (
    still &&
    !dirty &&
    !sample &&
    !player.moving &&
    !player.invalid &&
    !opening &&
    !waiting &&
    Math.abs(phase - day) < 0.001
  )
    return
  if (!still) time += dt
  if (opening) {
    const k = still ? 1 : smooth(0, 5.2, time - opening.start)
    day = phase = mix(opening.from, 0.93, k)
    if (k === 1) opening = null
  } else phase = mix(phase, day, still ? 1 : 1 - Math.exp(-dt * 8))
  const lift = stage.step(time, phase, still)
  whales(time, phase, lift)
  prints.step(time)
  const state = player.update(dt)
  orient(state)
  motion(time, phase)
  grass(time)
  town(time, phase)
  renderer.info.reset()
  light.render(camera, time, phase, first || still)
  if (first) {
    canvas.dataset.ready = 'true'
    $('loading').hidden = true
    first = false
  }
  if (waiting) {
    waiting = false
    const stillFrame = document.createElement('canvas')
    const scale = Math.min(1, 1440 / Math.max(canvas.width, canvas.height))
    stillFrame.width = Math.round(canvas.width * scale)
    stillFrame.height = Math.round(canvas.height * scale)
    stillFrame.getContext('2d').drawImage(canvas, 0, 0, stillFrame.width, stillFrame.height)
    hud.compose(stillFrame.toDataURL('image/jpeg', 0.91), index, { ...player.viewpoint(), phase })
  }
  if (sample) {
    sample.ms.push(elapsed)
    if (sample.ms.length >= sample.frames) {
      sample.resolve(sample.ms)
      sample = null
    }
  }
  dirty = false
}
requestAnimationFrame(tick)
