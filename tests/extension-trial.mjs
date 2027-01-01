import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const app = await preview({ configFile: false, build: { outDir: '.local/twitch-trial' }, preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 660, height: 700 } })
  const errors = []
  page.setDefaultTimeout(7500)
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', req => { if (req.url().includes('/api/')) errors.push('Unexpected request in trial') })
  const base = app.resolvedUrls.local[0]
  await page.route('https://extension-files.twitch.tv/**', route => route.fulfill({ contentType: 'text/javascript',
    body: `window.Twitch = { ext: {
      onAuthorized: cb => cb({token:'test', channelId:'42', userId:'Uexample'}),
      onVisibilityChanged: () => {}, onHighlightChanged: () => {}, onError: () => {},
      configuration: { broadcaster:{content:localStorage.stage}, onChanged: cb => cb(),
        set: (type, version, stage) => {if (type === 'broadcaster' && version === '1') localStorage.stage = stage} }
    }}` }))
  const tab = name => page.getByRole('tab', { name }).click()
  const button = name => page.getByRole('button', { name, exact: true }).click()
  await page.goto(base + 'config.html')
  await page.getByText('Победа · Гроза').waitFor()
  await tab('Путь команды')
  await page.getByLabel('Команда', { exact: true }).selectOption('Гроза')
  await tab('Прогноз')
  await button('Наковальня')
  await button('Выбрать · Наковальня')
  await page.getByText('Ваш прогноз · Наковальня').waitFor()
  await page.getByLabel('Этап турнира').selectOption('ended')
  await page.getByText('Вы угадали победителя!').waitFor()
  await button('Сохранить этап для канала')
  await page.goto(base + 'overlay.html')
  await button('Открыть оверлей CTL')
  await page.getByText('Финал · Карта 5').waitFor()
  await page.getByText('Победа · Наковальня').waitFor()
  await tab('Прогноз')
  await page.getByText('Вы угадали победителя!').waitFor()
  assert.deepEqual(errors, [])
  console.log('Twitch trial: channel configuration, latest map, team path and tournament prediction passed')
} finally {
  await browser.close()
  await app.close()
}
