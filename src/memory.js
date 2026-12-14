// Input contract shared by the browser, CLI and tests. No DOM or network.
export const moods = {
  Wonder: ['#ff865e', '#ffcc93', '#ff4796', '#a473ff'],
  Calm: ['#46c9ed', '#9affed', '#3189dc', '#7891ff'],
  Joy: ['#ffb029', '#fff097', '#ff7242', '#ec5493'],
  Longing: ['#af81ff', '#e6bbff', '#7c61ed', '#429dff'],
  Curiosity: ['#40ecac', '#c0ffe9', '#41d7bd', '#338aff'],
  Tenderness: ['#ff7398', '#ffded0', '#e44680', '#bd74ff'],
}
export const people = ['Mina', 'Theo', 'June', 'Sol']
export const starters = [
  [
    'Midnight Swim',
    'We swam until the lights on the shore looked like a second sky.',
    'Wonder',
    'Mina',
    '2026-06-14',
  ],
  [
    'Blue Hour',
    'Mina taught me to catch the last light on film. We missed the bus home.',
    'Calm',
    'Mina',
    '2026-06-02',
  ],
  [
    'Radio Garden',
    'The last song of the night came on. We danced between rows of lemon trees.',
    'Joy',
    'Theo',
    '2026-05-17',
  ],
  [
    'Paper Moons',
    'We folded a whole sky of stars for the window above your bed.',
    'Longing',
    'June',
    '2026-05-08',
  ],
  [
    'Salt on Film',
    'A long walk on the beach, one camera, and a pocketful of sea glass.',
    'Tenderness',
    'Sol',
    '2026-04-22',
  ],
  [
    'Sunday Vinyl',
    'The record player skipped in the same spot it always did. I sang the missing note.',
    'Calm',
    '',
    '2026-04-12',
  ],
].map(([title, note, mood, person, date]) => ({ title, note, mood, person, date }))
const vocabulary = {
  Ocean: /\b(swim|swam|ocean|sea|beach|tide|shore|waves?|surf|water)\b|바다|수영|파도/iu,
  Music: /\b(radio|song|concert|guitar|vinyl|music|sang|sing|piano|danced)\b|음악|노래/iu,
  Sky: /\b(moons?|stars?|sky|sunset|sunrise|comet|constellation)\b|하늘|별빛/iu,
  Garden: /\b(garden|flowers?|trees?|woods|forest|meadow)\b|숲|나무|정원/iu,
  Photography: /\b(film|camera|photographs?|photos?)\b|사진/iu,
}
export function hash(str) {
  let n = 2166136261
  for (let i = 0; i < str.length; i++) n = Math.imul(n ^ str.charCodeAt(i), 16777619)
  return n >>> 0
}
export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function validate(input) {
  const clean = (v, n) => {
    if (typeof v !== 'string' || !v.trim() || v.length > n)
      throw Error('Enter a value up to ' + n + ' characters.')
    return v.trim().normalize('NFC')
  }
  const { title, note, mood, person, date } = input ?? {}
  if (!Object.hasOwn(moods, mood) || typeof mood !== 'string' || !['', ...people].includes(person))
    throw Error('Choose a listed feeling and companion.')
  if (
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    throw Error('Invalid date.')
  return { title: clean(title, 40), note: clean(note, 180), mood, person, date }
}
export function generate(input) {
  const memory = validate(input)
  const { title, note, person, mood } = memory
  const words = title + ' ' + note
  const motifs = Object.keys(vocabulary).filter((k) => vocabulary[k].test(words))
  const seed = hash(words)
  const rng = random(seed)
  const lobes = 8 + 2 * Math.floor(rng() * 5)
  const genes = {
    seed,
    lobes,
    arms: person ? 6 + 2 * people.indexOf(person) : 4,
    filaments: 28 + Math.min(62, Math.ceil([...note].length * 0.79)),
    height:
      (motifs.includes('Photography') ? 0.91 : motifs.includes('Garden') ? 0.38 : 0.64) + 0.3 * rng(),
    petals: motifs.includes('Garden') ? 0.175 : 0.04,
    flare: motifs.includes('Music') ? 0.23 : 0,
    veil: motifs.includes('Photography') ? 0.48 : 0.26,
    wave: 0.5 + rng() * 0.6 + (motifs.includes('Ocean') ? 0.6 : 0),
    beat: motifs.includes('Music') ? 2.5 : 1.25 + 0.5 * rng(),
    pollen: motifs.includes('Sky') ? 1.55 : 0.85,
    colors: moods[mood],
  }
  return { format: 'playce-drift/1', memory, motifs, genes }
}
export function readRecipe(source) {
  if (source?.format !== 'playce-drift/1') throw Error('Choose a Drift v1 recipe.')
  // Always rederive the bounded mesh parameters from typed input.
  return generate(source.memory)
}
export function connection(a, b) {
  if (a.memory.person && a.memory.person === b.memory.person) return 'With ' + a.memory.person
  const motif = a.motifs.find((m) => b.motifs.includes(m))
  if (motif) return motif
  if (a.memory.mood === b.memory.mood) return a.memory.mood
  return null
}
export function relatives(all, index) {
  return all.flatMap((m, i) => {
    const reason = i !== index && connection(all[index], m)
    return reason ? [{ i, reason }] : []
  })
}
