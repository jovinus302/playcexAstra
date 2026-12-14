// Capture the user-facing route from the self-contained build at normal speed.
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdir, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
)
const folder = 'artifacts'
const viewport = { width: 1280, height: 800 }
await mkdir(folder, { recursive: true })
try {
  const context = await browser.newContext({ viewport, recordVideo: { dir: folder, size: viewport } })
  const p = await context.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const video = p.video()
  await p.goto(pathToFileURL(resolve('dist/Drift.html')).href + '?measure')
  await p.waitForSelector('canvas[data-ready]')
  await p.evaluate(() => {
    const frames = []
    let next = -1
    window.routeFrames = frames
    const measure = () => {
      const { position, direction, social, time } = window.highlands.read()
      if (time >= next) {
        frames.push({
          t: +time.toFixed(3),
          position,
          direction,
          mode: social.mode,
          at: social.at,
          car: social.car,
        })
        next = time + 0.095
      }
      requestAnimationFrame(measure)
    }
    requestAnimationFrame(measure)
  })
  await p.waitForFunction(() => window.highlands.read().social.results.includes('bloom'), null, {
    timeout: 210000,
  })
  await p.waitForTimeout(4980)
  const frames = await p.evaluate(() => window.routeFrames)
  await writeFile(folder + '/route.json', JSON.stringify(frames))
  if (errors.length) throw new Error(errors.join('\n'))
  await context.close()
  const input = await video.path()
  execFileSync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-i',
    input,
    '-an',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-threads',
    '5',
    '-crf',
    '17',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    folder + '/Drift-Social.mp4',
  ])
  console.log('Recorded', frames.length, 'samples. Source', input)
} finally {
  await browser.close()
}
