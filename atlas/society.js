import * as T from 'three'
import { tasks } from './activity.js'
import { exchange, ref, workNames } from './exchange.js'
import { party } from './party.js'
import { cast } from './avatars.js'
import { buildResult, addresses, meetAt } from './gatherings.js'
import { vec, stops } from '../highlands/land.js'
const $ = (id) => document.getElementById(id)
const key = 'playce.drift.social.1'
const destination = (job) =>
  ({
    arrival: 'house',
    bloom: 'village',
    dusk: 'village',
    key: 'house',
    horse: 'house',
    car: 'village',
  })[job.event.kind] ?? 'hill'
const details = {
  line: ['고래를 더 가까이 볼 길을 찾았어.', '내가 연주한 박자에 맞춰 풍선차를 띄워 볼게.'],
  lotus: ['첫 도착을 축하할 꽃을 물 위에 피워 볼까?', '풍선차에서 본 색으로 수련을 심을게.'],
  festival: ['수련이 피었어. 마을에도 꽃빛을 전해 줄래?', '첫 수련의 색으로 빌리지에 등을 걸자.'],
  lights: ['해가 졌어. 별을 보며 산책할까?', '하늘에 별빛을 닮은 등을 띄울게.'],
  arch: ['지나온 길에 표식을 남겨 보자.', '길을 따라 불이 켜지는 아치를 만들게.'],
  chimes: ['새로 들린 음이 마음에 들어.', '그 음을 간직할 종을 걸자.'],
  garden: ['새 정원에 들어오는 길이 비어 있어.', '입구를 꽃으로 둘러 볼게.'],
  kites: ['사진관 위로 바람이 부네.', '렌즈에 담긴 빛을 연에 실어 볼게.'],
  flags: ['다음 여행의 출발점을 찾았어.', '바람의 방향이 보이도록 깃발을 달게.'],
  stars: ['새 관측소에 별이 보이네.', '그 별을 따라 고리를 만들어 볼게.'],
}
const action = (j, i) => cast[i ? 1 - j.first : j.first].name + ' · ' + details[j.work][i]
const validPlace = (v) => typeof v === 'string' && Object.hasOwn(stops, v)
export function society(scene, camera, catalog, app) {
  let raw = null
  try {
    raw = JSON.parse(localStorage.getItem(key))
  } catch {}
  const team = party(scene),
    brain = exchange(catalog.library, raw),
    world = new Map()
  let automatic = !matchMedia('(prefers-reduced-motion: reduce)').matches
  const stopAuto = () => {
    automatic = false
  }
  for (const name of ['pointerdown', 'wheel', 'keydown'])
    window.addEventListener(name, stopAuto, { capture: true, once: true })
  let elapsed = 0,
    clock = 0,
    latest = null,
    linger = 0,
    manualVisit = 0,
    checkpoint = 0,
    carStart = 0,
    lastVehicle = null,
    notice = '',
    stale = false
  if (validPlace(raw?.at)) team.restore(raw.at)
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({ ...brain.snapshot(), ...team.serialize() }))
    } catch {
      if (!stale) {
        stale = true
        app.message('동행 활동을 저장할 공간이 없어 이번 방문 동안만 유지돼요.')
      }
    }
  }
  const ongoing = raw?.journey
  if (
    validPlace(ongoing?.to) &&
    (!ongoing.id || brain.current?.id === ongoing.id) &&
    team.begin(ongoing.to, ongoing.id)
  ) {
    if (Number.isFinite(ongoing.elapsed) && ongoing.elapsed > 0 && ongoing.elapsed < 42)
      team.journey.elapsed = ongoing.elapsed
  } else if (brain.current && brain.current.step === 1)
    team.begin(destination(brain.current), brain.current.id)
  function sync(restored = false) {
    for (const [id, item] of world) {
      if (!brain.get(id)?.result) {
        item.dispose()
        world.delete(id)
      }
    }
    for (const job of brain.jobs) {
      if (job.result && !world.has(job.id)) world.set(job.id, buildResult(scene, job, restored))
    }
    if (team.journey?.id && brain.get(team.journey.id)?.step !== 1) team.restore(team.location)
    if (latest && !world.has(latest.id)) {
      latest = null
      linger = 0
    }
    app.dirty()
  }
  sync(true)
  function observe(kind, value = 0, p) {
    if (brain.get(p ? kind + '/' + ref(p) : kind)) return
    if (brain.observe({ kind, value, at: p && ref(p) })) {
      save()
      app.dirty()
    }
  }
  function advance() {
    const job = brain.advance()
    elapsed = 0
    if (!job) return
    if (job.step === 1) team.begin(destination(job), job.id)
    if (job.step === 3) {
      latest = job
      linger = job.work === 'lotus' ? 8.5 : job.work === 'line' ? 7.2 : 5.4
      sync()
    }
    save()
  }
  let view = null
  const ring = new T.Mesh(
    new T.RingGeometry(1.22, 1.27, 72),
    new T.MeshBasicMaterial({ color: new T.Color(3, 2, 0.54), side: T.DoubleSide, transparent: true }),
  )
  ring.rotation.x = -Math.PI / 2
  ring.visible = false
  scene.add(ring)
  let ripple = 0
  const projection = (p) => {
    const v = p.clone().project(camera)
    return [((1 + v.x) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2, v.z]
  }
  function reflectChoice(index, position) {
    if (!brain.tint(index)) return
    const lanterns = world.get('bloom')
    if (lanterns) {
      lanterns.dispose()
      world.delete('bloom')
    }
    if (position) {
      ring.position.copy(position)
      ring.position.y = 0.32
      ripple = 1.6
    }
    sync(true)
    save()
    app.message(
      index === null
        ? '처음 수련의 배색으로 돌아왔어요.'
        : '초점이 내가 고른 꽃빛을 기억해요. 마을 등불에 이어져요.',
    )
  }
  function pick(ray) {
    if (document.querySelector('dialog[open]') || document.body.matches('.drafting,.linking,.riding'))
      return
    const line = world.get('pod')
    if (line?.subject && ray.intersectObject(line.subject, true).length) {
      return {
        label: '풍선차 타기',
        choose: () => {
          inspect(brain.get('pod'), true)
          app.message('풍선차에 탔어요. 자유 탐색을 누르면 내려요.')
        },
      }
    }
    const garden = world.get('arrival')
    if (garden?.root.scale.x > 0.8) {
      let best = Infinity,
        selected
      for (const f of garden.flowers) {
        const p = garden.root.localToWorld(f.position.clone())
        const q = ray.ray.intersectSphere(new T.Sphere(p, 1.08), vec())
        if (!q) continue
        const d = q.distanceTo(ray.ray.origin)
        if (d < best) {
          best = d
          selected = { index: f.index, p }
        }
      }
      if (selected && best < 53)
        return {
          label: '수련의 색을 등불로 보내기',
          choose: () =>
            reflectChoice(brain.flower === selected.index ? null : selected.index, selected.p),
        }
    }
    if (!team.journey) {
      for (const [i, person] of team.people.entries()) {
        const hit = ray
          .intersectObject(person.root, true)
          .find((h) => h.object.visible && h.object.parent.visible)
        if (hit?.distance < 16)
          return {
            label: cast[i].name + ' · 인사하기',
            choose: () => {
              team.greet(i)
              watch()
              app.message(
                [
                  '소리 · 같이 박자를 맞춰 볼래요?',
                  '초점 · 잠깐만요, 지금 빛이 정말 좋아요.',
                  '나루 · 우리 같이 가요.',
                ][i],
              )
            },
          }
      }
    }
  }
  function watch() {
    view = null
    app.track(() => {
      if (linger && latest && !team.journey && !manualVisit && !brain.current) {
        const item = world.get(latest.id)
        if (item) return resultFrame(item, latest)
      }
      return team.frame()
    })
  }
  function inspect(j, aboard = false) {
    view = j.id
    const asset = world.get(j.id)
    if (!asset) return
    app.track(() => {
      const current = world.get(j.id)
      if (!current) return team.frame()
      if (aboard && current.subject) {
        const eye = current.subject.position.clone().add(vec(0, 0.38, 0))
        return { eye, at: eye.clone().add(vec(19, -9, 14)), shot: 'inside' }
      }
      return resultFrame(current, j)
    })
  }
  function resultFrame(asset, j) {
    const center = asset.subject?.position ?? asset.target
    const at = center.clone()
    if (j.work === 'lotus') return { eye: at.clone().add(vec(6.8, 5.74, 14.2)), at, shot: 'garden' }
    if (asset.subject) at.y += 1.9
    else if (j.work !== 'lotus' && j.work !== 'arch') at.y += 10
    else at.y += 1
    if (j.work === 'festival') {
      const { point, yaw } = meetAt('village')
      const offset = vec(6, 5.3, 16.4).applyAxisAngle(vec(0, 1, 0), yaw)
      return { eye: point.clone().add(offset), at: point.clone().add(vec(0, 4.32, 0)), shot: 'lanterns' }
    }
    return { eye: at.clone().add(asset.subject ? vec(-6, 2.4, 13) : vec(10, 8, 20)), at }
  }
  $('follow').onclick = $('myAgent').onclick = watch
  $('observe').onclick = () => {
    if (document.body.classList.contains('watching')) app.leave()
    else if (!team.journey && !brain.current && latest) inspect(latest)
    else watch()
  }
  function button(label, fn) {
    const el = document.createElement('button')
    el.textContent = label
    el.className = 'glass'
    el.onclick = fn
    return el
  }
  function text(parent, tag, content) {
    const el = document.createElement(tag)
    el.textContent = content
    parent.append(el)
  }
  function journal() {
    const portraits = $('portraits')
    portraits.replaceChildren()
    for (const i of [2, 0, 1]) {
      const actor = cast[i]
      const row = document.createElement('div')
      row.style.setProperty('--tone', actor.color)
      text(row, 'b', actor.name)
      text(row, 'span', actor.role)
      text(
        row,
        'small',
        i === 2
          ? { walk: '산책 · 초대', car: '스포츠카 · 운전', horse: '승마 · 초대' }[app.favorite()]
          : actor.trait,
      )
      portraits.append(row)
    }
    $('resumeFollow').onclick = () => {
      $('journal').close()
      watch()
    }
    const scope = $('scope')
    scope.replaceChildren()
    for (const p of catalog.library) {
      const label = document.createElement('label'),
        box = document.createElement('input')
      box.type = 'checkbox'
      box.checked = brain.included(p)
      box.onchange = () => {
        brain.share(p, box.checked)
        if (!brain.current) elapsed = 0
        sync()
        if (!box.checked && document.body.classList.contains('watching')) app.leave()
        save()
        journal()
      }
      label.append(box, cast[p.input.friend].name + ' · ' + p.input.title)
      scope.append(label)
    }
    $('suspend').textContent = brain.paused ? '활동 재개' : '잠시 멈춤'
    $('suspend').onclick = () => {
      brain.pause(!brain.paused)
      save()
      journal()
      app.dirty()
    }
    for (const el of document.querySelectorAll('[data-host]')) {
      el.disabled = !!team.journey || !!brain.current || brain.paused
      el.onclick = () => {
        const next = el.dataset.host
        notice = ''
        $('journal').close()
        if (team.begin(next)) {
          manualVisit = 4
          save()
        } else {
          notice = '나루가 친구와 동료를 불렀어요'
          manualVisit = 4
        }
        watch()
      }
    }
    const list = $('changes')
    list.replaceChildren()
    if (!brain.jobs.length)
      text(
        list,
        'p',
        [0, 1].every((i) => catalog.library.some((p) => p.input.friend === i && brain.included(p)))
          ? '나루가 친구와 동료를 기다리고 있어요.'
          : '소리와 초점에게 각자 사용할 수 있는 기억이 하나 이상 필요해요.',
      )
    for (const j of [...brain.jobs].reverse()) {
      const row = document.createElement('section')
      row.dataset.project = j.id
      const title = workNames[j.work]
      text(row, 'b', title + ' · ' + ['되돌림', '대기', '제안', '답장', '완성'][j.step + 1])
      text(row, 'p', j.reason + ' · ' + addresses[destination(j)])
      const prior = j.offer?.prior
      if (prior) text(row, 'small', '이어받은 결과 · ' + workNames[brain.get(prior.split('/')[0]).work])
      if (j.offer) text(row, 'p', action(j, 0))
      if (j.reply) {
        text(row, 'p', action(j, 1))
        text(
          row,
          'small',
          (j.relation === 'overlap' ? '공통 관심사' : '서로 보탠 것') +
            ' · ' +
            j.places
              .map(
                (p) =>
                  cast[p.actor].name + '의 ' + tasks[p.topic].label + ' → ' + (p.actor ? '색' : '리듬'),
              )
              .join(' / '),
        )
      }
      const ops = document.createElement('div')
      if (j.step > 0)
        ops.append(
          button(j.result ? (j.work === 'line' ? '풍선차 타기' : '결과 보기') : '따라가기', () => {
            $('journal').close()
            if (j.result) inspect(j, j.work === 'line')
            else watch()
          }),
        )
      if (j.work === 'lotus' && j.result) {
        text(
          row,
          'p',
          brain.flower === null
            ? '수련을 누르면 축제의 빛이 바뀌어요.'
            : '내가 고른 수련의 색이 등불로 이어져요.',
        )
        for (let n = 0; n < 3; n++) {
          const el = button(String(n + 1), () => {
            reflectChoice(n)
            journal()
          })
          el.setAttribute('aria-label', n + 1 + '번 수련 색 고르기')
          el.style.background = j.result.colors[n]
          el.style.color = '#101f2f'
          if (brain.flower === n) el.style.outline = '2px solid white'
          ops.append(el)
        }
        if (brain.flower !== null)
          ops.append(
            button('초기화', () => {
              reflectChoice(null)
              journal()
            }),
          )
      }
      const cascades =
        (j.id === 'pod' && brain.get('arrival')) || (j.id === 'arrival' && brain.get('bloom'))
      ops.append(
        button(j.step === -1 ? '다시 시작' : cascades ? '후속 작업까지 되돌리기' : '되돌리기', () => {
          if (j.step === -1) brain.replay(j.id)
          else brain.undo(j.id)
          elapsed = 0
          sync()
          save()
          journal()
          if (document.body.classList.contains('watching')) app.leave()
        }),
      )
      row.append(ops)
      list.append(row)
    }
  }
  function report(hidden) {
    const j = brain.current,
      trip = team.journey
    const watched = document.body.classList.contains('watching')
    $('dispatch').hidden =
      hidden || (!j && !trip && !linger && !manualVisit && !watched && !brain.paused)
    if (!$('dispatch').hidden) {
      const where = trip ? addresses[trip.from] + ' → ' + addresses[trip.to] : addresses[team.location]
      const status = trip
        ? {
            drive: '나루의 스포츠카 · 함께 이동 중',
            board: '세 사람이 차에 타고 있어요',
            arrive: '목적지에 도착했어요',
          }[team.mode]
        : j
          ? j.step === 1
            ? j.id === 'pod'
              ? '나루가 두 동행을 초대했어요'
              : '함께 다음 풍경을 구상해요'
            : '서로의 기억을 잇고 있어요'
          : manualVisit
            ? '나루와 동행들이 만났어요'
            : latest
              ? workNames[latest.work] + ' 완성'
              : '나루 · 소리 · 초점'
      const subject = watched ? (view ?? (linger && !trip && !j ? latest?.id : null)) : null
      const prompt =
        subject === 'pod'
          ? view
            ? '풍선차에서 호수 둘러보기'
            : '풍선차를 눌러 직접 타 보세요'
          : subject === 'arrival'
            ? '수련을 눌러 축제의 색을 골라요'
            : null
      const headline = brain.paused ? '동행 활동을 멈췄어요' : status
      const quote = brain.paused
        ? '동행 메뉴에서 다시 시작하세요.'
        : trip
          ? '운전하는 나루 · 친구 소리 · 동료 초점'
          : j
            ? action(j, j.step - 1)
            : manualVisit
              ? notice || '우리가 함께 온 곳이에요.'
              : latest
                ? latest.reason
                : '내 에이전트와 함께하는 중'
      const label = watched ? '자유 탐색' : trip ? '같이 타기' : !j && latest ? '결과 보기' : '따라가기'
      for (const [id, value] of [
        ['where', where + '  ·  기기 내 규칙'],
        ['headline', brain.paused ? headline : (prompt ?? headline)],
        ['speech', quote],
        ['observe', label],
      ]) {
        if ($(id).textContent !== value) $(id).textContent = value
      }
    }
    const pin = $('myAgent'),
      a = team.people[2].root
    const v = a.position.clone()
    v.y += 1.36
    v.project(camera)
    const x = (innerWidth * (1 + v.x)) / 2,
      y = (innerHeight * (1 - v.y)) / 2
    pin.hidden =
      hidden ||
      watched ||
      !!trip ||
      v.z < 0 ||
      v.z > 1 ||
      x < 48 ||
      y < 125 ||
      x > innerWidth - 48 ||
      y > innerHeight * 0.72 ||
      a.position.distanceTo(camera.position) > 35
    if (!pin.hidden) {
      pin.style.left = x + 'px'
      pin.style.top = y + 'px'
    }
  }
  function step(dt, { phase, whale, still, busy, linking, trip }) {
    const blocked = !!document.querySelector('dialog[open]') || linking || busy
    if (!document.body.classList.contains('watching')) view = null
    ripple = Math.max(0, ripple - dt)
    ring.visible = !!ripple && !!world.get('arrival')
    ring.scale.setScalar(still ? 1 : 1 + (1.6 - ripple) * 1.5)
    ring.material.opacity = Math.min(1, ripple)
    const vehicle = trip.state.vehicle
    if (vehicle !== lastVehicle) {
      carStart = trip.state.distance
      lastVehicle = vehicle
    }
    if (!blocked && vehicle && trip.state.distance - carStart > 11)
      observe(vehicle, Math.round(trip.state.distance - carStart) % 256)
    const running = !brain.paused && !blocked && !vehicle
    if (running) {
      clock += dt
      elapsed += dt
      linger = Math.max(0, linger - dt)
      manualVisit = Math.max(0, manualVisit - dt)
      if (whale.z > 4 && whale.y > 26 && clock > 1.45) observe('pod', Math.round(whale.y))
      if (phase > 0.81) observe('dusk', Math.round(phase * 100))
      if (!team.journey && !manualVisit) {
        if (brain.current && elapsed >= (brain.current.step === 1 ? 4.25 : 3.9)) advance()
        else if (!brain.current && brain.jobs.some((j) => j.step === 0) && !linger) advance()
      }
    }
    for (const [id, item] of world) {
      const event = item.step(running ? dt : 0, still)
      if (event && running) observe(event, brain.get(id).result.seed % 256)
    }
    const k = brain.current ? Math.min(1, elapsed / (brain.current.step === 1 ? 4.25 : 3.9)) : 0
    const was = team.journey
    team.step({
      dt: running ? dt : 0,
      t: still ? 0 : clock,
      still: still && running,
      task: brain.current,
      progress: k,
      favorite: app.favorite(),
      vehicle: vehicle ? trip.model : null,
      manual: busy,
      waiting: !brain.jobs.length && !manualVisit && !team.journey && team.location === 'hill',
      greet: !!manualVisit,
    })
    if (was) {
      if (!team.journey) {
        elapsed = 0
        manualVisit = was.id ? 0 : 4
        save()
      } else if (running && (checkpoint += dt) > 0.9) {
        checkpoint = 0
        save()
      }
    }
    if (
      automatic &&
      !still &&
      running &&
      clock >= 2.65 &&
      (brain.current || team.journey || world.size)
    ) {
      automatic = false
      watch()
    }
    report(!!vehicle || blocked)
  }
  return {
    people: team.people,
    pick,
    observe,
    step,
    journal,
    erase(p) {
      brain.erase(p)
      sync()
      save()
    },
    get busy() {
      return (
        !!team.journey ||
        (!brain.paused &&
          (clock < 2 ||
            brain.jobs.some((j) => j.step >= 0 && j.step < 3) ||
            !!linger ||
            !!manualVisit ||
            (world.has('pod') && !brain.get('arrival')) ||
            (world.has('arrival') && !brain.get('bloom'))))
      )
    },
    get report() {
      return {
        ...brain.snapshot(),
        ...team.serialize(),
        mode: team.mode,
        view,
        cabin: world.get('pod')?.subject
          ? projection(
              world
                .get('pod')
                .subject.position.clone()
                .add(vec(0, 4, 0)),
            )
          : null,
        flowers: world
          .get('arrival')
          ?.flowers.map((f) => [
            f.index,
            ...projection(world.get('arrival').root.localToWorld(f.position.clone())),
          ]),
        palette: brain.get('bloom')?.result?.colors,
        results: [...world.keys()],
        subjects: team.people.map((a) => a.root.position.toArray()),
        watching: document.body.classList.contains('watching'),
        poses: team.people.map((a) => [a.root.userData.pose, a.root.userData.instrument]),
        car: team.car.visible ? team.car.position.toArray() : null,
      }
    },
  }
}
