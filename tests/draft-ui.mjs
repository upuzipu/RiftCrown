import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { createApi } from '../server/api.js'

const key = 'draft-ui-test-key'
const server = await createServer({
  configFile: false,
  plugins: [{
    name: 'draft-test',
    configureServer(vite) {
      const api = createApi({ file: ':memory:', draftKey: key })
      vite.middlewares.use(api.handle)
      vite.httpServer.once('close', api.close)
    },
  }],
  server: { host: '127.0.0.1', port: 0 },
})
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
const base = server.resolvedUrls.local[0]
const errors = []

// The coin of the server and of the browser always falls on blue here, tests/draft.mjs checks that it is fair.
const steady = () => {
  const random = crypto.getRandomValues.bind(crypto)
  crypto.getRandomValues = (list) => list instanceof Uint8Array && list.length === 1 ? list.fill(0) : random(list)
}
steady()

async function context({ width = 1440, models = 'open', ...options } = {}) {
  const result = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', ...options })
  result.setDefaultTimeout(15000)
  await result.addInitScript(steady)
  await result.route('https://ddragon.leagueoflegends.com/**', (route) => route.abort())
  // A stand-in for the frames of the 3D models.
  await result.route('https://modelviewer.lol/**', (route) => models === 'open' ? route.fulfill({ contentType: 'text/html', body: 'model' }) : route.abort())
  result.on('page', page => {
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => {
      if (message.type() === 'error' && message.text().includes('same key')) errors.push(message.text())
    })
  })
  return result
}
const button = (page, name, exact = true) => page.getByRole('button', { name, exact })
const slot = (page, side, index) => page.locator('.slots[data-side=' + side + '] .slot').nth(index)
const phase = (page, text) => page.locator('.phase').getByText(text, { exact: true }).waitFor()
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
async function lock(page, name, word) {
  await button(page, name).click()
  await button(page, word + ': ' + name).click()
}

// A room of the server: the organizer, the judge, two captains and a viewer.
async function room() {
  const sessions = await Promise.all([context(), context(), context(), context(), context({ width: 375 })])
  const [organizer, judge, blue, red, viewer] = await Promise.all(sessions.map((item) => item.newPage()))
  await organizer.goto(base + 'draft.html?create=1&match=Тестовая+серия&team0=Rift&team1=North&bestOf=3')
  await organizer.getByLabel('Ключ организатора').fill(key)
  await button(organizer, 'Создать комнату').click()
  const urls = await Promise.all(['Судья', 'Rift', 'North', 'Зритель'].map((name) => organizer.getByRole('link', { name, exact: true }).getAttribute('href')))
  await Promise.all([judge, blue, red, viewer].map((page, index) => page.goto(urls[index])))
  // Only the judge tosses the coin, and everybody sees the sides.
  await blue.getByText('Монету подбросит судья').waitFor()
  assert.equal(await blue.getByRole('button', { name: /Подбросить|Готов/ }).count(), 0)
  await button(judge, 'Подбросить монету').click()
  await Promise.all([judge, blue, red, viewer].map((page) => page.getByText('За синих Rift, за красных North').waitFor()))
  assert(await fits(viewer))
  assert.equal(await button(judge, 'Подбросить монету').count(), 0)
  await button(blue, 'Готов').click()
  assert.equal(await button(judge, 'Начать драфт').count(), 0)
  await button(red, 'Готов').click()
  // Everybody sees the countdown, and a captain can still stop it.
  const curtain = (page) => page.getByRole('dialog', { name: 'Драфт начинается' })
  await Promise.all([judge, blue, red, viewer].map((page) => curtain(page).waitFor()))
  assert.equal(await button(viewer, 'Отменить готовность').count(), 0)
  await curtain(red).getByRole('button', { name: 'Отменить готовность' }).click()
  await Promise.all([judge, blue].map((page) => curtain(page).waitFor({ state: 'detached' })))
  await button(red, 'Готов').click()
  await phase(blue, 'Ваш бан')
  // Everybody sees the choice before it is confirmed.
  await button(blue, 'Ари').click()
  await viewer.locator('.bans[data-side=blue] li[data-now]').getByText('Ар', { exact: true }).waitFor()
  await button(blue, 'Забанить: Ари').click()
  await phase(red, 'Ваш бан')
  await button(red, 'Ари, забанен').waitFor()
  await viewer.locator('.bans[data-side=blue]').getByTitle('Ари').waitFor()
  assert.equal(await viewer.locator('.action button:enabled').count(), 0)
  assert(await fits(viewer))
  // A repick of the ban needs the consent of the rival.
  await button(blue, 'Репик бана: Ари').click()
  await button(blue, 'Зед').click()
  await button(blue, 'Предложить репик').click()
  await viewer.getByText('Ждём ответа соперника').waitFor()
  await button(red, 'Принять').click()
  await viewer.locator('.bans[data-side=blue]').getByTitle('Зед').waitFor()
  // The pause needs the latest state of the room.
  await judge.locator('.bans[data-side=blue]').getByTitle('Зед').waitFor()
  await button(judge, 'Пауза').click()
  await phase(red, 'Пауза: Ваш бан')
  await button(judge, 'Отменить ход').click()
  await button(judge, 'Продолжить').click()
  await red.reload()
  await phase(blue, 'Ваш бан')
  const offline = (route) => route.abort()
  await viewer.route('**/api/draft/rooms/**', offline)
  await viewer.getByText(/Комната недоступна/).waitFor()
  await viewer.unroute('**/api/draft/rooms/**', offline)
  await viewer.getByText(/Комната недоступна/).waitFor({ state: 'detached' })
  await Promise.all(sessions.map((item) => item.close()))
}

// The same draft in the browser: two tabs act as two captains.
async function local() {
  const session = await context()
  const [blue, red] = [await session.newPage(), await session.newPage()]
  // The mode, the time and the banned champions come from the organizer.
  await blue.goto(base + 'tournaments/rift-crown/bracket/')
  await button(blue, 'Настройки турнира').click()
  await blue.getByRole('group', { name: 'Время на ход, с' }).getByRole('radio', { name: '90' }).check()
  await blue.getByText('Запрещённые чемпионы').click()
  await blue.locator('.ban-list').getByRole('button', { name: 'Тимо', exact: true }).click()
  await blue.goto(base + 'draft.html')
  await blue.getByText('BO3 · Fearless · 90 с на ход').waitFor()
  assert.equal(await blue.locator('.lobby select, .lobby .hint').count(), 0)
  await button(blue, 'Бот за свободные команды').click()
  await button(blue, '3D-модели').click()
  await red.goto(base + 'draft.html')
  await red.getByLabel('Вы играете за').selectOption('team1')
  await button(blue, 'Подбросить монету').click()
  // A reload keeps the sides, a new series needs a new toss.
  await button(blue, 'Готов').waitFor()
  await blue.reload()
  await button(blue, 'Готов').waitFor()
  await button(blue, 'Начать серию заново').click()
  await button(blue, 'Подбросить монету').click()
  await button(blue, 'Готов').click()
  await button(red, 'Готов').click()
  await button(blue, 'Тимо, запрещён').waitFor()
  await button(blue, 'Без бана').click()
  const order = [red, blue, red, blue, red, blue, red, red, blue, blue, red, red, blue, red, blue, red, blue, blue, red]
  const names = ['Ари', 'Зед', 'Ясуо', 'Люкс', 'Гарен', 'Орн', 'Вай', 'Азир', 'Галио', 'Джинкс', 'Треш', 'Леона', 'Браум', 'Нами', 'Лулу', 'Эш', 'Вейн', 'Фиора', 'Шен']
  for (const [index, page] of order.entries()) {
    const ban = index < 5 || index > 10 && index < 15
    await phase(page, ban ? 'Ваш бан' : 'Ваш пик')
    if (index === 6) {
      // Search: Enter chooses, the second Enter asks once and confirms.
      const search = page.getByLabel('Найти чемпиона')
      await search.fill('вай')
      await search.press('Enter')
      await button(page, 'Выбрать: Вай').waitFor()
      await search.press('Enter')
      await page.getByRole('dialog').getByRole('button', { name: 'Подтвердить' }).click()
    } else if (index === order.length - 1) {
      // Expire the final pick while it is highlighted, then fill it by agreement.
      await button(red, names[index]).click()
      await button(red, 'Выбрать: Шен').waitFor()
      await red.evaluate(() => {
        const key = 'rift-crown:champion-draft'
        const state = JSON.parse(localStorage.getItem(key))
        state.deadline = Date.now()
        localStorage.setItem(key, JSON.stringify(state))
        window.dispatchEvent(new StorageEvent('storage', { key }))
      })
      await phase(red, 'Расстановка ролей')
      await slot(red, 'red', 4).getByText('Без пика').waitFor()
      assert.equal(await red.locator('.slot[data-locked]').count(), 9)
      assert.equal(await red.locator('.assign').count(), 0)
      assert.equal(await button(red, 'Подтвердить роли').count(), 0)
      await red.getByRole('button', { name: /^Заполнить пик:/ }).click()
      await button(red, 'Шен').click()
      await button(red, 'Предложить репик').click()
      await button(blue, 'Принять').click()
      await slot(blue, 'red', 4).getByText('Шен').waitFor()
    } else await lock(page, names[index], ban ? 'Забанить' : 'Выбрать')
    if (index === 5) {
      // The model stands on the podium of the pick, its frame keeps the bar of the site in sight.
      const frame = slot(blue, 'blue', 0).locator('iframe')
      await frame.waitFor()
      const url = new URL(await frame.getAttribute('src'))
      assert.deepEqual([url.host, url.pathname, url.searchParams.get('id')], ['modelviewer.lol', '/embed', '516000'])
      assert(!url.searchParams.has('autoRotate'))
      const [inside, outside] = [await frame.boundingBox(), await slot(blue, 'blue', 0).locator('.model').boundingBox()]
      assert(Math.abs(inside.height - outside.height) <= 2 && Math.abs(inside.width - outside.width) <= 2, JSON.stringify([inside, outside]))
    }
    if (index === 9) {
      assert.equal(await blue.getByRole('button', { name: /свап/i }).count(), 0)
      assert.equal(await blue.locator('.assign').count(), 0)
      assert.equal(await slot(blue, 'blue', 0).locator('strong').innerText(), 'Орн')
      await button(blue, 'Репик: Орн').click()
      await button(blue, 'Сион').click()
      await button(blue, 'Предложить репик').click()
      await button(red, 'Принять').click()
      await slot(red, 'blue', 0).getByText('Сион', { exact: true }).waitFor()
    }
  }
  await phase(blue, 'Расстановка ролей')
  await blue.locator('.model[data-ready] iframe').nth(9).waitFor()
  const viewers = blue.frames().filter(frame => frame.url().startsWith('https://modelviewer.lol/embed'))
  assert.equal(viewers.length, 10)
  const lit = () => blue.locator('.slot[data-locked] .disc').evaluateAll(nodes => nodes.filter(el => getComputedStyle(el).boxShadow !== 'none').length)
  assert.equal(await lit(), 10)
  assert.equal(await blue.locator('.case-art').count(), 10)
  assert.equal(await blue.locator('.assign').count(), 5)
  await slot(blue, 'blue', 0).locator('.assign').press('Enter')
  await slot(blue, 'blue', 1).locator('.assign').click()
  const first = slot(blue, 'blue', 0)
  const second = slot(blue, 'blue', 1)
  await first.getByText('Сион', { exact: true }).waitFor()
  await first.getByRole('button', { name: /Сион, Лес/ }).waitFor()
  assert((await first.boundingBox()).x > (await second.boundingBox()).x)
  assert(viewers.every(frame => !frame.isDetached()), 'Swapping lanes must keep all ten viewers')
  assert.equal(await slot(red, 'blue', 0).locator('strong').innerText(), 'Сион', 'The rival must not see the lanes yet.')
  // Simulate a sustained drop to 25 fps without relying on the test runner's GPU.
  await blue.evaluate(() => {
    const request = window.requestAnimationFrame.bind(window)
    window.restoreFrames = () => { window.requestAnimationFrame = request }
    window.requestAnimationFrame = callback => request(() => setTimeout(() => callback(performance.now()), 40))
  })
  // Keep the ten viewers alive even after two consecutive slow samples.
  await blue.waitForTimeout(5400)
  await blue.evaluate(() => window.restoreFrames())
  assert.equal(await blue.locator('.model[data-ready] iframe').count(), 10)
  assert(viewers.every(frame => !frame.isDetached()), 'Slow frames must not unload the first picks')
  assert.equal(await lit(), 10)
  await button(blue, '3D-модели').click()
  assert.equal(await blue.locator('iframe').count(), 0)
  assert.equal(await lit(), 10)
  await button(blue, '3D-модели').click()
  await blue.locator('iframe').first().waitFor()
  assert((await blue.locator('iframe').count()) < 10, 'Stagger a full draft on re-entry')
  await button(blue, 'Подтвердить роли').click()
  await button(red, 'Подтвердить роли').click()
  await phase(red, 'Драфт завершён')
  await phase(blue, 'Драфт завершён')
  for (const page of [blue, red]) {
    assert.equal(await page.locator('.deck, .board, iframe, .winners, .assign, .strip, .slot-actions').count(), 0)
    assert.equal(await page.locator('.final-draft .portrait').count(), 10)
    assert.equal(await page.locator('.final-draft [data-side=blue] ol strong').nth(1).innerText(), 'Сион')
    assert.equal(await page.getByText('Кто выиграл карту?').count(), 0)
  }
  await red.setViewportSize({ width: 320, height: 640 })
  await red.reload()
  await phase(red, 'Драфт завершён')
  assert(await fits(red))
  await red.setViewportSize({ width: 1440, height: 900 })
  // Simulate an external result so the remaining BO3 checks still run.
  await blue.evaluate(async () => {
    const { act } = await import('/src/champion-draft.js')
    const key = 'rift-crown:champion-draft'
    const state = JSON.parse(localStorage.getItem(key))
    act(state, 'judge', { action: 'result', winner: 0, revision: state.revision }, Date.now())
    localStorage.setItem(key, JSON.stringify(state))
    window.dispatchEvent(new StorageEvent('storage', { key }))
  })
  await phase(red, 'Перерыв между картами')
  await blue.getByRole('img', { name: 'Счёт 1:0' }).waitFor()
  // The teams changed sides and Fearless took the picks of the first map away.
  assert.equal(await blue.locator('.versus .corner[data-side=red] h2').innerText().then((text) => text.trim()), 'Северный ветер')
  await button(blue, 'Готов').click()
  await button(red, 'Готов').click()
  await phase(red, 'Ваш бан')
  await button(red, 'Сион, сыгран на карте 1').waitFor()
  await button(red, 'Орн').waitFor()
  await button(blue, 'Карта 1').click()
  await blue.getByRole('heading', { name: 'Карта 1: победа Северный ветер' }).waitFor()
  await button(blue, 'К текущей карте').click()
  await button(blue, 'Режим эфира, выход по Esc').click()
  assert(!(await blue.locator('.toolbar').isVisible()))
  assert(await blue.locator('.deck').isVisible())
  await blue.keyboard.press('Escape')
  await blue.locator('.toolbar').waitFor()
  await session.close()
}

// The bot answers for the other captain. Without the site of the models the podium shows the art.
async function bot() {
  const session = await context({ models: 'closed', reducedMotion: 'no-preference' })
  const page = await session.newPage()
  await page.goto(base + 'draft.html')
  // The page keeps the result to itself while the coin is in the air.
  await page.locator('.side-toss canvas[width]:not([width="300"])').waitFor()
  await page.waitForTimeout(500)
  await button(page, 'Подбросить монету').click()
  await button(page, 'Монета в воздухе').waitFor()
  assert.equal(await page.locator('.side-toss h2').count(), 0)
  assert.equal(await page.getByText(/За синих/).count(), 0)
  await page.getByText('За синих Северный ветер').waitFor({ timeout: 40000 })
  await button(page, 'Готов').click()
  await lock(page, 'Ари', 'Забанить')
  await phase(page, 'Ваш бан')
  await page.locator('.bans[data-side=red] li[data-done]').waitFor()
  await button(page, 'Репик бана: Ари').click()
  await button(page, 'Зед').click()
  await button(page, 'Предложить репик').click()
  await page.locator('.request').waitFor()
  await page.locator('.bans[data-side=blue]').getByText('Зе', { exact: true }).waitFor()
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('rift-crown:champion-draft'))
    const free = saved.pool.filter((id) => !saved.moves.some((move) => move.champion === id))
    for (const [index, team] of [0, 1, 0, 1, 0].entries()) saved.moves.push({ kind: index < 4 ? 'ban' : 'pick', team, champion: free[index] })
    localStorage.setItem('rift-crown:champion-draft', JSON.stringify(saved))
  })
  await page.reload()
  await page.locator('.slot[data-locked]').first().waitFor()
  await page.waitForTimeout(600)
  assert.equal(await page.locator('iframe').count(), 0)
  // Nobody was here while the time ran out: the draft waits for the captain.
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('rift-crown:champion-draft'))
    window.stop()
    addEventListener('pagehide', () => localStorage.setItem('rift-crown:champion-draft', JSON.stringify({ ...saved, phase: 'draft', deadline: Date.now() - 60000 })))
  })
  await page.reload()
  await button(page, 'Продолжить').waitFor()
  await page.setViewportSize({ width: 390, height: 844 })
  assert(await fits(page))
  // A scrim opens the draft of its own teams.
  await page.goto(base + 'draft.html?match=Скрим&team0=Наковальня&team1=Шипы&bestOf=1')
  await page.getByRole('heading', { name: 'Скрим', exact: true }).waitFor()
  await page.getByText(/за ту и играет Наковальня/).waitFor()
  await session.close()
}

try {
  await room()
  await Promise.all([local(), bot()])
  assert.deepEqual(errors, [])
  console.log('Chrome: server room, two tabs with repick, private lanes and final portraits, bot, models and broadcast passed.')
} finally {
  await browser.close()
  await server.close()
}
