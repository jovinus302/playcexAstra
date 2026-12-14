import * as T from 'three'
import { vec, PI, sin, cos, smooth, stops, height, roadPoint } from '../highlands/land.js'
import { avatar } from './avatars.js'
import { meetAt, terrace } from './gatherings.js'
import { coupe } from './rides.js'
const seats = [
  [-0.408, 0.867, 0.177],
  [0, 0.87, -0.607],
  [0.415, 0.855, 0.183],
]
const sides = [-1, 1, 0]
const local = (p, yaw, x, y, z) =>
  p.clone().add(vec(x * cos(yaw) + z * sin(yaw), y, z * cos(yaw) - x * sin(yaw)))
export function party(scene) {
  const people = [0, 1, 2].map((i) => avatar(i, scene))
  terrace(scene, 'house')
  terrace(scene, 'village')
  const car = coupe(scene)
  car.group.visible = false
  const token = new T.Mesh(
    new T.OctahedronGeometry(0.067),
    new T.MeshBasicMaterial({ color: new T.Color(3, 1.8, 0.44) }),
  )
  const trail = new T.InstancedMesh(new T.IcosahedronGeometry(0.045, 0), token.material, 17)
  const dot = new T.Object3D()
  scene.add(token, trail)
  trail.frustumCulled = false
  const flash = new T.PointLight('#9ae8ff', 0, 5, 1.5)
  scene.add(flash)
  const shadows = people.map(() => {
    const m = new T.Mesh(
      new T.CircleGeometry(0.39, 28),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader:
          'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 v;void main(){gl_FragColor=vec4(.03,.015,.009,.54*(1.-smoothstep(.04,.49,length(v))));}',
      }),
    )
    m.rotation.x = -PI / 2
    scene.add(m)
    return m
  })
  let at = 'hill',
    journey = null,
    mode = 'idle',
    aim = 0,
    lastYaw = 0,
    center = meetAt(at).point,
    tripView = null
  const seat = (vehicle, t) => {
    vehicle.updateMatrixWorld()
    const heading = vehicle.getWorldQuaternion(new T.Quaternion())
    people.forEach((a, i) => {
      const p = vehicle.localToWorld(vec(...seats[i]))
      a.pose(t, p, 0, 'ride', 0.819, 'car')
      a.root.quaternion.copy(heading)
    })
  }
  function station(i, place) {
    const { point, yaw } = meetAt(place)
    const p = local(point, yaw, 0.98 * sides[i], 0, i === 2 ? 0.04 : 0)
    if (place === 'hill') p.y = height(p.x, p.z)
    return p
  }
  function begin(to, id = null) {
    if (at === to) return false
    const delta = stops[to] - stops[at]
    const arc = Math.atan2(sin(delta), cos(delta))
    const approach = (id) => (id === 'hill' ? 7.65 : 5.72)
    const depart = approach(at)
    const park = depart + 7 + 3 * Math.abs(arc)
    journey = { from: at, to, id, elapsed: 0, arc, depart, park, total: park + approach(to) }
    return true
  }
  // Each animal approaches its own side. The far passenger runs around the nose.
  function board(i, p, t, point, dir, place, seconds, duration, arriving) {
    const start = station(i, place)
    const driver = i === 2
    const near = Math.sign((start.x - point.x) * cos(dir) - (start.z - point.z) * sin(dir)) || 1
    const side = driver ? 1 : i === 0 ? -1 : near
    const z = i === 1 ? -1.25 : -0.442
    const door = local(point, dir, side * 1.85, 0, z - 0.42)
    const points = [start]
    if (near !== side) {
      points.push(
        local(point, dir, near * 2.53, 0, 2.22),
        local(point, dir, near * 1.29, 0, 3.17),
        local(point, dir, -near * 1.42, 0, 3.13),
        local(point, dir, side * 2.45, 0, 1.38),
      )
    } else {
      points.push(local(point, dir, near * 3.44, 0, z + (i === 1 ? -0.73 : 0.24)))
    }
    points.push(door)
    const path = new T.CatmullRomCurve3(points)
    path.arcLengthDivisions = 28
    const timer = seconds - (i === 1 ? -0.29 : i === 0 ? 0.17 : 0)
    const u = Math.min(1, Math.max(0, timer / (duration - 1.98)))
    const walk = u - 0.064 * sin(2 * PI * u)
    const position = path.getPointAt(walk)
    const tangent = path.getTangentAt(walk).multiplyScalar(arriving ? -1 : 1)
    const roadLevel = height(position.x, position.z) + 0.094
    position.y =
      place === 'hill'
        ? height(position.x, position.z) + smooth(0.62, 0.85, u) * 0.1
        : Math.max(roadLevel, start.y * (1 - smooth(0.14, 0.42, u)) + roadLevel * smooth(0.14, 0.42, u))
    const face = Math.atan2(tangent.x, tangent.z)
    const sideAngle = dir - side * PI * 0.5
    const steer = smooth(0.82, 1, u)
    const yaw = face + Math.atan2(sin(sideAngle - face), cos(sideAngle - face)) * steer
    const sit = smooth(duration - 1.6, duration - 0.6, timer)
    const chair = car.group.localToWorld(vec(...seats[i]))
    position.lerp(chair, sit)
    position.y += (i === 1 ? 0.59 : 0.37) * sin(sit * PI)
    const gesture = u < 0.993 ? 'walk' : 'enter'
    p.pose(t, position, yaw + side * PI * 0.5 * sit, gesture, 1 - 0.181 * sit, 'car', sit)
    if (sit > 0) p.root.quaternion.slerp(car.group.quaternion, sit)
    shadows[i].visible = sit < 0.1
    shadows[i].position.copy(position)
    shadows[i].position.y += 0.024
  }
  function drive(dt, t, still) {
    const { from, to, arc, depart, park, total } = journey
    journey.elapsed += dt
    const k = still ? total + 1 : journey.elapsed
    const r = Math.min(1, Math.max(0, (k - depart) / (park - depart)))
    // Continuous acceleration and braking, with a long constant-speed middle.
    const speedProfile = (x) =>
      x < 0.16 ? (x * x) / 0.32 : x > 0.84 ? 0.84 - (1 - x) ** 2 / 0.32 : x - 0.08
    const u = speedProfile(r) / 0.84
    const a = stops[from] + arc * u
    const lane = -1.53 * Math.sign(arc)
    const p = roadPoint(a, lane)
    const heading = roadPoint(a + 0.001 * Math.sign(arc), lane)
      .sub(p)
      .normalize()
    const dir = Math.atan2(heading.x, heading.z)
    car.group.visible = true
    car.group.position.copy(p)
    car.group.rotation.set(-Math.asin(heading.y), dir, 0, 'YXZ')
    car.group.updateMatrixWorld()
    car.step(Math.abs(a - stops[from]) * 77)
    const approaching = k < depart,
      arriving = k > park
    const seconds = approaching ? k : total - k
    const duration = approaching ? depart : total - park
    const openness =
      approaching || arriving
        ? smooth(duration - 2.53, duration - 1.75, seconds) *
          (1 - smooth(duration - 0.59, duration, seconds))
        : 0
    car.open(openness)
    if (approaching || arriving) {
      for (let i = 0; i < people.length; i++)
        board(i, people[i], t, p, dir, approaching ? from : to, seconds, duration, arriving)
    } else seat(car.group, t)
    mode = approaching ? 'board' : arriving ? 'arrive' : 'drive'
    const wide = innerWidth < 760 ? 1.49 : 1
    const groupPos = people
      .reduce((q, person) => q.add(person.root.position), vec())
      .multiplyScalar(1 / 3)
    const boarding = approaching || arriving ? 1 - smooth(duration - 2.35, duration - 0.05, seconds) : 0
    const focus = p.clone().lerp(groupPos, boarding * 0.87)
    const distance = groupPos.distanceTo(p)
    const inside = Math.sign(arc)
    const orbit = inside * (0.72 + 0.54 * sin(PI * u) + 0.27 * sin(2 * PI * u))
    const back = PI * 0.67 * smooth(0.44, 0.98, u)
    const angle = dir + orbit + back * inside
    const length = (5.91 + 0.49 * distance * boarding + 1.74 * sin(u * PI) ** 2) * wide
    const eye = local(focus, angle, 0, 1.84 + boarding * 1.9 + 0.86 * sin(u * PI) ** 2, length)
    eye.y = Math.max(eye.y, height(eye.x, eye.z) + 1.13)
    tripView = { eye, at: focus.clone().add(vec(0, 1, 0)), shot: 'trip-' + from + '-' + to }
    if (k >= total) {
      at = to
      journey = null
      tripView = null
      car.group.visible = false
      mode = 'idle'
    }
  }
  function frame() {
    if (tripView && journey) return tripView
    return {
      eye: local(
        center,
        lastYaw,
        innerWidth < 760 ? 0.1 : 0.31 + aim,
        0.797,
        innerWidth < 760 ? 4.98 : 3.01,
      ),
      at: local(center, lastYaw, 0, 0.543, 0),
      shot: 'meet-' + at,
    }
  }
  let visitor = null,
    gesture = 0
  function step({ dt, t, still, task, progress, favorite, vehicle, manual, waiting, greet }) {
    gesture = Math.max(0, gesture - dt)
    token.visible = trail.visible = false
    flash.intensity = 0
    for (const m of shadows) m.visible = false
    car.group.visible = false
    if (vehicle) {
      const saddle = vehicle.userData.saddle
      if (saddle) {
        people[2].pose(t, saddle.getWorldPosition(vec()), 0, 'ride', 0.8, 'horse')
        people[2].root.quaternion.copy(vehicle.getWorldQuaternion(new T.Quaternion()))
        for (const i of [0, 1]) people[i].pose(t, station(i, at), lastYaw, 'idle')
      } else seat(vehicle, t)
      mode = 'passengers'
      return
    }
    if (manual) {
      const mid = people[0].root.position.clone().lerp(people[1].root.position, 0.5)
      people[2].pose(
        t,
        mid,
        Math.atan2(people[1].root.position.x - mid.x, people[1].root.position.z - mid.z),
        'wave',
        1.38,
        favorite,
      )
      return
    }
    if (journey) {
      drive(dt * (favorite === 'car' ? 1.12 : favorite === 'horse' ? 0.9 : 1), t, still)
      if (journey) return
    }
    const { point, yaw } = meetAt(at)
    center = point
    lastYaw = yaw
    aim = still ? 0 : 0.39 * sin(t * 0.37) + 0.15 * cos(t * 0.59)
    const initial = task?.id === 'pod' && task.step === 1
    mode = task ? (task.step === 1 ? 'offer' : 'reply') : 'idle'
    const speaker = gesture > 0 ? visitor : task?.step === 1 ? task.first : task ? 1 - task.first : -1
    const positions = people.map((_, i) => {
      const end = station(i, at)
      if (i === 2) return end
      if (waiting) return station(i, i === 0 ? 'house' : 'village')
      if (!initial) return end
      const start = local(end, yaw, sides[i] * 4.7, 0, -0.65)
      const k = still ? 1 : smooth(0, 0.59, progress)
      const pos = start.lerp(end, k)
      if (at === 'hill') pos.y = height(pos.x, pos.z)
      return pos
    })
    people.forEach((a, i) => {
      const current = positions[i]
      const approach = initial && progress < 0.56 && i !== 2 && !still
      const delta =
        gesture > 0
          ? i === visitor
            ? 0
            : -sides[i] * 0.72 + sides[visitor] * 0.59
          : approach
            ? -1.2 * sides[i]
            : task
              ? -sides[i] * 0.87 + (i === 2 ? sides[speaker] * 0.63 : 0)
              : -sides[i] * 0.29
      const action =
        gesture > 0
          ? i === visitor
            ? i === 2
              ? 'wave'
              : 'work'
            : i === 2
              ? 'wave'
              : 'idle'
          : greet
            ? i === 2
              ? 'wave'
              : i === 1
                ? 'work'
                : 'wave'
            : approach
              ? 'walk'
              : i === 2
                ? task && progress < 0.4
                  ? 'wave'
                  : 'idle'
                : i === speaker
                  ? 'work'
                  : task && progress > 0.64 && progress < 0.94
                    ? 'wave'
                    : 'idle'
      a.pose(t, current, yaw + delta, action, 1, favorite)
      const ground = shadows[i]
      ground.visible = !waiting || i === 2
      ground.position.copy(current)
      ground.position.y += at === 'hill' ? 0.043 : 0.014
    })
    if (!task) return
    const sender = task.step === 1 ? 2 : task.first
    const receiver = task.step === 1 ? speaker : 1 - task.first
    const start = positions[sender],
      end = positions[receiver]
    token.visible = trail.visible = true
    token.material.color.set(speaker ? '#68f5ff' : '#ffc454').multiplyScalar(2.6)
    const fly = (f) => {
      const q = start.clone().lerp(end, f)
      q.y += 0.897 + 0.47 * sin(PI * f)
      return q
    }
    const ratio = still ? 0.5 : smooth(0.14, 0.9, progress)
    token.position.copy(fly(ratio))
    token.rotation.y = t * 3
    for (let i = 0; i < 17; i++) {
      dot.position.copy(fly(Math.max(0, ratio - i * 0.021)))
      dot.scale.setScalar(1 - i / 17)
      dot.updateMatrix()
      trail.setMatrixAt(i, dot.matrix)
    }
    trail.instanceMatrix.needsUpdate = true
    if (speaker === 1 && !still) {
      flash.position.copy(local(positions[1], yaw, -0.42, 0.73, 0.47))
      flash.intensity = 3 * Math.exp(-140 * (progress - 0.72) ** 2)
    }
  }
  return {
    people,
    greet(id) {
      visitor = id
      gesture = 3.2
    },
    step,
    frame,
    begin,
    get location() {
      return at
    },
    get mode() {
      return mode
    },
    get journey() {
      return journey
    },
    restore(place) {
      at = place
      journey = null
      center = meetAt(at).point
      lastYaw = meetAt(at).yaw
    },
    serialize() {
      return { at, journey: journey ? { ...journey } : null }
    },
    car: car.group,
  }
}
