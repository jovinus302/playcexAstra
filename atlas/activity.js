import { hash } from '../src/memory.js'
export const actors = [
  {
    name: '소리',
    body: '금빛 새',
    bio: '유나의 재즈와 피아노 기록에서 리듬을 찾아요. 빛의 간격을 정하고 선율을 만들어요.',
  },
  {
    name: '초점',
    body: '푸른 렌즈',
    bio: '이든의 여행 사진을 모아요. 색을 채집하고 사진을 전시하거나 경유지를 찾아요.',
  },
]
export const tasks = {
  route: {
    label: '여행 코스',
    action: '호숫길 달리기',
    goal: '사진의 색으로 경유지 표시',
    result: '경유지를 잇는 호숫길',
  },
  stars: {
    label: '천체 관측',
    action: '별자리 펼치기',
    goal: '사진 속 빛의 간격 찾기',
    result: '기억의 별자리',
  },
  gallery: {
    label: '사진 전시',
    action: '사진 걸기',
    goal: '사진의 색과 구도 채집',
    result: '물 위의 사진 전시',
  },
  garden: {
    label: '식물 정원',
    action: '꽃밭 가꾸기',
    goal: '사진에서 꽃의 색 고르기',
    result: '기억의 꽃밭',
  },
  music: {
    label: '음악',
    action: '함께 연주하기',
    goal: '기억과 사진으로 멜로디 만들기',
    result: '사진과 선율을 이은 빛의 악보',
  },
}
export function purpose(p) {
  if (p.input.activity) return p.input.activity
  const s = p.input.memory
  if (/별|오로라|천문|밤하늘|행성|은하|constellation|star|aurora/i.test(s)) return 'stars'
  if (/재즈|음악|피아노|노래|공연|음반|콘서트|jazz|music|guitar/i.test(s)) return 'music'
  if (/사진|촬영|카메라|전시|필름|photo|picture|print|film/i.test(s)) return 'gallery'
  if (
    /여행|일주|드라이브|자전거|산책|제주|속초|경주|라이딩|승마|페라리|trip|travel|drive|ride|horse/i.test(
      s,
    )
  )
    return 'route'
  if (/꽃|정원|화분|장미|식물|숲|나무|garden|bloom/i.test(s)) return 'garden'
  return ['music', 'route', 'stars', 'gallery', 'garden'][p.family]
}
export function plan(p, photo, colors) {
  const kind = purpose(p),
    first = ['music', 'stars'].includes(kind) ? 0 : 1
  const input = JSON.stringify([p.id, photo, colors])
  const id = hash(input).toString(36) + '-' + hash(input.split('').reverse().join('')).toString(36)
  return {
    id,
    place: p.id,
    source: p.source,
    photo,
    colors,
    kind,
    first,
    feedback: 'bright',
    actions: [],
  }
}
// Activities only consume the explicit input and the previous artifact. Inferred
// results are never promoted to the user's declared interests.
export function advance(job, p) {
  if (job.place !== p.id) throw Error('Different place')
  if (job.actions.length >= 2) return job
  const earlier = job.actions[0]
  if (!earlier) {
    const pattern = job.colors.map(
      (c, i) => (parseInt(c.slice(1), 16) + p.notes[i] + p.seed) % p.notes.length,
    )
    return {
      ...job,
      actions: [
        {
          id: job.id + '/1',
          actor: job.first,
          goal: tasks[job.kind].goal,
          pattern,
          result: job.first ? '사진에서 얻은 다섯 색과 간격' : '다섯 음으로 만든 리듬',
          prior: null,
        },
      ],
    }
  }
  const quiet = job.feedback === 'calm'
  const seed = hash(JSON.stringify([earlier.pattern, p.id, job.feedback]))
  const notes = earlier.pattern.map((i) => p.notes[i] - (quiet ? 12 : 0))
  const result = {
    id: job.id + '/2',
    prior: earlier.id,
    actor: 1 - job.first,
    goal: tasks[job.kind].result + ' 완성',
    result: tasks[job.kind].result,
    seed,
    notes,
    tempo: quiet ? 0.61 : 0.33,
    count: quiet ? 7 : 14,
  }
  return { ...job, actions: [earlier, result] }
}
export function feedback(job, style) {
  if (!['calm', 'bright'].includes(style)) throw Error('Invalid feedback')
  return { ...job, feedback: style, actions: job.actions.slice(0, 1) }
}
export function restore(raw, library) {
  if (!Array.isArray(raw)) return []
  const list = []
  for (const r of raw) {
    const p = library.find((p) => p.id === r?.place)
    if (
      !p ||
      typeof r.photo !== 'string' ||
      r.photo.length > 250000 ||
      !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r.photo) ||
      r.colors?.length !== 5 ||
      !Array.isArray(r.colors) ||
      !r.colors.every((s) => typeof s === 'string' && /^#[0-9a-f]{6}$/.test(s))
    )
      continue
    let j = plan(p, r.photo, r.colors)
    if (list.some((x) => x.id === j.id)) continue
    if (r.feedback === 'calm') j = feedback(j, 'calm')
    for (let i = 0; i < Math.min(2, r.actions?.length || 0); i++) j = advance(j, p)
    list.push(j)
  }
  return list
}
