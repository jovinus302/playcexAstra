// Original note sequences. A short attack, fading partials and a quiet echo.
export const scores = [
  {
    title: '노을의 잔향',
    artist: '유나',
    instrument: '피아노',
    tempo: 0.43,
    notes: [
      62, 69, 74, 78, 81, 78, 76, 74, 59, 66, 71, 74, 78, 74, 71, 69, 55, 62, 67, 71, 76, 74, 71, 69, 57,
      64, 69, 73, 76, 73, 69, 64,
    ],
  },
  {
    title: '푸른 궤도',
    artist: '이든',
    instrument: '뮤직박스',
    tempo: 0.33,
    notes: [
      76, 79, 83, 90, 83, 79, 74, 78, 81, 88, 81, 78, 72, 76, 79, 86, 79, 76, 71, 74, 78, 83, 78, 74,
    ],
  },
]
export function sound() {
  let audio,
    bus,
    task,
    active = false,
    track = 0
  function play(index) {
    stop()
    track = index
    audio ??= new AudioContext()
    audio.resume()
    active = true
    bus = audio.createGain()
    bus.gain.value = 0.26
    bus.connect(audio.destination)
    const echo = audio.createDelay(1),
      quiet = audio.createGain()
    echo.delayTime.value = 0.315
    quiet.gain.value = 0.21
    bus.connect(echo).connect(quiet).connect(audio.destination)
    let n = 0
    function next() {
      const { notes, tempo } = scores[track]
      const pitch = notes[n % notes.length],
        t = audio.currentTime
      for (const [k, a] of [
        [1, 0.54],
        [2.007, 0.16],
        [3.01, 0.055],
        [0.5, n % 4 === 0 ? 0.32 : 0.02],
      ]) {
        const o = audio.createOscillator(),
          v = audio.createGain()
        o.frequency.value = 440 * 2 ** ((pitch - 69) / 12) * k
        v.gain.setValueAtTime(0, t)
        v.gain.linearRampToValueAtTime(a, t + 0.025)
        v.gain.exponentialRampToValueAtTime(0.0001, t + tempo * 4.8)
        o.connect(v).connect(bus)
        o.start(t)
        o.stop(t + tempo * 5)
      }
      n++
      task = setTimeout(next, tempo * 1000)
    }
    next()
  }
  function stop() {
    clearTimeout(task)
    if (bus) bus.gain.setTargetAtTime(0, audio.currentTime, 0.045)
    active = false
  }
  return {
    play,
    stop,
    get active() {
      return active
    },
  }
}
