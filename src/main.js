import '@fontsource-variable/dm-sans/index.css'
import '@fontsource/instrument-serif/latin.css'
import '@fontsource/instrument-serif/latin-italic.css'
import './style.css'
import { icon } from './icons.js'
import { generate, readRecipe, starters, relatives, moods, people } from './memory.js'
import { createWorld } from './world.js'

const $ = (id) => document.getElementById(id)
const key = 'playce.drift.v1'
const data = starters.map(generate)
let current = 0,
  mode = 'explore',
  timer,
  pending,
  audio,
  paused = false
const pad = (v) => String(v).padStart(2, '0')
const fmt = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})
function say(text) {
  $('status').hidden = false
  $('status').textContent = text
  clearTimeout(timer)
  timer = setTimeout(() => ($('status').hidden = true), 3900)
}
try {
  const stored = JSON.parse(localStorage.getItem(key) ?? '[]')
  data.push(...stored.map(generate))
} catch {
  say('Local collection unavailable. Showing sample memories.')
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data.slice(starters.length).map((item) => item.memory)))
  } catch {
    say('Storage unavailable. Export before leaving this tab.')
  }
}

let world
try {
  world = createWorld(
    $('world'),
    (i) => (i === current ? toggleTrace() : open(i)),
    (i, x, y, visible) => {
      const el = $('labels').children[i]
      if (!el) return
      el.style.left = Math.round(x) + 'px'
      el.style.top = Math.round(y + Math.min(36, innerWidth * 0.025)) + 'px'
      el.style.visibility = visible ? 'visible' : 'hidden'
    },
  )
} catch (error) {
  $('status').hidden = false
  $('status').textContent = 'Drift needs WebGL 2. Enable hardware acceleration and reload.'
  throw error
}
if (new URLSearchParams(location.search).has('measure')) window.driftMeasure = world.measure
const elem = (tag, cls = '', text = '') => {
  const e = document.createElement(tag)
  e.className = cls
  e.textContent = text
  return e
}
function state(next) {
  mode = next
  document.body.dataset.mode = mode
  $('story').hidden = mode !== 'explore'
  $('composer').hidden = mode !== 'compose'
  $('network').hidden = mode !== 'network'
  $('labels').replaceChildren()
}
function open(i, born = false) {
  state('explore')
  current = (i + data.length) % data.length
  const { memory: m, genes: g } = data[current]
  document.body.style.setProperty('--accent', g.colors[1])
  $('mood').textContent = m.mood
  $('when').textContent = fmt.format(new Date(m.date))
  const words = m.title.split(/\s+/)
  const cut = Math.ceil(words.length / 2)
  $('title').replaceChildren(document.createTextNode(words.slice(0, cut).join(' ')))
  if (words.length > 1) $('title').append(' ', elem('em', '', words.slice(cut).join(' ')))
  const width = m.title.replace(/[^\x00-\x7F]/g, 'WW').length
  $('title').className = width > 23 ? 'long' : width > 15 ? 'mid' : ''
  $('story').scrollTop = 0
  $('note').textContent = m.note
  $('people').replaceChildren(elem('span', 'avatar', 'Y'))
  if (m.person) $('people').append(elem('span', 'avatar friend', m.person[0]))
  $('people').append(elem('span', 'byline', m.person ? 'You & ' + m.person : 'Just you'))
  const count = relatives(data, current).length
  $('total').textContent = count
  $('current').textContent = pad(current + 1)
  $('count').textContent = pad(data.length)
  $('line').style.setProperty('--part', (100 * (current + 1)) / data.length + '%')
  world.show(data, current, null, 'explore', born)
  if (audio?.state === 'running') chime(260 + (g.seed % 5) * 55)
}
function toggleTrace() {
  if (mode === 'network') return open(current)
  const links = relatives(data, current)
  if (!links.length)
    return say('No connections yet. Add a memory with the same feeling, topic or person.')
  state('network')
  // Keep the projection readable, paging larger groups without dropping records.
  const pageSize = 4
  let offset = 0
  function trace() {
    $('labels').replaceChildren()
    const group = links.slice(offset, offset + pageSize)
    for (const { i, reason } of group) {
      const tag = elem('button', 'label glass')
      tag.append(elem('span', '', reason), elem('strong', '', data[i].memory.title))
      tag.onclick = () => open(i)
      $('labels').append(tag)
    }
    $('origin').textContent = data[current].memory.title
    $('linked').textContent = links.length + ' connection' + (links.length === 1 ? '' : 's')
    if (links.length > pageSize) {
      const more = elem('button', 'more', 'Next group →')
      more.onclick = () => {
        offset = offset + pageSize >= links.length ? 0 : offset + pageSize
        trace()
      }
      $('linked').append(more)
    }
    world.show(data, current, group, 'network')
    chime(493)
  }
  trace()
}
$('trace').onclick = toggleTrace
$('back').onclick = () => open(current)
$('next').onclick = () => open(current + 1)
$('prev').onclick = () => open(current - 1)
$('explore').onclick = () => open(current)
$('reset').onclick = world.reset
$('about').onclick = () => $('help').showModal()
$('pause').onclick = () => {
  paused = !paused
  world.pause(paused)
  $('pause').textContent = paused ? 'Resume motion' : 'Pause motion'
}
$('full').hidden = !document.fullscreenEnabled
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    say('Fullscreen unavailable in this view.')
  }
}
document
  .querySelectorAll('.close')
  .forEach(
    (b) => (b.onclick = () => (b.closest('dialog') ? b.closest('dialog').close() : open(current))),
  )
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.onclick = (e) => {
    if (e.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
      dialog.close()
  }
}
window.addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'Escape') {
    open(current)
    return
  }
  if (mode === 'compose') return
  switch (e.key.toLowerCase()) {
    case 'arrowright':
      open(current + 1)
      break
    case 'arrowleft':
      open(current - 1)
      break
    case 'a':
      world.rotate(-0.27)
      break
    case 'd':
      world.rotate(0.27)
      break
    case 'r':
      world.reset()
      break
    case '+':
    case '=':
      world.magnify(1.16)
      break
    case '-':
      world.magnify(0.86)
      break
  }
})

const form = $('form')
for (const person of people) form.elements.person.add(new Option(person, person))
for (const [name, [color]] of Object.entries(moods)) {
  const label = elem('label')
  const radio = elem('input')
  Object.assign(radio, { type: 'radio', name: 'mood', value: name, defaultChecked: name === 'Wonder' })
  label.append(radio, elem('span', '', name))
  label.style.setProperty('--color', color)
  $('palette').append(label)
}
function draft() {
  const fields = Object.fromEntries(new FormData(form))
  const now = new Date()
  return { ...fields, date: [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-') }
}
function preview() {
  if (mode !== 'compose') return
  const m = draft()
  const recipe = generate({ ...m, title: m.title.trim() || 'Untitled', note: m.note.trim() || '…' })
  const { lobes, arms, filaments } = recipe.genes
  $('genes').textContent = [
    lobes + ' lobes',
    arms + ' arms',
    filaments + ' filaments',
    ...recipe.motifs,
  ].join(' · ')
  world.show([...data, recipe], data.length, null, 'compose')
}
form.oninput = () => {
  clearTimeout(pending)
  pending = setTimeout(preview, 170)
}
$('add').onclick = () => {
  state('compose')
  form.reset()
  preview()
  if (!matchMedia('(pointer: coarse)').matches) form.elements.title.focus({ preventScroll: true })
}
function accept(item) {
  data.push(item)
  save()
  open(data.length - 1, true)
}
form.onsubmit = (e) => {
  e.preventDefault()
  try {
    accept(generate(draft()))
  } catch {
    say('Enter a title and a memory first.')
  }
}

function button(name, title, click) {
  const b = elem('button', 'round')
  b.title = title
  b.setAttribute('aria-label', title)
  b.innerHTML = icon(name)
  b.onclick = click
  return b
}
function exportRecipe(item) {
  const a = elem('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(item, null, 2)], { type: 'application/json' }))
  a.download = 'drift-' + item.genes.seed + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1500)
}
function library() {
  $('error').textContent = ''
  const list = $('list')
  list.replaceChildren()
  data.forEach((item, i) => {
    const { memory: m, genes: g } = item
    const row = elem('div', 'row')
    const jump = elem('button')
    jump.style.setProperty('--color', g.colors[0])
    const label = elem('div')
    label.append(
      elem('strong', '', m.title),
      elem('small', '', m.mood + ' · ' + (m.person ? 'You & ' + m.person : 'Just you')),
    )
    jump.append(label)
    jump.onclick = () => {
      $('library').close()
      open(i)
    }
    row.append(
      jump,
      button('download', 'Export ' + m.title, () => exportRecipe(item)),
    )
    if (i >= starters.length)
      row.append(
        button('trash', 'Remove ' + m.title, () => {
          if (!confirm('Remove this memory from your local collection?')) return
          data.splice(i, 1)
          save()
          open(i < current ? current - 1 : current % data.length)
          library()
        }),
      )
    list.append(row)
  })
  if (!$('library').open) $('library').showModal()
}
$('collection').onclick = library
$('import').onclick = () => $('file').click()
$('file').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  try {
    if (file.size > 8192) throw Error()
    const item = readRecipe(JSON.parse(await file.text()))
    $('library').close()
    accept(item)
  } catch {
    $('error').textContent = 'Choose a valid Drift v1 JSON recipe up to 8 KB.'
  }
  e.target.value = ''
}

// Quiet synthesized water chord. No audio files or microphone.
function chime(f) {
  if (audio?.state !== 'running') return
  const osc = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime
  osc.frequency.value = f
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.038, t + 0.12)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 3)
  osc.connect(g).connect(audio.destination)
  osc.start()
  osc.stop(t + 3.1)
}
$('sound').onclick = async () => {
  if (!audio) {
    audio = new AudioContext()
    for (const f of [110, 164.81, 220.4, 277.18]) {
      const o = audio.createOscillator(),
        gain = audio.createGain(),
        lfo = audio.createOscillator(),
        amount = audio.createGain()
      o.frequency.value = f
      gain.gain.value = 0.013
      amount.gain.value = 0.01
      lfo.frequency.value = 0.04 + f * 0.00032
      lfo.connect(amount).connect(gain.gain)
      o.connect(gain).connect(audio.destination)
      lfo.start()
      o.start()
    }
    await audio.resume()
  } else if (audio.state === 'running') await audio.suspend()
  else await audio.resume()
  const on = audio.state === 'running'
  const b = $('sound')
  b.innerHTML = icon(on ? 'sound' : 'mute')
  b.title = on ? 'Mute sound' : 'Turn on sound'
  b.setAttribute('aria-label', b.title)
  b.setAttribute('aria-pressed', String(on))
  if (on) chime(329.63)
}
const narrow = matchMedia('(max-width: 760px)')
function moveAudio() {
  document.querySelector(narrow.matches ? 'footer .actions' : 'header .actions').prepend($('sound'))
}
narrow.addEventListener('change', moveAudio)
moveAudio()
open(0)
