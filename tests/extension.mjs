import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { SignJWT } from 'jose'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { createApi } from '../server/api.js'
import { champions } from '../src/champions.js'
import { countdown } from '../src/champion-draft.js'

const secret = randomBytes(32)
const sign = (role, id, channel = '71', expiry = '10m') =>
  new SignJWT({ role, channel_id: channel, opaque_user_id: id })
    .setProtectedHeader({ alg: 'HS256' }).setExpirationTime(expiry).sign(secret)
const owner = await sign('broadcaster', 'U71')
const viewer = await sign('viewer', 'Uviewer')
const origin = 'https://ctltest.ext-twitch.tv'
let now = Date.now()
const api = createApi({ file: ':memory:', draftKey: 'example', extensionId: 'ctltest', extensionSecret: secret.toString('base64'), clock: () => now })
const server = createServer((req, res) => api.handle(req, res))
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
const base = 'http://127.0.0.1:' + server.address().port
const app = await preview({ configFile: false, build: { outDir: '.local/twitch-build' }, preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'chrome' })

async function call(path, token, method = 'GET', input, status = 200, site = origin) {
  const response = await fetch(base + path, { method, headers: { Origin: site, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(input) })
  const data = await response.json()
  assert.equal(response.status, status, JSON.stringify(data))
  return data
}
const panel = (token = viewer, ...args) => call('/api/extension', token, ...args)
const path = '/api/draft/rooms'
const room = (match, opponent) => call(path, 'example', 'POST', {
  tournament: 'Rift Crown', teams: ['Гроза', opponent], match, seconds: 45, timeout: 'auto', bestOf: 3, mode: 'classic', pool: champions.map(c => c.id),
}, 201, base)
try {
  const one = await room('Полуфинал', 'Прилив')
  const two = await room('Финал', 'Шипы')
  const settings = { matches: [{ room: one.room }, { room: two.room, date: '2027-03-14T09:00:00Z' }], focus: one.room, delay: 4 }
  await panel(viewer, 'PUT', settings, 403)
  await panel(viewer, 'GET', undefined, 403, 'https://example.com')
  await panel(await sign('viewer', 'U1', '71', -1), 'GET', undefined, 401)
  await panel('bad-token', 'GET', undefined, 401)
  await panel(owner, 'PUT', { ...settings, matches: [...settings.matches, settings.matches[0]] }, 400)
  await panel(owner, 'PUT', settings)
  assert.deepEqual((await panel()).matches, [])
  const other = await sign('viewer', 'Uviewer', '88')
  const act = async (role, action, champion) => {
    const url = path + '/' + one.room
    const state = await call(url, one.links.judge, 'GET', undefined, 200, base)
    return call(url, one.links[role], 'POST', { revision: state.revision, action, champion }, 200, base)
  }
  await act('judge', 'toss')
  await act('team0', 'ready')
  await act('team1', 'ready')
  now += countdown
  const side = 'team' + (await act('judge', 'pause')).order[0].team
  await act('judge', 'resume')
  await act(side, 'hover', 'Jinx')
  assert(!(await panel()).poll)
  now += 4000
  const info = await panel()
  assert.equal(info.matches.length, 2)
  assert.equal((await panel(other)).matches.length, 0)
  assert(!/"(hover|plan|room|links|viewer|opaque_user_id|channel_id)":/.test(JSON.stringify(info)))
  const round = info.poll.round
  const ballot = { round, champion: 'Ahri' }
  await panel(await sign('viewer', 'Aanonymous'), 'POST', ballot, 403)
  await panel(viewer, 'POST', { ...ballot, champion: 'absent' }, 409)
  await panel(await sign('viewer', 'Uother'), 'POST', { round, champion: 'Jinx' })
  assert(!(await panel()).poll.choice)

  // Run the two packaged Twitch entry points in isolation from the website.
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.setDefaultTimeout(7500)
  page.on('pageerror', error => errors.push(error.message))
  let auth = viewer, reads = 0
  const resume = Promise.withResolvers()
  let disconnected = false
  const url = app.resolvedUrls.local[0]
  await page.route(origin + '/**', async route => {
    const response = await route.fetch({ url: url + new URL(route.request().url()).pathname.slice(1) })
    await route.fulfill({ response })
  })
  await page.route('https://extension-files.twitch.tv/**', route => route.fulfill({ contentType: 'text/javascript',
    body: `window.Twitch = { ext: {
      onAuthorized: cb => cb({token: ${JSON.stringify(auth)}}),
      onVisibilityChanged: cb => window.visibility = cb,
      onHighlightChanged: cb => window.highlight = cb,
      configuration: { global: {content: '{"api":"https://ctl.test/api/extension"}'}, onChanged: cb => cb() }
    }}` }))
  await page.route('https://ddragon.leagueoflegends.com/**', route => route.abort())
  await page.route('**/api/extension*', async route => {
    if (disconnected) return route.abort()
    const req = route.request()
    assert.equal(req.headers().origin, origin)
    if (req.method() === 'GET') reads++
    const response = await route.fetch({ url: base + '/api/extension' + new URL(req.url()).search })
    if (req.method() === 'POST') await resume.promise
    await route.fulfill({ response })
  })
  await page.route('https://player.test/', route => route.fulfill({ contentType: 'text/html',
    body: `<style>body{margin:0;background:#344454}video,iframe{position:absolute;inset:0;width:100%;height:100%;border:0}</style>
      <video muted autoplay></video><iframe title="Twitch" src="${origin}/overlay.html"></iframe>
      <button style="position:absolute;bottom:0;height:65px" onclick="this.textContent='Paused'">Pause</button>` }))
  await page.goto('https://player.test/')
  const video = page.frameLocator('iframe')
  const launcher = video.getByRole('button', { name: 'Открыть оверлей CTL' })
  async function openOverlay(offerVote = false) {
    if (offerVote) await launcher.getByText('Прогноз').waitFor()
    await video.locator('body').evaluate(() => document.fonts.ready)
    await launcher.hover()
    await video.locator('.ctl-launch:hover').waitFor()
    await launcher.click()
    await video.locator('.tracker').waitFor()
  }
  const safeArea = async () => {
    const { width, height } = page.viewportSize()
    const tracker = video.locator('.tracker')
    // The cross-origin frame receives its resize after the player does.
    const frame = page.frames().find(frame => frame.url().startsWith(origin))
    await frame.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [width, height])
    const box = await tracker.boundingBox()
    const measurement = JSON.stringify({ width, height, box })
    assert(box && box.y >= Math.max(90, height * .12) - 1 && box.x >= 0, measurement)
    assert(box.y + box.height <= height - 79 && box.x + box.width <= width - 79, measurement)
    assert(await tracker.evaluate(el => el.scrollWidth <= el.clientWidth + 1))
    assert(await video.locator('body').evaluate(body => {
      const blank = document.elementFromPoint(innerWidth - 100, innerHeight / 2)
      return getComputedStyle(body).backgroundColor === 'rgba(0, 0, 0, 0)' && !blank?.closest('.tracker, button')
    }))
  }
  await openOverlay(true)
  for (const [width, height] of [[640, 360], [854, 480], [1920, 1080], [2560, 1440], [1280, 720]]) {
    await page.setViewportSize({ width, height })
    await safeArea()
  }
  await page.getByText('Pause').click()
  await page.getByText('Paused').waitFor()
  await video.getByRole('button', { name: 'Свернуть оверлей' }).click()
  await launcher.waitFor()
  await page.setViewportSize({ width: 320, height: 180 })
  await launcher.waitFor({ state: 'hidden' })
  await page.setViewportSize({ width: 1280, height: 720 })
  await openOverlay()
  await video.getByLabel('Команда', { exact: true }).selectOption('Прилив')
  await video.getByRole('tab', { name: 'Путь команды' }).press('ArrowRight')
  await video.getByRole('searchbox').fill('ahri')
  await video.locator('.tracker-options button').press('Enter')
  const voting = page.waitForRequest(req => req.method() === 'POST' && req.url().endsWith('/api/extension'))
  await video.getByRole('button', { name: 'Выбрать · Ари' }).click()
  await voting
  await video.getByRole('button', { name: 'Свернуть оверлей' }).click()
  await openOverlay()
  await video.getByRole('button', { name: 'Отправляем…' }).waitFor()
  resume.resolve()
  await video.getByText('Ваш прогноз · Ари').waitFor()
  const frame = page.frames().find(frame => frame.url().startsWith(origin))
  await frame.evaluate(() => window.highlight(true))
  await video.locator('[data-highlight]').waitFor()
  await frame.evaluate(() => window.visibility(false))
  await video.locator('.ctl-overlay').waitFor({ state: 'detached' })
  const before = reads
  await page.waitForTimeout(2250)
  assert.equal(reads, before, 'Hidden extension must stop polling')
  await frame.evaluate(() => window.visibility(true))
  await video.getByText('Ваш прогноз · Ари').waitFor()
  disconnected = true
  await video.getByText('Нет связи с CTL.', { exact: false }).waitFor()
  assert(await video.getByText('Ваш прогноз · Ари').isVisible())
  disconnected = false
  await video.getByRole('alert').waitFor({ state: 'hidden' })
  await page.reload()
  await openOverlay()
  await video.getByRole('tab', { name: 'Прогноз' }).click()
  await video.getByText('Ваш прогноз · Ари').waitFor()
  assert.equal(await video.getByRole('searchbox').count(), 0)
  await video.getByRole('tab', { name: 'Путь команды' }).click()
  assert.equal(await video.locator('select').inputValue(), 'Прилив')
  await video.getByRole('tab', { name: 'Прогноз' }).click()
  await video.getByText('Ваш прогноз · Ари').waitFor()
  await panel(viewer, 'POST', ballot, 409)
  assert.equal((await panel()).poll.choice, 'Ahri')
  await act(side, 'lock', 'Ahri')
  assert(!(await panel()).result)
  now += 4000
  const next = await panel()
  assert.equal(next.result.total, 2)
  assert.equal(next.result.correct, 1)
  assert(!next.poll.choices.includes('Ahri'))
  await panel(viewer, 'POST', ballot, 409)
  await video.getByText('Угадали 50% · 1 из 2').waitFor()
  await safeArea()
  await page.keyboard.press('Escape')
  await launcher.waitFor()
  await openOverlay()
  await video.getByText('Угадали 50% · 1 из 2').waitFor()
  await act('judge', 'pause')
  await act('judge', 'undo')
  await act('judge', 'resume')
  now += 4000
  const reopened = await panel()
  assert.notEqual(reopened.poll.round, round)
  assert(!reopened.result && !reopened.poll.choice)
  await act(side, 'lock', null)
  now += 4000
  assert.equal((await panel()).result.champion, null)
  assert.equal((await panel()).result.total, undefined)
  auth = owner
  await page.goto(origin + '/config.html')
  await page.getByLabel('Матч 2 для прогнозов').check()
  await page.locator('[type="number"]').fill('0')
  await page.getByText('Сохранить').click()
  await page.getByText('Оверлей обновлён.').waitFor()
  assert.equal((await panel()).matches.find(item => item.focus).title, 'Финал')
  await panel(owner, 'PUT', { delay: 0, matches: [] })
  assert.deepEqual((await panel()).matches, [])
  assert.deepEqual(errors, [])
  console.log('Twitch overlay, safe areas, visibility and settings, keyboard tabs, isolated channels, delayed bans, votes, undo and skips passed')
} finally {
  await browser.close()
  await app.close()
  await new Promise(resolve => server.close(resolve))
  api.close()
}
