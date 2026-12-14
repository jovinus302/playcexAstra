import * as T from 'three'
import { Batch, vec, PI, tau, sin, cos, matte } from '../highlands/land.js'

function shell(lines, material, group) {
  const p = [],
    indices = [],
    n = 24
  for (const [z, width, lo, hi, shoulder] of lines) {
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n,
        k = p.length / 3
      const x = Math.sign(sin(a)) * Math.abs(sin(a)) ** 0.62
      const y = Math.sign(cos(a)) * Math.abs(cos(a)) ** 0.65
      p.push(
        width * x * (1 - 0.12 * Math.max(0, y)),
        lo + (hi - lo) * (0.5 + y * 0.5) + shoulder * x ** 4,
        z,
      )
      if (k >= n) {
        const j = i === 0 ? k + n - 1 : k - 1
        indices.push(k - n, j - n, k, j - n, j, k)
      }
    }
  }
  const l = p.length / 3 - n
  for (let i = 2; i < n; i++) indices.push(0, i - 1, i, l, l + i, l + i - 1)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const m = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      color: material,
      roughness: 0.23,
      metalness: 0.24,
      side: T.DoubleSide,
    }),
  )
  m.castShadow = true
  group.add(m)
}
function coupe(parent) {
  const group = new T.Group()
  parent.add(group)
  const b = new Batch(),
    lights = new Batch(),
    wheels = []
  const paint = '#dc1624',
    dark = '#111426',
    alloy = '#c1c4ca'
  shell(
    [
      [-2.3, 0.83, 0.32, 0.77, 0.04],
      [-2.17, 1.02, 0.19, 0.91, 0.01],
      [-1.53, 1.1, 0.19, 0.83, 0.12],
      [-1.1, 1.11, 0.15, 0.85, 0.09],
      [-0.48, 1, 0.14, 0.79, 0.05],
      [0.67, 1, 0.14, 0.78, 0.03],
      [1.38, 1.06, 0.14, 0.69, 0.22],
      [1.83, 1, 0.15, 0.61, 0.13],
      [2.29, 0.88, 0.17, 0.51, 0.04],
      [2.38, 0.53, 0.22, 0.46, 0],
    ],
    paint,
    group,
  )
  shell(
    [
      [-1.6, 0.63, 0.78, 0.9, 0],
      [-0.67, 0.835, 0.66, 1.28, 0.03],
      [-0.05, 0.86, 0.7, 1.33, 0.01],
      [0.26, 0.83, 0.72, 1.31, 0],
      [1.17, 0.8, 0.64, 0.76, 0],
    ],
    '#142536',
    group,
  )
  b.box(0, 1.31, -0.216, 1.3, 0.085, 0.91, paint)
  b.box(0, 0.55, -2.285, 1.71, 0.34, 0.112, dark)
  b.box(0, 0.28, -2.27, 1.71, 0.17, 0.28, dark)
  b.box(0, 0.5, -2.35, 0.51, 0.134, 0.03, alloy)
  b.box(0, 0.92, -2.18, 2.02, 0.068, 0.235, paint, [-0.12, 0, 0])
  b.box(0, 0.18, 2.21, 1.85, 0.091, 0.28, dark)
  b.box(0, 0.31, 2.291, 1.41, 0.148, 0.122, dark)
  for (const sign of [-1, 1]) {
    b.beam(vec(0.71 * sign, 0.86, -1.66), vec(0.62 * sign, 1.3, -0.64), 0.076, paint)
    b.beam(vec(0.64 * sign, 1.3, 0.18), vec(0.8 * sign, 0.77, 1.16), 0.042, paint)
    b.box(0.94 * sign, 0.18, 0, 0.22, 0.14, 3.58, dark)
    b.box(sign, 0.45, -0.76, 0.114, 0.29, 0.72, dark, [0.37, 0, 0])
    b.beam(vec(sign * 0.88, 0.94, 0.57), vec(sign * 1.12, 0.97, 0.52), 0.044, dark)
    b.orb(sign * 1.11, 0.99, 0.52, 0.15, 0.063, 0.14, paint, null, true)
    lights.box(0.53 * sign, 0.67, -2.36, 0.62, 0.054, 0.04, '#ff0b03')
    lights.box(0.77 * sign, 0.63, 2.052, 0.28, 0.04, 0.47, '#e1fcff', [0.31, 0, 0])
    for (const x of [0.57, 0.74]) {
      b.tube(sign * x, 0.34, -2.36, 0.087, 0.087, 0.19, alloy, [PI / 2, 0, 0])
      b.tube(sign * x, 0.34, -2.37, 0.065, 0.065, 0.19, dark, [PI / 2, 0, 0])
    }
    for (const z of [-1.42, 1.46]) {
      const tire = new Batch(),
        wheel = new T.Group()
      tire.tube(0, 0, 0, 0.404, 0.404, 0.314, '#11111a', [0, 0, PI / 2], 28)
      tire.tube(0, 0, 0, 0.315, 0.315, 0.325, '#68707b', [0, 0, PI / 2], 24)
      tire.tube(0, 0, 0, 0.27, 0.27, 0.33, dark, [0, 0, PI / 2], 24)
      for (let j = 0; j < 6; j++)
        tire.box(0.173 * sign, 0, 0, 0.023, 0.568, 0.031, alloy, [(j * PI) / 6, 0, 0])
      tire.tube(0.19 * sign, 0, 0, 0.085, 0.085, 0.035, '#ffad31', [0, 0, PI / 2])
      tire.flush(wheel, matte())
      wheel.position.set(sign * 0.95, 0.406, z)
      group.add(wheel)
      wheels.push(wheel)
    }
  }
  b.flush(group, matte())
  lights.flush(group, new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(3.2, 3.2, 3.2) }))
  return {
    group,
    step(d) {
      wheels.forEach((w) => (w.rotation.x = d / 0.403))
    },
  }
}
function mount(parent) {
  const group = new T.Group(),
    body = new T.Group()
  group.add(body)
  parent.add(group)
  const fur = '#9f4828',
    mane = '#331e25',
    black = '#221f24',
    leather = '#62342a',
    brass = '#edb34c',
    skin = '#e6ac80'
  const b = new Batch(),
    legs = []
  const oval = (x, y, z, w, h, l, c, a = 0) => b.orb(x, y, z, w, h, l, c, [a, 0, 0], true)
  oval(0, 1.31, 0, 0.4, 0.437, 0.924, fur)
  oval(0, 1.38, -0.67, 0.414, 0.45, 0.468, fur)
  oval(0, 1.4, 0.6, 0.365, 0.48, 0.41, fur)
  oval(0, 1.855, 0.896, 0.26, 0.67, 0.301, fur, 0.467)
  oval(0, 2.33, 1.25, 0.22, 0.235, 0.422, fur, 0.56)
  oval(0, 2.142, 1.565, 0.158, 0.162, 0.231, leather, 0.51)
  oval(0, 2.39, 1.49, 0.062, 0.035, 0.201, '#ffeacf', 0.6)
  for (let i = 0; i < 13; i++)
    oval(0, 1.7 + i * 0.068, 0.44 + i * 0.046, 0.112, 0.217, 0.111, mane, 0.02)
  for (let j = 0; j < 9; j++)
    oval(0, 1.44 - j * 0.104, -1.08 - j * 0.056, 0.094 + 0.021 * cos(j), 0.196, 0.11, mane, 0.54)
  oval(0, 1.69, -0.08, 0.432, 0.12, 0.54, '#206579')
  oval(0, 1.76, -0.15, 0.382, 0.16, 0.439, leather)
  // Rider leans over the reins. The legs hug the saddle.
  oval(0, 2.105, 0.04, 0.255, 0.413, 0.204, '#13556b', 0.27)
  oval(0, 2.59, 0.18, 0.181, 0.215, 0.191, skin)
  oval(0, 2.69, 0.14, 0.208, 0.171, 0.216, mane)
  oval(0, 2.747, 0.17, 0.339, 0.051, 0.36, '#d3a262')
  oval(0, 2.819, 0.17, 0.216, 0.12, 0.228, '#cda25e')
  oval(0, 2.375, 0.11, 0.249, 0.087, 0.272, '#eb522b')
  oval(-0.14, 2.356, -0.297, 0.085, 0.038, 0.31, '#db3617', -0.09)
  for (const s of [-1, 1]) {
    b.tube(0.119 * s, 2.6, 1.144, 0.014, 0.079, 0.24, fur, [0.19, 0, -s * 0.24], 6)
    oval(0.186 * s, 2.407, 1.32, 0.04, 0.04, 0.048, black)
    oval(0.115 * s, 2.14, 1.719, 0.028, 0.042, 0.031, black)
    oval(0.303 * s, 1.63, 0.04, 0.126, 0.17, 0.382, '#2f384f', 0.42)
    oval(0.43 * s, 1.295, 0.165, 0.086, 0.3, 0.097, black)
    oval(0.418 * s, 1.078, 0.227, 0.1, 0.08, 0.17, black)
    b.beam(vec(0.18 * s, 2.31, 0.09), vec(0.312 * s, 2.035, 0.235), 0.087, '#1e7385')
    b.beam(vec(0.312 * s, 2.035, 0.235), vec(0.2 * s, 2.106, 0.648), 0.073, '#155770')
    oval(0.195 * s, 2.105, 0.65, 0.074, 0.073, 0.075, skin)
    b.beam(vec(0.195 * s, 2.105, 0.65), vec(0.194 * s, 2.24, 1.415), 0.013, leather)
    b.beam(vec(0.194 * s, 2.24, 1.415), vec(0.18 * s, 2.5, 1.153), 0.028, leather)
    for (const f of [-1, 1]) {
      const hip = new T.Group(),
        knee = new T.Group(),
        upper = new Batch(),
        lower = new Batch()
      hip.position.set(0.222 * s, 1.293, f * 0.644)
      upper.orb(0, -0.185, 0, 0.15, 0.347, 0.184, fur, null, true)
      upper.tube(0, -0.413, 0, 0.131, 0.087, 0.415, fur, null, 9)
      lower.tube(0, -0.236, 0, 0.082, 0.064, 0.555, leather, null, 9)
      lower.tube(0, -0.456, 0, 0.07, 0.082, 0.19, '#ffe6ce', null, 9)
      lower.tube(0, -0.613, 0.022, 0.084, 0.106, 0.153, black, [0.14, 0, 0], 10)
      upper.flush(hip, matte())
      lower.flush(knee, matte())
      knee.position.y = -0.625
      hip.add(knee)
      body.add(hip)
      legs.push({ hip, knee, s, f })
    }
  }
  b.flush(body, matte())
  return {
    group,
    step(d) {
      const t = d * 1.78
      body.position.y = 0.038 + 0.065 * sin(2 * t)
      body.rotation.x = 0.023 * cos(t)
      for (const { hip, knee, s, f } of legs) {
        const a = t + (f === s ? PI : 0) + 0.22 * f
        hip.rotation.x = 0.53 * sin(a) + 0.11 * f
        knee.rotation.x = f * Math.max(0, cos(a)) * 0.83
      }
    },
  }
}
const path = (a) => vec(31 * sin(a), 1.69, -7 + 20 * cos(a))
function road(scene) {
  const b = new Batch(),
    lights = new Batch(),
    n = 196
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      p = path(a),
      q = path(a + tau / n),
      mid = p.clone().lerp(q, 0.5)
    const heading = Math.atan2(q.x - p.x, q.z - p.z),
      size = p.distanceTo(q)
    b.box(mid.x, 1.53, mid.z, 7, 0.31, size + 0.21, '#475364', [0, heading, 0])
    if (i % 4 < 2) b.box(mid.x, 1.694, mid.z, 0.092, 0.016, size + 0.04, '#ffe19a', [0, heading, 0])
    for (const s of [-1, 1]) {
      const x = mid.x + s * cos(heading) * 3.39,
        z = mid.z - s * sin(heading) * 3.39
      b.box(x, 1.72, z, 0.235, 0.176, size + 0.065, '#d4c2ae', [0, heading, 0])
      if (i % 7 === 0) {
        b.tube(x, 1.08, z, 0.095, 0.157, 2.64, '#333449')
        lights.orb(x, 2.47, z, 0.136, 0.221, 0.136, '#ffbc59')
      }
    }
    if (i % 5 === 0) b.tube(mid.x, 0.44, mid.z, 0.52, 0.77, 2.1, '#3d3744')
  }
  b.flush(scene, matte())
  lights.flush(scene, new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(2, 2, 2) }))
}
export function preference(value) {
  if (/페라리|자동차|차량|스포츠카|드라이브|ferrari|car\b|porsche/i.test(value)) return 'car'
  if (/승마|말을|말이|말타|조랑말|^말$|horse|riding/i.test(value)) return 'horse'
  if (/산책|걷기|도보|활공|walk/i.test(value)) return 'walk'
  return null
}
export function rides(scene, cam, reduce, onExit) {
  road(scene)
  const models = { car: coupe(scene), horse: mount(scene) }
  for (const m of Object.values(models)) m.group.visible = false
  let vehicle = null,
    angle = 0,
    distance = 0,
    speed = 0,
    target = null,
    paused = false,
    side = 1
  const held = new Set()
  function stop(arrived = false) {
    if (!vehicle) return
    models[vehicle].group.visible = false
    vehicle = null
    held.clear()
    document.body.classList.remove('riding')
    const next = target?.arrive
    target = null
    if (arrived) next?.()
    else onExit()
  }
  function start(choice, place, arrive) {
    if (vehicle) models[vehicle].group.visible = false
    vehicle = choice
    models[vehicle].group.visible = true
    paused = false
    speed = 0
    document.body.classList.add('riding')
    document.getElementById('journey').textContent = place
      ? '목적지 · ' + place.title
      : vehicle === 'horse'
        ? '호숫길 · 승마'
        : '호숫길 · 스포츠카'
    document.getElementById('park').textContent = '잠시 멈춤'
    if (place) {
      const goal = Math.atan2(place.x / 31, (place.z + 7) / 20)
      target = { angle: angle + 1.65 + ((((goal - angle - 1.65) % tau) + tau) % tau), arrive }
    } else target = null
  }
  const pause = () => {
    paused = !paused
    if (paused) speed = 0
    document.getElementById('park').textContent = paused ? '계속 이동' : '잠시 멈춤'
  }
  const orbit = () => {
    side = side === 1 ? -1 : side === -1 ? 2 : side === 2 ? 0 : 1
  }
  document.getElementById('park').onclick = pause
  document.getElementById('dismount').onclick = () => stop()
  document.getElementById('side').onclick = orbit
  document.getElementById('arrive').onclick = () => stop(true)
  window.addEventListener(
    'keydown',
    (e) => {
      if (!vehicle) return
      e.stopImmediatePropagation()
      e.preventDefault()
      if (e.repeat) return
      if (e.code === 'Escape') stop()
      else if (e.code === 'Space') pause()
      else if (e.code === 'KeyV') orbit()
      else held.add(e.code)
    },
    true,
  )
  window.addEventListener('keyup', (e) => held.delete(e.code))
  window.addEventListener('blur', () => held.clear())
  return {
    get active() {
      return !!vehicle
    },
    get state() {
      return { vehicle, angle, distance, paused }
    },
    start,
    stop,
    update(dt) {
      const car = vehicle === 'car',
        m = models[vehicle]
      const v = paused ? 0 : (car ? 17.8 : 10.8) * (held.has('KeyW') ? 1.5 : held.has('KeyS') ? 0.35 : 1)
      speed += (v - speed) * (1 - Math.exp(-dt * 4))
      const d = dt * speed
      angle += d / Math.hypot(31 * cos(angle), 20 * sin(angle))
      distance += d
      const p = path(angle),
        ahead = path(angle + 0.007)
          .sub(p)
          .normalize()
      m.group.position.copy(p)
      m.group.rotation.y = Math.atan2(ahead.x, ahead.z)
      m.step(distance)
      const zoom = cam.aspect < 0.83 ? 1.35 : 1
      const eye = p.clone().addScaledVector(ahead, side === 2 ? -1.42 : -(car ? 6.37 : 5.7) * zoom)
      eye.addScaledVector(
        vec(ahead.z, 0, -ahead.x),
        (side === 2 ? 5.8 : side * (car ? 3.1 : 3.26)) * zoom,
      )
      eye.y += car ? 2.32 : 2.46
      cam.position.copy(eye)
      cam.fov = cam.aspect < 0.83 ? 64 : 49
      cam.lookAt(
        p
          .clone()
          .add(vec(0, car ? 1.04 : 1.61, 0))
          .addScaledVector(ahead, 1.42),
      )
      cam.updateProjectionMatrix()
      cam.updateMatrixWorld()
      if (target && angle >= target.angle) stop(true)
    },
  }
}
