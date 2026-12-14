import * as T from 'three'
import { random } from '../src/memory.js'
export const { sin, cos, PI, abs, max, min, sqrt, pow } = Math
export const tau = PI * 2,
  vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  rgb = (c) => new T.Color(c)
export const clamp = T.MathUtils.clamp,
  mix = T.MathUtils.lerp
export const smooth = (a, b, x) => {
  const v = clamp((x - a) / (b - a), 0, 1)
  return v * v * (3 - 2 * v)
}
const hash = (x, z) => {
  let n = Math.imul(x, 1597334677) ^ Math.imul(z, 3812015801)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
export function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    a = smooth(0, 1, x - i),
    b = smooth(0, 1, z - j)
  return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b)
}
export const trail = (z) => -2 + 4.8 * sin((z - 79) * 0.194) + 0.28 * (z - 86) - 6.5 * smooth(69, 55, z)
export const coast = (x, z) =>
  Math.hypot(x * 0.92, z) - 52 + 3 * sin(0.13 * x + 0.045 * z) + 2 * cos(0.18 * z + x * 0.071)
let relief = 1,
  offset = 0
export function setLandscape(profile) {
  relief = profile.zone.ridge
  offset = profile.heightSeed
}
export function height(x, z) {
  const d = coast(x, z)
  const ridge = 10.8 * Math.exp(-((x * x) / 1940 + (z - 94) ** 2 / 550))
  const knoll = 10.5 * Math.exp(-((x - 31) ** 2 / 290 + (z - 60) ** 2 / 380))
  const h =
    max(-3, d * 0.21) +
    smooth(-3, 20, d) *
      (ridge + knoll + (noise(x * 0.033, z * 0.033) - 0.42) * 4 + noise(x * 0.14, z * 0.14) * 0.41)
  const meadow = smooth(68, 84, z) * smooth(120, 96, z) * smooth(35, 11, abs(x))
  return mix(
    h +
      smooth(14, 55, d) *
        (1 - smooth(26, 50, z) * smooth(43, 23, abs(x))) *
        (relief * (2 + noise(x * 0.026 + offset, z * 0.024) * 19 + noise(x * 0.05, z * 0.05) * 6) - 3),
    15.92 + 0.04 * (z - 85) + 0.45 * noise(x * 0.21, z * 0.17) + x * x * 0.011,
    meadow,
  )
}
export function floor(x, z) {
  // A wooden walkway connects the hill to the water stage.
  if (abs(x + 12) < (z > 42 ? 2.15 : 10.1) && z >= 24 && z <= 60) return max(1.12, height(x, z))
  return height(x, z)
}
export const isPath = (x, z) => z > 51 && abs(x - trail(z)) < 1.18 + 0.16 * sin(z * 0.63)
export function geometry(p, c, idx) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  if (c.length) g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  if (idx.length) g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
export const matte = () => new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
function surfaces() {
  const mat = matte()
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 localPoint,face;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nlocalPoint=position;face=normal;',
      )
    s.fragmentShader =
      'varying vec3 localPoint,face;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  vec2 uv=abs(face.z)>.65?localPoint.xy:abs(face.y)>.8?localPoint.xz:localPoint.zy;
  vec2 q=uv*vec2(1.6,3.85);
  q.x+=.5*mod(floor(q.y),2.);
  float brick=fract(179.7*sin(dot(floor(q),vec2(35.7,87.1))));
  float rough=fract(487.3*sin(dot(floor(localPoint*28.),vec3(11.3,3.3,52.7))));
  float edge=min(fract(q.x),fract(q.y));
  float fine=1.-smoothstep(.12,1.4,fwidth(q.y));
  float grain=.5+.5*sin(uv.y*107.+4.2*sin(uv.x*1.7+sin(uv.y*13.)));
  float tiles=mix(.59,1.,smoothstep(.0,.095,edge));
  float pattern=(.84+brick*.19)*tiles;
  bool beam=diffuseColor.r<.24&&diffuseColor.g<.09;
  float value=beam?.78+.26*grain:pattern;
  diffuseColor.rgb*=mix(1.,value*.94+rough*.15,fine);
  `,
      )
  }
  return mat
}
export function put(parent, g, m = matte(), shadow = true) {
  const mesh = new T.Mesh(g, m)
  mesh.castShadow = shadow
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}
// Batched static architecture: bake local transforms, tint and normals once.
const box = new T.BoxGeometry(1, 1, 1),
  ico = new T.IcosahedronGeometry(1, 0),
  ball = new T.IcosahedronGeometry(1, 1)
function boughs() {
  const p = []
  const rim = (j) => {
    const a = (j * tau) / 22,
      r = j % 2 ? 0.56 : 1 + 0.13 * sin(13 * j)
    return [r * cos(a), -0.45 + 0.09 * sin(j * 8) + (j % 2 ? 0.23 : 0), r * sin(a)]
  }
  for (let j = 0; j < 22; j++)
    p.push(...rim(j), 0, 0.6, 0, ...rim(j + 1), ...rim(j), ...rim(j + 1), 0, -0.31, 0)
  return geometry(p, [], [])
}
const pineSection = boughs()
const up = vec(0, 1, 0),
  shapes = new Map()
export class Batch {
  p = []
  c = []
  n = []
  i = []
  add(g, x, y, z, sx, sy, sz, color, rotation) {
    const q = rotation?.isQuaternion
      ? rotation
      : new T.Quaternion().setFromEuler(new T.Euler(...(rotation ?? [0, 0, 0])))
    const matrix = new T.Matrix4().compose(vec(x, y, z), q, vec(sx, sy, sz)),
      normal = new T.Matrix3().getNormalMatrix(matrix)
    const pos = g.attributes.position,
      n = g.attributes.normal,
      offset = this.p.length / 3,
      point = vec(),
      tint = rgb(color)
    for (let j = 0; j < pos.count; j++) {
      point.fromBufferAttribute(pos, j).applyMatrix4(matrix)
      this.p.push(point.x, point.y, point.z)
      point.fromBufferAttribute(n, j).applyMatrix3(normal).normalize()
      this.n.push(point.x, point.y, point.z)
      this.c.push(tint.r, tint.g, tint.b)
    }
    if (g.index) for (const k of g.index.array) this.i.push(k + offset)
    else for (let k = 0; k < pos.count; k++) this.i.push(offset + k)
  }
  box(x, y, z, w, h, d, c, r) {
    this.add(box, x, y, z, w, h, d, c, r)
  }
  orb(x, y, z, w, h, d, c, r, fine = false) {
    this.add(fine ? ball : ico, x, y, z, w, h, d, c, r)
  }
  tube(x, y, z, rt, rb, h, c, r, n = 12) {
    const key = [rt / rb, n].join('/')
    if (!shapes.has(key)) shapes.set(key, new T.CylinderGeometry(rt / rb, 1, 1, n))
    this.add(shapes.get(key), x, y, z, rb, h, rb, c, r)
  }
  beam(a, b, r, c, n = 6) {
    const m = a.clone().lerp(b, 0.5),
      v = b.clone().sub(a)
    this.tube(
      m.x,
      m.y,
      m.z,
      r,
      r,
      v.length(),
      c,
      new T.Quaternion().setFromUnitVectors(up, v.normalize()),
      n,
    )
  }
  flush(scene, material = surfaces(), cast) {
    const g = new T.BufferGeometry()
    g.setIndex(this.i)
    for (const [attr, array] of [
      ['position', this.p],
      ['normal', this.n],
      ['color', this.c],
    ])
      g.setAttribute(attr, new T.Float32BufferAttribute(array, 3))
    return put(scene, g, material, cast)
  }
}
export function terrain(scene, compact, zone) {
  const p = [],
    colors = [],
    idx = [],
    n = compact ? 222 : 345,
    r = 151
  const grass1 = rgb(zone.ground[0]),
    grass2 = rgb(zone.ground[1]),
    path = rgb('#dca563')
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++) {
      const x = (j / n - 0.5) * 2 * r,
        z = (i / n - 0.5) * 2 * r,
        y = height(x, z)
      p.push(x, y, z)
      const col = grass1
        .clone()
        .lerp(grass2, 0.64 * noise(x * 0.095, z * 0.095) + noise(0.035 * x, 0.035 * z) * 0.28)
      col
        .lerp(rgb(zone.id === 'ice' ? '#b8d3e7' : '#497656'), smooth(19, 42, y))
        .lerp(rgb('#e2bd81'), smooth(1.1, 0, y))
      if (z > 51) col.lerp(path, smooth(1.79, 0.84, abs(x - trail(z)) + 0.2 * sin(z * 2)))
      col.multiplyScalar(0.82 + 0.27 * noise(x * 1.4, z * 1.4))
      colors.push(col.r, col.g, col.b)
      if (i && j) {
        const k = i * (n + 1) + j
        idx.push(k - n - 2, k - 1, k, k - n - 2, k, k - n - 1)
      }
    }
  const ground = matte()
  ground.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 loc;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nloc=position.xz;')
    s.fragmentShader =
      'varying vec2 loc;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
     vec2 q=floor(loc*21.);
     diffuseColor.rgb*=.88+.22*fract(sin(dot(q,vec2(13.7,8.3)))*479.013);`,
      )
  }
  put(scene, geometry(p, colors, idx), ground, false)
  // Continuous rings of ridged alpine peaks with snow accumulating on high shelves.
  for (let l = 0; l < 3; l++) {
    const pos = [],
      col = [],
      inds = [],
      w = compact ? 242 : 424,
      h = compact ? 23 : 42
    for (let i = 0; i <= h; i++)
      for (let j = 0; j <= w; j++) {
        const t = i / h,
          angle = (j / w) * tau
        const r = 119 + l * 82 + t * 145
        const x = sin(angle) * r,
          z = cos(angle) * r
        const shape = 1 - abs(t - 0.55) * 2
        const k = angle * 6 + l * 25 + offset
        const top = 55 * noise(k, 3) + 33 * noise(k * 3.3, 2) + 22 * noise(k * 10, 2)
        const detail =
          (noise(x * 0.043, z * 0.043) - 0.45) * 21 +
          (noise(x * 0.13, z * 0.13) - 0.45) * 8 +
          (noise(x * 0.42, z * 0.42) - 0.45) * 3
        const y =
          -18 + max(0, shape + 0.07) * (20 + l * 22 + top * (0.35 + l * 0.13) * relief + detail * 0.84)
        pos.push(x, y, z)
        const c = rgb(['#476859', '#505974', '#707491'][l]).lerp(
          rgb('#bac1cc'),
          0.46 * noise(x * 0.07, z * 0.07),
        )
        if (l)
          c.lerp(
            rgb('#fffaf6'),
            smooth(
              40 + 9 * l,
              45 + 9 * l,
              y - 16 * noise(x * 0.08, z * 0.09) - 12 * noise(x * 0.29, z * 0.3),
            ),
          )
        else c.lerp(rgb('#325944'), smooth(55, 12, y))
        col.push(c.r, c.g, c.b)
        const a = i * (w + 1) + j
        if (i && j) inds.push(a - w - 2, a - 1, a, a - w - 2, a, a - w - 1)
      }
    const geo = geometry(pos, col, inds)
    const m = matte()
    m.flatShading = true
    put(scene, geo, m, false)
  }
}
export function woodland(scene, compact, profile) {
  const zone = profile.zone
  const rng = random(profile.seed ^ 3518),
    trees = new Batch(),
    rocks = new Batch(),
    close = new Batch()
  function pine(b, x, z, h) {
    const y = height(x, z)
    b.tube(x, y + h * 0.26, z, 0.055 * h, 0.026 * h, 0.6 * h, '#5d3c32', null, 5)
    const base =
      zone.id === 'ice'
        ? rgb('#4885ac').lerp(rgb('#ccefff'), rng())
        : zone.id === 'gold'
          ? rgb('#512e2e').lerp(rgb('#b75416'), rng())
          : rgb('#14483a').lerp(rgb('#618039'), rng() * 0.94)
    for (let i = 0; i < 4; i++) {
      const f = 1 - i * 0.168
      b.add(
        pineSection,
        x,
        y + h * (0.43 + 0.147 * i),
        z,
        0.27 * h * f,
        h * 0.49 * f,
        0.26 * h * f,
        base.clone().multiplyScalar(0.77 + i * 0.27),
        [0.077 * rng(), rng() * 6, 0.1 * rng() - 0.05],
      )
    }
  }
  for (let i = 0; i < (compact ? 1050 : 2100); i++) {
    let x = rng() * 250 - 125,
      z = rng() * 250 - 125
    if (
      coast(x, z) < 1.5 ||
      noise(0.078 * x, z * 0.078) < 0.414 ||
      (abs(x) < 19 && z > 28 && z < 105) ||
      Math.hypot(x - 27, z - 58) < 14 ||
      Math.hypot(x + 56, z + 20) < 22
    )
      continue
    pine(trees, x, z, 1.8 + pow(rng(), 2) * 8)
  }
  trees.flush(scene, matte(), true)
  for (let i = 0; i < 660; i++) {
    const a = rng() * tau,
      r = 50 + rng() * 11,
      x = sin(a) * r * 1.08,
      z = cos(a) * r
    if (z > 25 && abs(x + 12) < 4) continue
    const size = 0.22 + rng() ** 3 * 1.82
    rocks.orb(
      x,
      height(x, z) - 0.17,
      z,
      size,
      size * 0.67,
      size * 0.91,
      rgb('#858277').lerp(rgb('#55515c'), rng()),
      [rng(), a, rng()],
    )
  }
  for (let i = 0; i < 420; i++) {
    const z = 56 + rng() * 44,
      x = trail(z) + (rng() - 0.5) * 4,
      r = 0.02 + rng() ** 4 * 0.21
    rocks.orb(x, height(x, z), z, r * 1.3, r * 0.54, r, rgb('#987552').lerp(rgb('#ffdeae'), rng()), [
      rng(),
      rng(),
      rng(),
    ])
  }
  rocks.flush(scene, matte(), false)
  for (const [x, z, h] of [
    [-18, 77, 10],
    [-20, 76, 13],
    [-19, 70, 9],
    [16, 79, 8],
    [18, 77, 10],
    [16, 70, 5],
    [28, 68, 9],
    [24, 54, 6],
    [-27, 60, 8],
    [-8, 96, 11],
    [10, 98, 12],
  ])
    pine(close, x, z, h)
  // Orchard trees with a layered crown.
  for (let i = 0; i < 75; i++) {
    const x = rng() * 176 - 88,
      z = rng() * 176 - 88
    if (coast(x, z) < 3 || (abs(x) < 30 && z > 30) || Math.hypot(x + 56, z + 20) < 22) continue
    const h = 3.5 + rng() * 4,
      y = height(x, z)
    close.tube(x, y + h * 0.29, z, h * 0.029, h * 0.05, h * 0.65, '#50372a')
    const tone = zone.crown[Math.floor(rng() * 3)]
    for (let j = 0; j < 9; j++) {
      const off = vec(
        x + sin(j * 2.4) * h * 0.26,
        y + h * (0.65 + 0.08 * rng() + 0.3 * (1 - j / 9)),
        z + cos(j * 2.4) * h * 0.24,
      )
      close.beam(vec(x, y + h * 0.3, z), off, 0.09, '#704331')
      close.orb(
        ...off,
        h * 0.255,
        h * 0.213,
        h * 0.25,
        rgb(tone).multiplyScalar(0.65 + rng() * 0.62),
        [rng(), j, rng()],
        true,
      )
    }
  }
  close.flush(scene)
}
