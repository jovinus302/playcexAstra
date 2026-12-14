// Chrome end-to-end checks against dist. Writes screenshots and measurements only under artifacts/.
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { readRecipe } from '../src/memory.js'

const folder = 'artifacts/qa'
await mkdir(folder, { recursive: true })
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
)
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const url = server.resolvedUrls.local[0] + '?measure'
const report = { browser: browser.version(), platform: process.platform, scenes: {} }
const errors = []
const external = []
const get = async (file) => JSON.parse(await readFile(file, 'utf8'))
async function setup(options = {}, location = url, blocked = false) {
  const page = await browser.newPage(options)
  page.setDefaultTimeout(10000)
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(server.resolvedUrls.local[0]))
      external.push(r.url())
  })
  if (blocked)
    await page.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get: () => {
          throw Error('denied')
        },
      }),
    )
  await page.goto(location)
  await page.waitForSelector('canvas[data-ready]')
  await page.evaluate(() => document.fonts.ready)
  return page
}
async function capture(p, name, delay = 1500) {
  await p.mouse.move(1, 1)
  await p.waitForTimeout(delay)
  await p.screenshot({ path: folder + '/' + name + '.jpg', quality: 93 })
}
async function sample(p, scene) {
  const { intervals, ...stats } = await p.evaluate(() => window.driftMeasure(180))
  const sorted = [...intervals].sort((a, b) => a - b)
  const ms = (n) => +n.toFixed(2)
  report.scenes[scene] = {
    ...stats,
    frames: intervals.length,
    fps: ms((1000 * intervals.length) / intervals.reduce((x, y) => x + y)),
    p50ms: ms(sorted[89]),
    p95ms: ms(sorted[170]),
    maxMs: ms(sorted.at(-1)),
  }
  assert(stats.calls > 5 && stats.triangles > 10000)
  console.log(scene, report.scenes[scene])
}
async function trace(p, where) {
  await p.click('#trace')
  await capture(p, where + '-trace', 2920)
  assert.deepEqual(await p.locator('.label span').allTextContents(), ['With Mina', 'Sky', 'Ocean'])
  const blocked = await p.locator('.label').evaluateAll((items) =>
    items.some((node) => {
      const r = node.getBoundingClientRect()
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      return !node.contains(hit) || r.left < 0 || r.right > innerWidth
    }),
  )
  assert(!blocked, 'unreachable label')
  await sample(p, where + '-trace')
  assert(report.scenes[where + '-trace'].lines > 0)
  await p.getByRole('button', { name: /Sky Paper Moons/ }).click()
  assert.equal(await p.textContent('#title'), 'Paper Moons')
}
async function draft(p) {
  await p.click('#add')
  await p.fill('[name=title]', 'Rooftop Waltz')
  await p.fill('[name=note]', 'We played the last song under the stars and waited for sunrise.')
  await p.getByText('Joy', { exact: true }).last().click()
  await p.selectOption('select', 'June')
  await p.waitForFunction(() => document.querySelector('#genes').textContent.includes('Music · Sky'))
}
try {
  const p = await setup({ viewport: { width: 1440, height: 900 } })
  await capture(p, 'desktop')
  await sample(p, 'desktop')
  await trace(p, 'desktop')
  await p.keyboard.press('ArrowRight')
  assert.equal(await p.textContent('#title'), 'Salt on Film')
  await p.click('#prev')
  await p.click('#prev')
  await capture(p, 'garden')
  await p.click('#prev')
  await p.click('#prev')
  await p.waitForTimeout(1500)
  await p.mouse.click(1295, 496)
  assert.equal(await p.textContent('#title'), 'Blue Hour')
  await p.click('#prev')
  await draft(p)
  await capture(p, 'compose')
  await p.keyboard.press('Escape')
  assert.equal(await p.textContent('#count'), '06')
  await p.click('#add')
  await p.click('form button')
  assert(await p.isVisible('#composer'))
  await p.click('#composer .close')
  await draft(p)
  await p.click('form button')
  await capture(p, 'released', 2600)
  assert.equal(await p.textContent('#title'), 'Rooftop Waltz')
  assert.equal(await p.textContent('#total'), '4')
  await p.reload()
  await p.waitForSelector('canvas[data-ready]')
  assert.equal(await p.textContent('#count'), '07')
  await p.click('#collection')
  const [download] = await Promise.all([
    p.waitForEvent('download'),
    p.click('[title="Export Rooftop Waltz"]'),
  ])
  const recipe = await get(await download.path())
  assert.deepEqual(readRecipe(recipe), recipe)
  assert.equal(recipe.memory.person, 'June')
  p.once('dialog', (dialog) => dialog.accept())
  await p.click('[title="Remove Rooftop Waltz"]')
  assert.equal(await p.locator('.row').count(), 6)
  await p.setInputFiles('#file', {
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await p.waitForSelector('#error:not(:empty)')
  await p.setInputFiles('#file', await download.path())
  await p.waitForSelector('#library', { state: 'hidden' })
  assert.equal(await p.textContent('#title'), 'Rooftop Waltz')
  await p.click('#collection')
  await p.setInputFiles('#file', 'examples/held-out/drift.json')
  await p.waitForSelector('#library', { state: 'hidden' })
  await capture(p, 'held-out', 2800)
  assert.equal(await p.textContent('#title'), '잉크 여우')
  assert.equal(await p.textContent('#total'), '2')
  await p.click('#sound')
  await p.waitForSelector('#sound[aria-pressed=true]')
  assert.equal(await p.getAttribute('#sound', 'aria-pressed'), 'true')
  await p.click('#sound')
  await p.close()
  const mobile = await setup({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 3,
  })
  await capture(mobile, 'phone')
  await sample(mobile, 'phone')
  await trace(mobile, 'phone')
  await mobile.tap('#prev')
  assert.equal(await mobile.textContent('#title'), 'Radio Garden')
  await draft(mobile)
  await mobile.tap('form button')
  await mobile.waitForSelector('#story')
  assert.equal(await mobile.textContent('#title'), 'Rooftop Waltz')
  await mobile.close()
  const frozen = await setup(
    { viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' },
    url,
    true,
  )
  await frozen.waitForTimeout(300)
  const crop = () => frozen.screenshot({ clip: { x: 520, y: 180, width: 560, height: 410 } })
  const before = await crop()
  await frozen.waitForTimeout(320)
  assert.ok(before.equals(await crop()), 'reduced motion must stabilize')
  await frozen.mouse.move(830, 335)
  await frozen.mouse.down()
  await frozen.mouse.move(1030, 425, { steps: 6 })
  await frozen.mouse.up()
  const moved = await crop()
  assert.ok(!before.equals(moved), 'drag should change the rendered view')
  await frozen.mouse.wheel(0, -160)
  await frozen.waitForTimeout(250)
  assert.ok(!moved.equals(await crop()), 'wheel should change magnification')
  await frozen.click('#reset')
  await frozen.waitForTimeout(150)
  // MSAA coverage can differ slightly between independent draws. Compare decoded pixels.
  const restored = await crop()
  const error = await frozen.evaluate(
    async (shots) => {
      const pixels = await Promise.all(
        shots.map(async (base64) => {
          const img = new Image()
          img.src = 'data:image/png;base64,' + base64
          await img.decode()
          const c = document.createElement('canvas')
          c.width = img.width
          c.height = img.height
          const ctx = c.getContext('2d')
          ctx.drawImage(img, 0, 0)
          return ctx.getImageData(0, 0, c.width, c.height).data
        }),
      )
      const distance = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length
      return [distance(pixels[0], pixels[1]), distance(pixels[0], pixels[2])]
    },
    [before, restored, moved].map((b) => b.toString('base64')),
  )
  console.log('Mean absolute error (reset, orbit)', error)
  assert.ok(error[0] < 0.1 && error[1] > 2, 'reset should restore original camera')
  await frozen.click('#add')
  await frozen.fill('[name=title]', 'Letterpress')
  await frozen.fill('[name=note]', 'A small fox in black ink.')
  await frozen.getByText('Curiosity', { exact: true }).click()
  await frozen.click('form button')
  assert.match(await frozen.textContent('#status'), /Storage unavailable/)
  await frozen.click('#trace')
  assert.match(await frozen.textContent('#status'), /No connections/)
  await frozen.close()
  const offline = await setup({ offline: true }, pathToFileURL(resolve('dist/Drift.html')).href)
  await offline.click('#trace')
  await offline.waitForSelector('.label')
  assert.equal(await offline.locator('.label').count(), 3)
  await offline.close()
  assert.deepEqual(errors, [])
  assert.deepEqual(external, [])
  await writeFile(folder + '/metrics.json', JSON.stringify(report, null, 2) + '\n')
  console.log(
    'PASS: creation, cancellation, persistence, imports, camera, targeting, storage failure, mobile, reduced motion and offline mode.',
  )
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
  server.httpServer.close()
}
