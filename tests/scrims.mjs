import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import {
  book, bookings, cancel, captain, commonHours, freeHours, home, initialState, isSearching, listing,
  multisearch, nowSlot, ranges, readiness, restore, setSearching, slot, teams, toggleHours,
} from '../src/scrims.js'

// Monday, 4 January 2027, 12:00 in Moscow.
const time = new Date('2027-01-04T09:00:00Z')
const now = nowSlot(time.getTime())
assert.equal(now, '2027-01-04T12')

const monday = [19, 20, 21].map(hour => slot('2027-01-04', hour))
let state = initialState()
assert.deepEqual(readiness(state, now).missing.map(item => item.id), [captain])
assert.equal(setSearching(state, true, now).searching, false)
state = toggleHours(state, [...monday, slot('2027-01-04', 10), slot('2027-03-13', 12)], true, now)
assert.deepEqual(commonHours(state, now), monday, 'past hours and the tournament day are rejected')
assert.equal(setSearching({ ...state, viewer: home.players[1].id }, true, now).searching, false)
assert(book(state, 'foxes', monday, now).error, 'searching is required')
state = setSearching(state, true, now)
assert(isSearching(state, now))

const pair = book(state, 'foxes', monday.slice(0, 2), now)
assert.equal(pair.error, undefined)
assert(book(pair.state, 'signal', monday.slice(0, 1), now).error, 'our hour is taken')
assert(book(pair.state, 'foxes', monday.slice(1), now).error, 'their hour is taken')
assert(book(state, home.id, monday, now).error)
assert(book({ ...state, viewer: home.players[1].id }, 'foxes', monday, now).error)
assert.deepEqual(freeHours(pair.state, home.id, now), monday.slice(2))
assert.deepEqual(toggleHours(pair.state, monday, false, now).hours[captain], monday.slice(0, 2), 'booked hours stay')
assert.deepEqual(freeHours(cancel(pair.state, 'foxes', monday[0]), home.id, now), monday)

const wednesday = ['06', '13', '20'].flatMap(day => [18, 19, 20].map(hour => slot('2027-01-' + day, hour)))
let limited = toggleHours(state, wednesday, true, now)
for (const day of ['06', '13', '20']) {
  const result = book(limited, 'foxes', [slot('2027-01-' + day, 19)], now)
  assert.equal(result.error, undefined)
  limited = result.state
}
assert.match(book(limited, 'foxes', [monday[0]], now).error, /три/)
assert.deepEqual(restore({ viewer: 'x', hours: { north0: ['bad'] }, bookings: [{ team: 'none', slots: monday }, null] }), initialState())
assert.equal(ranges(['2027-01-04T19', '2027-01-04T20', '2027-01-04T22', '2027-01-05T23']).length, 3)
assert(listing(initialState(), '2027-03-13T00').length === 0)

// No team may be booked twice for one hour, including the fixed examples.
const taken = bookings(limited, now).flatMap(item => item.teams.flatMap(team => item.slots.map(value => team + value)))
assert.equal(new Set(taken).size, taken.length)
assert(multisearch(teams[0]).startsWith('https://op.gg/ru/lol/multisearch/ru?summoners=%D0%92%D0%B5%D0%B3%D0%B0%23RU1%2C'))
assert.equal(new URL(multisearch(teams[0])).searchParams.get('summoners').split(',').length, 5)
assert(multisearch(teams[0]).includes('%20%D0%9B%D0%B5%D1%81%23RU1'))

await mkdir('.local/scrims', { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const context = await browser.newContext({ viewport: { width: 1512, height: 945 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await context.clock.setFixedTime(time)
  const root = server.resolvedUrls.local[0] + 'tournaments/rift-crown/'
  const shot = name => page.screenshot({ path: '.local/scrims/' + name + '.png', fullPage: true })
  const fits = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow')

  await page.goto(root + 'team')
  const search = page.getByRole('button', { name: 'Искать скримы' })
  assert(await search.isDisabled())
  await page.getByText('Календарь не заполнен: Вега.').waitFor()
  assert(await page.getByRole('button', { name: 'понедельник, 4 января' }).isEnabled())
  for (const hour of [19, 20, 21]) await page.getByRole('button', { name: hour + ':00, остальные свободны' }).press('Enter')
  assert(await search.isEnabled())
  await page.getByRole('button', { name: 'Повторять каждую неделю до турнира' }).click()
  await page.getByRole('button', { name: /11 января, свободных часов: 3/ }).waitFor()
  await shot('team')
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'Следующий месяц' }).click()
  assert(await page.getByRole('button', { name: /13 марта, старт турнира/ }).isDisabled())
  await shot('team-march')

  // Only the captain can start the search.
  await page.getByLabel('Смотреть как').selectOption({ index: 1 })
  assert.equal(await search.count(), 0)
  await page.getByLabel('Смотреть как').selectOption({ index: 0 })
  await page.reload()
  await search.click()
  await page.getByRole('link', { name: 'Открыть список' }).click()

  assert.equal(await page.getByRole('heading', { level: 1 }).textContent(), 'Скримы')
  await page.getByText('Ваша команда').first().waitFor()
  await shot('scrims')
  const sibling = await context.newPage()
  await sibling.goto(page.url())
  const offer = page.getByRole('button', { name: /Забронировать Ночные лисы, 19:00–22:00/ }).first()
  await offer.click()
  const own = page.locator('.booked', { hasText: 'Северный ветер' })
  await own.waitFor()
  assert.match(await own.innerText(), /Ночные лисы[\s\S]*Скрим назначен/)
  await sibling.locator('.booked', { hasText: 'Северный ветер' }).waitFor()
  await sibling.close()
  await shot('booked')

  const opener = page.locator('.scrim').getByRole('button', { name: 'Наковальня' }).first()
  await opener.click()
  const card = page.getByRole('dialog')
  await card.getByText('Без ранга').waitFor()
  assert.equal(await card.locator('.players > li').count(), 5)
  assert.match(await card.getByRole('link').getAttribute('href'), /^https:\/\/op\.gg\/ru\/lol\/multisearch\/ru\?summoners=/)
  await page.screenshot({ path: '.local/scrims/card.png' })
  await page.keyboard.press('Escape')
  assert(await opener.evaluate(element => element === document.activeElement))

  await own.getByRole('button', { name: 'Отменить' }).click()
  await own.waitFor({ state: 'detached' })
  await page.getByRole('button', { name: /Забронировать Ночные лисы, 19:00–22:00/ }).first().click()

  await page.setViewportSize({ width: 390, height: 844 })
  await fits()
  await shot('scrims-mobile')
  await opener.click()
  await page.screenshot({ path: '.local/scrims/card-mobile.png' })
  await page.keyboard.press('Escape')
  await page.goto(root + 'team/')
  await page.getByRole('heading', { name: 'Назначенные скримы' }).waitFor()
  assert(await page.getByRole('button', { name: /^19:00/ }).isDisabled())
  await fits()
  await shot('team-mobile')

  await context.clock.setFixedTime(new Date('2027-03-13T09:00:00Z'))
  await page.goto(root + 'scrims/')
  await page.getByText('Сейчас никто не ищет скрим').waitFor()
  await page.goto(root + 'team/')
  await page.getByText(/Турнир начался/).waitFor()
  assert.deepEqual(errors, [])
  console.log('Scrims: availability, captain search, instant booking, conflicts, team card and mobile passed')
} finally {
  await browser.close()
  await server.close()
}
