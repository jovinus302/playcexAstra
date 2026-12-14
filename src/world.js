import * as T from 'three'
import { jelly, rgb } from './jelly.js'
import { pulse, spores } from './current.js'
import { compositor, ocean } from './ocean.js'
import { random } from './memory.js'

const vec = (...a) => new T.Vector3(...a)
const clamp = T.MathUtils.clamp,
  mix = T.MathUtils.lerp
const smooth = (x) => T.MathUtils.smoothstep(x, 0, 1)

function release(group) {
  group.traverse((obj) => {
    obj.geometry?.dispose()
    obj.material?.dispose()
  })
  group.removeFromParent()
}
export function createWorld(canvas, onPick, onLabel) {
  const renderer = new T.WebGLRenderer({ canvas, powerPreference: 'high-performance', alpha: false })
  renderer.info.autoReset = false
  const gl = renderer.getContext()
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const device = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : 'unknown'
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(42, 1, 0.1, 75)
  const compact = matchMedia('(max-width: 760px), (pointer: coarse)').matches
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const sea = ocean(scene, compact),
    post = compositor(renderer, compact)
  const dust = spores()
  scene.add(dust)
  const active = new Map(),
    paths = []
  let entries = [],
    focus = 0,
    links = null,
    mode = 'explore'
  let W,
    H,
    narrow,
    aspect,
    time = 0,
    change = -10,
    birth = -10
  let yaw = 0,
    tilt = 0,
    zoom = 1,
    angle = 0,
    pitch = 0,
    scale = 1
  let centerX = 0.635,
    centerY = 0.37,
    view = 4.6,
    shift = 0
  const rng = random(97),
    far = []
  // Small unselectable organisms in the far water use no personal data.
  function atmosphere(sample) {
    for (let j = 0; j < (compact ? 7 : 17); j++) {
      const g = jelly(sample[j % sample.length], 0)
      const a = j * 2.4
      g.position.set(Math.cos(a) * (5 + rng() * 11), rng() * 11 - 5, Math.sin(a) * 11 - 7)
      g.scale.setScalar(0.17 + rng() * 0.33)
      g.rotation.z = (rng() - 0.5) * 1.3
      scene.add(g)
      far.push(g)
    }
  }
  let dirty = true
  const invalidate = () => {
    dirty = true
  }
  motion.addEventListener('change', invalidate)
  canvas.addEventListener('webglcontextrestored', invalidate)
  function resize() {
    invalidate()
    W = canvas.clientWidth
    H = canvas.clientHeight
    aspect = W / H
    narrow = W <= 760
    const dpr = Math.min(devicePixelRatio, compact ? 1.35 : 1.6, Math.sqrt(2400000 / (W * H)))
    renderer.setPixelRatio(dpr)
    renderer.setSize(W, H, false)
    post.resize(canvas.width, canvas.height)
    cam.aspect = aspect
    cam.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)
  const slots = [
    [0.902, 0.55, -3.6, 0.53, 0.37],
    [0.8, 0.18, -5, 0.33, -0.36],
    [0.392, 0.242, -4.4, 0.43, 0.42],
    [0.415, 0.73, -2.7, 0.35, -0.31],
    [0.98, 0.31, -6, 0.29, -0.16],
    [0.74, 0.85, -4.5, 0.41, 0.52],
    [0.29, 0.14, -5, 0.3, 0.22],
    [0.91, 0.81, -3.4, 0.33, 0.13],
  ]
  const smallSlots = [
    [0.92, 0.32, -3, 0.39, 0.31],
    [0.76, 0.12, -4, 0.26, -0.3],
    [0.1, 0.22, -3, 0.3, 0.27],
    [0.16, 0.46, -3, 0.36, -0.4],
    [0.96, 0.52, -4, 0.34, -0.4],
  ]
  function reset() {
    yaw = tilt = 0
    zoom = 1
    invalidate()
  }
  function show(list, index, relations = null, nextMode = 'explore', born = false) {
    if (!far.length) atmosphere(list.slice(0, 6))
    const updating = mode === 'compose' && nextMode === 'compose'
    const old = updating ? active.get(focus) : null
    entries = list
    focus = index
    links = relations
    mode = nextMode
    const tone = rgb(entries[index].genes.colors[1])
    dust.tone = tone
    paths.splice(0).forEach(release)
    const nearby = links
      ? links.map((l) => l.i)
      : Array.from(
          { length: Math.min(entries.length - 1, (narrow ? smallSlots : slots).length) },
          (_, j) => (focus + 1 + j) % entries.length,
        )
    const visible = [focus, ...nearby]
    for (const [id, group] of active)
      if (!visible.includes(id) || group.record !== entries[id]) {
        release(group)
        active.delete(id)
      }
    visible.forEach((i, j) => {
      const level = !j ? (compact ? 1 : 2) : j === 1 || j === 3 ? 1 : 0
      let g = active.get(i)
      if (!g) {
        g = jelly(entries[i], level)
        g.record = entries[i]
        g.scale.setScalar(0.001)
        g.position.set(0, 0, -5)
        if (old && !j) {
          g.position.copy(old.position)
          g.scale.copy(old.scale)
          g.rotation.copy(old.rotation)
        }
        scene.add(g)
        active.set(i, g)
      }
      g.setDetail(level)
      g.rank = j
      if (j && links) {
        const p = pulse(entries[i].genes.colors[1])
        scene.add(p)
        paths.push(p)
      }
    })
    invalidate()
    if (!updating) reset()
    change = time
    birth = born ? time : -10
    if (born) active.get(focus).scale.setScalar(0.018)
  }
  let previous,
    first = true,
    paused = false
  let sample = null
  function frame(ms) {
    requestAnimationFrame(frame)
    const elapsed = ms - (previous ?? ms)
    previous = ms
    if (document.hidden || !active.size || !W || !H) return
    const dt = Math.min(0.08, elapsed / 1000)
    const still = motion.matches || paused
    if (still && !dirty && !sample) return
    dirty = false
    if (!still) time += dt
    const age = still ? 20 : time - change,
      life = still ? 20 : time - birth
    const ease = still || first ? 1 : 1 - Math.exp(-dt * 4.2)
    angle = mix(angle, yaw, ease)
    pitch = mix(pitch, tilt, ease)
    scale = mix(scale, zoom, ease)
    const edit = mode === 'compose'
    const cx = narrow ? 0.5 : links ? 0.51 : edit ? 0.69 : 0.634
    const cy = narrow ? (links ? 0.35 : edit ? 0.175 : 0.265) : links ? 0.418 : 0.375
    centerX = mix(centerX, cx, ease)
    centerY = mix(centerY, cy, ease)
    const size = narrow ? Math.max(6.1, 3.9 / aspect) : Math.max(4.65, 5.8 / aspect)
    view = mix(view, (size * (links ? 1.38 : 1) * (edit && narrow ? 1.65 : 1)) / scale, ease)
    shift = links ? 0 : 0.018 * Math.sin(1.2 * time)
    const distance = view / (2 * Math.tan((21 * Math.PI) / 180))
    cam.position
      .set(Math.sin(angle) * Math.cos(pitch), Math.sin(pitch), Math.cos(angle) * Math.cos(pitch))
      .multiplyScalar(distance)
    cam.lookAt(0, 0, 0)
    cam.setViewOffset(W, H, (0.5 - centerX) * W, (0.5 - centerY) * H, W, H)
    cam.updateMatrixWorld()
    sea(time, aspect, angle, pitch)
    far.forEach((g, i) => {
      g.rotation.y = 0.7 * Math.sin(0.26 * time + i)
      const projected = g.position.clone().project(cam)
      const d = g.position.distanceTo(cam.position)
      g.visible = d > 8 && Math.abs(projected.x) < 1.15 && Math.abs(projected.y) < 1.2 && projected.z < 1
      if (g.visible) g.step(time + i, 0.18, 0)
    })
    for (const [id, g] of active) {
      const rank = g.rank
      let [x, y, z, s, r] = (narrow ? smallSlots : slots)[
        (rank - 1) % (narrow ? smallSlots.length : slots.length)
      ] ?? [cx, cy, 0, 1, -0.36]
      if (!rank) {
        x = cx
        y = cy
        z = 0
        s = 1
        r = -0.38
      }
      if (links && rank) {
        const arrangement = narrow
          ? [
              [0.814, 0.237],
              [0.186, 0.217],
              [0.5, 0.55],
              [0.172, 0.493],
            ]
          : [
              [0.778, 0.31],
              [0.246, 0.246],
              [0.235, 0.585],
              [0.791, 0.58],
            ]
        ;[x, y] = arrangement[rank - 1]
        if (links.length === 4 && narrow && rank === 3) {
          x = 0.815
          y = 0.49
        }
        z = rank === 3 ? -0.45 : -1.5
        s = narrow ? 0.53 : 0.6
        r = x > 0.5 ? -0.31 : 0.35
      }
      const base = size * (links ? 1.38 : 1)
      const extent = base - z * 2 * Math.tan((21 * Math.PI) / 180)
      const offset = id * 3.1 + time * 0.47
      const drift = rank ? 0.09 : 0.038
      const target = vec(
        (x - cx) * extent * aspect + drift * Math.cos(offset),
        (cy - y) * extent + drift * Math.sin(offset * 1.28),
        z,
      )
      g.position.lerp(target, ease)
      g.rotation.z = mix(g.rotation.z, r + shift + 0.057 * Math.sin(offset), ease)
      g.rotation.y = 0.23 * Math.sin(offset * 0.68) + id
      g.rotation.x = -0.13 + Math.cos(offset * 0.59) * 0.083
      if (!rank && life < 2.2)
        s *= 0.018 + smooth(life / 1.52) + 0.18 * Math.sin(smooth(life / 2.2) * Math.PI)
      g.scale.setScalar(mix(g.scale.x, s, ease))
      const brightness = rank ? (links ? 0.95 : edit ? 0.16 : 0.64) : 1
      g.step(
        time + id,
        brightness,
        rank && links
          ? 0.51 * Math.exp(-9 * (age - 1.8 - rank * 0.14) ** 2)
          : Math.exp(-3 * (life - 0.98) ** 2),
      )
      if (rank && links) {
        // Keep hit targets steady while the organism drifts around its anchor.
        const p = vec((x - cx) * extent * aspect, (cy - y) * extent, z).project(cam)
        onLabel(rank - 1, (p.x * 0.5 + 0.5) * W, (0.5 - 0.5 * p.y) * H, p.z < 1 && age > 0.36)
      }
    }
    dust.position.copy(active.get(focus).position)
    dust.step(time, life, dust.tone, links ? 0.52 : 1)
    paths.forEach((p, i) =>
      p.step(
        active.get(focus).position,
        active.get(links[i].i).position,
        time,
        Math.max(0, age - 0.18 - i * 0.14),
      ),
    )
    renderer.info.reset()
    post.render(scene, cam)
    if (first) canvas.dataset.ready = 'true'
    first = false
    if (sample) {
      if (sample.times.length === sample.frames) {
        sample.finish({
          intervals: sample.times,
          device,
          buffer: [canvas.width, canvas.height],
          viewport: [W, H],
          ...renderer.info.render,
          geometries: renderer.info.memory.geometries,
        })
        sample = null
      } else sample.times.push(elapsed)
    }
  }
  const touch = new Map()
  let drag = false,
    pinch = 0
  const span = () => {
    const [a, b] = touch.values()
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  const magnify = (v) => {
    zoom = clamp(zoom * v, 0.62, 2.45)
    invalidate()
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    touch.set(e.pointerId, { x: e.clientX, y: e.clientY })
    drag = touch.size > 1
    if (drag) pinch = span()
  }
  canvas.onpointermove = (e) => {
    const a = touch.get(e.pointerId)
    if (!a) return
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y
    if (!drag && Math.hypot(dx, dy) < 4) return
    drag = true
    a.x = e.clientX
    a.y = e.clientY
    if (touch.size > 1) {
      const d = span()
      if (pinch > 0) magnify(d / pinch)
      pinch = d
    } else {
      invalidate()
      yaw -= dx * 0.007
      tilt = clamp(tilt + dy * 0.006, -1.12, 1.12)
    }
  }
  canvas.onpointercancel = (e) => touch.delete(e.pointerId)
  canvas.onpointerup = (e) => {
    touch.delete(e.pointerId)
    if (drag || mode === 'compose') return
    const ray = new T.Raycaster()
    ray.setFromCamera({ x: (e.clientX / W) * 2 - 1, y: 1 - (e.clientY / H) * 2 }, cam)
    let closest = Infinity,
      picked
    for (const [i, g] of active) {
      const hit = ray.ray.intersectSphere(new T.Sphere(g.position, 1.05 * g.scale.x), vec())
      if (hit && hit.distanceTo(cam.position) < closest) {
        closest = hit.distanceTo(cam.position)
        picked = i
      }
    }
    if (picked !== undefined) onPick(picked)
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      magnify(Math.exp(-clamp(e.deltaY, -180, 180) * 0.0012))
    },
    { passive: false },
  )
  requestAnimationFrame(frame)
  return {
    show,
    reset,
    magnify,
    rotate: (dx) => {
      yaw += dx
      invalidate()
    },
    pause: (v) => {
      paused = v
      invalidate()
    },
    measure: (frames = 100) =>
      new Promise((finish) => {
        sample = { frames, times: [], finish }
      }),
  }
}
