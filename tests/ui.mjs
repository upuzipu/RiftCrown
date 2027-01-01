import './moscow.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { build, preview, resolveConfig } from 'vite'

const sizes = [[1512, 945], [2560, 1440], [1280, 720], [1024, 768], [820, 1180], [390, 844], [360, 740], [320, 640]]
const cup = 'tournaments/rift-crown/'
const outDir = '.local/ui-build'
const options = { mode: 'pages', build: { outDir }, logLevel: 'error' }
await build(options)
const config = await resolveConfig(options, 'build')
const routes = config.build.rolldownOptions.input.map(file => file.replace(/index\.html$/, ''))

const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({ ...options, preview: { host: '127.0.0.1', port: 0 } })
const base = server.resolvedUrls.local[0]
const errors = []
async function openPage(options) {
  const page = await browser.newPage({ reducedMotion: 'reduce', timezoneId: 'Europe/Moscow', ...options })
  await page.clock.setSystemTime(new Date('2027-01-04T09:00:00Z'))
  page.setDefaultTimeout(10000)
  page.on('pageerror', error => errors.push(page.url() + ' ' + error.message))
  page.on('response', response => {
    if (response.status() >= 400 && response.url().startsWith(base)) errors.push(response.status() + ' ' + response.url())
  })
  page.on('request', request => {
    if (new URL(request.url()).pathname.includes('/api/')) errors.push('API в демо: ' + request.url())
  })
  page.on('requestfailed', request => {
    const reason = request.failure()?.errorText
    if (request.url().startsWith(base) && reason !== 'net::ERR_ABORTED') errors.push(reason + ' ' + request.url())
  })
  return page
}

let page = await openPage()

async function resize([width, height]) {
  await page.setViewportSize({ width, height })
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
}

async function inside(locator) {
  await locator.waitFor()
  const box = await locator.boundingBox()
  const { width, height } = page.viewportSize()
  assert(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= width + 1 && box.y + box.height <= height + 1,
    String(locator) + ' за краем окна: ' + JSON.stringify(box))
}

async function layout() {
  const issues = await page.evaluate(() => {
    const issues = []
    const overflow = document.documentElement.scrollWidth - innerWidth
    if (overflow > 1) issues.push('горизонтальная прокрутка ' + overflow + 'px')
    const bar = document.querySelector('header.topbar')
    const controls = [...bar.querySelectorAll('.brand, .nav-toggle, .bell-button, .outline')]
    if (controls.length !== 4) issues.push('нет кнопки в шапке')
    let end = 0
    for (const control of controls) {
      const r = control.getBoundingClientRect()
      if (!r.width || r.left < end - 1 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight ||
        !control.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) {
        issues.push('перекрыт элемент шапки ' + control.className)
      }
      end = r.right
    }
    // The draft clips overflowing controls without changing the document width.
    for (const el of document.querySelectorAll('.arena .toolbar :is(.tool, .tip, select, .maps button)')) {
      const r = el.getBoundingClientRect()
      if (r.left < -1 || r.right > innerWidth + 1) issues.push('Обрезан инструмент ' + el.textContent.trim())
    }
    return issues
  })
  assert.deepEqual(issues, [])
}

async function checkTickets() {
  const tickets = page.locator('.coupon')
  assert.equal(await tickets.count(), 4)
  for (const ticket of await tickets.all()) {
    if (!await ticket.evaluate(el => el.classList.contains('opened'))) await ticket.locator('.fold').click()
    const name = await ticket.getAttribute('aria-label')
    const station = page.locator('.station[aria-pressed=true]')
    assert.equal(await station.getAttribute('aria-label'), 'Перевернуть билет ' + name)
    for (const side of ['obverse', 'verso']) {
      const face = ticket.locator('.' + side + ':not([inert])')
      await inside(face)
      const problems = await face.evaluate(node => {
        const issues = []
        let bottom = 0
        for (const child of node.querySelectorAll('.issue > *, .ticket-actions')) {
          const box = child.getBoundingClientRect()
          if (!box.height) continue
          if (box.top < bottom - 1 || child.scrollWidth > child.clientWidth + 1) issues.push(child.tagName)
          bottom = box.bottom
        }
        for (const control of node.querySelectorAll('a, button')) {
          const r = control.getBoundingClientRect()
          if (!control.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) {
            issues.push(control.textContent)
          }
        }
        return issues
      })
      assert.deepEqual(problems, [], name + ' / ' + side + ': ' + problems.join(', '))
      assert.equal(await face.locator('.register').count(), name === 'Rift Crown' ? 1 : 0)
      await face.locator('.turn').click()
    }
  }
}

async function audit(path) {
  const response = await page.goto(base + path)
  assert.equal(response.status(), 200)
  await page.waitForFunction(() => document.querySelector('main')?.innerText.trim().length > 0)
  if (path === 'account/') await page.locator('.bars .recharts-surface').waitFor()
  if (path === 'draft.html') await page.locator('.arena .toolbar').waitFor()
  if (path === cup) await page.locator('body[data-ready]').waitFor()
  if (path.endsWith('match/?id=m1')) await page.locator('.versus-board').waitFor()
  const links = await page.locator('a[href]:not([download])').evaluateAll(nodes => nodes.map(a => a.href))
  for (const url of links) {
    if (url.startsWith(base)) assert(routes.includes(url.slice(base.length).split(/[?#]/)[0]), 'Нет страницы ' + url)
  }
  for (const size of sizes) {
    await resize(size)
    await layout()
    if (path === 'tournaments/') await checkTickets()
    if (path === 'account/') {
      await page.waitForFunction(() => {
        const chart = document.querySelector('.bars .recharts-surface')
        return chart && Math.abs(chart.viewBox.baseVal.width - document.querySelector('.bars').clientWidth) <= 1
      })
    }
  }
  for (const [button, panel] of [['.nav-toggle', '#tournament-links'], ['.bell-button', '#bell-panel']]) {
    const trigger = page.locator('header ' + button)
    await trigger.press('Enter')
    await inside(page.locator(panel))
    await page.keyboard.press('Escape')
    await page.locator(panel).waitFor({ state: 'hidden' })
  }
}

async function twitchDemo() {
  await resize([320, 640])
  await page.goto(base + cup + 'bracket/')
  await page.getByRole('link', { name: 'Панель Twitch' }).click()
  await page.getByRole('tab', { name: 'Прогноз' }).click()
  await page.getByRole('searchbox').fill('Ари')
  await page.locator('.tracker-options button').first().click()
  await page.getByRole('button', { name: 'Выбрать · Ари' }).click()
  await page.getByText('Ваш прогноз · Ари').waitFor()
  await page.reload()
  await page.getByRole('tab', { name: 'Прогноз' }).click()
  await page.getByText('Ваш прогноз · Ари').waitFor()
  await page.getByRole('button', { name: 'Показать бан' }).click()
  await page.getByText('Вы угадали').waitFor()
  await page.getByRole('button', { name: 'Следующий бан' }).click()
  await layout()
  await page.getByRole('button', { name: 'Пропустить', exact: true }).click()
  await page.getByText('Бан пропущен.', { exact: false }).waitFor()
}

async function membership(size) {
  await resize(size)
  await page.goto(base + 'teams/')
  const card = page.locator('.membership')
  await card.locator('.team-trigger').press('Enter')
  await inside(page.locator('.lineup'))
  await page.keyboard.press('Escape')
  await page.locator('.lineup').waitFor({ state: 'hidden' })
  const link = card.getByRole('link', { name: 'О турнире', exact: true })
  await inside(link)
  await link.press('Enter')
  await page.waitForURL(base + cup)
  await page.locator('#home h1').waitFor()
  await page.goBack()
  await card.locator('.tournament-avatar').click()
  await page.waitForURL(base + cup)
  await page.locator('#home h1').waitFor()
}

async function mobileCup() {
  await page.goto(base + 'teams/')
  await page.getByRole('link', { name: 'О турнире', exact: true }).tap()
  await page.waitForURL(base + cup)
  await page.locator('body[data-ready] main[data-flat]').waitFor()
  assert.equal(await page.evaluate(() => innerWidth), 390)
  const sections = page.locator('main > section')
  assert.equal(await sections.count(), 6)
  for (const section of await sections.all()) {
    const heading = section.locator('h1,h2')
    await heading.evaluate(node => node.scrollIntoView({ block: 'center' }))
    await inside(heading)
  }
  await page.locator('[data-rules]').tap()
  await inside(page.locator('dialog[open]'))
  await page.locator('dialog .close').tap()
  await page.locator('dialog').waitFor({ state: 'hidden' })
  await page.locator('.days button').last().tap()
  assert.equal(await page.locator('#events time').last().textContent(), '19:00')
  await page.locator('#home .cta').tap()
  await page.waitForURL(base + cup + '#join')
  await inside(page.locator('#join .cta'))
}

async function scrims() {
  await resize(sizes[0])
  await page.goto(base + cup + 'scrims/')
  await page.getByLabel('Смотреть как').selectOption('foxes0')
  const buttons = page.locator('.chat-button')
  const chat = page.locator('.offer .scrim-chat:popover-open')
  const input = chat.getByRole('textbox')
  const send = chat.getByRole('button', { name: 'Отправить сообщение' })
  const close = chat.getByRole('button', { name: 'Закрыть чат' })
  async function checkChat() {
    for (const item of [chat, input, send, close]) await inside(item)
    assert(await chat.evaluate(e => e.scrollWidth === e.clientWidth))
  }
  await buttons.first().waitFor()
  for (const trigger of [buttons.first(), buttons.last()]) {
    await trigger.click()
    await checkChat()
    await page.evaluate(() => scrollBy(0, 600))
    await resize(sizes[0])
    await checkChat()
    await page.keyboard.press('Escape')
    await chat.waitFor({ state: 'hidden' })
  }

  // Reproduce the full-row booking from #157 regardless of the number of demo scrims.
  await page.addStyleTag({ content: '.cards { grid-template-columns: 1fr !important }' })
  await buttons.first().click()
  for (const size of [...sizes, [960, 540], [844, 390], [320, 520]]) {
    await resize(size)
    await checkChat()
  }
  const text = 'Проверка чата со смартфона'
  await input.fill(text)
  await send.click()
  await chat.getByRole('log').getByText(text).waitFor()
  await close.click()
  await chat.waitFor({ state: 'hidden' })
}

try {
  for (const path of [...routes, cup + 'match/?id=m1']) {
    await audit(path)
    console.log('OK /' + path)
  }
  await twitchDemo()
  await membership([1512, 945])
  await membership([320, 640])
  await scrims()
  await page.close()
  page = await openPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'no-preference' })
  await page.goto(base + 'tournaments/')
  await page.locator('[data-event=hextech] .fold').tap()
  await page.locator('.opened[data-event=hextech] .obverse .turn').tap()
  await page.locator('.opened .verso:not([inert]) .open-event').tap()
  await page.waitForURL(base + 'tournaments/hextech-cup/')
  await mobileCup()
  assert.deepEqual(errors, [])
  console.log(routes.length + ' страниц, ' + sizes.length + ' размеров окна, карточка турнира и чат проверены')
} catch (error) {
  console.error(page.url(), page.viewportSize(), errors)
  await page.screenshot({ path: '.local/ui-failure.png' })
  throw error
} finally {
  await browser.close()
  await server.close()
}
