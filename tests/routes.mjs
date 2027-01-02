import './moscow.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { build, createServer, preview } from 'vite'
import { mkdir } from 'node:fs/promises'
import { catalogEvents } from '../src/catalog-events.js'

const beforeCup = new Date('2027-03-01T10:00:00Z')
const lastMinute = catalogEvents(new Date('2027-03-14T20:59:59Z'))
assert.equal(lastMinute[0].id, 'rift-crown')
assert(lastMinute[0].ongoing)
assert.equal(catalogEvents(new Date('2027-03-14T21:00:00Z'))[0].id, 'hextech')
assert.deepEqual(catalogEvents(new Date('2027-06-13T21:00:00Z')), [])

async function checkTopbar(page) {
  const links = page.locator('header a:visible')
  assert.deepEqual(await links.evaluateAll(items => items.map(a => a.getAttribute('href'))), [
    '/RiftCrown/', '/RiftCrown/account/',
  ])
  const toggle = page.locator('header .nav-toggle')
  const menu = page.locator('#tournament-links')
  await toggle.press('Enter')
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
  assert.deepEqual(await menu.locator('a:visible').evaluateAll(nodes => nodes.map(a => [a.textContent.trim(), a.getAttribute('href')])), [
    ['Турниры', '/RiftCrown/tournaments/'], ['Мои турниры', '/RiftCrown/teams/'],
  ])
  await toggle.press('ArrowDown')
  assert(await menu.locator('.catalog-link:focus').count())
  await page.keyboard.press('ArrowUp')
  assert(await menu.locator('.my-teams:focus').count())
  await page.keyboard.press('Escape')
  assert(await menu.isHidden())
  assert(await toggle.evaluate(node => node === document.activeElement))
  await toggle.click()
  await page.mouse.click(4, 4)
  assert(await menu.isHidden())
  const bell = page.getByRole('button', {name: /Уведомления/})
  await toggle.click()
  await bell.press('Enter')
  assert(await menu.isHidden())
  assert(await page.locator('#bell-panel').isVisible())
  await bell.press('Escape')
  assert(await page.locator('#bell-panel').isHidden())
}

async function checkEventPath(page) {
  const dates = await page.locator('.coupon time').evaluateAll(nodes => nodes.map(node => node.dateTime))
  assert.deepEqual(dates, ['2027-03-13', '2027-04-10', '2027-05-15', '2027-06-12'])
  const current = page.locator('.coupon.opened')
  const turn = page.locator('.opened .face:not([inert]) .turn')
  const station = page.locator('.station[aria-pressed=true]')
  const settled = async (id, index) => {
    await page.waitForFunction(([id, index]) => {
      const active = document.querySelector('.opened')
      const stop = document.querySelector('.station[aria-pressed=true]')
      return active.dataset.event === id && stop === document.querySelectorAll('.station')[index] &&
        Math.abs(scrollY - (document.documentElement.scrollHeight - innerHeight) * index / 3) < 2 &&
        !document.querySelector('.stack').getAnimations({ subtree: true }).length
    }, [id, index])
    assert(await page.evaluate(() => {
      const card = document.querySelector('.opened').getBoundingClientRect()
      const base = document.querySelector('.station[aria-pressed=true] .base').getBoundingClientRect()
      const path = document.querySelector('.tether path')
      const start = path.getPointAtLength(0).matrixTransform(path.getScreenCTM())
      const end = path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM())
      return Math.abs(card.right - start.x) < 1 && Math.abs(card.y + card.height / 2 - start.y) < 1 &&
        Math.abs(base.left + base.width * .065 - end.x) < 1 && Math.abs(base.top + base.height * .437 - end.y) < 1
    }), 'The line must join the active ticket and its platform')
  }
  await settled('rift-crown', 0)
  await page.mouse.wheel(0, Math.round(page.viewportSize().height * .68))
  await settled('hextech', 1)
  await page.locator('.station').nth(2).click()
  await settled('nexus', 2)
  await station.click()
  await current.locator('.verso:not([inert])').waitFor()
  await page.keyboard.press('Escape')
  await current.locator('.obverse:not([inert])').waitFor()
  await turn.press('Enter')
  await turn.press('Escape')
  await current.locator('.obverse:not([inert]) .turn:focus').waitFor()
  await turn.press('ArrowDown')
  // An early scrollend while the new link receives focus must not collapse its ticket.
  await page.evaluate(() => window.scrollBy({top: 12, behavior: 'instant'}))
  await settled('void', 3)
  await page.setViewportSize({ width: 2560, height: 1440 })
  await settled('void', 3)
  await page.setViewportSize({ width: 1512, height: 945 })
  await settled('void', 3)
  await page.locator('.fold').first().press('Enter')
  await settled('rift-crown', 0)
  const motion = page.getByRole('switch', { name: 'Анимации' })
  await motion.click()
  await page.waitForFunction(() => !document.querySelector('.catalog-view').getAnimations({subtree:true}).length)
  await page.setViewportSize({ width: 390, height: 844 })
  assert(await page.locator('.tether').isHidden())
  await turn.click()
  assert.match(await current.locator('.verso').innerText(), /заявка хранится в браузере/)
  await turn.press('Escape')
  await page.setViewportSize({ width: 1512, height: 945 })
  await motion.click()
}

async function checkCatalogNavigation(page) {
  const event = '/RiftCrown/tournaments/rift-crown/'
  const teams = page.locator('header .my-teams')
  const toggle = page.locator('header .nav-toggle')
  const logo = page.locator('header .brand')
  const card = page.locator('.membership')
  await checkTopbar(page)
  assert.equal(await page.locator('.catalog-link').getAttribute('aria-current'), 'page')
  await page.mouse.move(4, 400)
  const color = node => node.evaluate(item => {
    for (const animation of item.getAnimations()) animation.finish()
    return getComputedStyle(item).color
  })
  assert.notEqual(await color(toggle), await color(page.locator('header')))
  assert.equal(await page.locator('.opened .obverse h2').textContent(), 'Rift Crown')
  const announcements = page.locator('.coupon:not([data-event=rift-crown])')
  assert.equal(await page.locator('.timeline, .program, .help, main [href$="#schedule"]').count(), 0)
  assert.deepEqual(await announcements.locator('.fold strong').allTextContents(), ['Hextech Cup', 'Nexus Open', 'Void Series'])
  await checkEventPath(page)
  for (const [i, slug] of ['hextech-cup', 'nexus-open', 'void-series'].entries()) {
    const ticket = announcements.nth(i)
    const title = await ticket.locator('.fold strong').textContent()
    await ticket.locator('.fold').click()
    const link = ticket.locator('.leaf:not([inert]) .obverse .open-event')
    const href = '/RiftCrown/tournaments/' + slug + '/'
    assert.equal(await link.getAttribute('href'), href)
    if (i) await link.click()
    else await link.press('Enter')
    await page.waitForURL(url => url.pathname === href)
    await page.locator('.event-hero').waitFor()
    assert.equal(await page.locator('main h1').textContent(), title)
    assert.equal(await page.locator('.event-days h3').count(), 2)
    assert.equal(await page.locator('main a[href*="register"], .help, #faq').count(), 0)
    assert.match(await page.locator('.demo-label').textContent(), /Регистрация закрыта/)
    await page.locator('.event-intro .cta').click()
    await page.reload()
    await page.locator('#schedule').waitFor()
    assert.equal(new URL(page.url()).hash, '#schedule')
    await page.waitForFunction(() => document.getElementById('schedule').getBoundingClientRect().top < innerHeight)
    await page.setViewportSize({width:390,height:844})
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.locator('.event-nav a').click()
    await announcements.first().waitFor()
    await page.setViewportSize({width:1512,height:945})
  }
  await page.setViewportSize({ width: 390, height: 844 })
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.setViewportSize({ width: 1512, height: 945 })
  await toggle.click()
  await teams.click()
  await page.waitForSelector('.membership')
  await checkTopbar(page)
  assert.equal(await teams.getAttribute('aria-current'), 'page')
  await page.mouse.move(4, 400)
  await page.evaluate(() => document.activeElement.blur())
  assert.equal(await color(toggle), await color(page.locator('header')))
  assert.equal(await card.count(), 1)
  assert.equal(await card.locator('h2').textContent(), 'Rift Crown')
  assert.equal(await card.locator('.tournament-avatar').getAttribute('href'), event)
  assert.equal(await card.getByRole('link', {name:'О турнире'}).getAttribute('href'), event)
  assert.equal(await card.getByRole('link', {name:'Сетка турнира'}).getAttribute('href'), event + 'bracket/')
  const team = card.locator('.team-trigger')
  const lineup = page.locator('.lineup')
  assert.equal(await team.textContent(), 'Северный ветер')
  assert.equal(await lineup.count(), 0)
  await team.hover()
  await lineup.waitFor()
  await team.click()
  assert.equal(await lineup.locator('li').count(), 5)
  assert.equal(await lineup.locator('li:has(small) strong').textContent(), 'Вега')
  await lineup.hover()
  await page.waitForTimeout(250)
  assert(await lineup.isVisible())
  await page.mouse.move(2, 940)
  await lineup.waitFor({state:'detached'})
  await team.press('Enter')
  await lineup.waitFor()
  await page.keyboard.press('Escape')
  await lineup.waitFor({state:'detached'})
  assert(await team.evaluate(node => node === document.activeElement))
  const scrims = card.getByRole('link', {name:'Скримы'})
  assert.equal(await scrims.getAttribute('href'), event + 'scrims/')
  await page.setViewportSize({ width: 390, height: 844 })
  const mobile = await page.locator('header a:visible, header button:visible').evaluateAll(nodes =>
    nodes.map(node => node.getBoundingClientRect().toJSON()))
  assert.equal(mobile.length, 4)
  assert(mobile.every(rect => rect.left >= 0 && rect.right <= 390 && rect.height >= 44))
  await toggle.click()
  assert.equal(await page.locator('#tournament-links a:visible').count(), 2)
  assert(await page.locator('#tournament-links').evaluate(node => node.getBoundingClientRect().left >= 0 && node.getBoundingClientRect().right <= innerWidth))
  await toggle.press('Escape')
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.setViewportSize({ width: 1512, height: 945 })
  await card.getByRole('link', {name:'Календарь команды'}).click()
  assert.equal(new URL(page.url()).pathname, event + 'team/')
  await page.selectOption('.demo-bar select', 'north1')
  await toggle.click()
  await teams.click()
  await team.hover()
  assert.equal(await lineup.locator('li:has(small) strong').textContent(), 'Тихий Лес')
  await scrims.click()
  assert.equal(await page.inputValue('.demo-bar select'), 'north1')
  await page.selectOption('.demo-bar select', 'foxes0')
  await toggle.click()
  await teams.click()
  assert.equal(await team.textContent(), 'Ночные лисы')
  assert.equal(await card.locator('a[href$="/team/"]').count(), 0)
  await scrims.click()
  assert.equal(await page.inputValue('.demo-bar select'), 'foxes0')
  await page.selectOption('.demo-bar select', 'north0')
  await logo.click()
  await page.waitForSelector('.opening')
  await page.getByRole('link', {name: 'О турнире', exact:true}).click()
  await checkTopbar(page)
  assert.equal(await page.locator('.champion-draft').count(), 1)
  await page.locator('#home .player-draft-link').click()
  assert.equal(new URL(page.url()).pathname, event + 'draft/')
  await checkTopbar(page)
  await logo.click()
  assert.equal(new URL(page.url()).pathname, '/RiftCrown/')
  await page.waitForSelector('.opening')
  await toggle.click()
  await page.locator('header .catalog-link').click()
  await page.waitForSelector('.coupon.opened')
  assert.equal(new URL(page.url()).pathname, '/RiftCrown/tournaments/')
}

async function checkApplications(context, base, pages) {
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(7500)
  try {
    let owner = '101'
    let registration = null
    if (!pages) {
      await page.route('**/api/tournaments/rift-crown/registration', async route => {
        const req = route.request()
        if (req.method() === 'GET') return route.fulfill({json:{
          user:{id:owner, name:'Игрок ' + owner}, version:3, riotIds:owner === '101' ? ['Лира#RU2', 'Вега#RU1'] : [], role:owner === '101' ? 'Центр' : null, registration,
        }})
        const data = req.postDataJSON()
        assert.equal(data.owner, owner)
        if (req.method() === 'PUT') registration = {id:'123'}
        else {
          assert.equal(req.method(), 'DELETE')
          assert.equal(data.id, registration.id)
          registration = null
        }
        await route.fulfill({json:{registration}})
      })
    }
    await page.goto(base + 'tournaments/')
    await page.click('.opened .date-end .register')
    const enter = page.getByRole('button', {name:'Зарегистрироваться'})
    await enter.waitFor()
    assert.equal(await page.locator('main :is(input, select)').count(), 0)
    await enter.click()
    const entry = pages ? 'Вега#RU1 · Центр' : 'Лира#RU2 · Центр'
    await page.getByText(entry).waitFor()
    await page.reload()
    await page.getByText(entry).waitFor()
    if (pages) {
      await page.getByRole('link', {name:'Изменить в профиле'}).click()
      await page.getByRole('button', {name:'Лес'}).click()
      await page.locator('.riot-card').nth(2).hover()
      await page.getByRole('button', {name:'Сделать основным Лира#RU2'}).click()
      await page.locator('.riot-card').first().getByText('Лира').waitFor()
      assert.equal(await page.getByRole('button', {name:'Лес'}).getAttribute('aria-pressed'), 'true')
      await page.goto(base + 'tournaments/rift-crown/register/')
      await page.getByText('Лира#RU2 · Лес').waitFor()
      await page.goto(base + 'account/')
      await page.click('#reset-demo')
      await page.goto(base + 'tournaments/rift-crown/register/')
      await page.getByText(entry).waitFor()
    }
    await page.getByRole('button', {name:'Отменить регистрацию'}).click()
    await enter.waitFor()
    if (!pages) {
      owner = '102'
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
      await page.getByText('Регистрация отменена.').waitFor({state:'detached'})
      await enter.click()
      await page.getByText(/Укажите в профиле роль и аккаунт Riot/).waitFor()
      registration = null
    }
    await page.goto(base + 'tournaments/')
    const outgoing = []
    page.on('request', request => {
      if (request.method() !== 'GET' || request.url().includes('/api/')) outgoing.push(request.url())
    })
    await page.getByRole('link',{name:'Написать нам'}).click()
    await page.setViewportSize({width:390,height:844})
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {value:{
        writeText: async text => { window.copied = text },
      }})
    })
    const preview = page.getByRole('button',{name:'Посмотреть письмо'})
    const email = page.locator('input[name=email]')
    const subject = page.locator('input[name=subject]')
    const message = page.locator('arc-textarea textarea')
    await email.fill('incorrect')
    await message.fill('   ')
    await preview.click()
    await page.getByText('Напишите сообщение.').waitFor()
    assert(await email.evaluate(node => node.matches(':focus')))
    assert.equal(await page.locator('#letter').count(),0)
    await email.fill('club@example.org')
    await subject.fill('Игры для клуба')
    await message.fill('Добрый день!\nКак провести турнир?')
    await subject.press('Enter')
    const letter = page.locator('#letter')
    const text = 'Тема: Игры для клуба\nОт: club@example.org\n\nДобрый день!\nКак провести турнир?'
    assert.equal(await letter.inputValue(), text)
    const copy = page.getByRole('button', {name:'Скопировать'})
    await copy.click()
    await page.getByText('Письмо скопировано.').waitFor()
    assert.equal(await page.evaluate(() => window.copied),text)
    await page.getByRole('button',{name:'Изменить'}).click()
    assert.equal(await email.inputValue(),'club@example.org')
    assert.equal(await message.inputValue(),'Добрый день!\nКак провести турнир?')
    await page.evaluate(() => {navigator.clipboard.writeText = () => Promise.reject(new Error('blocked'))})
    await preview.click()
    await copy.click()
    await page.getByText(/Скопируйте выделенный текст/).waitFor()
    assert(await letter.evaluate(node => node.selectionStart === 0 && node.selectionEnd === node.value.length))
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert(!page.url().includes('example.org'))
    assert.deepEqual(outgoing, [])
    assert.deepEqual(errors, [])
    console.log('Registration, withdrawal and contact form passed in ' + (pages ? 'Pages' : 'server') + ' mode')
  } finally {
    await page.close()
  }
}

async function checkPlatform(page, base) {
  await page.goto(base)
  await page.evaluate(async () => { await document.fonts.ready })
  await checkTopbar(page)
  assert.equal(await page.locator('footer .brand').getAttribute('href'), '/RiftCrown/')
  assert.equal(await page.locator('main section').count(), 6)
  assert.equal(await page.locator('.matchday time').count(), 4)
  const emblem = page.locator('.monolith')
  const firstFrame = await emblem.screenshot()
  await page.waitForTimeout(300)
  assert(!firstFrame.equals(await emblem.screenshot()), 'The CTL mark should move in the hero')
  const event = 'tournaments/rift-crown/'
  assert.deepEqual(await page.locator('main a').evaluateAll(links => links.map(a => a.href)), [
    'tournaments/', '#host', event, event + 'draft/', event + '#schedule', 'account/', 'teams/', 'organize/',
  ].map(path => new URL(path, base).href))

  await page.getByRole('button', {name:'14 марта'}).press('Enter')
  assert.equal(await page.locator('.matchday time').last().textContent(), '19:00')
  await page.getByRole('button', {name:'13 марта'}).press('Enter')
  assert.equal(await page.locator('.matchday time').last().textContent(), '15:00')
  await page.setViewportSize({width: 390, height: 844})
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.locator('.opening a[href="#host"]').press('Enter')
  await page.waitForFunction(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 1)
  const toggle = page.getByRole('switch', {name:'Анимации'})
  await toggle.press('Space')
  assert.equal(await toggle.getAttribute('aria-checked'), 'false')
  await page.locator('footer [href="#top"]').press('Enter')
  await page.waitForFunction(() => scrollY === 0)
  const still = await emblem.screenshot()
  await page.waitForTimeout(300)
  assert(still.equals(await emblem.screenshot()), 'The CTL mark should stop with motion turned off')
  assert(await page.locator('main section').evaluateAll(sections => sections.every(section => {
    const heading = section.querySelector('h1,h2')
    return getComputedStyle(heading).opacity === '1' && heading.getBoundingClientRect().right <= innerWidth
  })))
  await toggle.click()
  assert.equal(await toggle.getAttribute('aria-checked'), 'true')
  await page.locator('footer [href="#top"]').press('Enter')
  await page.waitForFunction(() => scrollY === 0)
  await page.setViewportSize({width: 1512, height: 945})
  await page.locator('.opening a[href$="/tournaments/"]').click()
  await page.waitForSelector('.coupon.opened')
}

async function checkPagesDemo(browser) {
  const options = { mode: 'pages', build: { outDir: '.local/pages-build' } }
  await build(options)
  const server = await preview({ ...options, preview: { host: '127.0.0.1', port: 0 } })
  const context = await browser.newContext({ viewport: { width: 1512, height: 945 } })
  const page = await context.newPage()
  const apiCalls = []
  await page.clock.setFixedTime(beforeCup)
  context.on('request', (request) => {
    if (request.url().includes('/api/')) apiCalls.push(request.url())
  })
  try {
    await checkApplications(context, server.resolvedUrls.local[0], true)
    await checkPlatform(page, server.resolvedUrls.local[0])
    await checkCatalogNavigation(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.locator('.coupon[data-event=hextech] .fold').click()
    assert.equal(await page.locator('.catalog-view').evaluate(el => el.getAnimations({subtree:true}).length), 0)
    await page.locator('.opened .obverse .open-event').click()
    await page.locator('.event-pattern').waitFor()
    assert(await page.locator('.event-visual').evaluate(el => !el.getAnimations({subtree:true}).length))
    await page.click('header .outline')
    await page.waitForSelector('#reset-demo')
    assert.equal(await page.locator('.help, #faq').count(), 0)
    await checkTopbar(page)
    assert.equal(await page.locator('header .outline').getAttribute('aria-current'), 'page')
    assert.equal(await page.textContent('.identity .label'), 'Демопрофиль')
    await page.getByRole('button', { name: 'Привязать в демо' }).click()
    await page.getByText('vega_demo', { exact: true }).waitFor()
    await page.reload()
    await page.getByRole('button', { name: 'Отвязать Twitch' }).click()
    await page.getByRole('button', { name: 'Привязать в демо' }).waitFor()
    assert.equal(await page.locator('#logout:visible, .discord-button:visible, #demo-tools a:visible').count(), 0)
    const field = page.locator('#riot-id')
    assert.equal(await field.inputValue(), 'Вега#RU1')
    assert(!await field.isVisible())
    await page.locator('.riot-select').first().waitFor()
    assert(await page.locator('.riot-select').evaluateAll(cards => cards.every(card => {
      const [name, tag] = [...card.children].map(node => node.getBoundingClientRect())
      return name.right <= tag.left + 1 && Math.abs(name.top - tag.top) <= 3
    })))
    const tiger = page.locator('#avatars button[value="mocha"]')
    assert.equal(await tiger.getAttribute('aria-label'), 'Тигр · Solar Gold')
    await tiger.click()
    await page.reload()
    await page.locator('#avatars [aria-pressed="true"][value="mocha"]').waitFor()
    assert.equal(await page.locator('html').evaluate(node => node.style.getPropertyValue('--swatch')), '#ffce32')
    await page.locator('.bars .recharts-surface').waitFor()
    assert.equal(await page.locator('.heatmap button').count(), 28 * 7)
    const month = await page.locator('.scoreline dd').first().textContent()
    await page.getByRole('tab', {name: '30 дней'}).press('ArrowLeft')
    await page.getByText(/1–7 марта 2027/).waitFor()
    assert.notEqual(await page.locator('.scoreline dd').first().textContent(), month)
    await page.locator('.heatmap button').last().press('ArrowLeft')
    assert.match(await page.innerText('.selected-date'), /28 февраля/)
    const legend = page.locator('.legend span')
    assert.equal(await legend.count(), 3)
    const sum = async () => (await legend.allTextContents()).reduce((value,label) => value + Number(label.split(' · ')[1]), 0)
    const matches = async () => Number(await page.locator('.scoreline dd').first().textContent())
    const before = await matches()
    assert.equal(await sum(), before)
    const profiles = page.locator('.riot-select')
    await profiles.nth(1).click()
    assert.equal(await profiles.nth(1).getAttribute('aria-pressed'), 'true')
    assert(!await field.isVisible())
    await profiles.first().press('Enter')
    assert(!await field.isVisible())
    await page.click('#add-id')
    assert.equal(await field.inputValue(), '')
    assert(await field.evaluate(node => node === document.activeElement))
    assert.equal(await page.innerText('#riot-profile label'), 'Новый Riot ID')
    await field.press('Escape')
    assert(!await field.isVisible())
    await page.click('#add-id')
    await field.fill('VegaMid#euw')
    await field.press('Enter')
    assert.match(await page.innerText('#save-note'), /уже добавлен/)
    await field.fill('Orion#RUS')
    await field.press('Enter')
    await legend.nth(3).waitFor()
    assert(!await field.isVisible())
    assert.equal(await matches(), await sum())
    assert(await matches() > before)
    const portraits = await page.locator('#avatars canvas').evaluateAll(nodes => new Set(nodes.map(el => el.toDataURL())).size)
    assert.equal(portraits, 7)
    await page.click('#avatars button[value="aqua"]')
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'aqua')
    assert.equal(await page.locator('#theme-name').count(), 0)
    const orion = page.locator('.riot-card').filter({hasText: 'Orion'})
    await page.locator('.riot-select').first().click()
    assert(!await field.isVisible())
    await page.click('#add-id')
    await field.fill('Черновик#RU1')
    await orion.hover()
    await orion.getByRole('button', {name: 'Отвязать Orion#RUS'}).click()
    await orion.waitFor({state: 'detached'})
    const timer = page.locator('.toast:has(.undo) .toast-time')
    await page.locator('.toast:has(.undo)').hover()
    const position = await page.locator('.toasts').boundingBox()
    assert(Math.abs(position.x + position.width / 2 - page.viewportSize().width / 2) <= 1)
    assert.equal(page.viewportSize().height - position.y - position.height, 14)
    const pausedAt = await timer.evaluate(async bar => {
      const animation = bar.getAnimations()[0]
      await animation.ready
      return animation.currentTime
    })
    assert.equal(await timer.evaluate(bar => bar.getAnimations()[0].playState), 'paused')
    await page.mouse.move(0, 0)
    await page.waitForFunction(time => {
      const animation = document.querySelector('.toast-time')?.getAnimations()[0]
      return animation?.playState === 'running' && animation.currentTime > time
    }, pausedAt)
    const undo = page.getByRole('button', {name: 'Отменить', exact: true})
    await undo.focus()
    assert.equal(await timer.evaluate(bar => bar.getAnimations()[0].playState), 'paused')
    await field.focus()
    assert.equal(await timer.evaluate(bar => bar.getAnimations()[0].playState), 'running')
    await undo.click()
    await timer.waitFor({state: 'detached'})
    await orion.waitFor()
    assert.equal(await field.inputValue(), 'Черновик#RU1')
    assert.equal(await page.locator('.riot-select').last().getAttribute('aria-label'), 'Orion#RUS')
    await orion.locator('.riot-select').focus()
    await orion.locator('.riot-unlink').press('Enter')
    await legend.nth(3).waitFor({state:'detached'})
    await page.mouse.move(0, 0)
    await timer.evaluate(bar => { bar.getAnimations()[0].currentTime = 7900 })
    await timer.waitFor({state: 'detached', timeout: 2000})
    assert.equal(await matches(), before)
    await page.reload()
    await page.locator('#avatars [aria-pressed="true"][value="aqua"]').waitFor()
    await page.click('#add-id')
    await page.locator('.riot-select').first().click()
    assert.equal(await field.inputValue(), 'Вега#RU1')
    await field.fill('Demo #RU1')
    await field.press('Enter')
    assert.equal(await field.getAttribute('aria-invalid'), 'true')
    await field.fill('Игрок#EUW')
    await field.press('Enter')
    await page.reload()
    assert.equal(await field.inputValue(), 'Игрок#EUW')
    const sibling = await context.newPage()
    await sibling.goto(page.url())
    await sibling.click('#reset-demo')
    await page.waitForFunction(() => document.querySelector('#riot-id').value === 'Вега#RU1')
    await page.click('#add-id')
    await sibling.click('#add-id')
    await page.locator('.riot-select').first().click()
    await sibling.locator('.riot-select').first().click()
    await field.fill('Черновик#RU1')
    await sibling.fill('#riot-id', 'Другой#EUW')
    await sibling.press('#riot-id', 'Enter')
    await page.getByText(/изменён в другой вкладке/).waitFor()
    assert.equal(await field.inputValue(), 'Черновик#RU1')
    await sibling.close()
    const other = await browser.newPage()
    await other.goto(page.url())
    assert.equal(await other.inputValue('#riot-id'), 'Вега#RU1')
    await other.close()
    await page.click('#reset-demo')
    await page.reload()
    assert.equal(await field.inputValue(), 'Вега#RU1')
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked') } })
    })
    await page.reload()
    assert.equal(await field.inputValue(), 'Вега#RU1')
    await page.click('#add-id')
    await page.locator('.riot-select').first().click()
    await field.fill('Другой#RU1')
    await page.click('#riot-profile [type=submit]')
    assert.match(await page.innerText('#save-note'), /заблокировал/)
    assert.equal(await field.inputValue(), 'Другой#RU1')
    await page.clock.setFixedTime(new Date('2027-03-14T21:00:00Z'))
    await page.goto(server.resolvedUrls.local[0] + 'tournaments/')
    await page.locator('.coupon.opened').waitFor()
    assert.equal(await page.locator('.opened .obverse h2').textContent(), 'Hextech Cup')
    assert.equal(await page.locator('.coupon:not(.opened)').count(), 2)
    assert.equal(await page.locator('main [href*="rift-crown"], .program, .help').count(), 0)
    await page.locator('.opened .obverse .open-event').click()
    await page.waitForSelector('.event-hero')
    assert.equal(await page.locator('main h1').textContent(), 'Hextech Cup')
    await page.clock.setFixedTime(new Date('2027-06-12T12:00:00Z'))
    await page.goto(server.resolvedUrls.local[0] + 'tournaments/')
    await page.locator('.coupon.opened').waitFor()
    assert.equal(await page.locator('.coupon').count(), 1)
    assert.equal(await page.locator('.station').count(), 1)
    assert.equal(await page.evaluate(() => document.documentElement.scrollHeight), page.viewportSize().height)
    await page.clock.setFixedTime(new Date('2027-06-14T12:00:00Z'))
    await page.goto(server.resolvedUrls.local[0] + 'tournaments/')
    await page.locator('.empty-catalog').waitFor()
    assert.equal(await page.locator('.coupon, .station').count(), 0)
    assert.deepEqual(apiCalls, [])
    console.log('Pages demo: validation, local save, isolation, reset and blocked storage passed')
  } finally {
    await context.close()
    await server.close()
  }
}

await build()
await mkdir('.local/route-checks', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const mode of ['dev', 'preview']) {
    const server = mode === 'dev'
      ? await createServer({ mode: 'test', server: { host: '127.0.0.1', port: 0 } })
      : await preview({ mode: 'test', preview: { host: '127.0.0.1', port: 0 } })
    if (mode === 'dev') await server.listen()
    const context = await browser.newContext({ viewport: { width: 1512, height: 945 } })
    const page = await context.newPage()
    await page.clock.setFixedTime(beforeCup)
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    // Routing disables HTTP cache. Sample every frame from the new document,
    // not just the final DOM after the entry module has replaced it.
    await page.route(/\/(src\/main\.js|assets\/index-[^/]+\.js)(\?.*)?$/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 180))
      await route.continue()
    })
    await page.addInitScript(() => {
      window.routeFrames = []
      window.homeVisibleFrames = 0
      requestAnimationFrame(function tick() {
        if (location.hash === '#schedule') {
          const home = document.querySelector('#home')
          const rect = home?.getBoundingClientRect()
          if (rect?.bottom > 1 && rect.top < innerHeight && getComputedStyle(home).visibility === 'visible')
            window.homeVisibleFrames++
        }
        const heading = document.querySelector('main h1')
        if (heading && heading.getBoundingClientRect().height && getComputedStyle(heading).visibility !== 'hidden') {
          window.routeFrames.push({ text: heading.textContent.trim(), hub: document.body.classList.contains('hub') })
        }
        requestAnimationFrame(tick)
      })
    })
    const base = server.resolvedUrls.local[0]
    async function check(action, expected) {
      await action()
      await page.waitForLoadState('networkidle')
      const frames = await page.evaluate(() => window.routeFrames)
      assert(frames.length > 0, 'No visible frames sampled')
      assert(frames.every((frame) => frame.text === expected && frame.hub), JSON.stringify(frames))
      assert.equal(await page.locator('main #home').count(), 0)
      await page.screenshot({ path: `.local/route-checks/${mode}-${expected === 'Турниры 2027' ? 'tournaments' : 'account'}.png` })
    }
    try {
      await checkApplications(context, base, false)
      // HTML itself must contain the route even without JavaScript.
      for (const [path, title] of [['account', 'Личный кабинет'], ['tournaments', 'Турниры 2027']]) {
        const html = await (await fetch(base + path)).text()
        const main = html.match(/<main>([\s\S]*?)<\/main>/)[1]
        assert(main.replace(/<[^>]*>/g, '').includes(title))
        assert(!main.includes('id="home"'))
        await check(() => page.goto(base + path), title)
        await check(() => page.reload(), title)
        await check(() => page.goto(base + path + '/?check=1'), title)
      }
      await page.goto(base, { waitUntil: 'networkidle' })
      await check(() => page.locator('header a[href="/account/"]').click(), 'Личный кабинет')
      await page.locator('header .nav-toggle').click()
      await check(() => page.locator('header a[href="/tournaments/"]').click(), 'Турниры 2027')
      await check(() => page.goBack(), 'Личный кабинет')
      await check(() => page.goForward(), 'Турниры 2027')
      await page.goto(base + 'tournaments/rift-crown/#schedule')
      await page.locator('#schedule').waitFor()
      await page.waitForFunction(
        () => Math.abs(document.getElementById('schedule').getBoundingClientRect().top - document.querySelector('header').offsetHeight) < 2,
      )
      assert.equal(await page.locator('main section').count(), 6)
      await page.waitForLoadState('networkidle')
      assert.equal(await page.evaluate(() => window.homeVisibleFrames), 0)
      let releaseProfile
      const profileResponse = new Promise((resolve) => { releaseProfile = resolve })
      const account = 'Вега#RU1'
      let owner = '101'
      await page.route('**/api/me', async (route) => {
        await profileResponse
        await route.fulfill({ json: {
          configured: true, canSync: true, user: { id: owner, name: 'Captain ' + owner, username: 'captain' },
          riotIds: owner === '101' ? [account] : [], version: 1,
        } })
      })
      await page.route('**/api/stats', route => {
        assert.deepEqual(route.request().postDataJSON(), {owner: '101', version: 1})
        const sides = ['Синяя', 'Красная'].map((name, i) => ({
          team: {name, color: i ? 'red' : 'blue'}, win: !i,
          players: ['Gnar', 'Vi', 'Ahri', 'Jinx', 'Lulu'].map((id, role) => ({
            champion: {id, name: id}, self: !i && !role, role, level: 14, items: Array(7).fill(0),
            kills: i ? 3 : 4, deaths: i ? 4 : 3, assists: 6, damage: 12000, gold: 9000, vision: 16, cs: 150,
          })),
        }))
        const start = Date.UTC(2026, 8, 1)
        return route.fulfill({json: {
          start, series: [[{date: start, games: 1, wins: 1}]], missing: [], more: false,
          solo: [{id: 'RU_1', started: start, seconds: 1450, account, sides}],
        }})
      })
      await page.goto(base + 'account', { waitUntil: 'domcontentloaded' })
      try {
        await page.waitForTimeout(350)
        assert(!(await page.locator('.discord-button').isVisible()))
      } finally {
        releaseProfile()
      }
      await page.locator('#member').waitFor({ state: 'visible' })
      assert.equal(await page.locator('.history').count(), 0)
      await page.click('#sync-stats')
      await page.getByText('Турнирных игр пока нет.', {exact: false}).waitFor()
      await page.getByRole('button', {name: /Скримы/}).click()
      await page.getByText('Сыгранных скримов пока нет.', {exact: false}).waitFor()
      assert.equal(await page.locator('.pills button').count(), 2)
      assert.equal(await page.locator('.match').count(), 0)
      await page.click('#add-id')
      await page.fill('#riot-id', 'Черновик#RU1')
      owner = '102'
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
      await page.getByText('Captain 102').waitFor()
      assert.equal(await page.locator('.history, .riot-card').count(), 0)
      assert.equal(await page.inputValue('#riot-id'), '')
      assert(!await page.isVisible('#riot-profile'))
      assert.deepEqual(errors, [])
      console.log(mode + ': initial HTML, delayed-JS frames, direct URLs, reload, links, history and schedule passed')
    } finally {
      await context.close()
      if (mode === 'dev') await server.close()
      else await new Promise((resolve, reject) => server.httpServer.close((error) => error ? reject(error) : resolve()))
    }
  }
  await checkPagesDemo(browser)
} finally {
  await browser.close()
}
