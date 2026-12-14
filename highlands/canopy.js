import * as T from 'three'
import plants from './materials/grove.png?inline'
import {
  sin,
  cos,
  PI,
  noise,
  height,
  coast,
  roadGap,
  pullout,
  trail,
  roadPoint,
  vec,
  rgb,
  tau,
} from './land.js'
import { random } from '../src/memory.js'

// Each crown has fixed intersecting sections, anchored to the terrain. No rotation to face the camera.
const tiles = [
  [0.053, 0.502, 0.42, 0.995],
  [0.476, 0.501, 0.993, 0.995],
  [0.003, 0.009, 0.467, 0.489],
  [0.511, 0.018, 0.978, 0.472],
]
const atlas = new T.TextureLoader().load(plants, () => window.dispatchEvent(new Event('drift-texture')))
atlas.colorSpace = T.SRGBColorSpace
atlas.anisotropy = 4

export function canopy(root, profile, compact) {
  const rand = random(profile.seed ^ 925182)
  const time = { value: 0 }
  const mat = new T.MeshLambertMaterial({
    map: atlas,
    alphaTest: 0.39,
    side: T.DoubleSide,
    vertexColors: true,
  })
  mat.onBeforeCompile = (s) => {
    s.uniforms.seconds = time
    s.vertexShader =
      'uniform float seconds; attribute float wind; varying float facing;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    transformed.x+=wind*(sin(seconds*1.65+position.x*.95+position.z*.44)+.45*sin(position.z*1.27-2.61*seconds));
    transformed.z+=wind*.43*cos(position.z+seconds*1.65);
    facing=max(0.,dot(normalize(cameraPosition-position),vec3(-.32,.17,-.91)));
  `,
      )
    s.fragmentShader =
      'varying float facing;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   outgoingLight+=diffuseColor.rgb*vec3(.68,.47,.18)*facing*facing;
   #include <opaque_fragment>`,
      )
  }
  const cells = new Map()
  function plant(x, z, h, kind, w, sections) {
    const y = height(x, z) - (kind === 3 ? 0.064 : 0.15)
    const key = Math.floor(x / 48) + ',' + Math.floor(z / 48)
    if (!cells.has(key))
      cells.set(key, { position: [], normal: [], uv: [], color: [], wind: [], index: [] })
    const { position, normal, uv, color, wind, index } = cells.get(key)
    const [left, bottom, right, top] = tiles[kind]
    const tone = rgb('#fffefa').multiplyScalar(0.67 + rand() * 0.63)
    if (profile.zone.id === 'gold') tone.multiply(rgb('#ffa978'))
    const flip = rand() > 0.5,
      lean = (rand() - 0.5) * 0.085 * h
    const yaw = rand() * PI
    for (let k = 0; k < sections; k++) {
      const a = yaw + (k * PI) / sections,
        dx = cos(a),
        dz = sin(a)
      const levels = kind === 3 ? 2 : 4
      for (let j = 0; j <= levels; j++) {
        const v = j / levels
        for (let i = 0; i <= 2; i++) {
          const u = i * 0.5
          const length = (u - 0.5) * w
          const offset = (1 - Math.abs(i - 1)) * w * (kind === 3 ? 0.08 : 0.045) * v
          const n = position.length / 3
          position.push(
            x + dx * length + lean * v + offset * dz,
            y + h * v,
            z + dz * length - offset * dx,
          )
          normal.push(...vec(dx * (i - 1) * 0.64, 0.71 + 0.27 * v, dz * (i - 1) * 0.64).normalize())
          uv.push(left + (right - left) * (flip ? 1 - u : u), bottom + v * (top - bottom))
          color.push(...tone.clone().multiplyScalar(0.53 + 0.68 * v))
          wind.push(v * v * (kind === 3 ? h * 0.17 : 0.093))
          if (j && i) index.push(n - 4, n - 3, n, n - 4, n, n - 1)
        }
      }
    }
  }
  // Leave the opening, the travel corridor and the social stops unobstructed.
  for (let i = 0; i < (compact ? 4300 : 8200); i++) {
    const x = rand() * 285 - 142.5,
      z = rand() * 285 - 142.5
    if (
      coast(x, z) < 1.3 ||
      roadGap(x, z) < 10.2 ||
      pullout(x, z) ||
      (Math.abs(x) < 18 && z > 25 && z < 105) ||
      Math.hypot(x + 56, z + 20) < 21 ||
      Math.hypot(x - 30, z - 57) < 11
    )
      continue
    const n = noise(x * 0.042, z * 0.042)
    if (n < 0.29 || (n < 0.53 && rand() < 0.55)) continue
    const h = 2.83 + rand() ** 1.3 * (6 + 5 * n)
    const kind = rand() > 0.71 ? (rand() > 0.91 ? 2 : 1) : 0
    plant(x, z, h, kind, h * (kind ? 0.93 : 0.49 + rand() * 0.26), 2)
  }
  for (const [x, z, h, k] of [
    [-10.9, 78, 10.4, 2],
    [10, 76, 8.5, 2],
    [-15.8, 68, 7, 1],
    [14, 68, 9, 0],
    [-8, 62, 6, 2],
    [22, 60, 7, 2],
    [-25, 58, 12, 1],
    [-37, 62, 11, 2],
  ]) {
    plant(x, z, h, k, h * 1.12, 3)
  }
  for (let i = 0; i < (compact ? 2400 : 4250); i++) {
    const a = rand() * tau,
      side = (rand() > 0.5 ? 1 : -1) * (4.3 + rand() ** 1.6 * 5)
    const q = roadPoint(a, side)
    const x = q.x,
      z = q.z,
      h = 0.24 + 0.64 * noise(q.x * 0.23, q.z * 0.23) * rand() ** 1.1
    if (pullout(x, z) || roadGap(x, z) < 4.3) continue
    for (let k = 0; k < 3; k++) {
      const d = k * 0.28,
        point = roadPoint(a + d / 80, side + Math.sign(side) * rand() * 0.6)
      plant(point.x, point.z, h * (0.73 + rand() * 0.47), 3, h * (1.03 + rand() * 0.88), 2)
    }
  }
  for (let i = 0; i < (compact ? 880 : 1850); i++) {
    const x = (rand() - 0.5) * 47,
      z = 57 + rand() * 34,
      h = 0.23 + 0.42 * rand()
    if (
      Math.abs(x - trail(z)) < 1.18 ||
      (Math.abs(x - 0.55) < 1.91 && z > 78.8 && z < 84.27) ||
      roadGap(x, z) < 4.55
    )
      continue
    plant(x, z, h, 3, h * 1.27, 2)
  }
  for (const { index, ...attrs } of cells.values()) {
    const g = new T.BufferGeometry()
    for (const [name, values] of Object.entries(attrs)) {
      g.setAttribute(
        name,
        new T.Float32BufferAttribute(values, name === 'uv' ? 2 : name === 'wind' ? 1 : 3),
      )
    }
    g.setIndex(index)
    const tree = new T.Mesh(g, mat)
    tree.castShadow = !compact
    tree.receiveShadow = true
    root.add(tree)
  }
  return (t) => (time.value = t)
}
