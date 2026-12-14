import { actors, tasks, purpose, plan, advance, feedback, restore } from './activity.js'
import { address } from './places.js'
import { displayWork, companions } from './spirits.js'
const $ = (id) => document.getElementById(id)
const historyKey = 'playce.drift.activities.1'
const sourceCapture = (canvas) => {
  const thumb = document.createElement('canvas'),
    ctx = thumb.getContext('2d')
  const k = 448 / Math.max(canvas.width, canvas.height)
  thumb.width = Math.max(1, Math.round(canvas.width * k))
  thumb.height = Math.max(1, Math.round(canvas.height * k))
  ctx.drawImage(canvas, 0, 0, thumb.width, thumb.height)
  const swatch = document.createElement('canvas')
  swatch.width = 5
  swatch.height = 1
  const palette = swatch.getContext('2d')
  palette.drawImage(thumb, 0, 0, 5, 1)
  const data = palette.getImageData(0, 0, 5, 1).data
  const colors = Array.from(
    { length: 5 },
    (_, i) =>
      '#' + Array.from(data.slice(4 * i, 4 * i + 3), (n) => n.toString(16).padStart(2, '0')).join(''),
  )
  return { photo: thumb.toDataURL('image/jpeg', 0.86), colors }
}
export function continuity(scene, camera, catalog, app) {
  const spirits = companions(scene, app.people.slice(0, 2))
  const outputs = new Map()
  let history = [],
    current = null,
    selection = null,
    phase = 0,
    jobTime = 0,
    until = 0,
    now = 0,
    drag = null,
    zoomed = false
  const site = (id) => catalog.library.find((p) => p.id === id)
  const panel = $('journal')
  try {
    history = restore(JSON.parse(localStorage.getItem(historyKey)), catalog.library)
  } catch {}
  function save() {
    try {
      localStorage.setItem(historyKey, JSON.stringify(history))
      return true
    } catch {
      app.message('저장 공간이 부족해 활동은 이번 방문에만 남아요.')
      return false
    }
  }
  function update(id) {
    outputs.get(id)?.()
    outputs.delete(id)
    const job = history.find((j) => j.place === id && j.actions.length)
    if (job && site(id)) outputs.set(id, displayWork(scene, site(id), job, app.dirty))
    app.dirty()
  }
  for (const id of new Set(history.map((j) => j.place))) update(id)
  function showResult(job) {
    if (job.actions.length < 2) return
    const p = site(job.place)
    if (job.kind === 'music') app.perform(job.actions[1], p)
    if (job.kind === 'stars') app.night(p)
  }
  function reveal() {
    $('trail').hidden = !current
    if (!current) return
    const n = current.actions.length
    const actor = actors[n === 0 ? current.first : 1 - current.first]
    $('taskTitle').textContent =
      n < 2
        ? actor.name +
          ' · ' +
          (n === 0 ? tasks[current.kind].goal : tasks[current.kind].result + ' 만드는 중')
        : tasks[current.kind].result + ' 완성'
    $('stepInfo').textContent =
      n < 2
        ? '기기 내 규칙 · 빠른 재현  ' + (n + 1) + ' / 2'
        : '동행 활동에 저장 · ' + (current.feedback === 'calm' ? '차분하게' : '활기차게')
    $('respond').hidden = n === 0
    $('respond').textContent = current.feedback === 'calm' ? '활기차게' : '차분하게'
    $('taskBar').style.width = n * 50 + '%'
  }
  function run(job, focus = true) {
    current = job
    jobTime = 0
    until = 0
    if (focus) app.focus(site(job.place))
    reveal()
    app.dirty()
  }
  function revisit(job) {
    if (current && current !== job && current.actions.length < 2) finish()
    history = [job, ...history.filter((x) => x.id !== job.id)]
    save()
    update(job.place)
    run(job)
    showResult(job)
    if (job.actions.length === 2) until = now + 6
  }
  function begin(p, shot) {
    const next = plan(p, shot.photo, shot.colors)
    const prior = history.find((j) => j.id === next.id)
    if (prior) {
      revisit(prior)
      app.message('이미 이은 사진이에요. 그때의 결과로 돌아왔어요.')
      return
    }
    if (current && current.actions.length < 2) finish()
    history.unshift(next)
    save()
    run(next)
  }
  function tick() {
    const p = site(current.place)
    const next = advance(current, p)
    history[history.indexOf(current)] = next
    current = next
    jobTime = 0
    save()
    update(p.id)
    reveal()
    if (next.actions.length === 2) {
      showResult(next)
      until = now + 7
    }
  }
  function finish() {
    while (current && current.actions.length < 2) tick()
  }
  function remove(job) {
    if (!job) return
    history = history.filter((j) => j.id !== job.id)
    if (current?.id === job.id) {
      current = null
      reveal()
    }
    save()
    update(job.place)
    app.reset(site(job.place), job)
    app.message('연결과 두 동행의 결과를 되돌렸어요.')
  }
  function replay(job) {
    if (current && current.actions.length < 2) finish()
    const next = { ...job, actions: [] }
    history = [next, ...history.filter((j) => j.id !== job.id)]
    save()
    update(job.place)
    run(next)
  }
  function respond(job) {
    if (current && current !== job && current.actions.length < 2) finish()
    const j = feedback(job, job.feedback === 'calm' ? 'bright' : 'calm')
    history = [j, ...history.filter((x) => x.id !== j.id)]
    save()
    update(job.place)
    run(j, current !== job)
  }
  $('respond').onclick = () => respond(current)
  $('undo').onclick = () => remove(current)
  $('dismiss').onclick = () => {
    if (current?.actions.length === 2) {
      current = null
      reveal()
    } else $('trail').hidden = true
  }
  function journal() {
    app.journal()
    const list = $('activities')
    list.replaceChildren()
    for (const j of history) {
      const p = site(j.place)
      const row = document.createElement('section')
      const img = new Image()
      img.src = j.photo
      img.alt = '바람결 호수에서 촬영한 사진'
      const title = document.createElement('b')
      title.textContent = p.input.title
      const source = document.createElement('span')
      source.textContent = p.source + ' + 현장 사진 · ' + tasks[j.kind].label
      row.append(img, title, source)
      const swatches = document.createElement('div')
      swatches.className = 'swatches'
      swatches.setAttribute('aria-label', '현장 사진에서 가져온 다섯 색')
      for (const c of j.colors) {
        const dot = document.createElement('i')
        dot.style.backgroundColor = c
        dot.title = c
        swatches.append(dot)
      }
      row.append(swatches)
      const text = document.createElement('p')
      text.textContent = p.input.memory
      row.append(text)
      j.actions.forEach((action, i) => {
        const detail = document.createElement('p')
        detail.textContent =
          actors[action.actor].name + ' · ' + (i ? '앞선 결과를 이어 ' : '') + action.result
        row.append(detail)
      })
      const line = document.createElement('div')
      for (const [label, fn] of [
        ['찾아가기', () => revisit(j)],
        ['다시 보기', () => replay(j)],
        ['되돌리기', () => remove(j)],
      ]) {
        const button = document.createElement('button')
        button.className = 'glass'
        button.textContent = label
        button.onclick = () => {
          panel.close()
          fn()
        }
        line.append(button)
      }
      row.append(line)
      list.append(row)
    }
    if (!history.length) list.textContent = '직접 연결한 사진이 아직 없어요.'
    if (!panel.open) panel.showModal()
  }
  $('agents').onclick = journal
  $('journalClose').onclick = () => panel.close()
  $('startLink').onclick = () => {
    panel.close()
    app.capture()
  }
  function close() {
    selection = null
    drag = null
    document.body.classList.remove('linking')
    $('targets').replaceChildren()
    camera.clearViewOffset()
    $('held').removeAttribute('style')
    $('thread').hidden = true
    app.dirty()
  }
  $('abandon').onclick = close
  function choose(p) {
    if (!selection) return
    const shot = selection
    close()
    begin(p, shot)
  }
  function link(canvas, p) {
    const shot = sourceCapture(canvas)
    if (p) {
      begin(p, shot)
      return
    }
    selection = shot
    zoomed = false
    $('held').querySelector('img').src = shot.photo
    document.body.classList.add('linking')
    page = Math.floor(catalog.library.indexOf(catalog.current) / 4)
    targets()
    $('abandon').focus()
    app.dirty()
  }
  let page = 0
  const nextTargets = $('nextTargets')
  nextTargets.onclick = () => {
    page = (page + 1) % Math.ceil(catalog.library.length / 4)
    targets()
    app.dirty()
  }
  function targets() {
    zoomed = false
    $('targets').replaceChildren()
    nextTargets.hidden = catalog.library.length <= 4
    nextTargets.textContent = '다음 ' + (page + 1) + ' / ' + Math.ceil(catalog.library.length / 4) + ' ›'
    for (const place of catalog.library.slice(page * 4, page * 4 + 4)) {
      const btn = document.createElement('button')
      btn.className = 'anchor'
      const name = document.createElement('b')
      name.textContent = place.input.title
      btn.append(name)
      btn.title = place.input.title
      const label = document.createElement('span')
      label.textContent = tasks[purpose(place)].label + ' · ' + place.source
      btn.append(label)
      btn.onclick = () => choose(place)
      btn.dataset.slot = place.slot
      $('targets').append(btn)
    }
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (!selection) return
      if (e.code === 'Escape') {
        e.preventDefault()
        close()
      }
      e.stopImmediatePropagation()
    },
    true,
  )
  const held = $('held')
  held.onpointerdown = (e) => {
    held.setPointerCapture(e.pointerId)
    drag = e.pointerId
    $('thread').hidden = false
  }
  const hit = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest('.anchor')
  held.onpointermove = (e) => {
    if (drag !== e.pointerId) return
    held.style.left = e.clientX + 'px'
    held.style.top = e.clientY + 'px'
    held.style.bottom = 'auto'
    held.style.pointerEvents = 'none'
    held.style.transform = 'translate(-50%,-50%) scale(.7)'
    const target = hit(e)
    for (const b of $('targets').children) b.classList.toggle('over', target === b)
    $('thread').style.cssText =
      'width:' +
      Math.hypot(e.clientX - innerWidth / 2, e.clientY - innerHeight + 75) +
      'px;transform:rotate(' +
      Math.atan2(e.clientY - innerHeight + 75, e.clientX - innerWidth / 2) +
      'rad)'
  }
  held.onpointerup = (e) => {
    if (drag !== e.pointerId) return
    const target = hit(e)
    drag = null
    held.removeAttribute('style')
    $('thread').hidden = true
    for (const b of $('targets').children) b.classList.remove('over')
    if (target) target.click()
  }
  held.onpointercancel = () => {
    for (const b of $('targets').children) b.classList.remove('over')
    drag = null
    held.removeAttribute('style')
    $('thread').hidden = true
  }
  function map() {
    const w = innerWidth,
      h = innerHeight
    const activeSlots = catalog.library.slice(page * 4, page * 4 + 4)
    const lift = Math.max(0, ...activeSlots.map((p) => address(p.slot).y - 32))
    camera.position.set(0, (w < h ? 166 : 110) + lift, w < h ? 89 : 71)
    camera.lookAt(0, 4 + lift, 1)
    camera.fov = 59
    camera.setViewOffset(w, h, 0, h * 0.057, w, h)
    camera.updateMatrixWorld()
    if (zoomed === w + ':' + h) return
    zoomed = w + ':' + h
    const used = []
    for (const button of $('targets').children) {
      const v = address(+button.dataset.slot)
      v.y += 10
      v.project(camera)
      let x = Math.max(80, Math.min(w - 80, w * 0.5 * (1 + v.x)))
      let y = Math.max(109, Math.min(h - 160, h * 0.5 * (1 - v.y)))
      for (let k = 0; k < 12 && used.some((r) => Math.abs(r.x - x) < 148 && Math.abs(r.y - y) < 70); k++)
        y = y + 77 > h - 152 ? 102 : y + 77
      button.style.left = x + 'px'
      button.style.top = y + 'px'
      used.push({ x, y })
    }
  }
  const pending = history.find((j) => j.actions.length < 2)
  if (pending) run(pending)
  return {
    link,
    map,
    get linking() {
      return !!selection
    },
    get busy() {
      return !!current
    },
    get report() {
      return history.map((j) => ({
        id: j.id,
        place: site(j.place)?.slot,
        kind: j.kind,
        feedback: j.feedback,
        actions: j.actions,
      }))
    },
    erase(p) {
      history = history.filter((x) => x.place !== p.id)
      if (current?.place === p.id) {
        current = null
        reveal()
      }
      save()
      update(p.id)
    },
    step(dt, t, still) {
      now += dt
      if (current && !selection && !document.querySelector('dialog[open]')) {
        jobTime += dt
        if (current.actions.length < 2) {
          $('taskBar').style.width =
            Math.min(100, 50 * current.actions.length + (50 * jobTime) / 3.9) + '%'
          if (jobTime >= 3.9) tick()
        } else if (now >= until) {
          current = null
          reveal()
        }
      }
      const task = current
        ? {
            slot: site(current.place).slot,
            colors: current.colors,
            actor:
              current.actions.length === 2
                ? -1
                : current.actions.length
                  ? 1 - current.first
                  : current.first,
          }
        : null
      if (task) spirits.move(t, camera, task, still ? 1 : Math.min(1, jobTime / 3.9))
    },
  }
}
