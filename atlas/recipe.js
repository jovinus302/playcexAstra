import { purpose, tasks } from './activity.js'
import { hash, random } from '../src/memory.js'
export const version = 'playce.drift.world/1'
export const examples = [
  {
    title: '벚꽃이 흐르는 봄',
    memory: '교토의 벚꽃 아래, 작은 찻집에서 함께 들은 재즈.',
    friend: 0,
    climate: 'auto',
    scale: 0,
  },
  {
    title: '노을을 따라',
    memory: '제주 바람에 억새가 금빛으로 흔들리던 가을 언덕.',
    friend: 1,
    climate: 'auto',
    scale: 0,
  },
  {
    title: '별이 잠든 호수',
    memory: '겨울밤 설원에서 오로라와 별을 사진에 담았다.',
    friend: 0,
    climate: 'auto',
    scale: 0,
  },
]
export const climates = [
  {
    id: 'bloom',
    label: '봄꽃',
    ground: ['#588649', '#c8dd66'],
    bark: '#603e45',
    crown: ['#e87398', '#ffdce1', '#ffacbf'],
    roof: '#285567',
    accent: '#c33628',
    ridge: 0.88,
    phase: 0.21,
  },
  {
    id: 'gold',
    label: '가을',
    ground: ['#bb6e2b', '#ffd550'],
    bark: '#532d29',
    crown: ['#ec5531', '#fdbb40', '#f38615'],
    roof: '#803026',
    accent: '#1a6772',
    ridge: 0.63,
    phase: 0.49,
  },
  {
    id: 'ice',
    label: '설원',
    ground: ['#8bb7d6', '#f4f9ff'],
    bark: '#3b4258',
    crown: ['#62b3d3', '#f0f6ff', '#c3e6fd'],
    roof: '#355178',
    accent: '#524683',
    ridge: 1.18,
    phase: 0.9,
  },
]
const seasons = [
  /벚꽃|교토|봄|꽃|정원|장미|spring|garden|bloom|kyoto|sakura|flower/i,
  /가을|바람|단풍|노을|낙엽|억새|wind|autumn|sunset|golden|harvest/i,
  /겨울|눈송이|눈이|설원|설산|빙하|오로라|서리|winter|aurora|snow|iceberg/i,
]
const motifs = [
  /재즈|음악|악기|피아노|기타|공연|콘서트|노래|교토|차를|jazz|piano|music|kyoto|concert|melody/i,
  /여행|산책|바람|바다|자전거|파도|풍차|해변|wind|walk|cycle|beach|coast|sea\b/i,
  /사진|카메라|별|달빛|우주|오로라|천문|photo|camera|star|moon|aurora|space/i,
]
export const forms = ['연주각', '바람 풍차', '별빛 렌즈', '필름 사진관', '꽃 온실']
function clean(value, limit) {
  if (
    typeof value !== 'string' ||
    !value.trim() ||
    value.length > limit ||
    /[\u0000-\u0008\u000b-\u001f]/.test(value.replace(/[\r\n]/g, ''))
  )
    throw Error('이름과 기억을 확인해 주세요.')
  return value.trim().replace(/\s+/g, ' ').normalize('NFC')
}
function match(rules, text, fallback) {
  const hits = rules
    .map((r) => r.exec(text))
    .map((m, i) => m && { i, word: m[0], pos: m.index })
    .filter(Boolean)
  return hits.sort((x, y) => x.pos - y.pos)[0] ?? { i: fallback, word: '' }
}
// Only raw, bounded context crosses the import boundary. Never trust mesh parameters.
export function world(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw Error('잘못된 기억 파일입니다.')
  const title = clean(raw.title, 24),
    memory = clean(raw.memory, 180)
  const { friend, climate, scale } = raw
  if (
    ![0, 1].includes(friend) ||
    !['auto', ...climates.map((c) => c.id)].includes(climate) ||
    ![-1, 0, 1].includes(scale)
  )
    throw Error('장소 설정을 읽을 수 없어요.')
  const input = { title, memory, friend, climate, scale }
  if (raw.activity !== undefined && raw.activity !== 'auto') {
    if (typeof raw.activity !== 'string' || !Object.hasOwn(tasks, raw.activity))
      throw Error('활동을 확인해 주세요.')
    input.activity = raw.activity
  }
  const text = memory.toLowerCase(),
    seed = hash(text),
    rng = random(seed)
  const season = match(seasons, text, seed % 3)
  const zone = climate === 'auto' ? climates[season.i] : climates.find((c) => c.id === climate)
  const motif = match(motifs, text, zone === climates[0] ? 0 : zone === climates[1] ? 1 : 2)
  const category = purpose({ input, family: motif.i })
  const family = ['music', 'route', 'stars', 'gallery', 'garden'].indexOf(category)
  const id = JSON.stringify(input)
  const profile = {
    input,
    seed,
    id,
    zone,
    family,
    form: forms[family],
    cue: [climate === 'auto' ? season.word : '', motif.word].filter(Boolean),
    size: 0.98 + 0.13 * scale,
    tiers: 3 + Math.floor(rng() * 2),
    sides: 6 + Math.floor(rng() * 4),
    width: 0.87 + 0.22 * rng(),
    curvature: 0.58 + 0.7 * rng(),
    wings: friend ? 6 : 4,
    accent: friend ? '#59daff' : '#ffbb50',
    heightSeed: rng() * 93 + 3,
    daylight: zone.phase,
    islands: Array.from({ length: 4 + Math.floor(rng() * 4) }, (_, i) => {
      const a = (i % 2 ? 1 : -1) * (0.45 + Math.floor(i / 2) * 0.67 + rng() * 0.22)
      const r = 77 + 42 * rng()
      return { x: Math.sin(a) * r, z: -Math.cos(a) * r, y: 27 + 18 * rng(), radius: 4.8 + 5.4 * rng() }
    }),
  }
  const scaleNotes = [
    [0, 2, 4, 7, 9],
    [0, 3, 5, 7, 10],
    [0, 2, 5, 7, 9],
    [0, 2, 4, 7, 9],
    [0, 2, 5, 7, 9],
  ][family]
  const chars = Array.from(text)
  profile.notes = Array.from({ length: 24 }, (_, i) => {
    const degree = (chars[i % chars.length].codePointAt(0) + i * 3) % 5
    return 60 + friend * 7 + scaleNotes[i % 8 === 0 ? 0 : degree] + (i % 4 === 0 ? 0 : 12)
  })
  profile.keys = scaleNotes.map((note) => note + 72 + friend * 7)
  profile.tempo = (friend ? 0.305 : 0.425) + 0.018 * (seed % 4)
  return profile
}
export function pack(profile) {
  return { format: version, input: profile.input }
}
export function unpack(payload) {
  if (payload?.format !== version) throw Error('Drift 기억 파일을 선택해 주세요.')
  return world(payload.input)
}
export const initial = world(examples[0])
export function albumKey() {
  return 'playce.drift.valley.photos.1'
}
export function place(input, slot, source = '직접 기록') {
  return { ...world(input), slot, source }
}
export function freeSlot(list) {
  const used = new Set(list.map((p) => p.slot))
  let i = 0
  while (used.has(i)) i++
  return i
}
