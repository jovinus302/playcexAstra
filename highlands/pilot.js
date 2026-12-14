import { vec, PI, tau, cos, sin, mix, clamp, smooth, floor } from './land.js'
export const locations = [
  { title: '바람 언덕', sub: '나의 전망대', pin: [0, 20, 87], eye: [0, 19.93, 89], at: [0, 9, -18] },
  {
    title: '별빛 천문대',
    sub: '유나의 작곡실',
    pin: [17, 23.5, 49],
    eye: [-2, 16, 73],
    at: [17, 13.4, 49],
  },
  {
    title: '노을 마을',
    sub: '우리의 산책길',
    pin: [-57, 17, -24],
    eye: [-23, 10.5, 1],
    at: [-57, 5, -25],
  },
  {
    title: '호수 극장',
    sub: '우리의 상영관',
    pin: [-12, 14, 25],
    eye: [-12, 6.2, 49],
    at: [-12, 7.22, 25],
  },
]
const look = (position, at) => {
  const d = at.clone().sub(position).normalize()
  return { position, yaw: Math.atan2(d.x, -d.z), pitch: Math.asin(d.y) }
}
function view(i, mobile) {
  const { eye, at } = locations[i]
  const p = vec(...eye)
  if (mobile && i === 3) p.z += 5
  if (mobile && i === 0) {
    p.y += 1.9
    p.z += 1.6
  }
  return look(p, vec(...at))
}
export const angleTo = (a, b) => Math.atan2(sin(b - a), cos(b - a))
export function walkable(x, z) {
  return (
    floor(x, z) > 0.25 &&
    Math.hypot(x - 17, z - 49) >= 7.15 &&
    !(Math.abs(x + 12) < 8 && Math.abs(z - 25.6) < 1)
  )
}
// Land on the closest shore or dock even when the view starts over open water.
export function landing(x, z) {
  for (let radius = 0; radius < 160; radius += 0.75) {
    for (let j = 0; j < 48; j++) {
      const px = x + radius * sin((j * tau) / 48),
        pz = z + radius * cos((j * tau) / 48)
      if (Math.max(Math.abs(px), Math.abs(pz)) < 108 && walkable(px, pz))
        return vec(px, floor(px, pz) + 2.08, pz)
    }
  }
  return vec(...locations[0].eye)
}
export function pilot(camera, canvas, reduce, onMode) {
  let pose = view(0, innerWidth < 740),
    mode = 0,
    flight = null,
    zoom = 1,
    cinema = 0,
    follow = null,
    watch = null,
    shot = null,
    transition = null
  const keys = new Set(),
    touch = new Map()
  let invalid = false,
    pinch = 0,
    stick = [0, 0],
    latest = 0
  function set(i) {
    mode = i
    onMode(i)
    keys.clear()
    stick = [0, 0]
    follow = null
    watch = null
    document.body.classList.remove('watching')
  }
  function fly(to, duration = 3, lift = 8) {
    zoom = 1
    flight = { from: { ...pose, position: pose.position.clone() }, to, t: 0, duration, lift }
  }
  function travel(i, opening = false) {
    latest = i
    set(i === 0 || i === 3 ? 0 : 1)
    fly(view(i, innerWidth < 740), opening ? 5 : 3.2, opening ? 10 : 11)
  }
  function choose(i) {
    set(i)
    flight = null
    const p = pose.position.clone()
    if (i === 3) {
      cinema = 0
      fly(orbit(0), 3.5, 6)
      return
    }
    if (i === 2) {
      const a = vec(Math.max(-12, Math.min(12, p.x * 0.16)), 0, p.z * 0.18)
      fly(look(vec(0, innerWidth < 740 ? 160 : 121, 61), a), 2.2, 3)
    } else {
      if (i === 1) p.y = Math.max(28, Math.min(54, p.y + 11))
      else p.copy(landing(p.x, p.z))
      fly({ ...pose, position: p, pitch: i === 1 ? -0.24 : -0.09 }, 1.25, 0)
    }
  }
  function besideWhale(t) {
    const a = 0.45 + sin(0.22 * t) * 1.16
    const target = follow.position.clone()
    const offset = vec(44 * sin(a), 10 + 6 * sin(t * 0.31), 44 * cos(a))
    return look(target.clone().add(offset.applyQuaternion(follow.quaternion)), target)
  }
  function orbit(t) {
    const a = t * 0.115
    const p = vec(73 * sin(a), 27 + 8.6 * cos(a * 1.62), 70 * cos(a))
    p.y = Math.max(p.y, floor(p.x, p.z) + 8.5)
    return look(p, vec(7 * sin(a * 0.6), 14 + 8 * cos(a * 1.8), 7))
  }
  function interrupt() {
    invalid = true
    flight = null
    follow = null
    watch = null
    document.body.classList.remove('watching')
    if (mode === 3 || (mode === 0 && !walkable(pose.position.x, pose.position.z))) {
      mode = 1
      onMode(mode)
    }
  }
  const allowed = new Set([
    'KeyW',
    'KeyA',
    'KeyS',
    'KeyD',
    'KeyQ',
    'KeyE',
    'ShiftLeft',
    'ShiftRight',
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
  ])
  window.addEventListener('keydown', (e) => {
    if (
      document.querySelector('dialog[open]') ||
      (e.target.matches('input') && e.code.startsWith('Arrow')) ||
      e.ctrlKey ||
      e.metaKey ||
      !allowed.has(e.code)
    )
      return
    e.preventDefault()
    interrupt()
    keys.add(e.code)
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('blur', () => {
    keys.clear()
    touch.clear()
    stick = [0, 0]
  })
  const span = () => {
    const [a, b] = touch.values()
    return Math.hypot(a[0] - b[0], a[1] - b[1])
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    touch.set(e.pointerId, [e.clientX, e.clientY])
    if (touch.size === 2) pinch = span()
  }
  canvas.onpointermove = (e) => {
    const prev = touch.get(e.pointerId)
    if (!prev) return
    const dx = e.clientX - prev[0],
      dy = e.clientY - prev[1]
    if (!dx && !dy) return
    interrupt()
    touch.set(e.pointerId, [e.clientX, e.clientY])
    if (touch.size >= 2) {
      const d = span()
      if (pinch) zoom = clamp((zoom * d) / pinch, 0.7, 2.55)
      pinch = d
    } else {
      pose.yaw += (dx * 0.004) / zoom
      pose.pitch = clamp(pose.pitch - (dy * 0.004) / zoom, -1.48, 1.29)
    }
  }
  canvas.onpointerup = canvas.onpointercancel = (e) => touch.delete(e.pointerId)
  canvas.onwheel = (e) => {
    e.preventDefault()
    interrupt()
    zoom = clamp(zoom * Math.exp(-e.deltaY * 0.0012), 0.7, 2.55)
  }
  const pressed = (a, b) => +(keys.has(a) || keys.has(b))
  return {
    travel,
    visit(point) {
      latest = 1
      set(1)
      fly(look(vec(...point.eye), vec(...point.at)), 2.8, 9)
    },
    home() {
      set(0)
      latest = 0
      flight = null
      zoom = 1
      pose = view(0, innerWidth < 740)
      invalid = true
    },
    choose,
    watch(group) {
      set(1)
      flight = null
      zoom = 1
      shot = null
      transition = null
      watch = group
      document.body.classList.add('watching')
      invalid = true
    },
    get watching() {
      return !!watch
    },
    release() {
      interrupt()
    },
    join(whale) {
      set(3)
      cinema = 0
      follow = whale
      fly(besideWhale(0), 3.9, 8)
    },
    viewpoint: () => ({ p: pose.position.toArray(), yaw: pose.yaw, pitch: pose.pitch, zoom }),
    restore(v) {
      set(1)
      fly({ position: vec(...v.p), yaw: v.yaw, pitch: v.pitch }, 3, 9)
      zoom = v.zoom
    },
    get invalid() {
      return invalid
    },
    get moving() {
      return !!(
        flight ||
        (mode === 3 && !reduce.matches) ||
        keys.size ||
        touch.size ||
        stick[0] ||
        stick[1]
      )
    },
    get mode() {
      return mode
    },
    steer(x, z) {
      interrupt()
      stick = [x, z]
    },
    update(dt) {
      invalid = false
      if (watch) {
        const goal = watch()
        const next = look(goal.eye, goal.at)
        camera.userData.focus = goal.eye.distanceTo(goal.at) * 1.26
        const nextShot = goal.shot ?? 'artifact'
        if (nextShot !== shot) {
          const distance = pose.position.distanceTo(next.position)
          const from = pose.position.clone()
          transition = {
            from,
            yaw: pose.yaw,
            pitch: pose.pitch,
            elapsed: 0,
            duration: Math.min(2.57, 0.9 + distance * 0.023),
            lift: Math.min(11, distance * 0.13),
          }
          shot = nextShot
        }
        const f = transition
        if (f) {
          f.elapsed += dt
          const k = reduce.matches ? 1 : smooth(0, f.duration, f.elapsed)
          const p = f.from.clone().lerp(next.position, k)
          p.y += sin(PI * k) * f.lift
          const clearance = smooth(0, 0.18, k) * (1 - smooth(0.78, 1, k))
          p.y += Math.max(0, floor(p.x, p.z) + 1.05 - p.y) * clearance
          pose = {
            position: p,
            yaw: f.yaw + k * angleTo(f.yaw, next.yaw),
            pitch: mix(f.pitch, next.pitch, k) - sin(k * PI) * 0.11,
          }
          if (k === 1) transition = null
        } else pose = next
      } else if (flight) {
        const f = flight
        f.t += dt
        if (follow) f.to = besideWhale(0)
        const k = reduce.matches ? 1 : smooth(0, f.duration, f.t)
        const pos = f.from.position.clone().lerp(f.to.position, k)
        pos.y += sin(PI * k) * f.lift
        pos.y = Math.max(pos.y, floor(pos.x, pos.z) + 1.85)
        pose = {
          position: pos,
          yaw: f.from.yaw + k * angleTo(f.from.yaw, f.to.yaw),
          pitch: mix(f.from.pitch, f.to.pitch, k) - sin(k * PI) * 0.12,
        }
        if (k >= 1) flight = null
      } else if (mode === 3 && !reduce.matches) {
        cinema += dt
        pose = follow ? besideWhale(cinema) : orbit(cinema)
      } else {
        const walk = pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown') + stick[1]
        const side = pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft') + stick[0]
        const lift = pressed('KeyE') - pressed('KeyQ')
        const speed = [5.6, 16, 27][mode] * (pressed('ShiftLeft', 'ShiftRight') ? 2 : 1) * dt
        const { position: p, yaw } = pose
        if (walk || side || lift) {
          const x = clamp(p.x + (walk * sin(yaw) + side * cos(yaw)) * speed, -108, 108)
          const z = clamp(p.z + (-walk * cos(yaw) + side * sin(yaw)) * speed, -108, 108)
          const ground = floor(x, z)
          if (mode !== 0 || walkable(x, z)) {
            p.x = x
            p.z = z
            const dest =
              mode === 0 ? ground + 2.08 : clamp(p.y + speed * lift, Math.max(ground + 2.9, 3.3), 165)
            p.y = mix(p.y, dest, mode === 0 ? 1 - Math.exp(-dt * 12) : 1)
          }
        }
      }
      const { position: p, yaw, pitch } = pose
      camera.position.copy(p)
      camera.rotation.order = 'YXZ'
      camera.rotation.set(pitch, -yaw, 0)
      camera.fov = (camera.aspect < 0.82 ? 74 : 53) / zoom
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      return { mode, latest, yaw, flight: !!flight, altitude: p.y }
    },
  }
}
