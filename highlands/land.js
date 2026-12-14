import { finish } from './finishes.js'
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
// One grading profile shared by terrain, traffic, shoulders and roadside vegetation.
export const roadAngle = (x, z) => Math.atan2(-0.92 * x, z)
const radius = (a) =>
  70 +
  25 * Math.max(0, cos(a)) ** 10 +
  6 * Math.max(0, sin(a - 0.61)) ** 10 +
  1.8 * sin(5 * a) +
  1.3 * sin(3 * a)
export const roadGap = (x, z) => Math.abs(Math.hypot(x * 0.92, z) - radius(roadAngle(x, z)))
const grade = (a) => 4.1 + 11.9 * Math.max(0, cos(a)) ** 7 + 1.25 * sin(3 * a) + 0.8 * sin(a * 5)
export const roadPoint = (a, side = 0) =>
  vec((-(radius(a) + side) * sin(a)) / 0.92, grade(a) + 0.092, (radius(a) + side) * cos(a))
export const stops = { hill: 0, house: -1.38, village: 1.84 }
export const pullout = (x, z) =>
  Object.values(stops).some((a) => {
    const p = roadPoint(a, -9)
    return (x - p.x) ** 2 + (z - p.z) ** 2 < 101
  })
export const clearRoad = (x, z) => roadGap(x, z) < 7.6 || pullout(x, z)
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
  const natural = mix(
    h +
      smooth(14, 55, d) *
        (1 - smooth(26, 50, z) * smooth(43, 23, abs(x))) *
        (relief * (2 + noise(x * 0.026 + offset, z * 0.024) * 19 + noise(x * 0.05, z * 0.05) * 6) - 3),
    15.92 + 0.04 * (z - 85) + 0.45 * noise(x * 0.21, z * 0.17) + x * x * 0.011,
    meadow,
  )
  const gap = roadGap(x, z)
  return gap >= 13 ? natural : mix(grade(roadAngle(x, z)), natural, smooth(5.4, 13, gap))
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
  const grass1 = rgb(zone.ground[0]).lerp(rgb('#365744'), 0.41),
    grass2 = rgb(zone.ground[1]).lerp(rgb('#819340'), 0.34),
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
  const ground = finish('meadow', 6.1, 0.94)
  put(scene, geometry(p, colors, idx), ground, false)
  // A sloping granite skirt closes the playable terrain below the high ridge.
  const apron = [],
    shades = [],
    faces = []
  for (let i = 0; i <= 384; i++) {
    const a = (tau * i) / 384
    for (let j = 0; j <= 10; j++) {
      const r = 142 + j * 7,
        x = r * sin(a),
        z = r * cos(a)
      const k = apron.length / 3
      apron.push(x, -8 + 34 * smooth(0, 5, j) + noise(0.044 * x, 0.044 * z) * 11, z)
      shades.push(0.053, 0.092, 0.073)
      if (i && j) faces.push(k - 12, k - 1, k, k - 12, k, k - 11)
    }
  }
  put(scene, geometry(apron, shades, faces), finish('cliff', 19), false)
}
export function woodland(scene, compact, profile) {
  const rng = random(profile.seed ^ 3518),
    rocks = new Batch()
  for (let i = 0; i < 660; i++) {
    const a = rng() * tau,
      r = 50 + rng() * 11,
      x = sin(a) * r * 1.08,
      z = cos(a) * r
    if (z > 25 && abs(x + 12) < 4) continue
    const size = 0.22 + rng() ** 3 * 1.82
    if (!clearRoad(x, z))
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
    if (!clearRoad(x, z))
      rocks.orb(x, height(x, z), z, r * 1.3, r * 0.54, r, rgb('#987552').lerp(rgb('#ffdeae'), rng()), [
        rng(),
        rng(),
        rng(),
      ])
  }
  rocks.flush(scene, finish('cliff', 2.65), false)
}
const sprig = geometry(
  [0, 0.06, 0, -0.52, 0.13, 0.45, -0.37, 0.19, 0.76, 0, 0.48, 1, 0.44, 0.04, 0.69, 0.49, -0.08, 0.32],
  [],
  [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5],
)
export function sprays(batch, point, radius, color, rng, count) {
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996,
      slope = rng() - 0.38,
      d = radius * (0.19 + 0.8 * rng()),
      l = radius * (0.29 + 0.52 * rng())
    const y = radius * (rng() - 0.5) * 0.73
    const tint = color.clone().multiplyScalar(0.39 + 0.68 * rng() + (y / radius) * 0.54)
    batch.add(sprig, point.x + d * sin(a), point.y + y, point.z + d * cos(a), l, l * 0.73, l, tint, [
      slope,
      a,
      rng() - 0.4,
      'YXZ',
    ])
  }
}
