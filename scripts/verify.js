// Run after npm run build. Use a clean browser context per scenario.
import { verifySocial } from './verify-social.js'
import { verifyAtlas } from './verify-atlas.js'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const folder = 'artifacts/qa'
await mkdir(folder, { recursive: true })
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
)
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const origin = server.resolvedUrls.local[0]
const offline = pathToFileURL(resolve('dist/Drift.html')).href
const report = { browser: browser.version(), platform: process.platform, scenes: {} }
const errors = [],
  external = []
import { initial, albumKey } from '../atlas/recipe.js'
const key = albumKey(initial)
const desktop = { width: 1440, height: 900 }
async function ready(p) {
  await p.waitForSelector('canvas[data-ready]')
  await p.evaluate(() => document.fonts.ready)
}
async function setup(opts = {}, deny = false) {
  const p = await browser.newPage({ viewport: desktop, ...opts })
  p.setDefaultTimeout(30000)
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(origin)) external.push(r.url())
  })
  if (deny)
    await p.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get: () => {
          throw Error('blocked')
        },
      }),
    )
  await p.goto((opts.offline ? offline : origin) + '?measure')
  await ready(p)
  return p
}
async function snap(p, name) {
  await p.mouse.move(1, 1)
  await p.screenshot({ path: folder + '/' + name + '.jpg', quality: 93 })
  console.log('Captured', name)
}
async function read(p) {
  return p.evaluate(() => {
    const { photo, ...state } = window.highlands.read()
    return state
  })
}
async function sample(p, name) {
  const ms = await p.evaluate(() => window.highlands.measure(120))
  const { size, device, stats } = await read(p)
  const fps = (1000 * ms.length) / ms.reduce((a, b) => a + b)
  const p95 = [...ms].sort((a, b) => a - b)[Math.ceil(ms.length * 0.95) - 1]
  const data = { frames: ms.length, fps: +fps.toFixed(1), p95: +p95.toFixed(2), device, size, stats }
  report.scenes[name] = data
  console.log(name, data)
}
async function settled(p) {
  await p.waitForFunction(() => !window.highlands.read().moving)
}
async function go(p, i) {
  await p.click('#map')
  await p.click('[data-i="' + i + '"]')
  await settled(p)
  assert.equal((await read(p)).index, i)
}
async function hour(p, n) {
  await p.locator('#time').evaluate((e, n) => {
    e.value = n
    e.dispatchEvent(new Event('input'))
  }, String(n))
  await p.waitForFunction((n) => Math.abs(window.highlands.read().phase - n / 100) < 0.001, n)
}
async function projected(p, url) {
  await p.waitForFunction((url) => window.highlands.read().photo === url, url)
  await p.waitForFunction(() => Math.abs(window.highlands.read().phase - 0.93) < 0.002)
  assert.equal((await read(p)).index, 3)
}
const records = async (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) || '[]'), key)
const shot = async (p) => p.locator('img.print').getAttribute('src')
const mode = async (p, i) => {
  assert.equal((await read(p)).mode, i)
}
const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]))
try {
  const atlasOnly = process.argv.includes('--atlas')
  const socialOnly = process.argv.includes('--social')
  if (!atlasOnly && !socialOnly) {
    const p = await setup()
    await p.waitForTimeout(1200)
    await snap(p, 'day')
    await sample(p, 'hill')
    const start = await read(p)
    await p.keyboard.down('w')
    await p.waitForTimeout(400)
    await p.keyboard.up('w')
    assert.ok(distance(start.position, (await read(p)).position) > 0.35)
    await p.keyboard.press('2')
    await settled(p)
    await mode(p, 1)
    await p.keyboard.press('3')
    await settled(p)
    await mode(p, 2)
    assert.ok((await read(p)).position[1] > 100)
    await snap(p, 'aerial')
    await p.keyboard.press('4')
    await p.waitForTimeout(4100)
    await mode(p, 3)
    await snap(p, 'cinema')
    await p.keyboard.press('Escape')
    await mode(p, 1)
    await p.click('#home')
    await settled(p)
    await p.focus('#time')
    await p.keyboard.press('ArrowRight')
    await p.waitForTimeout(250)
    await p.keyboard.press('ArrowRight')
    assert.equal(await p.inputValue('#time'), '23')
    await hour(p, 56)
    await snap(p, 'dusk')
    await p.mouse.click(...(await read(p)).whale)
    await mode(p, 3)
    await p.waitForTimeout(4350)
    await snap(p, 'pod')
    await p.click('#snap')
    assert.ok((await shot(p)).length > 10000)
    await p.click('#again')
    assert.deepEqual(await records(p), [])
    await p.click('#exit')
    await p.click('#map')
    await p.click('[data-i="2"]')
    await p.waitForTimeout(450)
    const from = await read(p)
    await p.mouse.move(660, 380)
    await p.mouse.down()
    await p.mouse.move(810, 355, { steps: 8 })
    await p.mouse.up()
    await settled(p)
    assert.ok(distance(from.direction, (await read(p)).direction) > 0.18)
    await go(p, 1)
    await p.click('#listen')
    assert.match(await p.innerText('#listen'), /멈추기/)
    await snap(p, 'tower')
    await go(p, 2)
    await p.click('#listen')
    assert.match(await p.innerText('#listen'), /멈추기/)
    await snap(p, 'village')
    await p.keyboard.press('1')
    await settled(p)
    await mode(p, 0)
    const shore = await read(p)
    assert.ok(distance(shore.position, [-23, 10.5, 1]) > 5)
    await p.click('#home')
    await settled(p)
    await hour(p, 49)
    await p.mouse.move(700, 420)
    await p.mouse.wheel(0, -55)
    await p.waitForTimeout(250)
    const vantage = await read(p)
    assert.ok(vantage.zoom > 1)
    await p.keyboard.press('c')
    const original = await shot(p)
    assert.equal(await p.locator('#scores button').nth(1).getAttribute('aria-pressed'), 'true')
    await snap(p, 'compose')
    await p.click('#play')
    await p.waitForTimeout(2250)
    await snap(p, 'approach')
    await projected(p, original)
    await p.waitForTimeout(1350)
    await snap(p, 'screen')
    assert.match(await p.innerText('#lead'), /이든/)
    await sample(p, 'screen')
    const [entry] = await records(p)
    assert.equal(entry.url === original, true)
    assert.equal(entry.track, 1)
    await p.reload()
    await ready(p)
    await p.waitForFunction(() => window.highlands.read().cards.length === 1)
    await snap(p, 'hill-print')
    await p.mouse.click(...(await read(p)).cards[0])
    await settled(p)
    assert.equal((await read(p)).zoom, vantage.zoom)
    assert.match(await p.getAttribute('#sound', 'title'), /끄기/)
    await p.click('#home')
    await settled(p)
    await p.click('#album')
    await snap(p, 'record')
    await p.click('.recall')
    await settled(p)
    const restored = await read(p)
    assert.ok(distance(restored.position, vantage.position) < 0.001)
    assert.ok(distance(restored.direction, vantage.direction) < 0.001)
    assert.equal(restored.zoom, vantage.zoom)
    assert.ok(Math.abs(restored.phase - vantage.phase) < 0.002)
    await p.click('#album')
    await p.click('.replay')
    await projected(p, original)
    assert.equal((await records(p)).length, 1)
    await p.click('#album')
    p.once('dialog', (d) => d.accept())
    await p.click('[title="이 기록 지우기"]')
    await p.waitForSelector('#first')
    assert.equal((await read(p)).cards.length, 0)
    assert.deepEqual(await records(p), [])
    assert.equal(await p.evaluate(() => window.highlands.read().photo.length), 0)
    await p.close()

    const m = await setup({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 3,
    })
    await m.waitForTimeout(900)
    await snap(m, 'mobile')
    await sample(m, 'portrait')
    const before = await read(m)
    await m.tap('#stick', { position: { x: 44, y: 8 } })
    const client = await m.context().newCDPSession(m)
    const rect = await m.locator('#stick').boundingBox()
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: rect.x + 44, y: rect.y + 12 }],
    })
    await m.waitForTimeout(480)
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    assert.ok(distance(before.position, (await read(m)).position) > 0.3)
    await m.tap('#shoot')
    const phoneShot = await shot(m)
    await snap(m, 'phone-preview')
    await m.tap('#play')
    await projected(m, phoneShot)
    assert.match(await m.innerText('#lead'), /유나/)
    await m.waitForTimeout(950)
    await snap(m, 'phone-screen')
    await m.tap('#album')
    await snap(m, 'phone-record')
    assert.ok(
      await m.evaluate(
        () =>
          document.querySelector('#panel').scrollWidth <= document.querySelector('#panel').clientWidth,
      ),
    )
    await m.close()

    const o = await setup({ offline: true, reducedMotion: 'reduce' }, true)
    const frozen = await read(o)
    await o.waitForTimeout(300)
    assert.equal((await read(o)).time, frozen.time)
    await go(o, 1)
    await o.click('#shoot')
    const still = await shot(o)
    await o.click('#play')
    await projected(o, still)
    assert.match(await o.textContent('#progress'), /이번 방문/)
    await snap(o, 'offline')
    assert.equal((await read(o)).time, frozen.time)
    await o.close()
    const same = await setup({ reducedMotion: 'reduce' })
    // A second showing from a different album row must survive deleting the first.
    await same.evaluate(
      ([key, record]) => localStorage.setItem(key, JSON.stringify([record, { ...record, track: 0 }])),
      [key, entry],
    )
    await same.reload()
    await ready(same)
    await same.click('#album')
    await same.locator('.replay').last().click()
    await projected(same, original)
    await same.click('#album')
    same.once('dialog', (d) => d.accept())
    await same.locator('[title="이 기록 지우기"]').first().click()
    await same.waitForFunction(() => window.highlands.read().cards.length === 1)
    assert.ok(await same.evaluate((url) => window.highlands.read().photo === url, original))
    assert.equal((await records(same)).length, 1)
    await same.close()
  }
  if (!socialOnly) await verifyAtlas({ setup, snap, read, ready, settled, sample })
  if (socialOnly) await verifySocial({ setup, read, ready, sample })
  assert.deepEqual(errors, [])
  assert.deepEqual(external, [])
  await writeFile(
    folder + (socialOnly ? '/social-metrics.json' : atlasOnly ? '/atlas-metrics.json' : '/metrics.json'),
    JSON.stringify(report, null, 2) + '\n',
  )
  if (!atlasOnly && !socialOnly)
    console.log(
      'PASS. Travel, pod, score, photograph, show, recall, replay, deletion, touch, reduced motion, storage denial and offline.',
    )
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
  await server.close()
}
