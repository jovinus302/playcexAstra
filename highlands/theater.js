import { weave } from './weave.js'
import * as T from 'three'
import { random } from '../src/memory.js'
import { Batch, vec, rgb, tau, PI, sin, cos, mix, smooth } from './land.js'
const frame = '#462932',
  plank = '#a06039',
  wire = '#3e3542'
export function theater(scene) {
  const group = new T.Group(),
    rng = random(926)
  scene.add(group)
  group.position.set(-12, 0, 25)
  const b = new Batch(),
    bulbs = new Batch(),
    fabric = new Batch(),
    screenRig = new T.Group()
  group.add(screenRig)
  // The approach, dock and screen share physical coordinates with the walking surface.
  for (let i = 0; i < 77; i++) {
    const z = i * 0.46
    b.box(0, 0.99, z, i < 38 ? 20 : 4.4, 0.246, 0.437, rgb(plank).multiplyScalar(0.76 + rng() * 0.39))
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 11; i++) {
      const z = i * 3,
        x = (i < 6 ? 9.68 : 2.04) * s
      b.tube(x, 0.52, z, 0.162, 0.195, 3.49, frame)
      b.tube(x, 2.17, z, 0.218, 0.235, 0.12, plank)
      bulbs.orb(x, 2.44, z, 0.17, 0.28, 0.17, '#ffc55f')
      if (i !== 5 && i < 11) {
        for (let j = 0; j < 5; j++) {
          const pos = (a) => vec(x, 1.98 - 0.29 * sin((a * PI) / 5), z + a * 0.6)
          b.beam(pos(j), pos(j + 1), 0.027, plank, 5)
        }
      }
    }
    for (let row = 0; row < 4; row++) {
      const z = 6.2 + row * 3
      b.box(s * 4.5, 1.62, z, 6, 0.14, 0.85, plank)
      b.box(s * 4.5, 2.02, z + 0.41, 6, 0.58, 0.115, frame, [-0.13, 0, 0])
      for (const x of [2, 6.9]) b.box(x * s, 1.38, z, 0.2, 0.64, 0.75, frame)
    }
    for (const z of [0, 8.15, 16.7]) {
      const x = 9 * s
      b.tube(x, 3.95, z, 0.088, 0.165, 7.15, frame)
      for (let j = 0; j < 19; j++) {
        const pt = (u) => vec(x, 7.37 - 0.74 * sin((PI * u) / 19), z + u * 0.427)
        if (z < 16) {
          b.beam(pt(j), pt(j + 1), 0.022, wire)
          if (j % 2 === 0) bulbs.orb(...pt(j), 0.128, 0.188, 0.128, '#ffbb51')
        }
      }
    }
    fabric.box(s * 7.57, 6.4, 0.58, 0.44, 10.76, 0.52, frame)
    fabric.box(s * 7.58, 6.6, 0.89, 0.048, 10.05, 0.04, '#fabb5b')
    fabric.beam(vec(7.5 * s, 6, 0.35), vec(9 * s, 1, 3), 0.15, plank)
  }
  fabric.box(0, 6.84, 0.39, 15.13, 8.81, 0.22, frame)
  fabric.box(0, 11.23, 0.56, 15.9, 0.51, 0.6, plank)
  fabric.box(0, 2.53, 0.62, 15.98, 0.32, 0.53, plank)
  for (let i = 0; i < 29; i++) {
    const fn = (k) => vec(-9 + (k * 18) / 29, 13.4 - 1.36 * sin((k * PI) / 29), 0.5)
    b.beam(fn(i), fn(i + 1), 0.023, frame)
    bulbs.orb(...fn(i), 0.124, 0.17, 0.124, '#ffcc6e')
  }
  for (const x of [-9, 9]) b.tube(x, 7, 0.5, 0.066, 0.13, 13, frame)
  for (const s of [-1, 1]) {
    fabric.beam(vec(0, 14.36, 0.44), vec(8.8 * s, 11.37, 0.44), 0.22, plank)
    fabric.beam(vec(0, 11.43, 0.4), vec(0, 14.36, 0.4), 0.167, frame)
    fabric.beam(vec(0, 11.43, 0.4), vec(4.34 * s, 12.88, 0.4), 0.121, frame)
    for (let j = 0; j < 8; j++) {
      const p = j / 7
      fabric.beam(
        vec(8.84 * s * p, 14.36 - 3.013 * p, -0.59),
        vec(8.84 * s * p, 14.36 - 3.013 * p, 1.35),
        0.087,
        plank,
      )
    }
    for (let j = 0; j < 11; j++) {
      const x = 2.04 * s,
        z = 18 + j * 1.77
      b.tube(x, 1.77, z, 0.05, 0.063, 1.36, frame)
      if (j !== 10) b.box(x, 1.98, z + 0.89, 0.121, 0.116, 1.796, plank)
    }
  }
  b.flush(group, weave(6, 2.37, 0.76))
  fabric.flush(screenRig, weave(6, 1.69, 0.73))
  const mat = new T.MeshBasicMaterial({ vertexColors: true })
  bulbs.flush(group, mat, false)
  const banner = new T.MeshBasicMaterial({ color: '#ffe2a9', side: T.FrontSide })
  const display = new T.Mesh(new T.PlaneGeometry(14.52, 8.168), banner)
  display.position.set(0, 6.84, 0.72)
  screenRig.add(display)
  // The same local photograph fills this texture, including in reflected views.
  const backing = document.createElement('canvas')
  backing.width = 1280
  backing.height = 720
  const ctx = backing.getContext('2d')
  const texture = new T.CanvasTexture(backing)
  texture.colorSpace = T.SRGBColorSpace
  banner.map = texture
  function paint(image) {
    ctx.fillStyle = '#1b243a'
    ctx.fillRect(0, 0, 1280, 720)
    if (image) {
      const fit = Math.min(1280 / image.width, 720 / image.height)
      const w = image.width * fit,
        h = image.height * fit
      ctx.drawImage(image, (1280 - w) / 2, (720 - h) / 2, w, h)
    } else {
      ctx.fillStyle = '#fbe6ac'
      ctx.textAlign = 'center'
      ctx.font = 'italic 136px Georgia'
      ctx.fillText('Lumière', 640, 378)
      ctx.font = '38px sans-serif'
      ctx.fillText('호수 극장', 640, 479)
      ctx.lineWidth = 4
      ctx.strokeStyle = '#d7a674'
      ctx.strokeRect(23, 23, 1234, 674)
    }
    texture.needsUpdate = true
  }
  paint()
  const projector = new T.PointLight(0xffb47a, 0, 19, 1.6)
  projector.position.set(0, 5, 4)
  group.add(projector)
  const shaft = new T.Mesh(
    new T.ConeGeometry(1, 17, 48, 1, true),
    new T.ShaderMaterial({
      uniforms: { tint: { value: new T.Color() }, level: { value: 0 } },
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform vec3 tint;uniform float level;varying vec2 st;
  void main(){gl_FragColor=vec4(tint,level*(.013+pow(st.y,4.)*.033)*(.44+.56*pow(abs(cos(st.x*76.)),4.)));}`,
    }),
  )
  shaft.rotation.x = PI / 2
  shaft.scale.set(7.1, 1, 3.94)
  shaft.position.set(0, 6.84, 9.31)
  group.add(shaft)
  // Gold lanterns lift from the lake. The selected score also changes the light rhythm.
  const count = 192,
    lantern = new T.InstancedMesh(
      new T.CylinderGeometry(0.82, 0.69, 1.7, 8),
      new T.MeshBasicMaterial(),
      count,
    )
  const glints = new T.BufferGeometry(),
    points = new Float32Array(3 * count)
  glints.setAttribute('position', new T.BufferAttribute(points, 3))
  const glow = new T.Points(
    glints,
    new T.ShaderMaterial({
      uniforms: { tint: { value: rgb('#ffbb52') } },
      vertexShader: `void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(510./(-p.z),4.,115.);}`,
      fragmentShader: `uniform vec3 tint;void main(){gl_FragColor=vec4(tint,.92*pow(max(0.,1.-length(gl_PointCoord-.5)*2.),3.));}`,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  lantern.frustumCulled = glow.frustumCulled = false
  group.add(lantern, glow)
  const seeds = Array.from({ length: count }, () => [
    (rng() - 0.5) * 93,
    rng() * 39,
    0.18 + rng() * 0.26,
    1 + rng() * 0.8,
    -1 - rng() * 50,
  ])
  // A moving trail carries the selected melody from the contributor's place to the screen.
  const notes = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial(), 86)
  const routes = [
    [
      [29, 23, 24],
      [24, 30, 12],
      [6, 22, 1],
      [0, 11.4, 1],
    ],
    [
      [-45, 16, -49],
      [-32, 27, -23],
      [-13, 19, -4],
      [0, 11.4, 1],
    ],
  ].map((path) => new T.CatmullRomCurve3(path.map((p) => vec(...p))))
  notes.frustumCulled = false
  group.add(notes)
  const model = new T.Object3D()
  let active = false,
    started = 0,
    song = 0,
    source = 0
  return {
    setPicture(img, track, t, instant = false, friend = 0) {
      source = track === friend ? 0 : 1
      paint(img)
      active = !!img
      started = t - (instant ? 11 : 0)
      song = track
      const tint = rgb(track ? '#4bc5ff' : '#ff791d')
      for (let i = 0; i < count; i++)
        lantern.setColorAt(
          i,
          tint
            .clone()
            .lerp(rgb('#ffecab'), (i % 5) * 0.17)
            .multiplyScalar(3.15),
        )
      lantern.instanceColor.needsUpdate = true
      notes.material.color.copy(tint).multiplyScalar(5)
      shaft.material.uniforms.tint.value.copy(tint)
      glow.material.uniforms.tint.value.copy(tint)
    },
    step(t, phase, still) {
      if (still && active && t - started < 11) started = t - 11
      const age = t - started,
        k = active ? smooth(1.3, 4.2, age) : 0
      notes.visible = active && age < 4.45
      if (notes.visible) {
        for (let i = 0; i < notes.count; i++) {
          const tail = i / notes.count,
            u = age / 3.66 - tail * 0.21
          model.position.copy(routes[source].getPoint(Math.max(0, Math.min(u, 1))))
          model.position.y += 0.65 * sin(i * 0.38 + t * 5) * tail
          model.position.x += 0.7 * cos(i * 0.33 + t * 6) * tail
          model.scale.setScalar(
            u < 0 || u > 1 ? 0 : i === 0 ? 0.64 : (1 - tail) * (0.13 + 0.1 * sin(i * 4)),
          )
          model.updateMatrix()
          notes.setMatrixAt(i, model.matrix)
        }
        notes.instanceMatrix.needsUpdate = true
      }
      const fold = active ? smooth(0.65, 3.44, age) : 0
      screenRig.scale.y = Math.max(0.001, fold)
      screenRig.position.y = 1.14 * (1 - fold)
      screenRig.visible = fold > 0.001
      const beat = 0.5 + 0.5 * sin(t * (song ? 3.8 : 2.65))
      mat.color.setScalar(0.54 + smooth(0.25, 0.77, phase) * 2.8 + k * beat * 1.66)
      banner.color.setScalar(active ? 0.11 + k * 1.14 : 0.78)
      projector.intensity = (phase * 0.41 + k * (1 + beat * 0.27)) * 48
      shaft.visible = lantern.visible = glow.visible = k > 0
      shaft.material.uniforms.level.value = k
      if (k > 0) {
        for (let i = 0; i < count; i++) {
          const [x, y, r, s, z] = seeds[i]
          const rise = (y + age * s) % 39
          const lift = Math.min(rise, Math.max(0, age - 2) * (0.4 + y * 0.15))
          const scale = k * r * smooth(39, 33, rise)
          model.position.set(x + 2.2 * sin(t * 0.27 + i), 0.32 + lift, z + 2 * cos(t * 0.34 + i))
          model.rotation.set(0.08, 0.1 * t, 0.17 * sin(i + t))
          model.scale.setScalar(scale)
          model.updateMatrix()
          lantern.setMatrixAt(i, model.matrix)
          model.position.toArray(points, i * 3)
        }
        lantern.instanceMatrix.needsUpdate = glints.attributes.position.needsUpdate = true
      }
      return k
    },
  }
}
