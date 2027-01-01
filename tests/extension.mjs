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

  // Exercise the standalone Twitch build. Only the Twitch SDK and its JWT come from the fixture.
  const page = await browser.newPage({ viewport: { width: 320, height: 500 } })
  const errors = []
  page.setDefaultTimeout(7500)
  page.on('pageerror', error => errors.push(error.message))
  let auth = viewer
  let disconnected = false
  await page.route('https://extension-files.twitch.tv/**', route => route.fulfill({ contentType: 'text/javascript',
    body: 'window.Twitch={ext:{onAuthorized:cb=>cb({token:' + JSON.stringify(auth) + '})}}' }))
  await page.route('https://ddragon.leagueoflegends.com/**', route => route.abort())
  await page.route('**/api/extension*', async route => {
    if (disconnected) return route.abort()
    const req = route.request()
    const response = await route.fetch({ url: base + '/api/extension' + new URL(req.url()).search, headers: { ...req.headers(), origin } })
    await route.fulfill({ response })
  })
  const url = app.resolvedUrls.local[0]
  await page.goto(url + 'panel.html')
  await page.getByLabel('Команда', { exact: true }).selectOption('Прилив')
  await page.getByRole('tab', { name: 'Путь команды' }).press('ArrowRight')
  await page.getByRole('searchbox').fill('ahri')
  await page.locator('.tracker-options button').press('Enter')
  await page.getByRole('button', { name: 'Выбрать · Ари' }).click()
  await page.getByText('Ваш прогноз · Ари').waitFor()
  disconnected = true
  await page.getByText('Нет связи с CTL.', { exact: false }).waitFor()
  assert(await page.getByText('Ваш прогноз · Ари').isVisible())
  disconnected = false
  await page.getByRole('alert').waitFor({ state: 'hidden' })
  await page.reload()
  await page.getByRole('tab', { name: 'Прогноз' }).click()
  await page.getByText('Ваш прогноз · Ари').waitFor()
  await page.getByRole('tab', { name: 'Путь команды' }).click()
  assert.equal(await page.locator('select').inputValue(), 'Прилив')
  await page.getByRole('tab', { name: 'Прогноз' }).click()
  await page.getByText('Ваш прогноз · Ари').waitFor()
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
  await page.getByText('Угадали 50% · 1 из 2').waitFor()
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= 320))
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
  await page.goto(url + 'config.html')
  await page.getByLabel('Матч 2 для прогнозов').check()
  await page.locator('[type="number"]').fill('0')
  await page.getByText('Сохранить').click()
  await page.getByText('Панель обновлена.').waitFor()
  assert.equal((await panel()).matches.find(item => item.focus).title, 'Финал')
  await panel(owner, 'PUT', { delay: 0, matches: [] })
  assert.deepEqual((await panel()).matches, [])
  assert.deepEqual(errors, [])
  console.log('Twitch panel and settings, keyboard tabs, isolated channels, delayed bans, votes, undo and skips passed')
} finally {
  await browser.close()
  await app.close()
  await new Promise(resolve => server.close(resolve))
  api.close()
}
