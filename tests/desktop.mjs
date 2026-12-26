import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { readFile } from 'node:fs/promises'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1512, height: 945 }, locale: 'ru-RU' })
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text())
})
page.setDefaultTimeout(7500)
const click = (selector) => page.locator(selector).first().click()
const jump = async (id) => {
  if (id === 'home') await click('header .brand')
  else if (id === 'join') await click('.flight-bar a[href="#join"]')
  else await click('header nav a[href="#' + id + '"]')
  await page.waitForFunction(
    (id) =>
      location.hash === '#' + id && Math.abs(document.getElementById(id).getBoundingClientRect().top) < 2,
    id,
  )
  await page.waitForTimeout(500)
}
try {
  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
  assert.equal(await page.locator('section').count(), 6)
  assert.equal(await page.evaluate(() => document.body.scrollWidth), 1512)
  await page.waitForFunction(() => document.body.dataset.ready === 'true')
  assert.equal(await page.locator('img, picture, audio, video, #sound').count(), 0)
  assert(await page.locator('header a[href="/account"]').isVisible())
  const canvas = page.locator('#flight')
  assert(await canvas.evaluate((el) => !!el.getContext('2d')))
  const initial = await canvas.screenshot()
  await page.waitForTimeout(300)
  assert(!initial.equals(await canvas.screenshot()))
  const jumpThrough = async (selector, label) => {
    await click(selector)
    await page.waitForFunction(
      (label) =>
        location.hash === label && Math.abs(document.querySelector(label).getBoundingClientRect().top) < 2,
      label,
    )
    assert.equal(await page.locator('.frame:not([inert])').count(), 1)
    assert.equal(await page.locator('section:has(.frame:not([inert]))').getAttribute('id'), label.slice(1))
  }
  await jumpThrough('#home .cta', '#join')
  await jumpThrough('.next', '#home')
  await page.mouse.wheel(0, 110)
  await page.waitForFunction(() => Math.abs(document.getElementById('about').getBoundingClientRect().top) < 2)
  await jump('home')
  await page.evaluate(() => {
    window.wheelTimes = []
    requestAnimationFrame(function tick(t) {
      window.wheelTimes.push(t)
      if (scrollY < 410 && t - window.wheelTimes[0] < 4000) requestAnimationFrame(tick)
    })
  })
  await page.mouse.wheel(0, 540)
  await page.waitForFunction(() => scrollY >= 410)
  const intervals = await page.evaluate(() =>
    window.wheelTimes.slice(1).map((t, i) => Math.round(t - window.wheelTimes[i])),
  )
  console.log('Wheel tilt, peak frame (ms)', Math.max(...intervals))
  const tilt = await page.evaluate(() => {
    const frame = document.querySelector('.frame:not([inert])')
    return [frame.style.transform, document.querySelector('#flight').style.transform]
  })
  assert.match(tilt[0], /rotateX/)
  assert.equal(tilt[0], tilt[1])
  await page.mouse.wheel(0, -630)
  await page.waitForFunction(() => scrollY < 2)
  await click('.rules-link')
  assert(await page.locator('#rules-modal').isVisible())
  await page.keyboard.press('Escape')

  await jump('about')
  assert.equal(await page.innerText('.current'), '02')
  await jump('schedule')
  await click('.days button:last-of-type')
  assert.match(await page.locator('#events').innerText(), /Гранд-финал/)
  const [file] = await Promise.all([page.waitForEvent('download'), click('#calendar-link')])
  const text = await readFile(await file.path(), 'utf8')
  assert.equal(text.match(/BEGIN:VEVENT/g)?.length, 8)
  assert.match(text, /DTSTART:20270314T160000Z/)
  await jump('prizes')
  const crown = page.locator('#flight')
  assert(
    await crown.evaluate(
      (c) =>
        c.tabIndex < 0 && !c.onpointerdown && !c.onkeydown && getComputedStyle(c).pointerEvents === 'none',
    ),
  )
  const firstView = await crown.screenshot()
  await page.waitForTimeout(540)
  assert(!firstView.equals(await crown.screenshot()))
  await jump('faq')
  await click('summary')
  assert(await page.locator('details[open] p').isVisible())
  await click('details:nth-of-type(2) summary')
  assert.equal(await page.locator('details[open]').count(), 1)
  await jump('join')
  await click('#register')
  await page.fill('input[name="team"]', 'Rift Five')
  for (let i = 0; i < 5; i++) await page.fill('input[name="id' + i + '"]', 'Player' + (i % 4) + '#RU1')
  await click('form button')
  assert.match(await page.locator('.error').innerText(), /дважды/)
  await page.fill('input[name="id4"]', 'Player5#RU1')
  await click('form button')
  assert(await page.locator('.success').isVisible())
  assert.match(await page.locator('.success p').innerText(), /Черновик сохранён в этом браузере.*Организаторы состав не получили.*не зарегистрирована/)
  await page.reload({ waitUntil: 'networkidle' })
  await click('#register')
  assert.equal(await page.locator('.success h3').innerText(), 'Rift Five')
  await click('#edit')
  assert.equal(await page.inputValue('input[name="id4"]'), 'Player5#RU1')
  await page.keyboard.press('Escape')
  await jump('home')
  assert(await page.locator('header a[href="/account"]').isVisible())
  const frames = await page.evaluate(async () => {
    const times = []
    let start
    const distance = document.documentElement.scrollHeight - innerHeight
    await new Promise((resolve) =>
      requestAnimationFrame(function tick(t) {
        start ??= t
        times.push(t)
        const progress = Math.min(1, (t - start) / 5800)
        scrollTo(0, distance * progress)
        if (progress === 1) resolve()
        else requestAnimationFrame(tick)
      }),
    )
    const dt = times
      .slice(1)
      .map((t, i) => t - times[i])
      .sort((a, b) => a - b)
    return {
      fps: Math.round((1000 * dt.length) / (times.at(-1) - start)),
      p95: dt[Math.floor(dt.length * 0.95)],
      max: dt.at(-1),
    }
  })
  console.log('Scroll at 1512x945', frames)
  await click('header a[href="/account"]')
  await page.waitForFunction(() => document.querySelector('#team-name')?.textContent === 'Rift Five')
  assert.equal(await page.locator('#players li').count(), 5)
  assert.match(await page.locator('#draft-note').innerText(), /Черновик.*в этом браузере.*не зарегистрирована/)
  await click('[data-editor]')
  assert.equal(await page.inputValue('input[name="team"]'), 'Rift Five')
  await page.keyboard.press('Escape')
  await click('header a[href="/tournaments"]')
  await click('.event-footer [data-rules]')
  assert(await page.locator('#rules-modal').isVisible())
  await page.keyboard.press('Escape')
  await click('.featured [data-register]')
  assert.equal(await page.innerText('.success h3'), 'Rift Five')
  assert.match(await page.locator('.success p').innerText(), /Черновик.*в этом браузере.*не зарегистрирована/)
  await page.keyboard.press('Escape')
  await click('a[href="/#schedule"]')
  await page.waitForFunction(
    () => Math.abs(document.querySelector('#schedule').getBoundingClientRect().top) < 2,
  )
  await page.waitForFunction(() => document.body.dataset.ready === 'true', null, { timeout: 20000 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
  assert(!(await page.locator('body').evaluate((el) => el.classList.contains('stage'))))
  await jump('about')
  await jump('faq')
  assert.equal(await page.locator('#faq h2').evaluate((el) => getComputedStyle(el).opacity), '1')
  const legacy = {
    team: 'Legacy Five', id0: 'Rift#RU1', id1: 'Blue Fox #RU1',
    id2: 'Edge#RU1', id3: 'Bolt#RU1', id4: 'Fish#RU1', id5: '',
  }
  const accountUrl = server.resolvedUrls.local[0] + 'account'
  await page.evaluate((team) => localStorage.setItem('rift-crown-2027', JSON.stringify(team)), legacy)
  await page.goto(accountUrl, { waitUntil: 'networkidle' })
  assert.equal(await page.locator('#players li').count(), 5)
  await click('[data-editor]')
  assert.equal(await page.inputValue('[name=id1]'), legacy.id1)
  await page.fill('[name=id1]', legacy.id0)
  await click('form button')
  assert.match(await page.locator('.error').innerText(), /дважды/)
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('rift-crown-2027'))), legacy)
  await page.keyboard.press('Escape')
  await page.route('**/api/me', (route) => route.fulfill({ json: {
    configured: true, user: { id: '101', name: 'Captain', username: 'captain' }, team: null,
  } }))
  const save = page.waitForRequest((request) => request.url().endsWith('/api/team') && request.method() === 'PUT')
  await page.route('**/api/team', (route) => route.fulfill({ json: { team: route.request().postDataJSON() } }))
  await page.goto(accountUrl, { waitUntil: 'networkidle' })
  await click('#restore')
  assert.equal(await page.inputValue('[name=id1]'), legacy.id1)
  await page.fill('[name=id1]', 'Blue Fox#RU1')
  await click('form button')
  assert.deepEqual((await save).postDataJSON(), { ...legacy, id1: 'Blue Fox#RU1', owner: '101' })
  assert.deepEqual(errors, [])
  let accountTeam = null
  let saves = 0
  await page.route('**/api/me', (route) => route.fulfill({ json: {
    configured: true, user: { id: '101', name: 'Test captain', username: 'captain' }, team: accountTeam,
  } }))
  await page.route('**/api/team', async (route) => {
    saves++
    const { owner, ...team } = route.request().postDataJSON()
    assert.equal(owner, '101')
    accountTeam = team
    await route.fulfill({ json: { team } })
  })
  await page.goto(server.resolvedUrls.local[0] + 'account', { waitUntil: 'networkidle' })
  assert.equal(await page.locator('#team-name').innerText(), '')
  assert.equal(saves, 0)
  await click('#restore')
  assert.equal(await page.inputValue('input[name="team"]'), 'Rift Five')
  assert.equal(saves, 0)
  await click('form button')
  await page.waitForFunction(() => !document.querySelector('.success').hidden)
  assert.equal(saves, 1)
  assert.match(await page.locator('.success p').innerText(), /Черновик сохранён в аккаунте.*не зарегистрирована/)
  await page.reload({ waitUntil: 'networkidle' })
  assert.match(await page.locator('#draft-note').innerText(), /Черновик сохранён в аккаунте.*не зарегистрирована/)
  await page.goto(server.resolvedUrls.local[0] + 'tournaments', { waitUntil: 'networkidle' })
  await click('.featured [data-register]')
  assert.match(await page.locator('.success p').innerText(), /Черновик сохранён в аккаунте.*не зарегистрирована/)
  console.log('All 6 sections passed.')
} finally {
  await browser.close()
  await server.close()
}
