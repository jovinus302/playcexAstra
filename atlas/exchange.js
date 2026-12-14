import { hash } from '../src/memory.js'
import { purpose } from './activity.js'

// Only pass observations, not UI commands, into this foreground simulation.
const senses = {
  pod: { label: '고래 무리가 호수 위를 통과했어요', interest: [2, 9], subject: 'route', work: 'line' },
  arrival: {
    label: '첫 풍선차가 하늘길 끝에 도착했어요',
    interest: [10, 3],
    subject: 'garden',
    work: 'lotus',
  },
  bloom: { label: '첫 수련이 피었어요', interest: [3, 8], subject: 'gallery', work: 'festival' },
  dusk: { label: '계곡에 밤이 찾아왔어요', interest: [5, 6], subject: 'stars', work: 'lights' },
  horse: { label: '호숫길에 말발굽 소리가 울렸어요', interest: [9, 3], subject: 'route', work: 'arch' },
  car: { label: '스포츠카가 호숫길을 달렸어요', interest: [3, 9], subject: 'route', work: 'arch' },
  key: { label: '연주각에서 직접 친 음이 들려요', interest: [10, 1], subject: 'music', work: 'chimes' },
  place: { label: '계곡에 새 기억이 생겼어요', interest: [4, 4] },
}
const affinity = [
  { music: 5, stars: 4, garden: 3, gallery: 1, route: 1 },
  { music: 1, stars: 3, garden: 2, gallery: 5, route: 4 },
]
const worksBySubject = {
  garden: 'garden',
  stars: 'stars',
  gallery: 'kites',
  route: 'flags',
  music: 'chimes',
}
export const workNames = {
  festival: '마을의 등불 축제',
  line: '고래 하늘길',
  lotus: '호수 수련 정원',
  lights: '밤하늘 등불',
  arch: '호숫길 아치',
  chimes: '바람 종탑',
  garden: '꽃의 회랑',
  stars: '별빛 고리',
  kites: '사진가의 연',
  flags: '여행자의 깃발',
}
export const ref = (p) => p.slot + '-' + hash(p.id).toString(36)
const anchor = (library, key) => library.find((p) => ref(p) === key)
const idOf = (e) => (e.at ? e.kind + '/' + e.at : e.kind)
// "at" is a place fingerprint. A deleted (then reused) slot does not inherit an old job.
function observation(raw, library, parent) {
  if (!raw || typeof raw.kind !== 'string' || !Object.hasOwn(senses, raw.kind)) return
  const kind = raw.kind
  const at = ['key', 'place'].includes(kind) ? raw.at : null
  if (['key', 'place'].includes(kind) && !anchor(library, at)) return
  if (kind === 'arrival' && !(parent?.step === 3 && parent.id === 'pod')) return
  if (kind === 'bloom' && !(parent?.step === 3 && parent.id === 'arrival')) return
  const value = raw.value
  if (!Number.isInteger(value) || value < 0 || value > 255) return
  return { kind, at, value }
}
// Selection happens independently, before either side sees the other contribution.
function choose(library, event) {
  const trigger = senses[event.kind]
  const pair = [0, 1].map((actor) => {
    const score = (p) =>
      affinity[actor][purpose(p)] +
      (trigger.subject === purpose(p) ? 4 : 0) +
      (event.at === ref(p) ? 20 : 0)
    return library
      .filter((p) => p.input.friend === actor)
      .sort((a, b) => score(b) - score(a) || a.slot - b.slot)[0]
  })
  if (!pair.every(Boolean)) return
  const weights = pair.map(
    (p, actor) => trigger.interest[actor] + affinity[actor][purpose(p)] + (ref(p) === event.at ? 8 : 0),
  )
  const first = weights[1] > weights[0] ? 1 : 0
  return { first, sites: [ref(pair[first]), ref(pair[1 - first])] }
}
// Whitelist only the local anchor and the part of the evidence needed for construction.
function contribution(p) {
  const actor = p.input.friend
  return {
    actor,
    slot: p.slot,
    site: ref(p),
    topic: purpose(p),
    values: actor ? p.zone.crown.slice(0, 3) : p.notes.slice(0, 5),
  }
}
function proposal(job, place, parent) {
  const { event, first } = job
  const seed = hash(JSON.stringify([place.site, first, event, parent?.result.seed]))
  const raw = place.values
  return {
    id: job.id + '/offer',
    actor: first,
    site: place.site,
    seed,
    raw,
    prior: parent?.result.id ?? null,
  }
}
function reply(job, place, offer) {
  const { event } = job
  const actor = 1 - offer.actor
  const seed = hash(JSON.stringify([place.site, actor, offer.seed, offer.raw]))
  const colors = actor === 1 ? place.values : offer.raw
  const tones = actor === 0 ? place.values : offer.raw
  const i = (seed + event.value) % colors.length
  return {
    id: job.id + '/reply',
    actor,
    site: place.site,
    prior: offer.id,
    seed,
    colors: [colors[i], colors[(i + 1) % colors.length], colors[(i + 2) % colors.length]],
    pattern: tones.map((v, n) => (v + ((offer.seed >>> (n * 4)) & 7) + event.value) % 12),
  }
}
function project(record, library, parent) {
  const { event, sites, step } = record
  const [a, b] = sites.map((k) => contribution(anchor(library, k)))
  const work = senses[event.kind].work ?? worksBySubject[(a.site === event.at ? a : b).topic]
  const job = {
    ...record,
    id: idOf(event),
    work,
    reason: senses[event.kind].label,
    places: [a, b],
    relation: a.topic === b.topic ? 'overlap' : 'complement',
  }
  if (step >= 1) job.offer = proposal(job, a, parent)
  if (step >= 2) job.reply = reply(job, b, job.offer)
  if (step >= 3) {
    const { colors, pattern, seed } = job.reply
    job.result = {
      id: job.id + '/built',
      prior: job.reply.id,
      work,
      colors:
        event.kind === 'bloom'
          ? parent.result.colors.map((_, i, all) => all[(i + (record.flower ?? 0)) % 3])
          : colors,
      pattern,
      seed,
      count: 8 + pattern[0],
      pace: 6.4 + pattern[1] * 0.21,
    }
  }
  return job
}
export function exchange(library, raw) {
  let paused = raw?.paused === true
  const withheld = new Set(
    Array.isArray(raw?.withheld) ? raw.withheld.filter((k) => anchor(library, k)) : [],
  )
  const eligible = () => library.filter((p) => !withheld.has(ref(p)))
  let flower = null
  const jobs = []
  const get = (id) => jobs.find((j) => j.id === id)
  const active = () => jobs.find((j) => j.step === 1 || j.step === 2)
  const parent = (e) =>
    e?.kind === 'arrival' ? get('pod') : e?.kind === 'bloom' ? get('arrival') : undefined
  function observe(input) {
    if (paused) return false
    const event = observation(input, eligible(), parent(input))
    if (!event || get(idOf(event))) return false
    const pair = choose(eligible(), event)
    if (!pair) return false
    jobs.push(project({ event, step: 0, ...pair, flower }, eligible(), parent(event)))
    return true
  }
  // Recompute derived voices and geometry from bounded input, even after an interrupted run.
  if (Array.isArray(raw?.jobs))
    for (const saved of raw.jobs) {
      const e = saved?.event
      if (!e) continue
      const event = observation(e, eligible(), parent(e))
      const { sites, first, step } = saved
      if (
        !event ||
        get(idOf(event)) ||
        ![0, 1].includes(first) ||
        ![-1, 0, 1, 2, 3].includes(step) ||
        !Array.isArray(sites) ||
        sites.length !== 2 ||
        !sites.every((k, i) => anchor(eligible(), k)?.input.friend === (i ? 1 - first : first)) ||
        (event.at && !sites.includes(event.at))
      )
        continue
      if ((step === 1 || step === 2) && active()) continue
      if (event.kind === 'arrival' && step === 3 && [0, 1, 2].includes(raw.flower)) flower = raw.flower
      jobs.push(project({ event, sites, first, step, flower }, eligible(), parent(event)))
    }
  function change(job, step) {
    const { event, sites, first } = job
    const next = project({ event, sites, first, step, flower }, eligible(), parent(event))
    jobs[jobs.indexOf(job)] = next
    return next
  }
  function advance() {
    if (paused) return
    const current = active() ?? jobs.find((j) => j.step === 0)
    if (current) return change(current, current.step + 1)
  }
  function removeWhere(fn) {
    for (let i = jobs.length - 1; i >= 0; i--) if (fn(jobs[i])) jobs.splice(i, 1)
    if (get('pod')?.step !== 3) {
      const child = get('arrival')
      if (child) jobs.splice(jobs.indexOf(child), 1)
    }
    if (get('arrival')?.step !== 3) flower = null
    if (get('arrival')?.step !== 3 && get('bloom')) {
      jobs.splice(jobs.indexOf(get('bloom')), 1)
    }
  }
  return {
    jobs,
    get,
    observe,
    advance,
    get current() {
      return active()
    },
    get paused() {
      return paused
    },
    pause(v) {
      paused = !!v
    },
    undo(id) {
      const job = get(id)
      if (!job || job.step < 0) return false
      change(job, -1)
      removeWhere(() => false)
      return true
    },
    replay(id) {
      const job = get(id)
      if (!job || job.step !== -1) return false
      change(job, 0)
      return true
    },
    get flower() {
      return flower
    },
    tint(index) {
      if (
        get('arrival')?.step !== 3 ||
        (index !== null && ![0, 1, 2].includes(index)) ||
        index === flower
      )
        return false
      flower = index
      const festival = get('bloom')
      if (festival) change(festival, festival.step)
      return true
    },
    included(p) {
      return !withheld.has(ref(p))
    },
    share(p, include) {
      const k = ref(p)
      if (!anchor(library, k)) return
      if (include) withheld.delete(k)
      else {
        withheld.add(k)
        removeWhere((j) => j.sites.includes(k))
      }
    },
    erase(p) {
      withheld.delete(ref(p))
      const k = ref(p)
      removeWhere((j) => j.sites.includes(k) || j.event.at === k)
    },
    snapshot() {
      return {
        paused,
        withheld: [...withheld],
        flower,
        jobs: jobs.map(({ event, first, sites, step }) => ({ event, first, sites, step })),
      }
    },
  }
}
