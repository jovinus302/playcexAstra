import { roadPoint } from '../highlands/land.js'
import * as T from 'three'
import { vec, PI, tau, sin, cos, Batch, matte, rgb } from '../highlands/land.js'
import { address, viewpoint, release } from './places.js'
import { random } from '../src/memory.js'

export function companions(scene, pair) {
  // Sweep the five photograph samples with the lens. Ring them out in time with the bird.
  const rays = new T.BufferGeometry()
  const points = new T.BufferAttribute(new Float32Array(9), 3)
  rays.setAttribute('position', points)
  const beam = new T.Mesh(
    rays,
    new T.MeshBasicMaterial({
      color: 0x72eefa,
      transparent: true,
      opacity: 0.33,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  )
  beam.frustumCulled = false
  const marks = Array.from({ length: 5 }, () => {
    const ring = new T.Mesh(
      new T.TorusGeometry(1, 0.072, 6, 32),
      new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
    )
    scene.add(ring)
    return ring
  })
  scene.add(beam)
  return {
    pair,
    move(t, cam, task, amount) {
      beam.visible = task?.actor === 1
      for (const mark of marks) mark.visible = false
      pair.forEach(({ step }, id) => {
        const idle = id
          ? vec(8 + 3 * sin(t * 0.348), 19 + 1.34 * sin(t * 0.73), 58 + 4 * cos(0.33 * t))
          : vec(-8 + 3 * sin(t * 0.36), 21 + 0.98 * cos(0.61 * t), 59 + 5 * cos(0.35 * t))
        if (!task) {
          step(t, idle, false, cam)
          return
        }
        const pivot = address(task.slot),
          active = task.actor === id
        const dir = vec(...viewpoint(task.slot).eye)
          .sub(pivot)
          .setY(0)
          .normalize()
        const offset = vec(dir.z, 0, -dir.x)
        const k = active ? amount : 1
        const point = pivot
          .clone()
          .addScaledVector(dir, 9 + 3 * sin(k * PI))
          .addScaledVector(offset, id ? 7 : -7)
        point.y += 8 + 5 * id + sin(t * 1.85) * 0.49
        if (active) {
          if (id === 1) {
            point.addScaledVector(offset, -4 * sin(PI * k))
            const aim = pivot
              .clone()
              .addScaledVector(dir, 8)
              .addScaledVector(offset, 5 * cos(k * PI))
            aim.y += 3.8
            points.setXYZ(0, point.x, point.y, point.z)
            for (const sign of [-1, 1]) {
              const tip = aim.clone().addScaledVector(offset, 1.45 * sign)
              points.setXYZ(sign === 1 ? 1 : 2, tip.x, tip.y, tip.z)
            }
            points.needsUpdate = true
          } else {
            point.addScaledVector(offset, 5 * sin(k * PI))
            point.y += 2.2 * sin(k * PI) + 0.66 * sin(5 * tau * k)
          }
          marks.forEach((mark, i) => {
            const phase = k * 5 - (id ? 4 - i : i)
            if (phase < 0 || phase > 1.6) return
            mark.visible = true
            mark.position
              .copy(pivot)
              .addScaledVector(dir, 8)
              .addScaledVector(offset, (i - 2) * 2.5)
            mark.position.y += 3.8 + phase * 1.3
            mark.lookAt(cam.position)
            mark.scale.setScalar(0.38 + phase * 0.95)
            mark.material.color.set(task.colors[i]).multiplyScalar(3.5)
            mark.material.opacity = 1 - phase / 1.6
          })
        }
        step(t, point, active, cam)
      })
    },
  }
}
export function displayWork(scene, p, job, refresh) {
  const group = new T.Group(),
    gems = new Batch(),
    rods = new Batch()
  const center = address(p.slot)
  group.position.copy(center)
  const dir = vec(...viewpoint(p.slot).eye)
      .sub(center)
      .setY(0)
      .normalize(),
    side = vec(dir.z, 0, -dir.x)
  const yaw = Math.atan2(dir.x, dir.z)
  const outcome = job.actions[1]
  const quiet = job.feedback === 'calm'
  const color = quiet ? '#80e6f6' : '#ffc459'
  const rng = random(outcome?.seed ?? p.seed)
  const count = outcome?.count ?? 5
  // The first result is carried on the surface until the second companion arrives.
  for (let i = 0; i < 5; i++) {
    const u = i / 4
    const pos = dir
      .clone()
      .multiplyScalar(8)
      .addScaledVector(side, (u - 0.5) * 10)
    pos.y = 3 + job.actions[0].pattern[i] * 0.061
    gems.orb(...pos, 0.25, 0.33, 0.25, job.colors[i], null, true)
  }
  let map
  if (outcome) {
    const frame = new T.Group()
    frame.position
      .copy(dir)
      .multiplyScalar(9.6)
      .addScaledVector(side, job.kind === 'gallery' ? 0 : 6.1)
    frame.position.y = job.kind === 'gallery' ? 8 : 6.75
    frame.rotation.y = yaw
    group.add(frame)
    const w = job.kind === 'gallery' ? 11.4 : 6.5,
      h = w * 0.6
    const wood = new Batch()
    wood.box(0, 0, 0, w + 0.47, h + 0.47, 0.3, '#f0bf6d')
    wood.box(0, 0, 0.16, w + 0.17, h + 0.17, 0.03, '#fff1c5')
    for (const x of [-w * 0.43, w * 0.43]) wood.tube(x, -5.2, -0.14, 0.102, 0.162, 10, '#513136')
    wood.flush(frame, matte())
    const c = document.createElement('canvas')
    c.width = 640
    c.height = 384
    const ctx = c.getContext('2d')
    map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    const image = new Image()
    image.onload = () => {
      if (!group.parent) return
      ctx.fillStyle = '#152139'
      ctx.fillRect(0, 0, 640, 384)
      const f = Math.min(640 / image.width, 384 / image.height),
        a = f * image.width,
        b = f * image.height
      ctx.drawImage(image, (640 - a) / 2, (384 - b) / 2, a, b)
      map.needsUpdate = true
      refresh()
    }
    image.src = job.photo
    const screen = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    screen.position.z = 0.185
    frame.add(screen)
    let prev
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1),
        a = u * tau
      let q
      if (job.kind === 'stars') {
        q = side.clone().multiplyScalar(33 * (u - 0.5))
        q.y = 15.25 + 5.45 * sin(u * PI) + rng() * 2.6
      } else if (job.kind === 'route') {
        q = roadPoint(a, 4.05).sub(center)
        rods.beam(q, q.clone().add(vec(0, 2, 0)), 0.064, '#795d45')
        q.y += 2
      } else if (job.kind === 'garden') {
        q = vec(8.6 * sin(a), 0.4, 8.6 * cos(a))
        for (let j = 0; j < 8; j++) {
          const base = q.clone().add(vec(rng() * 4 - 2, 0, rng() * 4 - 2))
          const head = base.clone().add(vec(0.17, 1 + 2 * rng(), 0))
          rods.beam(base, head, 0.046, '#48863e')
          for (let k = 0; k < 6; k++)
            gems.orb(
              head.x + 0.27 * sin(k * 1.047),
              head.y + 0.21 * cos(k * 1.047),
              head.z,
              0.2,
              0.153,
              0.157,
              job.colors[j % 5],
            )
        }
      } else {
        q = vec(11 * sin(a), 10 + outcome.notes[i % 5] * 0.093 + 2.7 * sin(2 * a), 11 * cos(a))
        if (job.kind === 'music') gems.tube(q.x, q.y - 1, q.z, 0.069, 0.069, 1.85, color)
      }
      gems.orb(...q, 0.39, 0.41, 0.39, i % 3 ? color : job.colors[i % 5], null, true)
      if (prev && !['route', 'garden'].includes(job.kind)) gems.beam(prev, q, 0.065, color, 5)
      prev = q
    }
  }
  if (rods.p.length) rods.flush(group, matte())
  gems.flush(
    group,
    new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(2.5, 2.5, 2.5) }),
    false,
  )
  scene.add(group)
  return () => {
    map?.dispose()
    release(group)
  }
}
