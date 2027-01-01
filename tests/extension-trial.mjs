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
  async function checkTeamField() {
    const icons = await page.locator('.tracker-select').evaluate(label => {
      const field = label.querySelector('select')
      const box = field.getBoundingClientRect()
      const style = getComputedStyle(field)
      return [...label.querySelectorAll('svg')].map((svg, i) => {
        const icon = svg.getBoundingClientRect()
        return {
          offset: icon.top + icon.height / 2 - (box.top + box.height / 2),
          gap: i ? icon.left - box.right + parseFloat(style.paddingRight) : box.left + parseFloat(style.paddingLeft) - icon.right,
          inside: icon.left >= box.left && icon.right <= box.right,
        }
      })
    })
    assert.equal(icons.length, 2)
    for (const icon of icons) assert(icon.inside && Math.abs(icon.offset) < 1 && icon.gap >= 4, JSON.stringify(icons))
  }
  await page.goto(base + 'config.html')
  await page.getByText('Победа · Гроза').waitFor()
  await page.getByText('Полуфинал · Карта 1').waitFor()
  const score = () => page.locator('.last-map .map-row b').allTextContents().then(values => values.slice(0, 2))
  assert.deepEqual(await score(), ['1', '0'])
  await tab('Путь команды')
  await page.getByLabel('Команда', { exact: true }).selectOption('Гроза')
  for (const width of [660, 360, 320]) {
    await page.setViewportSize({ width, height: 700 })
    await checkTeamField()
  }
  await page.setViewportSize({ width: 660, height: 700 })
  await tab('Прогноз')
  await button('Наковальня')
  await button('Выбрать · Наковальня')
  await page.getByText('Ваш прогноз · Наковальня').waitFor()
  await page.getByLabel('Этап турнира').selectOption('ended')
  await page.getByText('Вы угадали победителя!').waitFor()
  await button('Сохранить этап для канала')
  await page.goto(base + 'overlay.html')
  await button('Открыть оверлей CTL')
  await page.getByText('Финал · Карта 4').waitFor()
  assert.deepEqual(await score(), ['2', '2'])
  await page.getByText('Победа · Наковальня').waitFor()
  await tab('Путь команды')
  await checkTeamField()
  await tab('Прогноз')
  await page.getByText('Вы угадали победителя!').waitFor()
  assert.deepEqual(errors, [])
  console.log('Twitch trial: channel configuration, previous map, team selector and tournament prediction passed')
} finally {
  await browser.close()
  await app.close()
}
