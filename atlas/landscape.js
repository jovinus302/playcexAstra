import { canopy } from '../highlands/canopy.js'
import { finish } from '../highlands/finishes.js'
import { clearRoad, sprays } from '../highlands/land.js'
import { notes } from './notes.js'
import * as T from 'three'
import { random } from '../src/memory.js'
import {
  Batch,
  vec,
  rgb,
  tau,
  PI,
  sin,
  cos,
  height,
  setLandscape,
  terrain,
  woodland,
  matte,
} from '../highlands/land.js'
import { meadow } from '../highlands/field.js'
import { village } from '../highlands/village.js'
import { landmark } from './landmark.js'

function garden(scene, p, compact) {
  const wood = new Batch(),
    leaves = new Batch(),
    jewels = new Batch()
  const canopy = random(p.seed ^ 31462)
  const petals = [],
    petalTint = [],
    rng = random(p.seed ^ 785),
    flecks = random(p.seed ^ 949)
  const { zone } = p,
    ice = zone.id === 'ice',
    cold = zone.id === 'bloom'
  function tree(x, y, z, h, near = false) {
    const base = vec(x, y - 0.15, z),
      fork = vec(x + h * (rng() - 0.45) * 0.25, y + 0.47 * h, z)
    wood.beam(base, fork, h * 0.047, zone.bark, 7)
    const arms = near ? 10 : 6
    for (let k = 0; k < arms; k++) {
      const a = k * 2.399,
        spread = (0.17 + 0.28 * rng()) * h
      const end = vec(x + cos(a) * spread, y + h * (0.6 + 0.35 * rng()), z + sin(a) * spread)
      const elbow = fork
        .clone()
        .lerp(end, 0.62)
        .add(vec(0.06 * h, -0.093 * h, 0))
      wood.beam(fork, elbow, h * 0.025, zone.bark, 5)
      wood.beam(elbow, end, h * 0.014, zone.bark, 5)
      for (let j = 0; j < (near ? 16 : 4); j++) {
        const r = h * (j === 0 ? 0.273 : 0.08 + 0.13 * rng())
        const q = end.clone()
        if (j) q.add(vec((rng() - 0.5) * h * 0.58, (rng() - 0.5) * h * 0.34, (rng() - 0.5) * h * 0.51))
        const tint = rgb(zone.crown[j % 3]).multiplyScalar(
          Math.max(0.27, 0.58 + 0.64 * rng() + (q.y - end.y) * 0.23),
        )
        sprays(
          leaves,
          q,
          r,
          tint.lerp(rgb('#70865b'), near ? 0.18 : 0.38),
          canopy,
          near ? (compact ? 18 : 37) : 14,
        )
        if (near)
          for (let k = 0; k < (compact ? 9 : 22); k++) {
            const phi = tau * flecks(),
              theta = Math.acos(flecks() * 2 - 1),
              v = r * (0.87 + flecks() * 0.4)
            petals.push(
              q.x + v * sin(theta) * sin(phi),
              q.y + v * cos(theta) * 0.68,
              q.z + v * sin(theta) * cos(phi),
            )
            petalTint.push(
              ...tint
                .clone()
                .lerp(rgb(zone.crown[1]), flecks() * 0.86)
                .multiplyScalar(0.51 + 0.68 * flecks()),
            )
          }
      }
      if (near && k % 2 === 0) {
        const drop = 1.05 + rng() * 1.6
        wood.tube(end.x, end.y - drop * 0.5, end.z, 0.012, 0.012, drop, '#6a4235', null, 4)
        jewels.orb(end.x, end.y - drop, end.z, 0.146, 0.215, 0.146, '#ffba67', null, true)
      }
    }
  }
  for (let i = 0; i < (compact ? 11 : 19); i++) {
    const a = rng() * tau,
      r = 55 + 22 * rng(),
      x = r * cos(a),
      z = r * sin(a)
    if (
      clearRoad(x, z) ||
      (z > 28 && Math.abs(x) < 30) ||
      height(x, z) < 0.3 ||
      (x < -36 && z < 1 && z > -48)
    )
      continue
    tree(x, height(x, z), z, 3 + 6 * rng())
  }
  for (const [x, z, h] of [
    [-15.8, 76, 6.1],
    [15.3, 77, 6.7],
    [-17, 65, 7.7],
    [32, 62, 5.2],
    [-15, 87, 9.5],
    [14, 91, 11],
    [-29, 48, 8],
    [29, 48, 9],
    [24, 61, 6],
    [-47, -17, 5.5],
  ]) {
    const y = height(x, z)
    if (!clearRoad(x, z) && y > 0) tree(x, y, z, h, true)
  }
  const stone = new Batch(),
    falls = new Batch()
  for (const [i, { x, y, z, radius: r }] of p.islands.entries()) {
    stone.tube(x, y - r * 0.64, z, r, 0.21 * r, r * 1.29, ice ? '#485e8c' : '#73504c', null, 10)
    leaves.tube(x, y, z, r * 0.85, r * 1.04, r * 0.23, zone.ground[0], null, 12)
    for (let k = 0; k < 15; k++) {
      const a = (k * tau) / 15
      const s = 0.36 * r,
        px = x + r * 0.75 * cos(a),
        pz = z + r * 0.75 * sin(a)
      stone.orb(px, y - s, pz, s, s * (1.04 + rng()), s, ice ? '#7988b6' : '#826759', [a, 0.2, 0])
      for (let j = 0; j < 4; j++) {
        const depth = s * (1.18 + 1.53 * flecks())
        const u = px + sin(j * 2.37) * s * 0.41,
          v = pz + cos(j * 2.37) * s * 0.41
        stone.tube(
          u,
          y - depth * 0.54,
          v,
          s * 0.51,
          s * (0.11 + 0.22 * flecks()),
          depth,
          '#574c46',
          [0.07 * sin(a), a, 0.11 * cos(a)],
          7,
        )
        leaves.beam(vec(u, y, v), vec(u + 0.36, y - depth * 0.75, v + 0.13), 0.053, '#537632', 4)
      }
      leaves.orb(px, y, pz, s, s * 0.55, s, zone.ground[k % 2])
      if (k % 3 === 0) jewels.orb(px, y + 0.24 * r, pz, 0.165, 0.23, 0.165, '#ffc875')
    }
    tree(x - r * 0.26, y, z, 0.95 * r)
    if (i % 2 === 0) {
      const high = r * 1.01
      wood.box(x + r * 0.34, y + high * 0.33, z, high * 0.45, high * 0.69, high * 0.44, '#ffcf9c')
      wood.tube(
        x + r * 0.34,
        y + high * 0.91,
        z,
        0.01,
        high * 0.49,
        high * 0.62,
        zone.roof,
        [0, 0.79, 0],
        4,
      )
      jewels.box(
        x + r * 0.34,
        y + high * 0.42,
        z + high * 0.224,
        high * 0.17,
        high * 0.27,
        0.05,
        '#ffbc63',
      )
    }
    for (let k = 0; k < 13; k++) {
      const l = r * (1.55 + rng() * 2.34)
      falls.tube(
        x + (rng() - 0.5) * r * 0.45,
        y - l * 0.5,
        z + r * (0.985 + rng() * 0.12),
        r * 0.033,
        r * 0.012,
        l,
        '#daf7fd',
        null,
        5,
      )
    }
  }
  stone.flush(scene, finish('cliff', 3.6, 0.98))
  wood.flush(scene, finish('bark', 3, 0.55))
  leaves.flush(scene, matte())
  const blooms = new T.BufferGeometry()
  blooms.setAttribute('position', new T.Float32BufferAttribute(petals, 3))
  blooms.setAttribute('color', new T.Float32BufferAttribute(petalTint, 3))
  const confetti = new T.Points(
    blooms,
    new T.ShaderMaterial({
      vertexColors: true,
      vertexShader:
        'varying vec3 tint;void main(){tint=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(96./(-p.z),1.,18.);}',
      fragmentShader:
        'varying vec3 tint;void main(){vec2 p=gl_PointCoord-.5;if(length(p)>.42+.068*sin(5.*atan(p.y,p.x)))discard;gl_FragColor=vec4(tint,1.);}',
    }),
  )
  confetti.layers.set(1)
  scene.add(confetti)
  const lamps = new T.MeshBasicMaterial({ vertexColors: true })
  jewels.flush(scene, lamps, false)
  const time = { value: 0 },
    energy = { value: 0 }
  falls.flush(
    scene,
    new T.ShaderMaterial({
      uniforms: { time },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader:
        'varying vec3 pt;void main(){pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform float time;varying vec3 pt;void main(){float d=sin(pt.y*1.5+time*5.+pt.x*2.3);gl_FragColor=vec4(.44,.9,1.,(.31+.18*d)*smoothstep(8.,34.,pt.y));}',
    }),
    false,
  )
  const n = compact ? 760 : 1850,
    attr = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) attr.set([(rng() - 0.5) * 85, rng() * 38, 8 + 85 * rng()], 3 * i)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(attr, 3))
  const flakes = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: { time, energy, tint: { value: rgb(ice ? '#c8f1ff' : cold ? '#ffb9d6' : '#ffbf52') } },
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform float time,energy;varying float tilt;void main(){
   vec3 p=position;
   p.y=mod(p.y-time*(.92+.44*sin(p.z)),38.);
   p.x+=4.*sin(time*.43+.54*p.y+p.z)+sin(p.y*.3+time*.9);
   p.x+=energy*sin(time*1.75+p.z)*2.;
   vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
   gl_PointSize=clamp(72./-v.z,1.,13.);tilt=position.z+time*1.9;
  }`,
      fragmentShader: `varying float tilt;uniform vec3 tint;uniform float energy;
  void main(){vec2 q=gl_PointCoord-.5;float c=cos(tilt),s=sin(tilt);
   q=mat2(c,s,-s,c)*q;q.y*=1.66+.75*c;
   gl_FragColor=vec4(tint*(1.26+energy),.85*(1.-smoothstep(.19,.49,length(q))));}`,
    }),
  )
  flakes.layers.set(1)
  scene.add(flakes)
  return (t, phase, beat) => {
    time.value = t
    energy.value = beat
    lamps.color.setScalar(1.37 + phase * 2 + beat * 4)
  }
}

// Keep water, cast, album and input alive. Replace just the recipe-dependent world.
export function assemble(scene, profile, compact) {
  const root = new T.Group()
  setLandscape(profile)
  terrain(root, compact, profile.zone)
  woodland(root, compact, profile)
  const treetops = canopy(root, profile, compact)
  const grass = meadow(root, compact, profile),
    town = village(root, profile),
    air = garden(root, profile, compact)
  const site = landmark(profile),
    base = new Batch()
  base.tube(17, 1.03, 49, 6.44, 7.1, 4.7, '#685066', null, 12)
  base.tube(17, 3.21, 49, 6.67, 6.8, 0.39, '#e3be8f', null, 16)
  base.flush(root)
  site.root.position.set(17, 3.42, 49)
  root.add(site.root)
  const radiance = new T.PointLight(profile.accent, 0, 26, 1.45)
  radiance.position.set(16, 11, 54)
  root.add(radiance)
  const rings = new T.Group()
  for (let i = 0; i < 4; i++) {
    const g = new T.TorusGeometry(1, 0.009, 5, 96)
    const m = new T.MeshBasicMaterial({
      color: profile.accent,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
    const circle = new T.Mesh(g, m)
    circle.rotation.x = PI / 2
    circle.position.set(17, 4.5, 49)
    rings.add(circle)
  }
  root.add(rings)
  scene.add(root)
  let turns = 0,
    elapsed = 0
  const pulses = notes(root)
  return {
    root,
    pulses,
    step(t, phase, playing, beat, dt) {
      pulses.step(t, playing && dt > 0)
      treetops(t)
      grass(t)
      town(t, phase)
      air(t, phase, beat)
      elapsed = playing ? elapsed + dt : 0
      turns += playing ? dt * 1.4 : 0
      site.step(t, phase, beat, turns)
      radiance.intensity = phase * 22 + beat * 168
      rings.visible = playing
      if (playing)
        rings.children.forEach((o, i) => {
          const u = (elapsed * 0.27 + i * 0.25) % 1
          o.position.y = 4.5 + u * 24
          o.scale.setScalar(5.7 + u * 8.1)
          o.material.opacity = (0.45 + 0.5 * beat) * sin(u * PI) ** 2
        })
    },
    dispose() {
      scene.remove(root)
      root.traverse((o) => {
        if (o.isMesh || o.isPoints) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
    },
  }
}
