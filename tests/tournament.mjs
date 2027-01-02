import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { initialState as newDraft, skipTo } from '../src/player-draft.js'
import { tournamentGame } from '../src/matches.js'
import { create, formats, initialState, pathOf, restore, series, standings, statusOf, tournament } from '../src/tournament.js'

const counts = { single: [8, 16], double: [14, 30], swiss: [14, 41], round: [28, 120], groups: [16, 32] }
for (const format of Object.keys(formats)) for (const [index, size] of [8, 16].entries()) for (let seed = 1; seed <= 12; seed++) {
  const state = { ...initialState(), format, size, seed }
  const total = tournament(state).count
  assert.equal(total, counts[format][index])
  for (let played = 0; played <= total; played++) {
    const event = tournament({ ...state, played })
    assert.equal(event.matches.filter(match => match.winner !== undefined).length, played, 'every next match has both teams')
    assert.equal(event.champion !== undefined, played === total)
  }
  const event = tournament({ ...state, played: total })
  for (const match of event.matches) {
    assert.notEqual(match.teams[0], match.teams[1])
    assert.equal(Math.max(...match.score), (match.bo + 1) / 2)
    assert.equal(match.games.length, match.score[0] + match.score[1])
    match.games.slice(1).forEach((game, i) => assert.notEqual(game.blue, match.games[i].blue, 'the sides change'))
  }
  assert.equal(event.teams.filter(team => statusOf(event, team.id) === 'Чемпион').length, 1)
  // One team plays one match at a time.
  const times = event.matches.flatMap(match => match.teams.map(team => match.date + team))
  assert.equal(new Set(times).size, times.length)
  const losses = team => pathOf(event.matches, team).filter(match => match.teams[match.winner] !== team && match.stage !== 'third').length
  if (format === 'double') for (const { id } of event.teams) {
    // There is one grand final, so its loser may come from the upper bracket with a single defeat.
    if (event.matches.at(-1).teams.includes(id)) assert(losses(id) <= (id === event.champion ? 1 : 2))
    else assert.equal(losses(id), 2)
  }
  if (format === 'round') assert.equal(new Set(event.matches.map(match => String([...match.teams].sort()))).size, total)
  if (format === 'swiss') {
    const [swiss] = event.stages
    assert.equal(swiss.through.length, size / 2)
    assert.equal(swiss.out.length, size / 2)
    const pairs = event.matches.filter(match => match.stage === 'swiss').map(match => String([...match.teams].sort()))
    assert(new Set(pairs).size >= pairs.length - 1)
  }
}
// A meeting decides between two teams with the same record.
assert.deepEqual(standings([1, 2], [{ teams: [1, 2], winner: 1, score: [0, 1] }, { teams: [2, 3], winner: 1, score: [0, 1] }, { teams: [1, 3], winner: 0, score: [1, 0] }]).map(row => row.id), [2, 1])

const { picks } = skipTo(newDraft(), -1, 0)
const created = create({ ...initialState(), format: 'swiss', size: 16 }, picks)
assert.deepEqual([created.format, created.size, created.played, created.picks], ['swiss', 8, 0, picks])
assert.deepEqual(restore(JSON.parse(JSON.stringify(created))), created)
assert.equal(create(initialState(), picks.slice(1)).picks, null, 'an unfinished draft makes no bracket')
assert.deepEqual(restore({ format: 'constructor', size: 3, bo: { final: 2 }, played: -1, picks: [1] }), initialState())
assert.deepEqual(restore({ draft: { mode: 'toString', seconds: 7, banned: 'Ari' } }), initialState())
assert.deepEqual(restore({ draft: { mode: 'ironman', seconds: 45, banned: ['Ari', 1] } }).draft, { mode: 'ironman', seconds: 45, banned: ['Ari'] })
assert(Object.values(initialState().bo).every(count => series.includes(count)))
const { teams } = tournament({ ...initialState(), size: 16 })
assert.equal(new Set(teams.flatMap(team => team.players.map(player => player.riotId))).size, 80)
for (let i = 0; i < 40; i++) {
  const game = tournamentGame({ id: 'game' + i, teams: [teams[i % 16], teams[(i + 5) % 16]], winner: i % 2 })
  assert.deepEqual(game.sides.map(side => side.team.color), ['blue', 'red'])
  assert(game.sides[i % 2].win && !game.sides[1 - i % 2].win)
  assert.equal(game.sides[0].kills, game.sides[1].deaths)
  assert.equal(new Set(game.sides.flatMap(side => [...side.bans, ...side.players.map(player => player.champion)]).map(item => item.id)).size, 20)
}

const server = await createServer({ mode: 'test', server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const context = await browser.newContext({ viewport: { width: 1512, height: 945 }, reducedMotion: 'reduce' })
  await context.route('**/ddragon.leagueoflegends.com/**', route => route.abort())
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => message.type() === 'error' && !message.text().includes('net::ERR_FAILED') && errors.push(message.text()))
  const root = `http://127.0.0.1:${server.httpServer.address().port}/tournaments/rift-crown/`
  const button = name => page.getByRole('button', { name, exact: true })
  const fits = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  const shots = process.env.SHOTS
  if (shots) await mkdir(shots, { recursive: true })
  const shot = async name => { if (shots) await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true }) }

  await page.goto(root + 'bracket')
  await page.locator('canvas.gradient-waves').waitFor()
  await page.locator('.match-card').first().waitFor()
  await page.locator('.demo-bar select').selectOption('16')
  for (const { name } of Object.values(formats)) {
    await button(name).click()
    assert.equal(await page.locator('.team-list li').count(), 16)
    assert((await page.locator('.match-head b').allTextContents()).every(text => /^BO[135]$/.test(text)))
    await fits()
    await shot(name)
  }
  await button('Double Elimination').click()
  await button('До конца').click()
  const first = page.locator('.match-side button').first()
  const name = (await first.textContent()).trim()
  await first.hover()
  const lit = await page.locator('.match-card[data-path]').count()
  assert(lit >= 2)
  assert.equal(await page.locator('.match-side[data-active]').count(), lit)
  assert(await page.locator('.path-line').count() >= 1)
  await page.mouse.move(2, 2)
  assert.equal(await page.locator('.match-card[data-path]').count(), 0)
  await first.focus()
  assert.equal(await page.locator('.match-card[data-path]').count(), lit, 'the path is visible from the keyboard')
  await page.keyboard.press('Enter')
  const panel = page.getByRole('dialog', { name })
  assert.equal(await panel.locator('.team-path li').count(), lit)
  assert.equal(await panel.locator('.roster li').count(), 5)
  const search = new URL(await panel.getByRole('link', { name: /OP\.GG/ }).getAttribute('href'))
  assert.equal(search.hostname, 'op.gg')
  assert.equal(search.searchParams.get('summoners').split(',').length, 5)
  await page.keyboard.press('Escape')
  await panel.waitFor({ state: 'detached' })
  assert(await first.evaluate(node => node === document.activeElement))

  await page.locator('.match-head').first().click()
  await page.getByRole('tab', { name: 'Карта 2' }).click()
  assert.equal(await page.locator('.game-stats .lane-player').count(), 10)
  assert.equal(await page.locator('.picks li').count(), 10)
  assert.equal(await page.locator('.bans li').count(), 10)
  assert.equal(await page.locator('.members .roster li').count(), 10)
  assert((await page.locator('.sides li').count()) >= 2)
  for (const width of [820, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await fits()
    await page.goto(root + 'bracket/')
    await page.locator('.match-card').first().waitFor()
    await fits()
    await page.locator('.match-head').first().click()
    await page.locator('.versus-board').waitFor()
  }
  await page.setViewportSize({ width: 1512, height: 945 })
  await page.goto(root + 'match/?id=none')
  await page.getByText('Матч не найден').waitFor()

  // The organizer sets the tournament up and turns the finished draft into a bracket.
  await page.goto(root + 'draft/')
  await page.getByLabel('Смотреть как').selectOption('Организатор')
  await button('Настройки турнира').click()
  await page.getByRole('radio', { name: /^Single Elimination/ }).check()
  await page.getByRole('group', { name: 'Финал', exact: true }).getByRole('radio', { name: 'BO3' }).check()
  await button('Готово').click()
  await button('Начать драфт').press('Enter')
  assert.equal(await button('Сформировать сетку').count(), 0)
  await button('До конца').click()
  await button('Сформировать сетку').click()
  await page.waitForURL('**/bracket/')
  await page.locator('.match-card').first().waitFor()
  assert.equal(await page.locator('.match-card').count(), 8)
  assert.equal(await page.locator('.match-card .match-side button').count(), 8)
  assert.equal(await page.locator('[data-stage="final"] .match-head b').textContent(), 'BO3')
  await page.goto(root + 'draft/')
  await page.waitForURL('**/bracket/')
  await button('Сыграть матч').click()
  assert.equal(await page.locator('.match-side[data-result="win"]').count(), 1)
  await page.locator('.match-card[data-next] .match-head').click()
  // The match opens its own champion draft and offers a room on the server.
  assert(new URL(await page.getByRole('link', { name: 'Открыть драфт' }).getAttribute('href'), root).searchParams.get('id'))
  const room = page.getByRole('link', { name: 'Создать комнату для капитанов' })
  assert.equal(new URL(await room.getAttribute('href'), root).searchParams.get('bestOf'), '3')
  await room.click()
  await page.getByLabel('Первая команда', { exact: true }).waitFor()
  assert.notEqual(await page.getByLabel('Первая команда', { exact: true }).inputValue(), '')
  await page.goto(root + 'bracket/')
  await button('Вернуться к драфту').click()
  await button('Сформировать сетку').waitFor()

  // The same with motion: the stage comes in, results follow one another and the panel leaves softly.
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await button('Сформировать сетку').click()
  await page.waitForURL('**/bracket/')
  await page.locator('.stage[data-seen]').waitFor()
  const card = page.locator('.match-card').first()
  assert(await card.evaluate(node => node.getAnimations().some(item => item.animationName === 'card-in')))
  await button('До конца').click()
  await page.locator('.champion[data-won]').waitFor()
  // Everything ends in its usual place.
  await page.waitForFunction(() => document.getAnimations().every(item => item.playState !== 'running'))
  assert.equal(await card.evaluate(node => getComputedStyle(node).opacity + getComputedStyle(node).transform), '1none')
  await page.locator('.match-side[data-result="win"] button').first().click()
  await page.locator('.team-panel').waitFor()
  await page.keyboard.press('Escape')
  await page.locator('.team-panel[data-closing]').waitFor()
  await page.locator('.team-panel').waitFor({ state: 'detached' })
  // The background moves, takes the colours of the theme and stands still without motion.
  const theme = id => page.evaluate(id => {
    localStorage.setItem('rift-crown:theme', id)
    window.dispatchEvent(new StorageEvent('storage', { key: 'rift-crown:theme', newValue: id }))
  }, id)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(100)
  await theme('crown')
  const warm = await page.locator('canvas.gradient-waves').screenshot()
  await page.waitForTimeout(300)
  assert(warm.equals(await page.locator('canvas.gradient-waves').screenshot()), 'the still background')
  await theme('aqua')
  assert(!warm.equals(await page.locator('canvas.gradient-waves').screenshot()), 'the colours of the theme')
  await theme('crown')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForTimeout(500)
  assert(!warm.equals(await page.locator('canvas.gradient-waves').screenshot()), 'the moving background')
  await page.locator('.match-head').first().click()
  await page.getByRole('tab', { name: 'Карта 2' }).click()
  assert.equal(await page.locator('.versus-score strong').getAttribute('aria-label').then(text => /^Счёт \d:\d$/.test(text)), true)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
console.log('Tournament: five formats, paths, teams, matches, the draft and the organizer passed.')
