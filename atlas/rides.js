import { weave } from '../highlands/weave.js'
import { finish } from '../highlands/finishes.js'
import { roadAngle, roadPoint as path, geometry, put } from '../highlands/land.js'
import * as T from 'three'
import { Batch, vec, PI, tau, sin, cos, matte } from '../highlands/land.js'

function shell(lines, material, group) {
  const p = [],
    indices = [],
    n = 48
  const knots = lines.map((row, i) => [
    row,
    ...row.slice(1).map((_, k) => new T.Vector2(row[0], row[k + 1])),
  ])
  const profiles = [1, 2, 3, 4].map((k) => new T.SplineCurve(knots.map((row) => row[k])))
  for (let j = 0; j <= 84; j++) {
    const t = j / 84
    const z = profiles[0].getPoint(t).x
    const [width, lo, hi, shoulder] = profiles.map((c) => c.getPoint(t).y)
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n,
        k = p.length / 3
      const x = Math.sign(sin(a)) * Math.abs(sin(a)) ** 0.62
      const y = Math.sign(cos(a)) * Math.abs(cos(a)) ** 0.65
      p.push(
        width *
          x *
          (1 - 0.12 * Math.max(0, y)) *
          (1 - 0.163 * Math.exp(-(((Math.abs(z) - 1.375) * 2.75) ** 4))) *
          (1 - 0.045 * Math.exp(-(((y + 0.14) * 3.2) ** 2)) * Math.exp(-((z * 1.3) ** 2))),
        lo + (hi - lo) * (0.5 + y * 0.5) + shoulder * x ** 4,
        z,
      )
      if (k >= n) {
        const j = i === 0 ? k + n - 1 : k - 1
        const doorOpening = z > -0.66 && z < 0.749 && y > -0.73
        if (!doorOpening) indices.push(k - n, k, j - n, j - n, k, j)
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
    new T.MeshPhysicalMaterial({
      color: material,
      roughness: 0.212,
      metalness: 0.46,
      clearcoat: 0.96,
      clearcoatRoughness: 0.092,
      side: T.DoubleSide,
    }),
  )
  m.castShadow = true
  group.add(m)
}
export function coupe(parent) {
  const group = new T.Group()
  parent.add(group)
  const b = new Batch(),
    lights = new Batch(),
    wheels = []
  const doors = []
  const paint = '#96141b',
    dark = '#111426',
    alloy = '#8b8580'
  shell(
    [
      [-2.3, 0.83, 0.32, 0.77, 0.04],
      [-2.17, 1.02, 0.19, 0.91, 0.01],
      [-1.53, 1.1, 0.19, 0.83, 0.12],
      [-1.1, 1.11, 0.15, 0.85, 0.09],
      [-0.67, 1.01, 0.14, 0.796, 0.071],
      [0.76, 1.012, 0.14, 0.78, 0.04],
      [1.38, 1.052, 0.135, 0.72, 0.19],
      [1.83, 1, 0.15, 0.61, 0.13],
      [2.29, 0.88, 0.17, 0.51, 0.04],
      [2.38, 0.53, 0.19, 0.515, 0.04],
    ],
    paint,
    group,
  )
  // Low windscreen and three visible seats. Local +Z points forward.
  b.box(0, 0.25, -0.16, 1.87, 0.19, 2.1, dark)
  b.box(0, 0.47, -1.021, 1.9, 0.714, 0.187, dark)
  b.box(0, 0.51, 0.819, 1.83, 0.661, 0.177, dark)
  b.box(0, 0.55, 0.176, 0.21, 0.49, 1.132, dark)
  b.box(0, 0.64, -0.67, 1.58, 0.32, 0.715, dark)
  const rim = new Batch()
  const sphere = new T.SphereGeometry(1, 26, 15)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(3.6, 6.4),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 pt;void main(){pt=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 pt;void main(){vec2 a=abs(pt);float t=length(max(a-vec2(.2,.245),0.));gl_FragColor=vec4(.006,.009,.013,.68*(1.-smoothstep(.015,.177,t)));}',
    }),
  )
  shadow.rotation.x = -PI * 0.5
  shadow.position.y = 0.038
  group.add(shadow)
  for (const [x, z] of [
    [0.415, 0.27],
    [-0.415, 0.27],
    [0, -0.62],
  ]) {
    b.add(sphere, x, 0.808, z, 0.318, 0.113, 0.34, '#62352c')
    b.add(sphere, x, 0.961, z - 0.303, 0.31, 0.341, 0.096, '#36262b', [-0.19, 0, 0])
    b.add(sphere, x, 1.267, z - 0.353, 0.177, 0.104, 0.092, '#612d25')
  }
  b.box(0, 0.896, 0.745, 1.54, 0.114, 0.177, dark)
  b.add(new T.TorusGeometry(0.166, 0.021, 6, 22), 0.415, 1.047, 0.606, 1, 1, 1, dark, [-0.36, 0, 0])
  b.box(0, 1.159, 0.67, 1.63, 0.042, 0.047, alloy)
  const glass = new T.Mesh(
    new T.BoxGeometry(1.57, 0.56, 0.027),
    new T.MeshStandardMaterial({
      color: 0x8fdbde,
      transparent: true,
      opacity: 0.24,
      metalness: 0.25,
      roughness: 0.13,
      depthWrite: false,
    }),
  )
  glass.position.set(0, 0.958, 0.862)
  glass.rotation.x = -0.76
  group.add(glass)
  b.box(0, 0.55, -2.285, 1.71, 0.34, 0.112, dark)
  b.box(0, 0.28, -2.27, 1.71, 0.17, 0.28, dark)
  b.box(0, 0.5, -2.35, 0.51, 0.134, 0.03, alloy)
  rim.add(sphere, 0, 0.893, -2.145, 0.996, 0.027, 0.103, paint)
  rim.add(sphere, 0, 0.342, 2.36, 0.691, 0.14, 0.064, dark)
  for (let k = -9; k <= 9; k++)
    rim.box(
      k * 0.067,
      0.339,
      2.423 - 0.015 * Math.abs(k / 9),
      0.012,
      0.193 - 0.001 * k * k,
      0.018,
      '#4e5155',
    )
  b.box(0, 0.18, 2.21, 1.85, 0.091, 0.28, dark)
  b.box(0, 0.31, 2.291, 1.41, 0.148, 0.122, dark)
  for (const sign of [-1, 1]) {
    rim.add(sphere, 0.667 * sign, 0.861, -1.423, 0.162, 0.105, 0.562, paint, [-0.09, 0, 0])
    rim.add(sphere, 0.881 * sign, 0.663, -0.828, 0.143, 0.212, 0.26, paint, [0.22, 0.031, 0])
    rim.add(sphere, 0.881 * sign, 0.63, 0.873, 0.141, 0.175, 0.265, paint, [0.22, 0.031, 0])
    b.beam(vec(0.8 * sign, 1.16, 0.67), vec(0.8 * sign, 0.76, 1.07), 0.042, paint)
    b.box(0.94 * sign, 0.18, 0, 0.22, 0.14, 3.58, dark)
    rim.add(sphere, 0.996 * sign, 0.395, -0.784, 0.044, 0.157, 0.22, dark, [0.32, 0, 0])
    b.beam(vec(sign * 0.88, 0.94, 0.57), vec(sign * 1.12, 0.97, 0.52), 0.044, dark)
    b.orb(sign * 1.11, 0.99, 0.52, 0.15, 0.063, 0.14, paint, null, true)
    lights.box(0.53 * sign, 0.67, -2.36, 0.62, 0.054, 0.04, '#ff0b03')
    rim.add(sphere, 0.695 * sign, 0.606, 2.153, 0.268, 0.038, 0.125, '#15171e', [
      0.32,
      sign * 0.37,
      0.074 * sign,
    ])
    for (let j = 0; j < 9; j++) {
      const x = 0.467 + j * 0.052
      lights.add(
        sphere,
        x * sign,
        0.616 + j * 0.006,
        2.264 - 0.017 * j,
        0.033,
        0.013,
        0.021,
        '#e3f5ff',
        [0.3, sign * 0.37, 0],
      )
    }
    rim.add(sphere, 0.833 * sign, 0.352, 2.274, 0.162, 0.103, 0.033, dark, [0, 0.53 * sign, 0])
    rim.beam(vec(sign * 0.52, 0.609, 2.13), vec(sign * 0.658, 0.836, 1.111), 0.009, '#961622')
    for (const x of [0.57, 0.74]) {
      b.tube(sign * x, 0.34, -2.36, 0.087, 0.087, 0.19, alloy, [PI / 2, 0, 0])
      b.tube(sign * x, 0.34, -2.37, 0.065, 0.065, 0.19, dark, [PI / 2, 0, 0])
    }
    for (const z of [-1.375, 1.375]) {
      const skin = new T.MeshPhysicalMaterial({
        color: paint,
        metalness: 0.46,
        roughness: 0.212,
        clearcoat: 0.96,
        clearcoatRoughness: 0.092,
        side: T.DoubleSide,
      })
      const pts = [],
        indices = []
      for (let k = 0; k <= 44; k++) {
        const a = -0.35 + (k * (Math.PI + 0.7)) / 44
        for (const [j, [w, r]] of [
          [0.756, 0.398],
          [0.91, 0.492],
          [1.019, 0.492],
          [1.086, 0.458],
          [1.088, 0.424],
          [1.024, 0.414],
        ].entries()) {
          const q = pts.length / 3
          pts.push(sign * w, 0.402 + r * Math.sin(a), z + r * Math.cos(a))
          if (k && j) indices.push(q - 7, q - 1, q, q - 7, q, q - 6)
        }
      }
      const arch = geometry(pts, [], indices)
      const fender = new T.Mesh(arch, skin)
      fender.castShadow = true
      group.add(fender)
      const tire = new Batch(),
        wheel = new T.Group()
      tire.tube(0, 0, 0, 0.397, 0.397, 0.305, '#14151a', [0, 0, PI / 2], 52)
      tire.add(new T.TorusGeometry(0.35, 0.051, 9, 48), 0.123 * sign, 0, 0, 1, 1, 1, '#1b1b20', [
        0,
        PI / 2,
        0,
      ])
      tire.add(new T.TorusGeometry(0.301, 0.013, 7, 44), 0.175 * sign, 0, 0, 1, 1, 1, alloy, [
        0,
        PI / 2,
        0,
      ])
      tire.tube(0, 0, 0, 0.315, 0.315, 0.325, '#68707b', [0, 0, PI / 2], 24)
      tire.tube(0, 0, 0, 0.27, 0.27, 0.33, dark, [0, 0, PI / 2], 24)
      for (let j = 0; j < 6; j++)
        tire.box(0.173 * sign, 0, 0, 0.023, 0.568, 0.031, alloy, [(j * PI) / 6, 0, 0])
      tire.tube(0.19 * sign, 0, 0, 0.061, 0.061, 0.035, '#313336', [0, 0, PI / 2])
      tire.flush(
        wheel,
        new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.426, metalness: 0.32 }),
      )
      wheel.position.set(sign * 0.923, 0.404, z)
      group.add(wheel)
      wheels.push(wheel)
    }
  }
  for (const side of [-1, 1]) {
    const pivot = new T.Group(),
      panel = new Batch()
    pivot.position.set(side * 0.976, 0.56, 0.757)
    panel.box(0, -0.033, -0.697, 0.103, 0.557, 1.402, paint)
    panel.add(sphere, side * 0.026, 0.102, -0.73, 0.051, 0.133, 0.671, paint)
    panel.box(-side * 0.052, 0.231, -0.68, 0.083, 0.083, 1.38, dark)
    panel.box(side * 0.063, 0.119, -1.076, 0.031, 0.047, 0.242, alloy)
    panel.flush(
      pivot,
      new T.MeshPhysicalMaterial({
        vertexColors: true,
        metalness: 0.46,
        roughness: 0.212,
        clearcoat: 0.96,
        clearcoatRoughness: 0.092,
      }),
    )
    group.add(pivot)
    doors.push({ side, pivot })
  }
  b.flush(group, weave(8, 0.34, 0.41))
  rim.flush(group, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.45 }))
  lights.flush(group, new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(1.8, 1.9, 2) }))
  return {
    group,
    open(amount) {
      for (const { pivot, side } of doors) pivot.rotation.y = -side * 1.09 * amount
    },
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
    brass = '#edb34c'
  const b = new Batch(),
    legs = []
  const form = new T.SphereGeometry(1, 30, 20)
  const oval = (x, y, z, w, h, l, c, a = 0) => b.add(form, x, y, z, w, h, l, c, [a, 0, 0])
  oval(0, 1.31, 0, 0.4, 0.437, 0.924, fur)
  oval(0, 1.38, -0.67, 0.414, 0.45, 0.468, fur)
  oval(0, 1.4, 0.6, 0.365, 0.48, 0.41, fur)
  oval(0, 1.855, 0.896, 0.26, 0.67, 0.301, fur, 0.467)
  oval(0, 2.33, 1.25, 0.22, 0.235, 0.422, fur, 0.56)
  oval(0, 2.142, 1.565, 0.158, 0.162, 0.231, leather, 0.51)
  oval(0, 2.39, 1.49, 0.062, 0.035, 0.201, '#ffeacf', 0.6)
  for (let i = 0; i < 31; i++) {
    const offset = sin(i * 83.1) * 0.097
    oval(offset, 1.68 + i * 0.028, 0.447 + i * 0.019, 0.047, 0.16, 0.141, mane, 0.24)
    const pts = []
    for (let j = 0; j < 7; j++)
      pts.push(
        vec(
          offset + 0.053 * sin(j + i),
          1.54 - 0.16 * j + 0.041 * sin(i),
          -1.057 - 0.186 * j + 0.091 * sin(j * 0.73),
        ),
      )
    b.add(
      new T.TubeGeometry(new T.CatmullRomCurve3(pts), 14, 0.011 + 0.012 * (i % 3), 5),
      0,
      0,
      0,
      1,
      1,
      1,
      i % 4 ? mane : '#49251e',
    )
  }
  oval(0, 1.69, -0.08, 0.432, 0.12, 0.54, '#206579')
  oval(0, 1.76, -0.15, 0.382, 0.16, 0.439, leather)
  // Place the host on the animated saddle, including the vertical gait offset.
  const saddle = new T.Object3D()
  saddle.position.set(0, 1.876, -0.15)
  body.add(saddle)
  group.userData.saddle = saddle
  for (const s of [-1, 1]) {
    b.tube(0.119 * s, 2.6, 1.144, 0.014, 0.079, 0.24, fur, [0.19, 0, -s * 0.24], 6)
    oval(0.186 * s, 2.407, 1.32, 0.04, 0.04, 0.048, black)
    oval(0.115 * s, 2.14, 1.719, 0.028, 0.042, 0.031, black)
    b.beam(vec(0.193 * s, 1.91, 0.26), vec(0.194 * s, 2.24, 1.415), 0.013, leather)
    b.beam(vec(0.194 * s, 2.24, 1.415), vec(0.18 * s, 2.5, 1.153), 0.026, leather)
    b.add(new T.TorusGeometry(0.079, 0.011, 7, 15), 0.191 * s, 2.191, 1.412, 1, 1, 1, brass, [
      0,
      PI / 2,
      0,
    ])
    b.beam(vec(0.34 * s, 1.76, -0.13), vec(0.436 * s, 1.245, -0.046), 0.028, leather)
    b.add(new T.TorusGeometry(0.098, 0.013, 8, 24), 0.441 * s, 1.182, -0.04, 1, 1.32, 1, brass, [
      0,
      PI / 2,
      0,
    ])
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
  b.flush(body, weave(0, 0.43, 0.25))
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
function road(scene) {
  const n = 520,
    b = new Batch(),
    lights = new Batch()
  const asphalt = [],
    colors = [],
    idx = []
  const bands = [
    [-4, -3.37, '#837e75'],
    [-3.37, -3.26, '#ffeed0'],
    [-3.26, -0.061, '#67635d'],
    [-0.061, 0.061, '#ebcb91'],
    [0.061, 3.26, '#67635d'],
    [3.26, 3.37, '#ffeed0'],
    [3.37, 4, '#837e75'],
  ]
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      next = ((i + 1) * tau) / n
    for (const [l, r, tint] of bands) {
      const offset = asphalt.length / 3
      const c = new T.Color(l === -0.061 && i % 4 > 1 ? '#67635d' : tint)
      for (const p of [path(a, l), path(a, r), path(next, r), path(next, l)]) {
        asphalt.push(...p)
        colors.push(c.r, c.g, c.b)
      }
      idx.push(offset, offset + 1, offset + 2, offset, offset + 2, offset + 3)
    }
    if (i % 8 === 0 && Math.sin(a * 6.2 + 0.3) < 0) {
      const q = path(a, 4.03)
      b.tube(q.x, q.y + 0.265, q.z, 0.073, 0.092, 0.74, '#e6d6b0', null, 6)
      b.tube(q.x, q.y + 0.49, q.z, 0.083, 0.087, 0.155, '#2d3540', null, 6)
      lights.orb(q.x, q.y + 0.5, q.z, 0.09, 0.053, 0.09, '#ffc65a')
    }
    // Low amber reflectors preserve the sightline from either shoulder.
    if (i % 27 === 5 && Math.sin(a * 6.2 + 0.3) < 0) {
      const q = path(a, 4.45)
      b.tube(q.x, q.y + 0.39, q.z, 0.07, 0.09, 0.87, '#3e3832')
      lights.tube(q.x, q.y + 0.83, q.z, 0.075, 0.075, 0.095, '#ffd588')
    }
  }
  // Low broken stone edging on outer turns, clear of every boarding path.
  const walls = new Batch()
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n
    if (Math.sin(a * 6.2 + 0.3) < 0.13 || Math.abs(a) < 0.195 || a > 6.06) continue
    const u = path(a, 4.53),
      v = path(a + tau / n, 4.53)
    const w = u.clone().lerp(v, 0.5)
    const angle = Math.atan2(v.x - u.x, v.z - u.z)
    const pitch = -Math.asin((v.y - u.y) / u.distanceTo(v))
    const len = u.distanceTo(v)
    const orientation = [pitch, angle, 0, 'YXZ']
    walls.box(w.x, w.y + 0.223, w.z, 0.39, 0.58, len + 0.02, '#928673', orientation)
    walls.box(w.x, w.y + 0.549, w.z, 0.452, 0.11, len - 0.014, '#b3a48d', orientation)
  }
  walls.flush(scene, weave(7, 1.34, 1))
  const surface = finish('bitumen', 3.7, 0.87)
  surface.side = T.DoubleSide
  put(scene, geometry(asphalt, colors, idx), surface, false)
  b.flush(scene, matte())
  lights.flush(
    scene,
    new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(2, 2, 2) }),
    false,
  )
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
    angle = 0.29,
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
      const goal = roadAngle(place.x, place.z)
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
    get model() {
      return models[vehicle]?.group
    },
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
      angle += d / (path(angle + 0.001).distanceTo(path(angle)) * 1000)
      distance += d
      const p = path(angle, -1.58),
        ahead = path(angle + 0.007, -1.58)
          .sub(p)
          .normalize()
      m.group.position.copy(p)
      m.group.rotation.order = 'YXZ'
      m.group.rotation.set(-Math.asin(ahead.y), Math.atan2(ahead.x, ahead.z), 0)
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
