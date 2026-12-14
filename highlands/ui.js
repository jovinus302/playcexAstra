import { tasks, purpose } from '../atlas/activity.js'
import { icon } from '../src/icons.js'
import { locations } from './pilot.js'
import { albumKey } from '../atlas/recipe.js'
import { scores, sound, tune } from './music.js'
import { hash } from '../src/memory.js'
const paths = {
  companions:
    '<circle cx="9" cy="8" r="3.4"/><path d="M2 20c0-8 14-8 14 0M16 5a3.3 3.3 0 0 1 0 6.4M18 14c2 .5 4 2.2 4 5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  moon: '<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',
  album:
    '<rect x="5" y="5" width="16" height="16" rx="3"/><path d="M2 16V4q0-2 2-2h12M5 18l5-6 3 3 3-4 5 6"/><circle cx="10" cy="9" r=".7"/>',
  map: '<path d="M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15m8-12v15"/>',
  walk: '<circle cx="13" cy="4" r="2"/><path d="m5 12 3-4 4-1 3 5 4 1M11 8l-1 6-4 7m4-7 5 2 1 6"/>',
  glide: '<path d="m3 3 18 9-18 9 5-9zM8 12h13"/>',
  movie: '<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-4v12l-6-4Z"/>',
  camera:
    '<path d="M2 8q0-2 2-2h3l2-3h6l2 3h3q2 0 2 2v10q0 2-2 2H4q-2 0-2-2Z"/><circle cx="12" cy="13" r="4"/>',
  note: '<path d="M8 18V6l12-3v12M8 9l12-3"/><ellipse cx="5" cy="18" rx="3" ry="2.4"/><ellipse cx="17" cy="15" rx="3" ry="2.4"/>',
  star: '<path d="M12 2c0 6 3 10 10 10-7 0-10 4-10 10 0-6-4-10-10-10C8 12 12 8 12 2Z"/>',
}
const svg = (name) => (paths[name] ? icon('x').replace(/<path.*\/>/, paths[name]) : icon(name))
const $ = (id) => document.getElementById(id)

function validPose(record) {
  return (
    Array.isArray(record.vantage?.p) &&
    record.vantage.p.length === 3 &&
    record.vantage.zoom >= 0.7 &&
    record.vantage.zoom <= 2.55 &&
    record.vantage.phase >= 0 &&
    record.vantage.phase <= 1 &&
    [
      ...record.vantage.p,
      record.vantage.yaw,
      record.vantage.pitch,
      record.vantage.zoom,
      record.vantage.phase,
    ].every(Number.isFinite)
  )
}
export function ui(app, world) {
  let key = albumKey(world)
  tune(world)
  const panel = $('panel'),
    inside = $('inside'),
    audio = sound()
  const modes = Array.from(document.querySelectorAll('nav button'))
  let track = world.input.friend,
    screenTrack = 0,
    records = [],
    notice,
    previewing = false,
    resume = false
  const memory = new Map()
  function loadRecords() {
    try {
      records =
        memory.get(key) ??
        JSON.parse(localStorage.getItem(key) || '[]').filter(
          (r) =>
            typeof r?.url === 'string' &&
            r.url.startsWith('data:image/jpeg;base64,') &&
            [0, 1].includes(r.track) &&
            Number.isInteger(r.index) &&
            locations[r.index] &&
            validPose(r),
        )
    } catch {
      records = []
    }
    app.exhibit(records)
  }
  loadRecords()
  const pins = locations.map((loc, i) => {
    const pin = document.createElement('button')
    pin.className = 'pin glass'
    pin.innerHTML = svg(['camera', 'note', 'map', 'movie'][i]) + loc.title
    $('markers').append(pin)
    pin.onclick = () => go(i)
    return pin
  })
  function message(text, duration = 3200) {
    clearTimeout(notice)
    $('progress').hidden = false
    $('progress').textContent = text
    notice = setTimeout(() => ($('progress').hidden = true), duration)
  }
  function syncAudio() {
    $('sound').innerHTML = svg(audio.active ? 'sound' : 'mute')
    $('sound').title = audio.active ? '음악 끄기' : '음악 켜기'
    $('sound').setAttribute('aria-label', $('sound').title)
  }
  function music(i) {
    track = i
    audio.play(i)
    syncAudio()
  }
  function go(i) {
    panel.close()
    app.go(i)
  }
  function show(body) {
    inside.innerHTML = body
    if (!panel.open) panel.showModal()
  }
  function title(tag, text) {
    return '<small>' + tag + '</small><h2>' + text + '</h2>'
  }
  function places() {
    show(
      title('DRIFT · HIGHLANDS', '어디로 갈까요?') +
        '<div class="places">' +
        locations
          .map(
            (l, i) =>
              '<button data-i="' +
              i +
              '"><b>0' +
              (i + 1) +
              '</b><div>' +
              (i === 0 ? '나의 언덕' : l.title) +
              '<span>' +
              l.sub +
              '</span></div>' +
              svg('right') +
              '</button>',
          )
          .join('') +
        '</div>',
    )
    inside.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => go(+b.dataset.i)))
  }
  function recall(record) {
    panel.close()
    app.revisit(record.vantage, record.place)
    music(record.track)
    message('사진을 담은 구도와 시간대로 돌아갑니다')
  }
  function album() {
    show(
      title('ONLY ON THIS DEVICE', '내 상영 기록') +
        (records.length
          ? '<div id="reels"></div>'
          : '<p>풍경을 담아 친구의 음악과 함께 상영해 보세요. 사진과 음악이 이곳에 남아요.</p><button id="first" class="cream">첫 풍경 담기</button>'),
    )
    if (!records.length)
      $('first').onclick = () => {
        panel.close()
        app.capture()
      }
    records.forEach((record, i) => {
      const row = document.createElement('div')
      row.innerHTML =
        '<button class="replay"><img alt=""><div><b></b>' +
        '<span>' +
        scores[record.track].title +
        ' · 다시 상영</span></div></button><button title="저장한 사진 내려받기">' +
        svg('download') +
        '</button><button title="이 기록 지우기">' +
        svg('trash') +
        '</button>'
      row.querySelector('b').textContent = record.title ?? locations[record.index].title
      row.querySelector('img').src = record.url
      const [replay, download, del] = row.querySelectorAll('button')
      replay.onclick = () => start(record, false)
      download.onclick = () => {
        const a = document.createElement('a')
        a.href = record.url
        a.download = 'drift-' + (i + 1) + '.jpg'
        a.click()
      }
      del.onclick = () => {
        if (!confirm('이 기기에서 상영 기록을 지울까요?')) return
        pending++
        records.splice(i, 1)
        if (!save()) message('이 기기의 저장 기록을 변경하지 못했어요.')
        app.forget(record)
        album()
      }
      if (validPose(record)) {
        const visit = document.createElement('button')
        visit.className = 'recall'
        visit.textContent = '촬영지'
        visit.title = '촬영한 자리와 시간으로 돌아가기'
        visit.onclick = () => recall(record)
        row.insertBefore(visit, download)
      }
      $('reels').append(row)
    })
  }
  function save() {
    app.exhibit(records)
    memory.set(key, records)
    try {
      localStorage.setItem(key, JSON.stringify(records))
      return true
    } catch {
      return false
    }
  }
  let pending = 0
  function start(record, fresh) {
    const id = ++pending
    const image = new Image()
    image.onload = () => {
      if (id !== pending) return
      if (fresh) records.unshift(record)
      const ok = !fresh || save()
      screenTrack = record.track
      app.screen(image, record)
      message(
        ok
          ? '영사 도우미가 호수 극장의 조명을 맞추고 있어요'
          : '저장 공간이 부족해 이번 방문에만 남아요',
        3500,
      )
    }
    image.onerror = () => message('사진을 열지 못했어요. 다시 촬영해 주세요.')
    image.src = record.url
    previewing = false
    panel.close()
    music(record.track)
  }
  function compose(url, index, vantage, link) {
    resume = audio.active
    let selection = track
    show(
      title('MY VIEW  /  OUR FILM', '우리의 한 장면') +
        '<img class="print" alt="방금 담은 풍경"><p>내가 담은 풍경에 친구가 남긴 음악을 입혀 보세요.</p>' +
        '<div id="scores">' +
        scores
          .map(
            (s, i) =>
              '<button aria-pressed="' +
              (i === selection) +
              '">' +
              svg('note') +
              '<div>' +
              s.title +
              '<span>' +
              s.artist +
              ' · ' +
              s.instrument +
              '</span></div></button>',
          )
          .join('') +
        '</div><div class="accept"><button id="again" class="glass">다시 담기</button><button id="play" class="cream">' +
        svg('movie') +
        '호수에 상영하기</button></div><button id="weave" class="glass">사진을 장소에 잇기</button><p class="privacy">가상 친구와의 체험 · 이 기기에만 저장됩니다</p>',
    )
    inside.querySelector('img').src = url
    const buttons = inside.querySelectorAll('#scores button')
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          previewing = true
          audio.play(i)
          syncAudio()
          selection = i
          buttons.forEach((v, j) => v.setAttribute('aria-pressed', i === j))
        }),
    )
    $('weave').onclick = () => {
      panel.close()
      link()
    }
    $('again').onclick = () => panel.close()
    $('play').onclick = () =>
      start(
        {
          url,
          index,
          track: selection,
          vantage,
          title: index === 1 ? world.input.title : locations[index].title,
          place: hash(world.id),
        },
        true,
      )
  }
  $('map').onclick = places
  $('album').onclick = album
  $('sound').onclick = () => {
    if (audio.active) audio.stop()
    else music(track)
    syncAudio()
  }
  $('home').onclick = () => {
    app.day(world.daylight)
    go(0)
  }
  $('snap').onclick = $('shoot').onclick = () => app.capture()
  $('exit').onclick = () => {
    app.choose(1)
  }
  $('time').oninput = (e) => app.day(e.target.valueAsNumber / 100)
  $('help').onclick = () =>
    show(
      title('PLAYCE · DRIFT', '계곡을 걷는 법') +
        '<p>기억 더하기에서 글을 쓰고 활동을 고르세요. 여행 코스, 전시, 정원, 별자리, 음악마다 다른 장소가 생겨요. 기억 메뉴에서 메모나 일정을 가져오고 장소를 내보낼 수 있어요.</p><p>나루가 동행들을 초대합니다. 나루 따라가기로 함께 이동하세요. 직접 사진을 잇고 싶다면 카메라 아이콘을 누르세요. 두 동행이 사진과 기록을 함께 써요. 동행 메뉴에서 작업을 다시 보거나 되돌릴 수 있어요. 이동 취향에서는 스포츠카와 승마를 체험해 보세요.</p><p>하늘을 나는 고래를 누르면 나란히 비행합니다. 장소를 누르면 그곳까지 날아갑니다. 도중에 화면을 끌면 그 자리에서 여행을 이어갈 수 있어요.</p><p>WASD 또는 방향키로 이동하고 드래그로 둘러보세요. 휠이나 두 손가락으로 확대하고, 활공 중에는 Q와 E로 높이를 바꿉니다.</p><p>1–4 시점 전환 · C 사진 · M 장소 · H 화면 숨기기 · Esc 돌아가기</p><p>풍경을 찍고 친구의 곡을 고르면 영사 도우미가 해질녘의 호수 극장을 엽니다. 이 체험은 가상 인물과 기기 내 규칙으로 작동합니다.</p><button id="full" class="glass">전체 화면 전환</button>',
    )
  inside.addEventListener('click', (e) => {
    if (e.target.id === 'full') {
      if (document.fullscreenElement) document.exitFullscreen()
      else document.documentElement.requestFullscreen?.()
      panel.close()
    }
  })
  panel.querySelector('.close').onclick = () => panel.close()
  panel.addEventListener('close', () => {
    if (previewing) {
      if (resume) music(track)
      else audio.stop()
      syncAudio()
      previewing = false
    }
  })
  panel.addEventListener('click', (e) => {
    if (e.target === panel && !inside.contains(e.target)) {
      const r = panel.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        panel.close()
    }
  })
  modes.forEach((b, i) => (b.onclick = () => app.choose(i)))
  document.querySelectorAll('button[title]').forEach((b) => b.setAttribute('aria-label', b.title))
  window.addEventListener('keydown', (e) => {
    if (
      document.body.classList.contains('riding') ||
      document.querySelector('dialog[open]') ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.repeat
    )
      return
    if (!$('keys').hidden && /^[5-9]$/.test(e.key)) keys[Number(e.key) - 5].click()
    if ('1234'.includes(e.key)) app.choose(+e.key - 1)
    if (e.code === 'KeyM') places()
    if (e.code === 'KeyC') app.capture()
    if (e.code === 'KeyH') document.body.classList.toggle('clean')
    if (e.code === 'Escape') {
      document.body.classList.remove('clean')
      if (app.mode() === 3) app.choose(1)
      else go(0)
    }
  })
  const stick = $('stick')
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId)
    move(e)
  }
  const move = (e) => {
    if (!stick.hasPointerCapture(e.pointerId)) return
    const r = stick.getBoundingClientRect()
    const x = e.clientX - r.left - r.width / 2,
      z = r.top + r.height / 2 - e.clientY
    const div = Math.max(29, Math.hypot(x, z))
    app.steer(x / div, z / div)
    stick.firstChild.style.transform = 'translate(' + (x / div) * 24 + 'px,' + (-z / div) * 24 + 'px)'
  }
  stick.onpointermove = move
  stick.onlostpointercapture = () => {
    app.steer(0, 0)
    stick.firstChild.style.transform = 'none'
  }
  function mode(i) {
    modes.forEach((b, j) => b.setAttribute('aria-pressed', i === j))
    document.body.classList.toggle('cinema', i === 3)
    $('exit').hidden = i !== 3
  }
  const keys = Array.from($('keys').querySelectorAll('button'))
  keys.forEach(
    (key, i) =>
      (key.onclick = () => {
        const cue = world.input.friend
        if (!audio.active || track !== cue) music(cue)
        audio.strike(world.keys[i])
        app.strike(i)
        key.getAnimations().forEach((a) => a.cancel())
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
          key.animate(
            [{ background: '#fff5b4', transform: 'translateY(-5px)' }, { transform: 'none' }],
            { duration: 440 },
          )
      }),
  )
  let last = -1
  function assign(profile) {
    const friend = profile.input.friend
    locations[0].title = '바람 언덕'
    locations[1].title = profile.form
    locations[1].sub = tasks[purpose(profile)].label + ' · ' + (friend ? '이든' : '유나')
    locations[2].sub = scores[1 - friend].artist + '의 ' + scores[1 - friend].instrument
    pins[0].innerHTML = svg('camera') + '나의 언덕'
    pins[1].innerHTML =
      svg({ route: 'map', music: 'note', gallery: 'camera' }[purpose(profile)] ?? 'star') + profile.form
  }
  assign(world)
  return {
    perform(output) {
      const i = world.input.friend
      scores[i].notes = output.notes
      scores[i].tempo = output.tempo
      music(i)
    },
    get performing() {
      return audio.active && audio.track === world.input.friend
    },
    get beat() {
      return audio.beat
    },
    change(profile) {
      pending++
      audio.stop()
      syncAudio()
      world = profile
      track = profile.input.friend
      tune(profile)
      key = albumKey(profile)
      assign(world)
      loadRecords()
      last = -1
    },
    surface: () => world,
    mode,
    message,
    compose,
    recall,
    pins,
    update(index, phase, playing, modeIndex, targetPhase) {
      const aerial = modeIndex === 2
      const listen = $('listen'),
        cue = index === 2 ? 1 - world.input.friend : world.input.friend
      const action = purpose(world)
      $('follow').hidden = $('connect').hidden = aerial || index !== 0
      $('act').hidden = aerial || index !== 1 || action === 'music'
      if (!$('act').hidden && $('act').textContent !== tasks[action].action)
        $('act').textContent = tasks[action].action
      $('keys').hidden = aerial || index !== 1 || action !== 'music'
      listen.hidden = aerial || (index !== 1 && index !== 2) || (index === 1 && action !== 'music')
      if (!listen.hidden) {
        const label =
          track === cue && audio.active
            ? '듣기 멈추기'
            : scores[cue].artist + '의 ' + scores[cue].instrument + (index === 1 ? ' 연주하기' : ' 듣기')
        if (listen.textContent !== label) {
          listen.innerHTML = svg('note') + label
          listen.onclick = () => {
            if (audio.active && track === cue) {
              audio.stop()
              syncAudio()
            } else music(cue)
            listen.innerHTML =
              svg('note') +
              (audio.active
                ? '듣기 멈추기'
                : scores[cue].artist +
                  '의 ' +
                  scores[cue].instrument +
                  (index === 1 ? ' 연주하기' : ' 듣기'))
          }
        }
      }
      if (index !== last || aerial !== $('intro').classList.contains('aerial')) {
        $('intro').classList.toggle('aerial', aerial)
        last = index
        $('location').textContent = aerial
          ? '드리프트 계곡'
          : index === 1
            ? world.input.title
            : locations[index].title
        $('tag').textContent = aerial
          ? 'HIGHLANDS  /  360°'
          : [
              ['BLOSSOM', 'SUNSET', 'AURORA'][['bloom', 'gold', 'ice'].indexOf(world.zone.id)],
              {
                music: 'DUET',
                gallery: 'EXHIBITION',
                route: 'ITINERARY',
                stars: 'STARGAZING',
                garden: 'GARDEN',
              }[action],
              'SUNSET VILLAGE',
              'LUMIÈRE',
            ][index] +
            '  /  0' +
            (index + 1)
      }
      $('make').hidden = index !== 0 || aerial
      $('ride').hidden = index !== 0 || aerial
      const lead = aerial
        ? '장소를 선택해 내려가거나 원하는 곳으로 이동하세요.'
        : playing && index === 3
          ? '나의 풍경  ×  ' + scores[screenTrack].artist + '의 ' + scores[screenTrack].instrument
          : [
              records.length
                ? '걸린 사진을 누르면 그 순간으로 돌아가요.'
                : '나루와 동행들이 이곳에서 만나요.',
              action === 'music'
                ? scores[cue].artist + '의 반주에 맞춰 아래 건반을 눌러 보세요.'
                : world.source + ' · ' + world.input.memory,
              scores[cue].artist + '의 노래가 마을에 울려 퍼져요.',
              '내 사진과 친구의 음악이 만나는 곳.',
            ][index]
      if ($('lead').textContent !== lead) $('lead').textContent = lead
      const mins = 15 * 60 + Math.round(phase * 6 * 60)
      $('hour').value = Math.floor(mins / 60) + ':' + String(mins % 60).padStart(2, '0')
      $('time').value = Math.round(targetPhase * 100)
    },
  }
}

document.querySelectorAll('i[data-symbol]').forEach((el) => (el.outerHTML = svg(el.dataset.symbol)))
