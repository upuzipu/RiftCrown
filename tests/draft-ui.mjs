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
try {
  const base = server.resolvedUrls.local[0]
  const errors = []
  async function session(width = 1512) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    page.on('pageerror', (error) => errors.push(error.message))
    return page
  }
  const organizer = await session()
  await organizer.goto(base + 'draft.html')
  for (const [name, value] of Object.entries({
    match: 'Тестовая серия', team0: 'Rift', team1: 'North', organizer: key,
    pool: Array.from({ length: 60 }, (_, i) => 'Champion ' + (i + 1)).join('\n'),
  })) await organizer.locator('[name=' + name + ']').fill(value)
  await organizer.locator('[name=bestOf]').selectOption('3')
  await organizer.getByRole('button', { name: 'Создать комнату' }).click()
  const urls = {}
  for (const role of ['Судья', 'Rift', 'North', 'Зритель']) {
    const link = organizer.getByRole('link', { name: role, exact: true })
    await link.waitFor()
    urls[role] = await link.getAttribute('href')
  }
  const [judge, blue, red, viewer] = await Promise.all([session(), session(), session(), session(375)])
  await Promise.all([judge, blue, red, viewer].map((page, i) => page.goto(urls[['Судья', 'Rift', 'North', 'Зритель'][i]])))
  await judge.locator('#judge').getByLabel('Секунд на ход').fill('40')
  await judge.getByRole('button', { name: 'Сохранить настройки' }).click()
  await judge.getByText('Карта 1 · Судья обновил настройки').waitFor()
  await judge.getByRole('button', { name: 'Старт · синие Rift' }).click()
  await blue.locator('#picker').waitFor()
  await blue.getByLabel('Поиск').fill('Champion 12')
  await blue.getByLabel('Доступные чемпионы').selectOption('Champion 12')
  await blue.getByRole('button', { name: 'Подтвердить ход' }).click()
  await red.locator('#picker').waitFor()
  await viewer.locator('#order').getByText('Бан · Rift — Champion 12').waitFor()
  assert(!(await viewer.locator('#picker').isVisible()))
  assert(!(await viewer.locator('#judge').isVisible()))
  assert(await viewer.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await judge.locator('#order').getByText('Бан · Rift — Champion 12').waitFor()
  await judge.getByRole('button', { name: 'Пауза', exact: true }).click()
  await judge.getByRole('button', { name: 'Отменить последний ход' }).click()
  await judge.getByRole('button', { name: 'Продолжить' }).click()
  await red.reload()
  await blue.locator('#picker').waitFor()
  await viewer.locator('#events').getByText(/Судья отменил ход.*Champion 12/).waitFor()
  const offline = (route) => route.abort()
  await viewer.route('**/api/draft/rooms/**', offline)
  await viewer.locator('#connection').getByText(/Комната недоступна/).waitFor()
  await viewer.unroute('**/api/draft/rooms/**', offline)
  await viewer.waitForFunction(() => !document.querySelector('#connection').textContent)
  assert.deepEqual(errors, [])
  console.log('Chrome: organizer, judge, two captains, mobile spectator and reconnect passed.')
} finally {
  await browser.close()
  await server.close()
}
