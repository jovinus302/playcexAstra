import { tasks, purpose } from './activity.js'
import { world, examples, initial, place, freeSlot, pack, unpack } from './recipe.js'
import { landmark } from './landmark.js'
import { binary } from './export.js'
import { icon } from '../src/icons.js'
const $ = (id) => document.getElementById(id)
const key = 'playce.drift.valley.1'
export function loadAtlas() {
  const library = [place(initial.input, 0, '외부 메모 · 예시')]
  let current = library[0]
  try {
    const state = JSON.parse(localStorage.getItem(key))
    if (!Array.isArray(state?.items)) throw Error()
    for (const entry of state.items) {
      try {
        const slot = entry.slot
        if (
          !Number.isSafeInteger(slot) ||
          slot < 1 ||
          slot > 255 ||
          library.some((w) => w.slot === slot)
        )
          continue
        const p = place(
          entry.input,
          slot,
          typeof entry.source === 'string' ? entry.source.slice(0, 30) : '기록',
        )
        if (!library.some((w) => w.id === p.id)) library.push(p)
      } catch {}
    }
    current = library.find((p) => p.id === state.active) ?? library[0]
  } catch {
    for (let i = 1; i < 3; i++)
      library.push(place(examples[i], i, i === 1 ? '외부 일정 · 예시' : 'Drift 메모 · 예시'))
  }
  return { current, library }
}
function download(data, name, type) {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}
export function studio(catalog, app) {
  const modal = $('studio'),
    shelf = $('library'),
    fields = ['activity', 'memo', 'friend', 'climate', 'size', 'worldName']
  let timer,
    near = true,
    previousName = '',
    latestRead = 0,
    source = '직접 기록'
  const save = () => {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          active: catalog.current.id,
          items: catalog.library.slice(1).map(({ input, slot, source }) => ({ input, slot, source })),
        }),
      )
      return true
    } catch {
      return false
    }
  }
  function values() {
    const memory = $('memo').value.trim()
    const input = {
      title: $('worldName').value.trim() || '새로운 장소',
      memory,
      activity: $('activity').value,
      friend: +$('friend').value,
      climate: $('climate').value,
      scale: +$('size').value,
    }
    if (!$('worldName').value.trim()) {
      const idea = world(input)
      input.title = idea.zone.label + ' 속 ' + idea.form
    }
    const known = catalog.library.find((p) => p.id === world(input).id)
    const slot = freeSlot(catalog.library)
    if (!known && slot > 255) throw Error('더 이상 추가할 공간이 없어요.')
    return known ?? place(input, slot, source)
  }
  function preview() {
    clearTimeout(timer)
    if (!modal.open) return
    let p
    try {
      p = values()
    } catch (err) {
      $('finding').textContent = err.message.includes('공간')
        ? err.message
        : '한 줄의 기억을 적어 주세요.'
      $('keep').disabled = true
      return
    }
    app.preview(p, near)
    const clue = [...new Set(p.cue)].map((s) => '‘' + s + '’').join(' · ')
    $('finding').textContent =
      (clue ? clue + ' → ' : '') + p.zone.label + ' · ' + p.form + ' · ' + tasks[purpose(p)].label
    $('keep').textContent = catalog.library.some((v) => v.id === p.id)
      ? '이곳으로 이동'
      : '계곡에 더하기'
    $('keep').disabled = false
    return p
  }
  function fill(input, from = '직접 기록') {
    source = from
    $('source').value = from.startsWith('외부 일정')
      ? '외부 일정'
      : from.startsWith('외부')
        ? '외부 메모'
        : '직접 기록'
    for (const [id, value] of Object.entries({
      activity: input.activity ?? 'auto',
      memo: input.memory,
      friend: input.friend,
      climate: input.climate,
      size: input.scale,
      worldName: input.title,
    }))
      $(id).value = value
    previousName = input.title
    preview()
  }
  function edit(input, source) {
    if (shelf.open) shelf.close()
    near = true
    app.preview(catalog.current, true)
    $('switchView').textContent = '전체 풍경'
    document.body.classList.add('drafting')
    modal.showModal()
    fill(input, source)
    $('cancel').focus({ preventScroll: true })
  }
  function close() {
    clearTimeout(timer)
    modal.close()
    document.body.classList.remove('drafting')
  }
  function cancel() {
    close()
    app.cancel()
  }
  modal.oncancel = (e) => {
    e.preventDefault()
    cancel()
  }
  $('cancel').onclick = cancel
  $('make').onclick = $('newWorld').onclick = () =>
    edit({
      ...catalog.current.input,
      activity: 'auto',
      title: '',
      memory: '',
      scale: 0,
      climate: 'auto',
    })
  $('source').onchange = (e) => (source = e.target.value)
  $('switchView').onclick = () => {
    near = !near
    $('switchView').textContent = near ? '전체 풍경' : '건물 보기'
    preview()
  }
  document.querySelectorAll('[data-set]').forEach(
    (b) =>
      (b.onclick = () =>
        fill(
          [
            {
              title: '장미 정원',
              memory: '봄날 할머니와 장미를 심은 작은 정원.',
              friend: 1,
              climate: 'auto',
              scale: 0,
            },
            {
              title: '제주 해안 일주',
              memory: '가을바람과 함께 제주 해변을 자전거로 달리기',
              friend: 0,
              climate: 'auto',
              scale: 0,
            },
            {
              title: '부산 필름',
              memory: '바닷가에서 찍은 필름 사진을 친구와 전시했다.',
              friend: 1,
              climate: 'auto',
              scale: 0,
            },
          ][+b.dataset.set],
          +b.dataset.set === 1 ? '외부 일정 · 예시' : '외부 메모 · 예시',
        )),
  )
  fields.forEach(
    (id) =>
      ($(id).oninput = (e) => {
        if (e.isComposing) return
        if (id === 'memo') {
          source = $('source').value
        }
        if (id === 'memo' && $('worldName').value === previousName) {
          $('worldName').value = ''
          previousName = ''
        }
        clearTimeout(timer)
        $('finding').textContent = '풍경을 빚는 중…'
        timer = setTimeout(preview, id === 'memo' ? 440 : 100)
      }),
  )
  $('memo').oncompositionend = () => $('memo').dispatchEvent(new Event('input'))
  function enter(profile) {
    const added = !catalog.library.some((p) => p.id === profile.id)
    if (added) catalog.library.push(profile)
    catalog.current = profile
    const ok = save()
    app.enter(profile, added)
    app.message(
      ok ? profile.input.title + ' · ' + profile.source : '저장할 수 없어 이번 방문에만 남아요.',
    )
  }
  $('keep').onclick = () => {
    const p = preview()
    if (!p) return
    close()
    enter(p)
  }
  function render() {
    const list = $('collection')
    list.replaceChildren()
    for (const p of catalog.library) {
      const current = catalog.current.id === p.id
      const row = document.createElement('div')
      const button = document.createElement('button')
      const gem = document.createElement('i')
      gem.style.background =
        'linear-gradient(145deg,' +
        p.zone.crown[1] +
        ',' +
        p.zone.crown[0] +
        ' 54%,' +
        p.zone.roof +
        ' 55%)'
      const words = document.createElement('div')
      const title = document.createElement('b')
      title.textContent = p.input.title
      const caption = document.createElement('span')
      caption.textContent =
        p.source +
        ' · ' +
        p.zone.label +
        ' · ' +
        tasks[purpose(p)].label +
        ' · ' +
        (p.input.friend ? '이든' : '유나') +
        (current ? '   /   선택됨' : '')
      words.append(title, caption)
      button.append(gem, words)
      button.setAttribute('aria-current', String(current))
      button.onclick = () => {
        shelf.close()
        enter(p)
      }
      row.append(button)
      if (p.id !== initial.id) {
        const del = document.createElement('button')
        del.innerHTML = icon('trash')
        del.title = '장소 삭제'
        del.onclick = () => {
          if (!confirm('장소와 연결한 활동을 지울까요? 상영 앨범은 유지됩니다.')) return
          const index = catalog.library.indexOf(p),
            old = catalog.current
          catalog.library.splice(index, 1)
          if (current) catalog.current = catalog.library[0]
          if (!save()) {
            catalog.library.splice(index, 0, p)
            catalog.current = old
            $('fileStatus').textContent = '저장소에 접근할 수 없어 삭제하지 못했어요.'
            return
          }
          app.erase(p)
          if (current) {
            shelf.close()
            app.enter(catalog.current)
          }
          render()
        }
        row.append(del)
      }
      list.append(row)
    }
  }
  $('worlds').onclick = () => {
    $('fileStatus').textContent = 'JSON에 입력한 글이 포함돼요. 사진은 제외됩니다.'
    render()
    shelf.showModal()
  }
  $('shelfClose').onclick = () => shelf.close()
  shelf.onclose = () => {
    latestRead++
  }
  $('json').onclick = () =>
    download(
      JSON.stringify(pack(catalog.current), null, 2) + '\n',
      'world.drift.json',
      'application/json',
    )
  $('glb').onclick = () =>
    download(binary(landmark(catalog.current).root), 'landmark.glb', 'model/gltf-binary')
  $('readWorld').onclick = () => $('file').click()
  $('file').onchange = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    const ticket = ++latestRead
    try {
      if (file.size > 8192) throw Error()
      const text = await file.text()
      let input,
        from = '외부 메모'
      if (/\.txt$/i.test(file.name))
        input = { title: '', memory: text.trim(), friend: 0, climate: 'auto', scale: 0 }
      else {
        const parsed = JSON.parse(text)
        if (parsed.type === 'calendar' || parsed.type === 'note') {
          from = parsed.type === 'calendar' ? '외부 일정' : '외부 메모'
          input = world({
            title: parsed.title,
            memory: parsed.text,
            activity: parsed.activity,
            friend: parsed.friend ?? 0,
            climate: 'auto',
            scale: 0,
          }).input
        } else {
          input = unpack(parsed).input
          from = 'Drift 파일'
        }
      }
      if (!input.memory || input.memory.length > 180) throw Error()
      if (shelf.open && ticket === latestRead) edit(input, from)
    } catch {
      if (ticket === latestRead)
        $('fileStatus').textContent = '형식을 확인해 주세요. JSON 또는 180자 이내의 TXT를 지원해요.'
    }
  }
}
