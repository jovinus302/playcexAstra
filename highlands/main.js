import { society } from '../atlas/society.js'
import '../atlas/social.css'
import * as T from 'three'
import { hash } from '../src/memory.js'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource/instrument-serif/latin-italic.css'
import './style.css'
import { vec, mix, smooth } from './land.js'
import { lighting } from './light.js'
import { continuity } from '../atlas/continuity.js'
import { purpose } from '../atlas/activity.js'
import { rides, preference } from '../atlas/rides.js'
import { grove, address, viewpoint } from '../atlas/places.js'
import { assemble } from '../atlas/landscape.js'
import { loadAtlas, studio } from '../atlas/studio.js'
import '../atlas/studio.css'
import { life } from './life.js'
import { migration } from './whale.js'
const catalog = loadAtlas()
let active = catalog.current,
  rendered = active,
  draft = null,
  near = true,
  worldRoot,
  buildTime = 0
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
  phase = active.daylight,
  day = phase,
  time = 0,
  opening = null,
  showing = null,
  waiting = false,
  first = true,
  index = 0
const prints = gallery(scene, () => {
  dirty = true
})
const hud = ui(
  {
    exhibit: prints.update,
    go(i) {
      if (i === 1) visit(active)
      else if (i === 0) player.travel(i)
      else journey(locations[i].title, vec(...locations[i].pin), () => player.travel(i))
    },
    strike(i) {
      social.observe('key', active.keys[i], active)
      sites.all.get(active.id).pulses.strike(i, time)
      dirty = true
    },
    ...player,
    mode: () => player.mode,
    revisit(v, origin) {
      const before = catalog.library.find((p) => hash(p.id) === origin)
      if (before && before.id !== active.id) select(before)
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
      stage.setPicture(img, record.track, time, reduce.matches, active.input.friend)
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
  },
  active,
)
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
window.addEventListener('drift-texture', () => {
  dirty = true
})
reduce.addEventListener('change', () => (dirty = true))
canvas.addEventListener('webglcontextrestored', () => (dirty = true))
const started = performance.now()
worldRoot = assemble(scene, catalog.library[0], compact)
const sites = grove(scene, catalog, worldRoot)
buildTime = performance.now() - started
const motion = life(scene),
  whales = migration(scene),
  stage = theater(scene)
const markers = new Map()
const anchors = locations.map((l) => vec(...l.pin))
function sync() {
  sites.refresh()
  for (const [id, btn] of markers)
    if (!sites.all.has(id)) {
      btn.remove()
      markers.delete(id)
    }
  for (const p of catalog.library)
    if (!markers.has(p.id)) {
      const btn = document.createElement('button')
      btn.className = 'pin glass memoryPin'
      btn.textContent = p.form
      btn.title = p.input.title
      btn.onclick = () => visit(p)
      $('markers').append(btn)
      markers.set(p.id, btn)
    }
}
function select(profile) {
  active = rendered = catalog.current = profile
  const point = viewpoint(active.slot)
  Object.assign(locations[1], point)
  anchors[1].copy(address(active.slot)).y += 19
  light.climate(active.zone)
  hud.change(active)
  dirty = true
}
const trip = rides(scene, camera, reduce, () => {
  player.home()
  dirty = true
})
let favorite = 'walk'
try {
  favorite = JSON.parse(localStorage.getItem('drift.travel') || 'null')?.vehicle ?? 'walk'
} catch {}
if (!['horse', 'car', 'walk'].includes(favorite)) favorite = 'walk'
function journey(title, pos, arrive, force = false) {
  if ((favorite === 'walk' && !force) || reduce.matches) return arrive()
  const vehicle = favorite === 'walk' ? 'car' : favorite
  $('arrive').hidden = false
  trip.start(vehicle, { title, x: pos.x, z: pos.z }, arrive)
}
function rideLabel() {
  $('ride').textContent = { car: '스포츠카', horse: '승마', walk: '이동 취향' }[favorite]
}
rideLabel()
$('ride').onclick = () => $('garage').showModal()
$('garageClose').onclick = () => $('garage').close()
function prefer(vehicle) {
  if (!vehicle) {
    $('rideHelp').textContent = '스포츠카, 말, 산책 중 하나를 골라 주세요.'
    return
  }
  favorite = vehicle
  rideLabel()
  try {
    localStorage.setItem('drift.travel', JSON.stringify({ vehicle }))
  } catch {
    hud.message('이번 방문에만 적용돼요.')
  }
  $('garage').close()
  if (vehicle === 'walk') {
    player.home()
    return
  }
  $('arrive').hidden = true
  trip.start(vehicle)
}
document.querySelectorAll('[data-ride]').forEach((b) => (b.onclick = () => prefer(b.dataset.ride)))
$('vehicle').onsubmit = (e) => {
  e.preventDefault()
  prefer(preference($('taste').value.trim()))
}
function visit(profile, quick = false) {
  select(profile)
  day = profile.daylight
  opening = null
  const land = () => player.visit(viewpoint(profile.slot))
  if (quick) land()
  else journey(profile.input.title, address(profile.slot), land)
}
sync()
select(active)
studio(catalog, {
  preview(profile, close) {
    const start = performance.now()
    draft = rendered = profile
    near = close
    dirty = true
    sites.preview(profile)
    light.climate(profile.zone)
    buildTime = performance.now() - start
  },
  cancel() {
    draft = null
    rendered = active
    sites.clear()
    light.climate(active.zone)
    camera.clearViewOffset()
    dirty = true
  },
  enter(profile, added) {
    if (added) social.observe('place', profile.seed % 256, profile)
    const fresh = !!draft
    draft = null
    sites.clear()
    sync()
    camera.clearViewOffset()
    visit(profile, fresh)
  },
  erase(p) {
    flow.erase(p)
    social.erase(p)
    sync()
    dirty = true
  },
  message: hud.message,
})
const social = society(scene, camera, catalog, {
  dirty() {
    dirty = true
  },
  message: hud.message,
  track: player.watch,
  leave: () => player.release(),
  favorite: () => favorite,
})
const flow = continuity(scene, camera, catalog, {
  people: social.people,
  journal: social.journal,
  dirty() {
    dirty = true
  },
  message: hud.message,
  capture() {
    waiting = 'link'
    dirty = true
  },
  focus(p) {
    visit(p, true)
  },
  perform(result, p) {
    if (active.id === p.id) hud.perform(result)
  },
  night(p) {
    if (active.id === p.id) {
      opening = null
      day = 0.97
      dirty = true
    }
  },
  reset(p, job) {
    if (p && p.id === active.id) {
      hud.change(active)
      if (job.kind === 'stars' && day === 0.97) day = p.daylight
    }
  },
})
$('connect').onclick = () => {
  waiting = 'link'
  dirty = true
}
$('act').onclick = () => {
  const kind = purpose(active)
  if (kind === 'route') {
    journey(
      active.input.title,
      address(active.slot),
      () => {
        player.visit(viewpoint(active.slot))
        hud.message('호숫길을 완주했어요.')
      },
      true,
    )
  } else {
    waiting = 'place'
    dirty = true
  }
}
function previewCamera() {
  const mobile = innerWidth < 760
  if (near) {
    const target = address(draft.slot)
    const a =
      (draft.slot === 0 ? -0.73 : Math.atan2(-target.x, -target.z - 7)) + 0.19 * Math.sin(time * 0.16)
    const distance = mobile ? 39 : 32
    camera.position.copy(target).add(vec(distance * Math.sin(a), 14, distance * Math.cos(a)))
    camera.lookAt(target.clone().add(vec(0, 10, 0)))
  } else {
    camera.position.set(0, 86, 98)
    camera.lookAt(mobile ? 7 : 2, 12, 0)
  }
  camera.fov = mobile ? 77 : 53
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  camera.setViewOffset(w, h, mobile ? 0 : -Math.min(204, w * 0.21), mobile ? h * 0.253 : 0, w, h)
  camera.updateMatrixWorld()
}
picking(
  canvas,
  camera,
  whales.pod,
  prints.frames,
  () => player.join(whales.pod[0]),
  hud.recall,
  social.pick,
)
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
  for (const p of catalog.library) {
    const btn = markers.get(p.id)
    const v = address(p.slot)
    v.y += 17
    v.project(camera)
    const x = (v.x + 1) * w * 0.5,
      y = (1 - v.y) * h * 0.5
    btn.hidden =
      p.id === active.id ||
      state.flight ||
      v.z > 1 ||
      v.z < 0 ||
      x < 65 ||
      x > w - 65 ||
      y < 119 ||
      y > h * 0.66 ||
      taken.some((t) => Math.abs(t.x - x) < 104 && Math.abs(t.y - y) < 54)
    if (!btn.hidden) {
      btn.style.left = x + 'px'
      btn.style.top = y + 'px'
      taken.push({ x, y })
    }
  }
  if (state.flight && state.mode !== 3) index = state.latest
  if (player.watching) index = 0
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
      social: social.report,
      linking: flow.linking,
      activities: flow.report,
      travel: trip.state,
      generated: {
        places: catalog.library.map((p) => [p.slot, p.input.title]),
        addresses: catalog.library.map((p) => address(p.slot).toArray()),
        strikes: sites.all.get(active.id).pulses.strikes,
        title: rendered.input.title,
        form: rendered.form,
        climate: rendered.zone.id,
        seed: rendered.seed,
        ms: buildTime,
        playing: hud.performing,
        beat: hud.beat,
        draft: !!draft,
        meshes: renderer.info.memory.geometries,
      },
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
    !flow.busy &&
    !social.busy &&
    !trip.active &&
    !player.moving &&
    !player.invalid &&
    !opening &&
    !waiting &&
    Math.abs(phase - day) < 0.001
  )
    return
  if (!still) time += dt
  if (opening && !draft) {
    const k = still ? 1 : smooth(0, 5.2, time - opening.start)
    day = phase = mix(opening.from, 0.93, k)
    if (k === 1) opening = null
  } else if (!draft) phase = mix(phase, day, still ? 1 : 1 - Math.exp(-dt * 8))
  const lift = stage.step(time, phase, still)
  whales(time, phase, lift)
  prints.step(time)
  if (!flow.linking && !draft && !trip.active) {
    flow.step(dt, time, still)
    social.step(dt, {
      phase,
      whale: whales.pod[0].position,
      still,
      busy: flow.busy,
      linking: flow.linking,
      trip,
    })
  }
  if (flow.linking) flow.map()
  else if (trip.active) trip.update(dt)
  else if (draft) previewCamera()
  else orient(player.update(dt))
  if (flow.linking || draft || trip.active) {
    flow.step(dt, time, still)
    social.step(dt, {
      phase,
      whale: whales.pod[0].position,
      still,
      busy: flow.busy,
      linking: flow.linking,
      trip,
    })
  }
  const ambient = draft ? draft.daylight : phase
  motion(time, ambient)
  const playing = !draft && hud.performing
  sites.step(time, ambient, playing, playing && !still ? hud.beat : 0, still ? 0 : dt, active)
  renderer.info.reset()
  light.render(camera, time, ambient, first || still)
  if (first) {
    canvas.dataset.ready = 'true'
    $('loading').hidden = true
    first = false
  }
  if (waiting && !trip.active) {
    const kind = waiting
    waiting = false
    const stillFrame = document.createElement('canvas')
    const scale = Math.min(1, 1440 / Math.max(canvas.width, canvas.height))
    stillFrame.width = Math.round(canvas.width * scale)
    stillFrame.height = Math.round(canvas.height * scale)
    stillFrame.getContext('2d').drawImage(canvas, 0, 0, stillFrame.width, stillFrame.height)
    if (kind === true)
      hud.compose(
        stillFrame.toDataURL('image/jpeg', 0.91),
        index,
        { ...player.viewpoint(), phase },
        () => flow.link(stillFrame),
      )
    else flow.link(stillFrame, kind === 'place' ? active : null)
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
