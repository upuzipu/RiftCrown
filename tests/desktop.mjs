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
const settled = () => page.waitForFunction(() => !document.documentElement.classList.contains('lenis-scrolling'))
const note = page.locator('.briefing > div:not([hidden])')
const flat = () => page.waitForFunction(() =>
  scrollY === 0 && getComputedStyle(document.querySelector('main')).transform === 'none' &&
  getComputedStyle(document.querySelector('.briefing')).opacity === '0',
)
const jump = async (id) => {
  if (id === 'home') await click('header .brand')
  else if (id === 'join') {
    await jump('prizes')
    await click('#prizes .cta')
  } else await click('header nav a[href="#' + id + '"]')
  await page.waitForFunction((id) => {
    const target = document.getElementById(id)
    const goal = Math.max(0, target.offsetTop - document.querySelector('header').offsetHeight)
    return location.hash === '#' + id && Math.abs(scrollY - goal) < 2
  }, id)
  await settled()
  if (id === 'home') await flat()
  if (!(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))) {
    assert.equal(await note.getAttribute('data-section'), id)
  }
  console.log('Navigation', id)
}
try {
  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
  assert.equal(await page.locator('section').count(), 6)
  assert.equal(await page.evaluate(() => document.body.scrollWidth), 1512)
  await page.waitForFunction(() => document.body.dataset.ready === 'true')
  assert.equal(await page.locator('img, picture, audio, video, #sound').count(), 0)
  assert(await page.locator('header a[href="/account"]').isVisible())
  assert.equal(await page.locator('.flight-bar, #arrow, #north, #tunnel, section[inert]').count(), 0)
  assert.equal(
    await page.locator('header .brand').evaluate((el) => getComputedStyle(el, '::before').content),
    'none',
  )
  const canvas = page.locator('#home .art')
  assert(await canvas.evaluate((el) => !!el.getContext('2d')))
  // Capture only visible artwork without triggering scrollIntoView.
  const captureArt = () => page.screenshot({ clip: { x: 810, y: 170, width: 470, height: 610 } })
  const initial = await captureArt()
  await page.waitForTimeout(300)
  assert(!initial.equals(await captureArt()))
  await flat()
  assert.equal(await page.locator('#home').evaluate((el) => el.getBoundingClientRect().width), 1512)
  await page.mouse.wheel(0, 144)
  await page.waitForFunction(() => scrollY > 0)
  const motion = await page.evaluate(async () => {
    const main = document.querySelector('main')
    const seam = document.getElementById('about')
    const frames = []
    const start = performance.now()
    do {
      await new Promise(requestAnimationFrame)
      frames.push({ y: scrollY, top: seam.getBoundingClientRect().top, transform: main.style.transform })
    } while (performance.now() - start < 1450)
    return frames
  })
  const projection = motion.at(-1).transform
  assert.match(projection, /rotateX\(52deg\)/)
  assert(new Set(motion.map((frame) => frame.transform)).size > 5, 'The first scroll must gradually tilt the page')
  assert(motion.slice(-8).every((frame) => frame.transform === projection))
  assert(Math.abs(motion.at(-1).y - 144) < 2)
  assert(motion.slice(-8).every((frame) => frame.y === motion.at(-1).y && frame.top === motion.at(-1).top))
  assert.equal(await page.locator('.briefing').evaluate((el) => getComputedStyle(el).opacity), '1')
  assert.match(await note.innerText(), /13–14 марта 2027/)
  assert.match(await note.innerText(), /500 000 ₽/)
  await page.mouse.wheel(0, -143)
  await page.waitForFunction(() => scrollY === 1)
  await settled()
  assert.equal(await page.locator('main').evaluate((el) => el.style.transform), projection)
  await page.mouse.wheel(0, 450)
  await page.waitForTimeout(90)
  await page.mouse.wheel(0, -700)
  await flat()
  await settled()
  await click('#home .rules-link')
  assert(await page.locator('#rules-modal').isVisible())
  await page.keyboard.press('Escape')
  assert(await page.locator('#home .rules-link').evaluate((el) => document.activeElement === el))
  await flat()
  await page.keyboard.press('Tab')
  await page.waitForFunction(() => {
    const el = document.getElementById('calendar-link')
    const box = el.getBoundingClientRect()
    return document.activeElement === el && box.top > document.querySelector('header').offsetHeight && box.bottom < innerHeight
  })
  await jump('home')
  await page.keyboard.press('PageDown')
  await page.waitForFunction(() => scrollY > 250)
  await settled()
  await jump('home')
  await click('#home .cta')
  await page.waitForFunction(() => location.hash === '#join' && scrollY > 3000)
  await settled()
  await jump('home')

  await jump('about')
  assert.match(await note.innerText(), /Отборочные[\s\S]*Плей-офф[\s\S]*Гранд-финал/)
  assert(await page.getByRole('heading', { name: 'Отборочные' }).isVisible())
  await page.mouse.wheel(0, 250)
  await page.waitForFunction(() => {
    const stages = document.querySelectorAll('.rounds li')
    return new DOMMatrix(getComputedStyle(stages[0]).transform).a <
      new DOMMatrix(getComputedStyle(stages[2]).transform).a
  })
  await settled()
  await jump('schedule')
  assert.match(await note.innerText(), /13 марта/)
  await click('.days button:last-of-type')
  assert.match(await note.innerText(), /14 марта/)
  assert.match(await note.innerText(), /19:00/)
  assert.match(await page.locator('#events').innerText(), /Гранд-финал/)
  const [file] = await Promise.all([page.waitForEvent('download'), click('#calendar-link')])
  const text = await readFile(await file.path(), 'utf8')
  assert.equal(text.match(/BEGIN:VEVENT/g)?.length, 8)
  assert.match(text, /DTSTART:20270314T160000Z/)
  await jump('prizes')
  const crown = page.locator('#prizes .art')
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
  assert.match(
    await page.locator('.success p').innerText(),
    /Черновик сохранён в этом браузере.*Организаторы состав не получили.*не зарегистрирована/,
  )
  await page.reload({ waitUntil: 'networkidle' })
  await settled()
  await click('#register')
  assert.equal(await page.locator('.success h3').innerText(), 'Rift Five')
  await click('#edit')
  assert.equal(await page.inputValue('input[name="id4"]'), 'Player5#RU1')
  await page.keyboard.press('Escape')
  await jump('home')
  assert(await page.locator('header a[href="/account"]').isVisible())
  const frames = await page.evaluate(async () => {
    const times = []
    const seams = new Set()
    const sections = [...document.querySelectorAll('main section')]
    let start
    const distance = document.documentElement.scrollHeight - innerHeight
    await new Promise((resolve) =>
      requestAnimationFrame(function tick(t) {
        start ??= t
        times.push(t)
        for (const section of sections.slice(1)) {
          const box = section.getBoundingClientRect()
          if (
            box.top > 160 &&
            box.top < innerHeight - 120 &&
            Math.abs(section.previousElementSibling.getBoundingClientRect().bottom - box.top) < 1
          )
            seams.add(section.id)
        }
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
      seams: [...seams],
      fps: Math.round((1000 * dt.length) / (times.at(-1) - start)),
      p95: dt[Math.floor(dt.length * 0.95)],
      max: dt.at(-1),
    }
  })
  console.log('Scroll at 1512x945', frames)
  assert.equal(frames.seams.length, 5)
  await settled()
  await click('header a[href="/account"]')
  await page.waitForFunction(() => document.querySelector('#team-name')?.textContent === 'Rift Five')
  assert.equal(await page.locator('#players li').count(), 5)
  assert.match(
    await page.locator('#draft-note').innerText(),
    /Черновик.*в этом браузере.*не зарегистрирована/,
  )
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
  await click('main a[href="/#schedule"]')
  await page.waitForFunction(() => document.body.dataset.ready === 'true', null, { timeout: 20000 })
  await settled()
  await page.waitForFunction(
    () => Math.abs(document.getElementById('schedule').getBoundingClientRect().top - document.querySelector('header').offsetHeight) < 2,
  )
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
  await page.mouse.wheel(0, 260)
  await page.waitForTimeout(140)
  assert.equal(await page.locator('main').evaluate((el) => getComputedStyle(el).transform), 'none')
  assert.equal(await note.count(), 0)
  await jump('about')
  await jump('faq')
  assert.equal(await page.locator('#faq h2').evaluate((el) => getComputedStyle(el).opacity), '1')
  let accountTeam = null
  let saves = 0
  await page.route('**/api/me', (route) =>
    route.fulfill({
      json: {
        configured: true,
        user: { id: '101', name: 'Test captain', username: 'captain' },
        team: accountTeam,
      },
    }),
  )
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
  assert.match(
    await page.locator('.success p').innerText(),
    /Черновик сохранён в аккаунте.*не зарегистрирована/,
  )
  await page.reload({ waitUntil: 'networkidle' })
  assert.match(
    await page.locator('#draft-note').innerText(),
    /Черновик сохранён в аккаунте.*не зарегистрирована/,
  )
  await page.goto(server.resolvedUrls.local[0] + 'tournaments', { waitUntil: 'networkidle' })
  await click('.featured [data-register]')
  assert.match(
    await page.locator('.success p').innerText(),
    /Черновик сохранён в аккаунте.*не зарегистрирована/,
  )
  assert.deepEqual(errors, [])
  console.log('All 6 sections passed.')
} finally {
  await browser.close()
  await server.close()
}
