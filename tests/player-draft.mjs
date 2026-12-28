import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import {
  canRedeal, captainAt, captains, finished, hand, initialState, pause, pick, players, redeal, restore, roles, running, shuffleTime, shuffling, skipTo, start, step,
  takenBy, team, timeLeft, turnTime,
} from '../src/player-draft.js'

const begin = 1_800_000_000_000
// The first captain chooses after the shuffle.
const now = begin + shuffleTime
assert.equal(captains.length, 8)
assert.equal(players.length, 32)
assert.equal(new Set(players.map(item => item.riotId)).size, 32)
assert(players.every(item => item.champions.every(champion => champion.id)))
assert.deepEqual([0, 7, 8, 15, 16, 31].map(turn => captainAt(turn).id), [0, 7, 7, 0, 0, 0], 'the queue is a snake')
assert.equal(captainAt(32), undefined)

let state = start(initialState(), begin)
assert(shuffling(state, now - 1) && !shuffling(state, now))
assert.equal(timeLeft(state, begin), turnTime, 'the shuffle takes no time from the captain')
assert.equal(pick(state, 0, 0, hand(state)[0].id, now - 1), state, 'nobody chooses during the shuffle')
assert.equal(step(state, 1, now), state)
const [first] = hand(state)
assert.equal(hand(state).length, 5)
assert.equal(new Set(hand(state).map(item => item.role)).size, 4, 'every missing role is dealt')
assert.equal(pick(state, 1, 0, first.id, now), state, 'only the captain on turn chooses')
assert.equal(pick(state, 0, 1, first.id, now), state, 'an answer for another turn is ignored')
assert.equal(pick(state, 0, 0, players.find(item => !hand(state).includes(item)).id, now), state, 'only a dealt card can be taken')
assert.equal(pick(state, 0, 0, first.id, now + turnTime), state, 'the time is over')
const again = redeal(state, 0, 0)
assert(hand(again).every(item => !hand(state).includes(item)))
assert.equal(redeal(again, 0, 0), again, 'one redeal a turn')
assert.equal(redeal(state, 1, 0), state)

const stopped = pause(state, now + 10000)
assert.equal(timeLeft(stopped, now + 99999), 20000)
assert.equal(pick(stopped, 0, 0, first.id, now), stopped)
assert.equal(step(stopped, 1, now + 99999), stopped)
assert.equal(timeLeft(start(stopped, now + 99999), now + 99999), 20000)

const picked = pick(state, 0, 0, first.id, now)
assert.equal(team(picked.picks, captains[0])[first.role], players[first.id])
assert.equal(takenBy(picked.picks, first.id), captains[0])
assert.equal(takenBy(state.picks, first.id), undefined)
assert.equal(pick(picked, 0, 0, first.id, now), picked, 'the second tab is too late')
assert.equal(step(picked, 0, now + 500), picked)
assert.equal(step(picked, 0, now + 3100).picks.length, 2, 'the demo plays for a rival')
assert.equal(step({ ...picked, bots: false }, 0, now + 3100).picks.length, 1)
assert.equal(step(state, 0, now + 29999), state)
const late = step(state, 0, now + turnTime)
assert.equal(players[late.picks[0]].strength, Math.min(...hand(state).map(item => item.strength)), 'the strongest card goes to a late captain')

// Many drafts end with complete teams, whatever the captains take.
for (let seed = 1; seed <= 40; seed++) {
  let time = begin
  let draft = start(initialState(seed), time)
  while (!finished(draft)) {
    const turn = draft.picks.length
    const captain = captainAt(turn)
    if ((seed + turn) % 3 === 0 && canRedeal(draft)) draft = redeal(draft, captain.id, turn)
    assert.equal(shuffling(draft, time), turn % 8 === 0, 'the deck is shuffled once a round')
    time += shuffleTime
    const cards = hand(draft)
    assert(cards.length, 'there is always a card')
    draft = pick(draft, captain.id, turn, cards[(seed + turn) % cards.length].id, time)
    assert.equal(draft.picks.length, turn + 1)
  }
  assert(!running(draft))
  assert.equal(new Set(draft.picks).size, 32)
  for (const captain of captains) assert(team(draft.picks, captain).every((player, role) => role === captain.role ? !player : player.role === role))
  assert.deepEqual(restore(JSON.parse(JSON.stringify(draft))), draft)
}
assert.deepEqual(restore(null), initialState())
assert.deepEqual(restore({ seed: 1, picks: [first.id, first.id] }), initialState())
assert.deepEqual(restore({ seed: 1, picks: [999] }), initialState())
assert.deepEqual(restore(JSON.parse(JSON.stringify(again))), again)
assert.equal(captainAt(skipTo(state, 5, now).picks.length).id, 5)

await mkdir('.local/player-draft', { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, watch: null }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const context = await browser.newContext({ viewport: { width: 1512, height: 945 }, reducedMotion: 'reduce' })
  await context.route('https://ddragon.leagueoflegends.com/**', route => route.abort())
  const page = await context.newPage()
  const errors = []
  const url = server.resolvedUrls.local[0] + 'tournaments/rift-crown/draft'
  const open = async target => {
    target.setDefaultTimeout(10000)
    target.on('pageerror', error => errors.push(error.message))
    await target.goto(url)
    await target.locator('.bench').waitFor()
  }
  const button = (target, name) => target.getByRole('button', { name })
  const active = target => target.locator('.bench [aria-current="step"]').getAttribute('data-captain')
  const shot = name => page.screenshot({ path: '.local/player-draft/' + name + '.png', fullPage: true })
  const fits = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow')
  await open(page)
  assert.equal(await page.locator('.bench li').count(), 8)
  await shot('waiting')

  // Captains play in two tabs, a spectator watches in the third one.
  await page.getByLabel('Соперники выбирают сами').uncheck()
  const rival = await context.newPage()
  await open(rival)
  await rival.getByLabel('Смотреть как').selectOption('1')
  const guest = await context.newPage()
  await open(guest)
  await guest.getByLabel('Смотреть как').selectOption('-1')
  await button(page, 'Начать драфт').press('Enter')
  await page.getByText('Перемешиваем колоду').waitFor()
  const cards = page.locator('.player-card')
  await page.locator('.player-card:enabled').first().waitFor()
  const labels = target => target.locator('.player-card').evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label')))
  assert.equal((await labels(page)).length, 5)
  // A background tab finishes its animation later.
  for (const target of [rival, guest]) await target.locator('.player-card').first().waitFor()
  assert.deepEqual(await labels(rival), await labels(page), 'everyone sees the same cards')
  for (const target of [rival, guest]) assert.equal(await target.locator('.player-card:enabled').count(), 0)
  const before = await labels(page)
  await page.bringToFront()
  await button(page, 'Пересдать карты').press('Enter')
  assert(await button(page, 'Уже пересдали').isDisabled())
  await page.locator('.player-card').first().and(page.locator(`:not([aria-label="${before[0]}"])`)).waitFor()
  const dealt = await labels(page)
  await page.reload()
  await cards.first().waitFor()
  assert.deepEqual(await labels(page), dealt, 'the hand survives a reload')
  await cards.nth(1).press('Enter')
  assert.equal(await cards.nth(1).getAttribute('aria-pressed'), 'true')
  // The other cards turn face down, and any of them brings the hand back.
  const turned = () => page.locator('.player-card').evaluateAll(nodes => nodes.map(node => new DOMMatrix(getComputedStyle(node).transform).m11 < 0))
  const settle = async expected => {
    for (let i = 0; i < 40 && String(await turned()) !== String(expected); i++) await page.waitForTimeout(50)
    assert.deepEqual(await turned(), expected)
  }
  await settle([true, false, true, true, true])
  await cards.nth(3).click()
  await settle([false, false, false, false, false])
  assert.deepEqual(await labels(page), dealt)
  await cards.nth(1).press('Enter')
  await button(page, 'Выбрать другую').press('Enter')
  await settle([false, false, false, false, false])
  await cards.nth(1).press('Enter')
  await settle([true, false, true, true, true])
  const name = dealt[1].split(',')[0]
  await shot('turn')
  await button(page, 'Забрать: ' + name).press('Enter')
  await rival.getByText('Ваш ход: выберите карту').waitFor()
  assert.equal(await active(page), '1')
  await guest.locator('.queue', { hasText: 'Последние выборы' }).getByText(name).waitFor()
  await rival.locator('.player-card:enabled').first().click()
  await button(rival, /^Забрать/).click()
  await page.waitForFunction(() => document.querySelector('.bench [aria-current]').dataset.captain === '2')
  await button(guest, 'Пауза').click()
  await button(page, 'Продолжить').waitFor()
  await rival.close()

  // A captain's card shows the players of the team.
  await page.getByRole('button', { name: /^Вега, это вы/ }).press('Enter')
  const captain = page.getByRole('dialog', { name: 'Вега' })
  await captain.getByText(name, { exact: true }).waitFor()
  assert.equal(await captain.getByText('Ещё не выбран').count(), 3)
  await shot('captain')
  await page.keyboard.press('Escape')
  await captain.waitFor({ state: 'hidden' })
  await page.getByRole('button', { name: /^Гром,/ }).click()
  assert.equal(await page.getByRole('dialog', { name: 'Гром' }).getByText('Ещё не выбран').count(), 4)
  await page.getByRole('dialog').getByRole('button', { name: 'Закрыть' }).click()

  // The deck shows every player. A taken one is marked with the captain.
  const pile = button(page, 'Посмотреть игроков в колоде')
  await page.mouse.move(0, 0)
  await pile.press('Enter')
  const deck = page.getByRole('dialog', { name: 'Колода игроков' })
  await deck.waitFor()
  assert.equal(await deck.getByRole('radio').count(), 32)
  assert.equal(await deck.locator('[data-taken]').count(), 2)
  await deck.getByRole('radio', { name: new RegExp('^' + name + ',.*капитан Вега') }).press('Space')
  await deck.getByText('В команде капитана Вега').waitFor()
  await page.keyboard.press('ArrowRight')
  assert(!(await deck.locator('h3').textContent()).startsWith(name + '#'))
  await shot('deck')
  await page.setViewportSize({ width: 390, height: 844 })
  assert(await deck.evaluate(node => node.scrollWidth <= node.clientWidth), 'the deck fits a phone')
  await page.setViewportSize({ width: 1512, height: 945 })
  await deck.getByRole('searchbox').fill('ВОл')
  const named = players.filter(item => item.name.toLowerCase().includes('вол'))
  assert.equal(await deck.getByRole('radio').count(), named.length)
  await deck.getByLabel('Роль', { exact: true }).selectOption('1')
  const found = named.filter(item => item.role === 1).length
  assert.equal(await deck.getByRole('radio').count(), found)
  await deck.getByRole('searchbox').fill('нет такого')
  await deck.getByText('Никого не нашли').waitFor()
  await page.keyboard.press('Escape')
  await deck.waitFor({ state: 'hidden' })
  await page.waitForFunction(() => document.activeElement.matches('.ld-trigger'))

  // A new round closes the open deck and shuffles it.
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  let late = start(initialState(7), begin)
  while (late.picks.length < 7) late = pick(late, late.picks.length, late.picks.length, hand(late)[0].id, late.ends - 1)
  await guest.evaluate(value => localStorage.setItem('rift-crown:player-draft', JSON.stringify({ ...value, bots: false, ends: Date.now() + 3000 })), late)
  await page.waitForFunction(() => document.querySelector('.bench [aria-current]').dataset.captain === '7')
  await pile.click()
  await deck.waitFor()
  await page.locator('.ld-root.is-running').waitFor()
  await deck.waitFor({ state: 'hidden' })
  await page.locator('.round-news', { hasText: 'Круг 2' }).waitFor()
  assert(await pile.isDisabled(), 'the deck stays closed during the shuffle')
  await cards.first().waitFor()
  assert.equal(await pile.getAttribute('aria-label'), 'Посмотреть игроков в колоде. В пуле: 24.')
  await page.emulateMedia({ reducedMotion: 'reduce' })

  // The rest of the draft is played by the demo.
  await button(page, 'До моего хода').click()
  assert.equal(await active(page), '0')
  await page.setViewportSize({ width: 390, height: 844 })
  await fits()
  await shot('phone')
  await page.setViewportSize({ width: 820, height: 1100 })
  await fits()
  await button(guest, 'До конца').click()
  await page.getByRole('heading', { name: 'Составы собраны' }).waitFor()
  assert.equal(await page.locator('.teams > li').count(), 8)
  assert.equal(await page.locator('.teams dd').count(), 8 * roles.length)
  assert.equal(await page.locator('.teams dd', { hasText: '—' }).count(), 0)
  await fits()
  await page.setViewportSize({ width: 1512, height: 945 })
  await shot('teams')
  await button(page, 'Сначала').click()
  await button(page, 'Начать драфт').waitFor()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
console.log('Player draft: rules, snake, redeal, timeout, two captains, a spectator, reload and complete teams passed.')
