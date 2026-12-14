import * as T from 'three'
import { Batch, vec, rgb, sin, cos, tau, PI, smooth, matte, geometry, put } from './land.js'
import { random } from '../src/memory.js'
function lakeSail(scene, scale, accent) {
  const group = new T.Group(),
    b = new Batch()
  scene.add(group)
  group.scale.setScalar(scale)
  b.orb(0, 0.27, 0, 2.63, 0.59, 1, '#713820', [0, 0, 0.03], true)
  b.box(0, 0.44, 0, 4.13, 0.29, 1.43, '#ebdfbf')
  b.tube(0, 3.11, 0, 0.045, 0.083, 6.17, '#6c381e')
  b.beam(vec(-2.28, 0.97, 0), vec(2.14, 0.97, 0), 0.062, '#65362c')
  for (const side of [-1, 1]) {
    const p = [],
      col = [],
      idx = []
    for (let i = 0; i <= 16; i++)
      for (let j = 0; j <= 10; j++) {
        const t = i / 16,
          u = j / 10
        const v = p.length / 3
        p.push(
          side * (0.084 + u * (1 - t) * 2.14),
          1 + t * (side === 1 ? 4.34 : 5.04),
          sin(u * PI) * (1 - t) * 0.52,
        )
        const c = rgb(i === 4 || i === 5 || i > 13 ? accent : '#fff4d5')
        col.push(c.r, c.g, c.b)
        if (i && j) idx.push(v - 12, v - 11, v, v - 12, v, v - 1)
      }
    const m = put(group, geometry(p, col, idx), matte(), false)
    m.receiveShadow = false
  }
  b.flush(group, matte(), false)
  return group
}
export function life(scene) {
  const train = new T.Group(),
    b = new Batch(),
    glass = new Batch(),
    rng = random(302)
  scene.add(train)
  for (let i = 0; i < 4; i++) {
    const x = -i * 5.83
    b.box(x, 11.24, 0, 5.54, 1.91, 1.82, '#bb3021')
    b.box(x, 11.39, 0, 5.58, 0.92, 1.85, '#f4cf83')
    b.box(x, 12.26, 0, 5.68, 0.31, 2.03, '#2d3542')
    b.box(x, 10.27, 0, 5.45, 0.47, 1.62, '#272631')
    for (let k = 0; k < 5; k++) glass.box(x - 2.03 + k, 11.45, 0, 0.78, 0.72, 1.89, '#ffc676')
  }
  b.flush(train, matte(), false)
  const win = new T.MeshBasicMaterial({ vertexColors: true })
  glass.flush(train, win, false)
  const boats = [
    lakeSail(scene, 1.09, '#cc4027'),
    lakeSail(scene, 0.74, '#14808e'),
    lakeSail(scene, 0.61, '#b2302d'),
  ]
  const flock = new T.Group()
  const wings = new T.BufferGeometry(),
    points = new Float32Array(22 * 18)
  wings.setAttribute('position', new T.BufferAttribute(points, 3))
  const birds = new T.Mesh(wings, new T.MeshBasicMaterial({ color: 0x343448, side: T.DoubleSide }))
  birds.frustumCulled = false
  flock.add(birds)
  scene.add(flock)
  const dust = []
  for (let i = 0; i < 1070; i++) {
    dust.push(66 * rng() - 33, 2 + rng() * 19, 58 + 34 * rng())
  }
  const d = new T.BufferGeometry()
  d.setAttribute('position', new T.Float32BufferAttribute(dust, 3))
  const clock = { value: 0 },
    light = { value: 0 }
  const bugs = new T.Points(
    d,
    new T.ShaderMaterial({
      uniforms: { clock, light },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float clock,light;varying float v;
  void main(){vec3 p=position;p.x+=sin(p.z+clock);p.y+=.84*cos(p.x*1.73+clock);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  v=smoothstep(.3,2.,-mv.z)*pow(.5+.5*sin(clock*1.85+p.z*13.),4.)*(.4+light);
  gl_Position=projectionMatrix*mv;gl_PointSize=clamp(52./(-mv.z),2.,22.)*(.82+light);}`,
      fragmentShader: `varying float v;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.6,1.02,.32,v*(1.-smoothstep(.03,.5,r)));}`,
    }),
  )
  scene.add(bugs)
  return (t, phase) => {
    const a = t * 0.055
    train.position.set(4 + 41 * sin(t * 0.122), 0, -39)
    win.color.setScalar(0.2 + 2.64 * smooth(0.24, 0.86, phase))
    boats.forEach((s, i) => {
      const angle = a + i * 0.24
      s.position.set(
        (i === 0 ? 12 : i === 1 ? -26 : 16) + sin(angle) * 10,
        0.065 * sin(t * 1.72 + i),
        [24, -7, -24][i] + cos(angle) * 6,
      )
      s.rotation.set(0.04 * sin(a * 18), angle, 0.042 * sin(t * 1.46 + i))
    })
    for (let i = 0; i < 22; i++) {
      const x = i * 0.89,
        y = 0.65 * sin(i * 1.6 + t * 0.36) + i * 0.14,
        z = i % 2 ? i * 0.31 : -i * 0.42
      const v = 0.46 * sin(i + t * (3.96 + i * 0.06))
      points.set(
        [
          x,
          y,
          z,
          x + 0.54,
          y,
          z,
          x + 0.45,
          y + v,
          z - 0.86,
          x,
          y,
          z,
          x + 0.54,
          y,
          z,
          x + 0.45,
          y + v,
          z + 0.86,
        ],
        i * 18,
      )
    }
    wings.attributes.position.needsUpdate = true
    flock.position.set(41 * cos(t * 0.103 + 0.84), 24 + 4 * sin(t * 0.3), 34 * sin(t * 0.103 + 0.84))
    flock.rotation.y = 1.7 + t * 0.103
    clock.value = t
    light.value = phase
  }
}
