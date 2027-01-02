import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { createApi } from '../server/api.js'
import { openPlayerDraft } from '../server/player-draft.js'
import { draftRules, roles, turnTime } from '../src/player-draft.js'
import { chatRoom } from '../src/scrims.js'

const folder = mkdtempSync(join(tmpdir(), 'rift-player-draft-'))
const file = join(folder, 'test.sqlite')
let now = Date.parse('2027-01-03T06:00:00Z')
let identity
const options = {
  file, clientId: '123456789012345678', clock: () => now,
  request: async url => url.endsWith('/token') ? Response.json({ access_token: 'fixture' })
    : Response.json({ id: identity, username: 'test' }),
}
let api = createApi(options)
const db = new DatabaseSync(file)
process.env.LOCALAPPDATA = folder
const server = await createServer({
  plugins: [{ name: 'fixture', enforce: 'pre', configureServer(s) {
    s.middlewares.use((req, res, next) => api.handle(req, res, next))
  } }],
  server: { host: '127.0.0.1', port: 0, watch: null }, logLevel: 'error',
})
await server.listen()
const base = server.resolvedUrls.local[0]
const root = 'tournaments/rift-crown/'
const draft = root + 'player-draft'
const calendar = root + 'scrims'
const registration = root + 'registration'
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []
const user = seat => 'discord-' + seat
const sessions = new Map()
function call(path, cookie = '', data, method = data ? 'POST' : 'GET') {
  return fetch(base + 'api/' + path, { method, redirect: 'manual', body: JSON.stringify(data),
    headers: { Connection: 'close', Cookie: cookie, Origin: base.slice(0, -1), 'Content-Type': 'application/json' } })
    .catch(error => { throw new Error(method + ' ' + path + ' failed', { cause: error }) })
}
async function login(seat) {
  identity = user(seat)
  const start = await call('discord/login')
  const state = new URL(start.headers.get('location')).searchParams.get('state')
  const result = await call('discord/callback?code=ok&state=' + state, start.headers.get('set-cookie').split(';')[0])
  sessions.set(seat, result.headers.getSetCookie().find(s => s.startsWith('rc_session=')).split(';')[0])
}
async function request(path, seat, input, status = 200, method) {
  if (seat && !sessions.has(seat)) await login(seat)
  const result = await call(path, sessions.get(seat), input && { owner: user(seat), viewer: seat, ...input }, method)
  const body = await result.json()
  assert.equal(result.status, status, path + ' ' + JSON.stringify(input) + ' ' + body.error)
  return body
}
async function pageFor(seat, path, width = 1512) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, timezoneId: 'Europe/Moscow', reducedMotion: 'reduce' })
  page.on('pageerror', e => { errors.push(e.message); console.error(e.message) })
  page.setDefaultTimeout(9000)
  await page.route('https://**/*', route => route.abort())
  if (seat) await page.context().addCookies([{ name: 'rc_session', value: sessions.get(seat).split('=')[1], url: base + 'api/' }])
  await page.goto(base + path)
  return page
}
try {
  assert.equal((await request(draft)).waiting, true)
  const list = { tournament: 'rift-crown', captains: [], players: [] }
  const insert = db.prepare('INSERT INTO player_profiles(owner,riot_id,riot_ids,role) VALUES(?,?,?,?)')
  db.exec('BEGIN')
  for (let i = 0; i < 160; i++) {
    const seat = i < 32 ? 'c' + i : 'p' + (i - 32)
    const riotId = 'Игрок' + i + '#RU1'
    const role = roles[i % 5]
    insert.run(user(seat), riotId, JSON.stringify([riotId, 'Скрытый#RU2']), role)
    db.prepare('INSERT INTO tournament_players(id,tournament,owner) VALUES(?,?,?)').run(seat, list.tournament, user(seat))
    if (i) db.prepare('INSERT INTO draft_consent VALUES(?,?,?)').run(seat, riotId, role)
    const group = i < 32 ? list.captains : list.players
    group.push({ id: seat, rank: i % 2 ? 'Алмаз I' : 'Золото II' })
  }
  db.exec('COMMIT')
  assert.throws(() => openPlayerDraft(db, list), /согласие/)
  await request(registration, 'c0', { id: 'c0', role: roles[0], riotId: 'Чужой#RU1' }, 409)
  const captain = await pageFor('c0', root + 'register/')
  await captain.getByText('Подтвердить участие в драфте').click()
  await captain.getByText(/Участие в драфте подтверждено/).waitFor()
  assert.throws(() => openPlayerDraft(db, { ...list, players: list.players.map(() => list.players[0]) }), /повторяется/)
  assert.deepEqual(openPlayerDraft(db, list), [32, 32, 32, 32, 32])
  assert.throws(() => openPlayerDraft(db, list), /уже создан/)
  await request(registration, 'c0', { id: 'c0' }, 409, 'DELETE')
  const initial = await request(draft)
  assert.equal(initial.viewer, -1)
  assert.doesNotMatch(JSON.stringify(initial), /discord-|Скрытый/)
  assert.equal((await request(calendar, 'p0')).viewer, null)
  await request(draft, null, { action: 'start' }, 401)
  await request(draft, 'p0', { action: 'ready', ready: true }, 403)
  await request(draft, 'c0', { action: 'start', revision: 0 }, 409)
  const { captains, players } = initial.roster
  const rules = draftRules(captains, players)
  assert.equal(rules.total, 128)
  for (const c of captains.slice(1)) await request(draft, 'c' + c.id, { action: 'ready', ready: true })
  await captain.goto(base + root + 'draft/')
  await captain.getByText('Я готов', { exact: true }).click()
  await captain.getByText('Начать драфт').click()
  await captain.locator('.queue').waitFor()
  const spectator = await pageFor(null, root + 'draft/')
  await spectator.locator('.queue').waitFor()
  assert.equal(await spectator.locator('select').count(), 0)
  const first = await request(draft)
  await request(draft, 'c0', { action: 'redeal', revision: first.revision }, 409)
  now = first.state.ends - turnTime + 500
  await request(draft, 'c1', { action: 'redeal', revision: first.revision }, 409)
  const second = await request(draft, 'c0', { action: 'redeal', revision: first.revision })
  await request(draft, 'c0', { action: 'redeal', revision: second.revision }, 409)
  await request(draft, 'c0', { action: 'pick', player: 999, revision: second.revision }, 409)
  assert.ok(!('seed' in second.state))
  const card = players[second.state.cards[0]]
  const rival = await pageFor('c1', root + 'draft/')
  await rival.locator('.queue').waitFor()
  await spectator.reload()
  const byId = '.hand [data-player="' + card.id + '"]'
  await Promise.all([rival, spectator].map(page => page.locator(byId).waitFor()))
  await captain.locator(byId).press('Enter')
  await captain.getByText('Забрать: ' + card.name).click()
  await Promise.all([spectator, rival].map(page => page.getByText('Выбор 2 из 128').waitFor()))
  const after = await request(draft)
  assert.deepEqual(after.state.picks, [card.id])
  assert.equal((await request(calendar, 'p' + card.id)).viewer, 'p' + card.id)
  await request(draft, 'c0', { action: 'pick', player: card.id, revision: second.revision }, 409)
  const concurrent = { action: 'pick', player: after.state.cards[0], revision: after.revision }
  const simultaneous = await Promise.all(['c1', 'c1', 'c2'].map(seat =>
    call(draft, sessions.get(seat), { ...concurrent, owner: user(seat) })))
  assert.deepEqual(simultaneous.map(r => r.status).sort(), [200, 409, 409])
  const next = await request(draft)
  assert.deepEqual(next.state.picks, [card.id, concurrent.player])
  await rival.close()
  await spectator.close()
  await captain.close()
  api.close()
  sessions.clear()
  api = createApi(options)
  now = next.state.ends
  const timed = await request(draft)
  const best = next.state.cards.map(id => players[id]).sort((a, b) => a.strength - b.strength)[0]
  assert.deepEqual(timed.state.picks, [card.id, concurrent.player, best.id])
  now += 80 * 60000
  const done = await request(draft)
  assert.equal(new Set(done.state.picks).size, 128)
  const members = await request(calendar, 'c0')
  for (const team of members.teams) assert.equal(new Set(team.players.map(p => p.role)).size, 5)
  console.log('32 captains, 128 picks, spectator sync, restart and deadlines passed')

  const mobile = await pageFor('c0', root + 'team/', 390)
  const button = mobile.locator('.hours button[aria-label^="18:00"]')
  await button.press('Enter')
  await mobile.locator('.hours [aria-pressed=true]').waitFor()
  await mobile.reload()
  await mobile.locator('.hours [aria-pressed=true]').waitFor()
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await mobile.close()
  const slots = ['2027-01-04T19', '2027-01-04T20']
  const lot = { action: 'lot', slots, on: true }
  await request(calendar, 'c0', lot, 409)
  await request(calendar, 'p' + card.id, lot, 403)
  const hours = { action: 'hours', add: slots, remove: [] }
  await request(calendar, 'c0', { ...hours, viewer: 'c1' }, 409)
  await request(calendar, 'c0', { ...hours, add: ['2027-02-31T12'] }, 400)
  await request(calendar, 'c0', { ...hours, add: ['2027-03-13T10'] }, 400)
  for (const team of members.teams.slice(0, 3)) {
    for (const p of team.players) await request(calendar, p.id, hours)
  }
  await request(calendar, 'c0', lot)
  const accept = { action: 'accept', id: 'team-0:' + slots[0], slots }
  const results = await Promise.all(['c1', 'c2'].map(seat =>
    call(calendar, sessions.get(seat), { ...accept, viewer: seat, owner: user(seat) })))
  assert.deepEqual(results.map(r => r.status).sort(), [200, 409])
  const winner = results[0].ok ? 'c1' : 'c2'
  const other = results[0].ok ? 'c2' : 'c1'
  const { state } = await request(calendar, winner)
  assert.equal(state.bookings.length, 1)
  assert.equal(state.hours.c0, undefined)
  assert.ok(state.notes.length)
  const booking = state.bookings[0]
  const message = { action: 'message', room: chatRoom(booking), text: 'Тест лобби' }
  await request(calendar, 'c0', message)
  await request(calendar, other, message, 409)
  assert.equal((await request(calendar, winner)).state.chats[message.room].length, 1)
  assert.deepEqual((await request(calendar, other)).state.chats, {})
  const page = await pageFor(winner, root + 'scrims/')
  await page.locator('.mine').first().waitFor()
  assert.equal(await page.getByText('Смотреть как').count(), 0)
  await page.close()
  const cancel = { action: 'cancel', id: booking.id, acceptedAt: booking.acceptedAt }
  await request(calendar, other, cancel, 409)
  await request(calendar, winner, cancel)
  assert.deepEqual((await request(calendar, 'c0')).state.chats, {})
  await request(calendar, other, accept)
  now = Date.parse('2027-01-04T16:30:00Z')
  await request(calendar, 'c0', cancel, 409)
  now += 7200000
  const history = await pageFor(other, root + 'scrims/')
  await history.getByText('История скримов').waitFor()
  await history.close()
  assert.deepEqual(errors, [])
  console.log('Mobile calendar, private hours, concurrent bookings, notifications, chat and cancellation passed')
} finally {
  await browser.close()
  await server.close()
  db.close()
  api.close()
  rmSync(folder, { recursive: true, force: true })
}
