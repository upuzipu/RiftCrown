import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import {
  accept, averageRank, bookings, cancel, captain, commonHours, finished, home, initialState, isSearching, listing, multisearch,
  notesFor, nowSlot, readiness, refusal, restore, setSearching, slot, teamById, teams, toggleHours, viewers,
} from '../src/scrims.js'
import { history, match, rate } from '../src/matches.js'

// Monday, 4 January 2027, 12:00 in Moscow.
const time = new Date('2027-01-04T09:00:00Z')
const now = nowSlot(time.getTime())
assert.equal(now, '2027-01-04T12')
const hoursOf = (day, ...hours) => hours.map(hour => slot('2027-01-' + day, hour))
const foxes = teamById('foxes').players[0].id
const free = (state, viewer = captain) => listing(state, viewer, now).filter(item => item.status === 'free')

let state = initialState()
assert(readiness(state, now).ready)
assert.deepEqual(commonHours(state, now).slice(0, 3), hoursOf('04', 19, 20, 21))
const empty = { ...state, hours: { [captain]: [] } }
assert.deepEqual(readiness(empty, now).missing.map(item => item.id), [captain])
assert.equal(setSearching(empty, captain, true, now).searching, false)
assert.equal(setSearching(state, home.players[1].id, true, now).searching, false)
assert.deepEqual(toggleHours(empty, captain, [...hoursOf('04', 10, 19), slot('2027-03-13', 12)], true, now).hours[captain], hoursOf('04', 19))

// Free offers come first, running and booked ones follow.
const order = listing(state, captain, now).map(item => item.status)
assert.equal(order.lastIndexOf('free') + 1, order.indexOf('live'))
assert(order.indexOf('live') < order.indexOf('busy'))

const offer = free(state).find(item => item.team === 'foxes')
assert(accept(state, home.players[1].id, offer.id, now).error, 'only a captain accepts')
assert.match(refusal(empty, captain, offer, now), /календарь/)
const taken = accept(state, captain, offer.id, now)
assert.equal(taken.error, undefined)
state = taken.state
assert(accept(state, captain, offer.id, now).error, 'an offer is accepted once')
for (const viewer of [captain, home.players[3].id, foxes]) {
  const first = listing(state, viewer, now)[0]
  assert.equal(first.id, offer.id, 'pinned for both teams')
  assert(first.current && first.status === 'busy')
}
const titles = viewer => notesFor(state, viewer).map(item => item.title)
assert.deepEqual(titles(foxes), ['Противник найден', 'Скрим состоится'])
assert.deepEqual(titles(captain), ['Скрим состоится'])
assert.deepEqual(titles(home.players[4].id), ['Скрим состоится'])
assert.deepEqual(titles(teamById('anvil').players[0].id), [])
assert.match(notesFor(state, captain)[0].text, /Ночные лисы — Северный ветер, понедельник, 4 января, 19:00–22:00 МСК/)
assert(toggleHours(state, captain, offer.slots, false, now).hours[captain].includes(offer.slots[0]), 'booked hours stay')
assert.equal(cancel(state, home.players[1].id, offer.id, now), state)
assert(free(cancel(state, foxes, offer.id, now)).some(item => item.id === offer.id))

// The other direction: a rival accepts our own offer.
const posted = setSearching(initialState(), captain, true, now)
assert(isSearching(posted, now))
const ours = free(posted, foxes).find(item => item.team === home.id && item.shared.length)
const reply = accept(posted, foxes, ours.id, now).state
assert.deepEqual(notesFor(reply, captain).map(item => item.title), ['Противник найден', 'Скрим состоится'])

let full = state
for (const item of free(full).filter(item => !refusal(full, captain, item, now)).slice(0, 2)) full = accept(full, captain, item.id, now).state
assert.equal(full.bookings.length, 3)
assert(free(full).every(item => refusal(full, captain, item, now)), 'three scrims at most')
const hours = bookings(full, now).flatMap(item => [item.from, item.to].flatMap(team => item.slots.map(value => team + value)))
assert.equal(new Set(hours).size, hours.length, 'no team plays twice in one hour')
assert.deepEqual(restore({ hours: { north0: ['bad'] }, bookings: [{ team: 'none' }, null], notes: [{}] }), initialState())
assert.deepEqual(restore(JSON.parse(JSON.stringify(full))), full)
assert.equal(listing(initialState(), captain, '2027-03-13T00').length, 0)
assert.equal(averageRank(teamById('anvil')), 'Изумруд III')
assert(viewers.length === 10)
assert.equal(new URL(multisearch(teams[0])).searchParams.get('summoners').split(',').length, 5)
assert(multisearch(teams[0]).includes('%20%D0%9B%D0%B5%D1%81%23RU1'))

// A finished scrim leaves the list and appears in the match history.
const later = '2027-01-05T10'
assert.equal(finished(state, now).length, 0)
assert(!listing(state, captain, later).some(item => item.id === offer.id))
assert.equal(history(state, later).length, history(state, now).length + 1)
assert.equal(history(state, later)[0].sides[1].team.id, 'foxes')
for (const team of teams.slice(1)) for (let i = 0; i < 20; i++) {
  const { sides, win } = match({ id: team.id + i, opponent: team.id, date: '2027-01-04', type: 'Скрим' })
  assert.equal(sides[0].kills, sides[1].deaths)
  assert.equal(sides[1].kills, sides[0].deaths)
  assert.equal(sides[0].win, win)
  for (const side of sides) {
    assert(Math.abs(side.players.reduce((sum, player) => sum + player.share, 0) - 1) < 1e-9)
    for (const player of side.players) {
      assert(player.champion.id, player.champion.name)
      assert(player.assists <= side.kills - player.kills)
      assert(player.score >= 0 && player.score <= 100)
      assert(player.place >= 1 && player.place <= 10)
    }
  }
}

// The score out of 100. The first row is the example from the task.
const example = { role: 3, kda: 4.5, participation: 0.32, csPerMinute: 7.1, share: 0.25, visionPerMinute: 17 / 20.55 }
assert.deepEqual(rate(example).points.map(item => item.value + '/' + item.max), ['27/30', '11/25', '16/20', '12/15', '8/10'])
assert.equal(rate(example).score, 74)
const best = { role: 3, kda: 5, participation: 0.75, csPerMinute: 9, share: 0.32, visionPerMinute: 1 }
assert.equal(rate(best).score, 100)
assert.equal(rate({ ...best, kda: 12, visionPerMinute: 3 }).score, 100, 'points stop at the maximum')
assert.equal(rate({ ...best, role: 4, csPerMinute: 0, visionPerMinute: 2 }).score, 100, 'support is rated without farm')
assert.equal(rate({ ...best, role: 4, visionPerMinute: 1 }).score, 94, 'support needs two vision points a minute')

await mkdir('.local/scrims', { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, watch: null }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const context = await browser.newContext({ viewport: { width: 1512, height: 945 }, reducedMotion: 'reduce' })
  await context.route('https://ddragon.leagueoflegends.com/**', route => route.abort())
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await context.clock.setFixedTime(time)
  const site = server.resolvedUrls.local[0]
  const root = site + 'tournaments/rift-crown/'
  const shot = name => page.screenshot({ path: '.local/scrims/' + name + '.png', fullPage: true })
  const fits = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow')

  // Calendar and search.
  await page.goto(root + 'team')
  const search = page.getByRole('button', { name: 'Искать скримы' })
  assert(await search.isEnabled())
  assert.equal(await page.getByText('13 марта начинается турнир').count(), 0)
  const hour = page.getByRole('button', { name: '19:00, остальные свободны' })
  await hour.press('Enter')
  assert.equal(await hour.getAttribute('aria-pressed'), 'false')
  await hour.press('Enter')
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'Следующий месяц' }).click()
  assert(await page.getByRole('button', { name: /13 марта, старт турнира/ }).isDisabled())
  await shot('team')
  await page.getByLabel('Смотреть как').selectOption(home.players[1].id)
  assert.equal(await search.count(), 0)
  await page.getByLabel('Смотреть как').selectOption(captain)
  await search.click()
  await page.getByRole('link', { name: 'Открыть список' }).click()
  await page.getByText('Ваш оффер').first().waitFor()

  // Three sections, each with its own cards.
  const outline = () => page.locator('.offers').evaluate(grid => [...grid.children].reduce((result, item) => {
    if (item.matches('h2')) result.push([item.textContent])
    else if (item.matches('.offer')) result.at(-1).push(item.querySelector('.badge').textContent)
    return result
  }, []))
  const before = await outline()
  assert.deepEqual(before.map(item => item[0]), ['Мои скримы', 'Свободные офферы', 'Занятые'])
  assert(before[1].slice(1).every(label => label === 'Свободно'))
  assert(before[2].slice(1).every(label => ['Идёт', 'Занято'].includes(label)))

  // A second tab acts as the rival captain and accepts our offer.
  const rival = await context.newPage()
  await rival.goto(root + 'scrims')
  await rival.getByLabel('Смотреть как').selectOption(foxes)
  const card = page.locator('.offer').first()
  await rival.getByRole('button', { name: /Принять скрим: Северный ветер, пн, 4 января/ }).click()
  await rival.locator('.offer').first().getByText('Текущий').waitFor()
  await rival.locator('.toast', { hasText: 'Скрим состоится' }).waitFor()
  assert.equal(await rival.locator('.toast', { hasText: 'Противник найден' }).count(), 0)
  await page.bringToFront()
  await page.locator('.toast', { hasText: 'Противник найден' }).waitFor()
  await page.locator('.toast', { hasText: 'Скрим состоится' }).waitFor()
  await card.getByText('Занято').waitFor()
  await card.getByText('Текущий').waitFor()
  await rival.close()
  assert.equal((await outline())[0][1], 'Занято', 'the accepted scrim moves to own scrims')
  await shot('scrims')

  // Pointing at a card shows the metal rim and the dent, and the card is not rotated.
  await card.hover()
  for (const part of ['.rim', '.offer-dent']) await page.waitForFunction(name => getComputedStyle(document.querySelector('.offer ' + name)).opacity === '1', part)
  assert.equal(await card.evaluate(element => getComputedStyle(element).transform), 'none')

  // The pinned card opens team details with the scrim and its cancel button.
  const opener = card.getByRole('button', { name: 'Ночные лисы' })
  await opener.click()
  const dialog = page.getByRole('dialog')
  await dialog.getByText('Ваш текущий скрим').waitFor()
  assert.equal(await dialog.locator('.players > li').count(), 5)
  assert.match(await dialog.getByRole('link').getAttribute('href'), /^https:\/\/op\.gg\/ru\/lol\/multisearch\/ru\?summoners=/)
  await page.keyboard.press('Escape')
  assert(await opener.evaluate(element => element === document.activeElement))

  const bell = page.locator('.bell-button')
  assert.equal(await bell.getAttribute('aria-label'), 'Уведомления, непрочитанных: 2')
  await bell.click()
  assert.equal(await page.locator('.bell-panel li').count(), 2)
  await page.keyboard.press('Escape')
  assert.equal(await bell.getAttribute('aria-label'), 'Уведомления')
  assert(await bell.evaluate(element => element === document.activeElement))
  await page.setViewportSize({ width: 390, height: 844 })
  await fits()
  await shot('scrims-mobile')
  await page.goto(root + 'team/')
  await fits()
  for (const path of ['', 'account/?demo', 'tournaments/rift-crown/']) {
    await page.goto(site + path)
    await bell.waitFor()
    assert.equal(await page.locator('.toast').count(), 0, 'a toast is shown once')
  }

  // Next day the scrim is in the account history.
  await context.clock.setFixedTime(new Date('2027-01-05T07:00:00Z'))
  await page.goto(site + 'account/?demo')
  const row = page.locator('.match').first()
  await row.waitFor()
  assert.equal(await page.locator('.match').count(), 5)
  await page.getByRole('button', { name: 'Все игры (11)' }).click()
  assert.equal(await page.locator('.match').count(), 11)
  assert.match(await row.innerText(), /4 янв\., 19:00/)
  const toggle = row.getByRole('button')
  await toggle.press('Enter')
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
  assert.match(await row.locator('.details').innerText(), /Ночные лисы[\s\S]*KDA \d+\/30[\s\S]*Обзор \d+\/10/)
  assert.equal(await row.locator('.score strong').innerText(), await row.locator('arc-progress').evaluate(bar => String(bar.value)))
  assert.equal(await page.locator('.score-chart .recharts-bar-rectangle path').count(), 11)
  await page.getByRole('button', { name: 'Как считаем оценку' }).click()
  await page.getByRole('dialog').getByText(/Для поддержки фарм не учитываем/).waitFor()
  await page.keyboard.press('Escape')
  await fits()
  await page.setViewportSize({ width: 1512, height: 945 })
  await shot('history')

  await context.clock.setFixedTime(new Date('2027-03-13T09:00:00Z'))
  await page.goto(root + 'scrims/')
  await page.getByText('Сейчас никто не ищет скрим').waitFor()
  await page.goto(root + 'team/')
  await page.getByText(/Турнир начался/).waitFor()
  assert.deepEqual(errors, [])
  console.log('Scrims: calendar, offers, both captains, notifications, pinned card, history and mobile passed')
} finally {
  await browser.close()
  await server.close()
}
