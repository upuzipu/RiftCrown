import './moscow.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import {
  accept, averageRank, bookings, cancel, captain, commonHours, finished, home, initialState, listing, lots, multisearch,
  chatRoom, notesFor, nowSlot, postLot, readiness, refusal, restore, sendMessage, slot, teamById, teams, toggleHours, viewers,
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
assert.equal(readiness(state, now).missing.length, 0)
assert.deepEqual(commonHours(state, now).slice(0, 3), hoursOf('04', 19, 20, 21))
const empty = { ...state, hours: { [captain]: [] } }
assert.deepEqual(readiness(empty, now).missing.map(item => item.id), [captain])
assert.deepEqual(lots(empty, now), [])
assert.equal(postLot(empty, captain, hoursOf('04', 19, 20, 21), true, now), empty)
assert.equal(postLot(state, home.players[1].id, hoursOf('04', 19, 20, 21), true, now), state)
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
assert.match(notesFor(state, captain)[0].text, /Ночные лисы — Северный ветер, пн, 4 января, 19:00–22:00$/)
assert(toggleHours(state, captain, offer.slots, false, now).hours[captain].includes(offer.slots[0]), 'booked hours stay')
assert.equal(cancel(state, home.players[1].id, offer.id, now), state)
assert(free(cancel(state, foxes, offer.id, now)).some(item => item.id === offer.id))

// A chat belongs to one agreement, including when the same lot is accepted again.
const room = chatRoom(state.bookings[0])
for (const [source, author, text, when] of [
  [initialState(), captain, 'Привет', now], [state, 'anvil0', 'Привет', now], [state, foxes, ' ', now],
  [state, captain, 'x'.repeat(501), now], [state, captain, 'Привет', '2027-01-04T22'],
]) assert.equal(sendMessage(source, author, room, text, when), source)
const hello = sendMessage(state, 'north2', room, '  Кто создаёт лобби? ', now, 12)
const conversation = sendMessage(hello, foxes, room, 'Мы', '2027-01-04T19', 12)
assert.deepEqual(conversation.chats[room].map(m => [m.author, m.id, m.text]), [['north2', 12, 'Кто создаёт лобби?'], [foxes, 13, 'Мы']])
assert.deepEqual(restore(JSON.parse(JSON.stringify(conversation))), conversation)
assert.deepEqual(restore({ chats: { [room]: [null, {}, { author: 'nobody' }] } }).chats[room], [])
const cancelled = cancel(conversation, foxes, offer.id, now)
assert.deepEqual(cancelled.chats, {})
const rebooked = accept(cancelled, captain, offer.id, now, state.bookings[0].acceptedAt + 1).state
assert.equal(sendMessage(rebooked, foxes, room, 'Ответ в старый чат', now), rebooked)

// The other direction: a rival accepts our own offer.
const [first, second] = lots(initialState(), now)
assert.deepEqual(first, { slots: hoursOf('04', 19, 20, 21), posted: false })
const posted = postLot(postLot(initialState(), captain, first.slots, true, now), captain, second.slots, true, now)
assert.deepEqual(lots(posted, now).filter(item => item.posted).map(item => item.slots), [first.slots, second.slots])
assert.equal(free(posted).filter(item => item.own).length, 2)
assert.deepEqual(postLot(posted, captain, second.slots, false, now).lots, [{ slots: first.slots }])
assert.deepEqual(restore(JSON.parse(JSON.stringify(posted))), posted)
assert.deepEqual(restore({ lots: [first.slots, { slots: second.slots, sign: [[{ x: 1, y: 1, w: 1 }]] }] }).lots, [{ slots: first.slots }, { slots: second.slots }], 'older lots stay without a signature')
// A lot leaves the list when one of the players is busy again.
const changed = toggleHours(posted, home.players[2].id, [first.slots[1]], false, now)
assert.deepEqual(free(changed).filter(item => item.own).map(item => item.slots), [second.slots])
assert.deepEqual(lots(changed, now).slice(0, 2).map(item => item.slots), [[first.slots[0]], [first.slots[2]]])
const ours = free(posted, foxes).find(item => item.team === home.id && item.shared.length)
const reply = accept(posted, foxes, ours.id, now).state
assert.deepEqual(notesFor(reply, captain).map(item => item.title), ['Противник найден', 'Скрим состоится'])
assert(!lots(reply, now).some(item => item.slots.some(value => first.slots.includes(value))), 'booked hours are not offered again')

let full = state
for (const item of free(full).filter(item => !refusal(full, captain, item, now)).slice(0, 2)) full = accept(full, captain, item.id, now).state
assert.equal(full.bookings.length, 3)
assert(free(full).every(item => refusal(full, captain, item, now)), 'three scrims at most')
const hours = bookings(full, now).flatMap(item => [item.from, item.to].flatMap(team => item.slots.map(value => team + value)))
assert.equal(new Set(hours).size, hours.length, 'no team plays twice in one hour')
assert.deepEqual(restore({ searching: true, lots: [['bad'], [], null], hours: { north0: ['bad'] }, bookings: [{ team: 'none' }, null], notes: [{}] }), initialState())
assert.deepEqual(restore(JSON.parse(JSON.stringify(full))), full)
assert.deepEqual(restore({ notes: [{ id: 1, at: 1, teams: ['north'], title: 'Скрим состоится', text: 'A — B, 19:00–22:00 МСК.' }] }).notes, [], 'notes with a Moscow label are dropped')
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
for (const game of history(state, later)) {
  assert.deepEqual(game.sides.map(side => side.team.color), ['red', 'blue'])
  assert.deepEqual(game.sides.map(side => side.team.name), game.sides.map(side => teamById(side.team.id).name))
}
for (const team of teams.slice(1)) for (let i = 0; i < 20; i++) {
  const { sides, win } = match({ id: team.id + i, opponent: team.id, date: '2027-01-04', type: 'Скрим' })
  assert.equal(sides[0].kills, sides[1].deaths)
  assert.equal(sides[1].kills, sides[0].deaths)
  assert.equal(sides[0].win, win)
  assert.equal(new Set(sides.flatMap(side => side.players.map(p => p.champion.id))).size, 10)
  for (const side of sides) {
    assert.equal(side.gold, side.players.reduce((sum, player) => sum + player.gold, 0))
    assert(Math.abs(side.players.reduce((sum, player) => sum + player.share, 0) - 1) < 1e-9)
    for (const player of side.players) {
      assert(player.champion.id, player.champion.name)
      assert(player.level > 0 && player.level <= 18)
      assert.equal(player.items.length, 7)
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
const server = await createServer({ mode: 'test', server: { host: '127.0.0.1', port: 0, watch: null }, logLevel: 'error' })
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

  // The team page keeps only the calendar, the roster is under it.
  await page.goto(root + 'team')
  await page.getByRole('heading', { name: 'Моё свободное время' }).waitFor()
  assert.equal(await page.getByRole('button', { name: 'Искать скримы' }).count(), 0)
  assert(await page.evaluate(() => document.querySelector('.availability').getBoundingClientRect().bottom <= document.querySelector('.roster').getBoundingClientRect().top))
  assert.equal(await page.getByText('13 марта начинается турнир').count(), 0)
  const hour = pressed => page.getByRole('button', { name: '19:00, остальные свободны', pressed })
  await hour(true).press('Enter')
  await hour(false).press('Enter')
  await hour(true).waitFor()
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'Следующий месяц' }).click()
  assert(await page.getByRole('button', { name: /13 марта, старт турнира/ }).isDisabled())
  await shot('team')
  await page.getByLabel('Смотреть как').selectOption(home.players[1].id)
  await page.goto(root + 'scrims')
  const add = page.getByRole('button', { name: 'Добавить лот' })
  await page.locator('.offer').first().waitFor()
  assert.equal(await add.count(), 0, 'only the captain adds lots')
  await page.getByLabel('Смотреть как').selectOption(captain)

  // The panel opens to the right of the button, scrolls inside and posts the chosen time.
  await add.click()
  const panel = page.getByRole('dialog', { name: 'Когда может вся команда' })
  const [button, box] = await Promise.all([add.boundingBox(), panel.boundingBox()])
  assert(box.x >= button.x + button.width)
  assert(await panel.locator('ul').evaluate(list => list.scrollHeight > list.clientHeight && list.offsetWidth === list.clientWidth))
  const lot = panel.getByRole('button').first()
  const own = page.locator('.offer', { hasText: 'Ваш лот' })
  await lot.press('Enter')
  await own.waitFor()
  assert.equal(await lot.getAttribute('aria-pressed'), 'true')
  await lot.press('Enter')
  await own.waitFor({ state: 'detached' })
  await lot.press('Enter')
  await panel.getByRole('button').nth(1).click()
  // The new lot opens its day.
  await page.locator('[role=tab]:nth-child(2)[data-state=active]').waitFor()
  await page.waitForFunction(() => document.querySelectorAll('.offer .text-link').length === 1)
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('rift-crown:scrims')).lots.map(item => Object.keys(item))), [['slots'], ['slots']])
  await shot('lots')
  await page.keyboard.press('Escape')
  // The popover gives the focus back when it is gone from the page.
  await panel.waitFor({ state: 'detached' })
  await page.waitForFunction(() => document.activeElement.matches('.slide'))
  // The arrow opens the panel only when it is dragged past the mark, and closes it on the way back.
  const middle = button.y + button.height / 2
  async function slide(from, to) {
    await page.mouse.move(button.x + from, middle)
    await page.mouse.down()
    await page.mouse.move(button.x + to, middle, { steps: 6 })
    await page.mouse.up()
  }
  await slide(30, 100)
  assert.equal(await add.getAttribute('aria-expanded'), 'false')
  await slide(30, 190)
  await panel.waitFor()
  await slide(216, 60)
  await panel.waitFor({ state: 'detached' })
  // An offer shows the players of its team and nothing else.
  await own.first().getByRole('button', { name: 'Северный ветер', exact: true }).click()
  assert.equal(await page.locator('.team-card .lineup').count(), 1)
  assert.equal(await page.locator('.team-card .lineup li').count(), 5)
  assert.equal(await page.locator('.team-card .draft-room').count(), 0)
  await page.keyboard.press('Escape')
  await own.first().getByRole('button', { name: /Снять лот/ }).click()
  await own.waitFor({ state: 'detached' })
  await page.getByRole('tab').first().click()
  await page.waitForFunction(() => document.querySelectorAll('.offer .text-link').length === 1)
  assert.equal(await page.getByRole('button', { name: 'Показать ещё неделю' }).count(), 0)

  // Three sections, each with its own cards.
  const outline = () => page.locator('.zone').evaluateAll(zones => zones.map(zone =>
    [zone.querySelector('h2').firstChild.textContent, ...[...zone.querySelectorAll('.offer')].map(item => item.dataset.status)]))
  const before = await outline()
  const launcher = page.locator('.chat-launcher')
  assert.equal(await launcher.count(), 0)
  assert.equal(await page.locator('.chat-button').count(), 0)
  assert.deepEqual(before.map(item => item[0]), ['Мои скримы', 'Свободные офферы', 'Занятые'])
  assert(before[1].slice(1).every(status => status === 'free'))
  assert(before[2].slice(1).every(label => ['live', 'busy'].includes(label)))

  // A second tab acts as the rival captain and accepts our offer.
  const rival = await context.newPage()
  await rival.goto(root + 'scrims')
  await rival.getByLabel('Смотреть как').selectOption(foxes)
  const card = page.locator('.offer').first()
  await rival.getByRole('button', { name: /Принять скрим: Северный ветер, пн, 4 января/ }).click()
  await rival.locator('.mine', { hasText: 'Северный ветер' }).waitFor()
  // A captain with many scrims sees six cards of the same size first.
  assert.equal(await rival.locator('.mine').count(), 6)
  assert.equal(new Set(await rival.locator('.mine').evaluateAll(cards => cards.map(card => card.offsetWidth + 'x' + card.offsetHeight))).size, 1)
  await rival.getByRole('button', { name: /Показать все/ }).first().click()
  assert(await rival.locator('.mine').count() > 6)
  await rival.locator('.toast', { hasText: 'Скрим состоится' }).waitFor()
  assert.equal(await rival.locator('.toast', { hasText: 'Противник найден' }).count(), 0)
  await page.bringToFront()
  await page.locator('.toast', { hasText: 'Противник найден' }).waitFor()
  await page.locator('.toast', { hasText: 'Скрим состоится' }).waitFor()
  await page.locator('.mine[data-status=busy]').waitFor()
  await launcher.waitFor()
  const chat = card.getByRole('button', { name: /Чат с командой «Ночные лисы»/ })
  const otherChat = rival.getByRole('button', { name: /Чат с командой «Северный ветер»/ })
  await chat.press('Enter')
  const composer = page.getByRole('dialog').getByRole('textbox', { name: 'Сообщение в чат скрима' })
  await composer.waitFor()
  assert(await composer.evaluate(node => node === document.activeElement))
  await composer.fill('   ')
  assert(await page.getByRole('button', { name: 'Отправить сообщение' }).isDisabled())
  await composer.fill('Кто создаёт лобби?')
  await composer.press('Enter')
  await otherChat.getByText('1').waitFor()
  await rival.bringToFront()
  // The other captain already has several games. Reading in the inbox clears both badges.
  const otherLauncher = rival.locator('.chat-launcher')
  await otherLauncher.getByText('1').waitFor()
  await otherLauncher.click()
  await rival.locator('.chat-rooms button').filter({ hasText: home.name }).click()
  await rival.getByRole('log').getByText('Кто создаёт лобби?').waitFor()
  assert.equal(await otherChat.locator('b').count(), 0)
  assert.equal(await otherLauncher.locator('b').count(), 0)
  await rival.getByRole('textbox', { name: 'Сообщение' }).fill('Мы. Ждём вас к 19:00!')
  await rival.getByRole('button', { name: 'Отправить сообщение' }).click()
  await page.bringToFront()
  await page.getByRole('log').getByText('Мы. Ждём вас к 19:00!').waitFor()
  await composer.fill('Тогда мы за синюю.')
  await rival.getByRole('textbox', { name: 'Сообщение' }).fill('Мы за красную.')
  await Promise.all([page, rival].map(tab => tab.locator('.scrim-chat:popover-open form').evaluate(form => form.requestSubmit())))
  for (const tab of [page, rival]) {
    await tab.getByRole('log').getByText('Тогда мы за синюю.').waitFor()
    await tab.getByRole('log').getByText('Мы за красную.').waitFor()
  }
  await page.keyboard.press('Escape')
  await composer.waitFor({ state: 'hidden' })
  assert(await chat.evaluate(node => node === document.activeElement))
  await launcher.press('Enter')
  await composer.fill('Уже в лобби?')
  await launcher.click()
  await composer.waitFor({ state: 'hidden' })
  await chat.click()
  assert.equal(await composer.inputValue(), 'Уже в лобби?')
  await page.keyboard.press('Escape')
  await rival.close()
  assert.equal((await outline())[0][1], 'busy', 'the accepted scrim moves to own scrims')
  await shot('scrims')

  // Pointing at a card shows the metal rim and the dent, and the card is not rotated.
  await card.hover()
  for (const part of ['.rim', '.offer-dent']) await page.waitForFunction(name => getComputedStyle(document.querySelector('.offer ' + name)).opacity === '1', part)
  assert.equal(await card.evaluate(element => getComputedStyle(element).transform), 'none')

  // Every card shows its rank mark. The page holds the offers of one day, the days change with a press or the keyboard.
  assert.equal(await page.locator('.offer:not(:has(img.crest))').count(), 0)
  const days = page.getByRole('tab')
  const total = Number(await page.locator('[data-zone=free] sup').textContent())
  const counts = await days.locator('small').allTextContents()
  assert.equal(counts.reduce((sum, value) => sum + Number(value), 0), total)
  const shows = count => page.waitForFunction(number => document.querySelectorAll('.blade').length === number, Number(count))
  await shows(counts[0])
  await days.last().click()
  await shows(counts.at(-1))
  await days.last().press('ArrowLeft')
  await shows(counts.at(-2))
  await days.nth(counts.length - 2).press('Home')
  await shows(counts[0])

  // The face on a card looks at the pointer only inside the card, the one in the corner looks everywhere.
  // Motion is reduced on this page, so another one without the setting is used.
  const lively = await browser.newContext({ viewport: { width: 1512, height: 945 }, reducedMotion: 'no-preference' })
  await lively.clock.install({ time })
  const watcher = await lively.newPage()
  watcher.on('pageerror', error => errors.push(error.message))
  await watcher.goto(root + 'scrims')
  await watcher.getByRole('button', { name: /Принять скрим/ }).first().click()
  const face = watcher.locator('.mine .chat-eyes')
  await face.waitFor()
  await watcher.waitForTimeout(700)
  const look = eyes => eyes.evaluate(node => node.style.getPropertyValue('--look'))
  await watcher.locator('.mine').hover()
  assert.notEqual(await look(face), '')
  await watcher.locator('.zone h2').nth(1).hover()
  assert.equal(await look(face), '')
  assert.notEqual(await look(watcher.locator('.chat-launcher .chat-eyes')), '')
  // A short swipe opens the delete button of a toast, a long one deletes it together with its note.
  const slip = watcher.locator('.toast-surface')
  const area = await slip.boundingBox()
  async function drag(from, to) {
    await watcher.mouse.move(area.x + from, area.y + 20)
    await watcher.mouse.down()
    await watcher.mouse.move(area.x + to, area.y + 20, { steps: 5 })
    await watcher.waitForTimeout(100)
    await watcher.mouse.up()
    await watcher.waitForTimeout(400)
  }
  await drag(200, 130)
  assert(await watcher.getByRole('button', { name: 'Удалить уведомление' }).isVisible())
  await drag(180, 5)
  await slip.waitFor({ state: 'detached' })
  await watcher.locator('.bell-button').click()
  await watcher.getByText('Уведомлений пока нет.').waitFor()
  await lively.close()

  // The pinned card opens team details with the scrim and its cancel button.
  const opener = card.getByRole('button', { name: 'Ночные лисы', exact: true })
  await opener.click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('heading', { name: 'Северный ветер — Ночные лисы' }).waitFor()
  assert.equal(await dialog.locator('.lineup').count(), 2)
  // The link of the draft is ready as soon as the teams agree, one for every scrim.
  const address = dialog.getByRole('textbox', { name: 'Ссылка на драфт' })
  assert.match(await address.inputValue(), /draft\.html\?match=Скрим\+4\+января&team0=.*&team1=.*&bestOf=1$/)
  await dialog.getByRole('button', { name: 'Скопировать ссылку на драфт' }).click()
  await dialog.getByRole('status').getByText(/копировать|скопирована/).waitFor()
  await shot('details')
  assert.match(await dialog.getByRole('link', { name: /OP\.GG/ }).getAttribute('href'), /^https:\/\/op\.gg\/ru\/lol\/multisearch\/ru\?summoners=/)
  await page.keyboard.press('Escape')
  assert(await opener.evaluate(element => element === document.activeElement))

  const bell = page.locator('.bell-button')
  assert.equal(await bell.getAttribute('aria-label'), 'Уведомления, непрочитанных: 2')
  await bell.click()
  assert.equal(await page.locator('.bell-panel li').count(), 2)
  // Cleared notes do not come back after a reload.
  await page.getByRole('button', { name: 'Очистить уведомления' }).click()
  await page.getByText('Уведомлений пока нет.').waitFor()
  assert.equal(await page.getByRole('button', { name: 'Очистить уведомления' }).count(), 0)
  await page.reload()
  await bell.click()
  await page.getByText('Уведомлений пока нет.').waitFor()
  await page.keyboard.press('Escape')
  assert.equal(await bell.getAttribute('aria-label'), 'Уведомления')
  assert(await bell.evaluate(element => element === document.activeElement))
  await page.setViewportSize({ width: 390, height: 844 })
  await fits()
  await shot('scrims-mobile')
  await page.goto(root + 'team/')
  await fits()
  for (const path of ['', 'tournaments/', 'account/?demo', 'tournaments/rift-crown/', 'tournaments/rift-crown/team/',
    'tournaments/rift-crown/register/', 'organize/', 'tournaments/rift-crown/draft/', 'draft.html']) {
    await page.goto(site + path)
    if (['', 'tournaments/', 'account/?demo', 'tournaments/rift-crown/'].includes(path)) await bell.waitFor()
    await launcher.click()
    await page.getByRole('log').getByText('Кто создаёт лобби?').waitFor()
    assert.equal(await composer.inputValue(), 'Уже в лобби?')
    await page.keyboard.press('Escape')
    await composer.waitFor({ state: 'hidden' })
    assert(await launcher.evaluate(node => node === document.activeElement))
    assert.equal(await page.locator('.toast').count(), 0, 'a toast is shown once')
  }

  // An ordinary player sees the offers without controls.
  await page.setViewportSize({ width: 1512, height: 945 })
  await page.goto(root + 'scrims/')
  await page.getByLabel('Смотреть как').selectOption(home.players[1].id)
  await page.locator('.blade').first().waitFor()
  assert.equal(await page.locator('.blade .sc-action, .blade p').count(), 0)
  await page.getByLabel('Смотреть как').selectOption(captain)
  // The draft opens from a running scrim only.
  assert.equal(await page.locator('.mine .draft-link').count(), 0)
  await context.clock.setFixedTime(new Date('2027-01-04T17:30:00Z'))
  await page.reload()
  const link = new URL(await page.locator('.mine[data-status=live] .draft-link').getAttribute('href'), site)
  assert.equal(link.pathname, '/draft.html')
  assert.deepEqual(['team0', 'team1'].map(key => link.searchParams.get(key)), ['Северный ветер', 'Ночные лисы'])
  await shot('live')

  // The same hours on the clock of another visitor. In Vladivostok the evening belongs to the next day.
  for (const [timezoneId, offer, day, start] of [['Europe/Warsaw', '17:00–20:00', '4 января', '10:00'], ['Asia/Vladivostok', '02:00–05:00', '5 января', '19:00']]) {
    const away = await browser.newContext({ viewport: { width: 1512, height: 945 }, reducedMotion: 'reduce', timezoneId })
    await away.clock.setFixedTime(time)
    const visitor = await away.newPage()
    visitor.on('pageerror', error => errors.push(error.message))
    await visitor.goto(root + 'scrims/')
    await visitor.getByRole('tab', { name: new RegExp('^' + day) }).click()
    await visitor.locator('.blade', { hasText: 'Ночные лисы' }).getByText(offer).waitFor()
    await visitor.goto(root + 'team/')
    await visitor.getByRole('button', { name: new RegExp('^' + (timezoneId === 'Europe/Warsaw' ? '17:00' : '02:00')) }).first().waitFor()
    await visitor.goto(site)
    assert.equal(await visitor.locator('.matchday time').nth(1).textContent(), start)
    await away.close()
  }

  // Next day the scrim is in the account history.
  await context.clock.setFixedTime(new Date('2027-01-05T07:00:00Z'))
  await page.goto(site + 'account/?demo')
  const row = page.locator('.match').first()
  await row.waitFor()
  assert.equal(await launcher.count(), 0)
  assert.deepEqual(await page.locator('.pills button').allInnerTexts().then(texts => texts.map(text => text.replace(/\s+/g, ' ').trim())), ['Турниры 4', 'Скримы 7'])
  assert.equal(await page.locator('.match').count(), 4)
  await page.getByRole('button', { name: 'Скримы' }).click()
  assert.equal(await page.locator('.match').count(), 5)
  await page.getByRole('button', { name: 'Показать все (7)' }).click()
  assert.equal(await page.locator('.match').count(), 7)
  assert.match(await row.innerText(), /4 янв\., 19:00/)
  const toggle = row.locator('.match-row')
  await toggle.press('Enter')
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
  assert.deepEqual(await row.locator('.versus h4').allTextContents(), ['Северный ветер', 'Ночные лисы'])
  const grade = row.locator('.grade')
  assert.match(await grade.innerText(), /Ваша оценка[\s\S]*KDA\s+\d+\/30[\s\S]*Обзор\s+\d+\/10/)
  assert.equal(await grade.locator('.count > :first-child').textContent(), await row.locator('.match-row .count > :first-child').textContent())
  // Another metric and another player change the bars and the score.
  const share = () => row.locator('.duel').first().innerText()
  assert.match(await share(), /% команды/)
  await row.getByRole('button', { name: 'Фарм' }).press('Enter')
  assert.match(await share(), /в минуту/)
  await row.locator('.lane-player button').nth(1).press('Enter')
  assert.equal(await row.locator('.lane-player button[aria-pressed=true]').count(), 1)
  assert(!(await grade.innerText()).includes('Ваша оценка'))
  await toggle.press('Enter')
  await row.locator('.details').waitFor({ state: 'detached' })
  await page.getByRole('button', { name: 'Как считаем оценку' }).click()
  await page.getByRole('dialog').getByText(/Для поддержки фарм не учитываем/).waitFor()
  await page.keyboard.press('Escape')
  await fits()
  for (const [label, opponent] of [['Турниры', 'Прилив'], ['Скримы', 'Ночные лисы']]) {
    await page.locator('.history').getByRole('button', { name: label }).click()
    assert.equal(await page.locator('.details').count(), 0)
    await toggle.press('Enter')
    assert.deepEqual(await row.locator('.versus h4').allTextContents(), ['Северный ветер', opponent])
    assert.deepEqual(await row.locator('.versus-side').evaluateAll(nodes => nodes.map(n => n.dataset.side)), ['red', 'blue'])
    assert.equal(await row.locator('.lane-player').count(), 10)
    assert.equal(await row.locator('.lane-player[data-self=true]').count(), 1)
    assert.equal(await row.locator('.lane-items > *').count(), 70)
    await fits()
  }
  await page.setViewportSize({ width: 1512, height: 945 })
  await shot('history')

  await context.clock.setFixedTime(new Date('2027-03-13T09:00:00Z'))
  await page.goto(root + 'scrims/')
  await page.getByText('Сейчас никто не ищет скрим').waitFor()
  await page.goto(root + 'team/')
  await page.getByText(/Турнир начался/).waitFor()
  assert.deepEqual(errors, [])
  console.log('Scrims: calendar, lots, offers, two-way chat, notifications, pinned card, history and mobile passed')
} finally {
  await browser.close()
  await server.close()
}
