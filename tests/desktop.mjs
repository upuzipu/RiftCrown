import './moscow.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { readFile } from 'node:fs/promises'

const server = await createServer({ mode: 'test', server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1512, height: 945 }, locale: 'ru-RU' })
// Keep the event upcoming while GSAP's clock continues to advance.
await page.clock.setSystemTime(new Date('2027-03-01T10:00:00Z'))
const base = server.resolvedUrls.local[0]
const tournament = base + 'tournaments/rift-crown/'
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text())
})
page.setDefaultTimeout(7500)
const click = (selector) => page.locator(selector).first().click()
const settled = () => page.waitForFunction(() => !document.documentElement.classList.contains('lenis-scrolling'))
async function checkArtShape(id) {
  const scale = await page.locator('#' + id + ' .art').evaluate(canvas => {
    const rect = canvas.getBoundingClientRect()
    return [rect.width / canvas.offsetWidth, rect.height / canvas.offsetHeight]
  })
  assert(scale[0] > 0 && Math.abs(scale[0] / scale[1] - 1) < .005, id + ' artwork distorted: ' + scale)
}

const note = id => page.locator(`.briefing > div[data-section="${id}"]:not([hidden])`)
async function checkNotes(id) {
  const tips = await note(id).locator('p').evaluateAll(labels => labels.map((label, index) => {
    const svg = label.querySelector('svg')
    const { width, height } = svg.viewBox.baseVal
    const tip = new DOMPoint(width, height).matrixTransform(svg.getScreenCTM())
    const target = document.querySelector(label.dataset.anchor).getBoundingClientRect()
    const offset = Math.abs(tip.y - (target.top + target.bottom) / 2)
    const inside = index ? -4 : 4
    const hitsPage = dx => !!document.elementFromPoint(tip.x + dx, tip.y)?.closest('section')
    return {
      y: tip.y, width: label.getBoundingClientRect().width, anchor: label.dataset.anchor,
      visible: Number(getComputedStyle(label).opacity) > 0,
      onEdge: hitsPage(inside) && !hitsPage(-inside),
      // A trapezoid's projected centre is a little above its bounding box centre.
      aligned: offset < 2 + target.height * .06,
    }
  }))
  assert.equal(tips.length, 2)
  assert(tips.every(tip => tip.visible && tip.onEdge && tip.aligned), JSON.stringify(tips))
  return tips
}
const flat = () => page.waitForFunction(() =>
  scrollY === 0 && getComputedStyle(document.querySelector('main')).transform === 'none' &&
  getComputedStyle(document.querySelector('.briefing')).opacity === '0',
)
const jump = async (id) => {
  if (id === 'join') {
    await jump('prizes')
    await click('#prizes .cta')
  } else await page.evaluate(id => {
    history.replaceState(null, '', location.pathname)
    location.hash = id
  }, id)
  await page.waitForFunction((id) => {
    const target = document.getElementById(id)
    const goal = Math.max(0, target.offsetTop - document.querySelector('header').offsetHeight)
    return location.hash === '#' + id && Math.abs(scrollY - goal) < 2
  }, id)
  await settled()
  if (id === 'home') await flat()
  if (id !== 'home' && !(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))) {
    // A fragment jump can finish before the camera has tilted.
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.briefing')).opacity === '1')
    await checkNotes(id)
  }
  console.log('Navigation', id)
}
try {
  await page.goto(base, { waitUntil: 'networkidle' })
  await click('.opening a[href="/tournaments/"]')
  await page.waitForSelector('.coupon.opened')
  assert.equal(await page.locator('.coupon.opened').count(), 1)
  assert.equal(await page.locator('#space, .briefing, [data-register]').count(), 0)
  await click('.opened .obverse .open-event[href="/tournaments/rift-crown/"]')
  await page.waitForURL(tournament)
  await page.waitForLoadState('networkidle')
  assert.equal(await page.locator('section').count(), 6)
  assert.equal(await page.evaluate(() => document.body.scrollWidth), 1512)
  await page.waitForFunction(() => document.body.dataset.ready === 'true')
  assert.equal(await page.locator('img, picture, audio, video, #sound').count(), 0)
  assert(await page.locator('header a[href="/account/"]').isVisible())
  assert.equal(await page.locator('.flight-bar, #arrow, #north, #tunnel, section[inert]').count(), 0)
  assert.equal(
    await page.locator('header .brand').evaluate((el) => getComputedStyle(el, '::before').content),
    'none',
  )
  const families = await page.evaluate(() => ['#home h1', '#about .lead', '#events time'].map(selector =>
    getComputedStyle(document.querySelector(selector)).fontFamily.split(',')[0].replaceAll('"', ''),
  ))
  assert.deepEqual(families, ['Unbounded Variable', 'Manrope Variable', 'IBM Plex Mono'])
  const canvas = page.locator('#home .art')
  assert(await canvas.evaluate((el) => !!el.getContext('2d')))
  // Capture only visible artwork without triggering scrollIntoView.
  const captureArt = () => page.screenshot({ clip: { x: 810, y: 170, width: 470, height: 610 } })
  const initial = await captureArt()
  await page.waitForTimeout(300)
  assert(!initial.equals(await captureArt()))
  await flat()
  assert.equal(await page.locator('#home').evaluate((el) => el.getBoundingClientRect().width), 1512)
  const titleShadow = () => page.locator('#home h1 span').first().evaluate(el => {
    const layer = getComputedStyle(el, '::before')
    return layer.content === 'none' || Number(layer.opacity) === 0 ? 'none' : layer.textShadow
  })
  assert.equal(await titleShadow(), 'none')
  assert.equal(await page.locator('body[data-preparing-flight]').count(), 0)
  assert(await page.locator('#home .kern-t').evaluate((el) => parseFloat(getComputedStyle(el).marginLeft) > 0))
  await page.mouse.wheel(0, 144)
  await page.waitForFunction(() => scrollY > 0)
  const motion = await page.evaluate(async () => {
    const main = document.querySelector('main')
    const seam = document.getElementById('about')
    const shadow = getComputedStyle(document.querySelector('#home h1 span'), '::before')
    const frames = []
    const start = performance.now()
    do {
      await new Promise(requestAnimationFrame)
      frames.push({ y: scrollY, top: seam.getBoundingClientRect().top, transform: main.style.transform, shadow: Number(shadow.opacity) })
    } while (performance.now() - start < 1450)
    return frames
  })
  const projection = motion.at(-1).transform
  assert.match(projection, /rotateX\(68deg\)/)
  assert.notEqual(await titleShadow(), 'none')
  assert.equal(motion.at(-1).shadow, 1)
  assert(new Set(motion.map(frame => frame.shadow)).size > 5, 'The title shadow must fade in with the tilt')
  await checkArtShape('home')
  assert.match(projection, /scale\(0\.32,/)
  assert(new Set(motion.map((frame) => frame.transform)).size > 5, 'The first scroll must gradually tilt the page')
  assert(motion.slice(-8).every((frame) => frame.transform === projection))
  assert(Math.abs(motion.at(-1).y - 144) < 2)
  assert(motion.slice(-8).every((frame) => frame.y === motion.at(-1).y && frame.top === motion.at(-1).top))
  assert.equal(await page.locator('.briefing').evaluate((el) => getComputedStyle(el).opacity), '1')
  await checkNotes('home')
  assert.match(await note('home').innerText(), /13–14 марта 2027/)
  assert.match(await note('home').innerText(), /500 000 ₽/)
  await page.mouse.wheel(0, -143)
  await page.waitForFunction(() => scrollY === 1)
  await settled()
  assert.equal(await page.locator('main').evaluate((el) => el.style.transform), projection)
  await page.mouse.wheel(0, 450)
  await page.waitForTimeout(90)
  await page.mouse.wheel(0, -700)
  await page.waitForFunction(() => {
    const opacity = Number(getComputedStyle(document.querySelector('#home h1 span'), '::before').opacity)
    return scrollY === 0 && opacity > 0 && opacity < 1
  })
  await flat()
  assert.equal(await titleShadow(), 'none')
  await settled()
  const toggle = page.getByRole('switch', { name: 'Анимации' })
  await toggle.press('Space')
  assert.equal(await toggle.getAttribute('aria-checked'), 'false')
  await toggle.press('Space')
  assert.equal(await toggle.getAttribute('aria-checked'), 'true')
  await click('#home button[data-rules]')
  assert(await page.locator('#rules-modal').isVisible())
  await page.keyboard.press('Escape')
  assert(await page.locator('#home button[data-rules]').evaluate((el) => document.activeElement === el))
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
  assert.match(await note('about').innerText(), /Отборочные[\s\S]*Плей-офф[\s\S]*Гранд-финал/)
  assert(await page.getByRole('heading', { name: 'Отборочные' }).isVisible())
  await page.mouse.wheel(0, 250)
  await page.waitForFunction(() => {
    const stages = document.querySelectorAll('.rounds li')
    return new DOMMatrix(getComputedStyle(stages[0]).transform).a <
      new DOMMatrix(getComputedStyle(stages[2]).transform).a
  })
  await settled()
  await jump('schedule')
  assert.match(await note('schedule').innerText(), /13 марта/)
  await click('.days button:last-of-type')
  assert.match(await note('schedule').innerText(), /14 марта/)
  assert.match(await note('schedule').innerText(), /19:00/)
  assert.match(await page.locator('#events').innerText(), /Гранд-финал/)
  await checkNotes('schedule')
  const [file] = await Promise.all([page.waitForEvent('download'), click('#calendar-link')])
  const text = await readFile(await file.path(), 'utf8')
  assert.equal(text.match(/BEGIN:VEVENT/g)?.length, 8)
  assert.match(text, /DTSTART:20270314T160000Z/)
  await jump('prizes')
  await checkArtShape('prizes')
  const selection = await page.locator('.pot').evaluate((pot) => {
    const range = document.createRange()
    range.selectNodeContents(pot)
    const selection = getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    const style = getComputedStyle(pot, '::selection')
    const prize = range.getBoundingClientRect()
    const heading = document.querySelector('#prizes h2').getBoundingClientRect()
    const payouts = document.querySelector('.payouts').getBoundingClientRect()
    return {
      text: selection.toString(), color: style.color, background: style.backgroundColor, shadow: style.textShadow,
      fits: prize.top > heading.bottom && prize.bottom < payouts.top,
    }
  })
  assert.deepEqual(selection, {
    text: '500 000 ₽', color: 'rgb(245, 245, 245)', background: 'rgb(11, 11, 13)', shadow: 'none', fits: true,
  })
  await page.evaluate(() => getSelection().removeAllRanges())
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
  await jump('draft')
  assert.equal(await page.locator('#faq, .questions, details').count(), 0)
  assert.equal(await page.locator('.draft-roles svg').count(), 5)
  assert.equal(await page.locator('#draft .cta').getAttribute('href'), '/tournaments/rift-crown/draft/')
  assert.equal(await page.locator('#draft .lead').evaluate(el => getComputedStyle(el, '::selection').backgroundColor), 'rgb(255, 135, 94)')
  await checkNotes('draft')
  await jump('join')
  await checkArtShape('join')
  assert.equal(await page.locator('[data-register], #entry, footer').count(), 0)
  assert.equal(await page.locator('#join .cta').getAttribute('href'), '/tournaments/rift-crown/register/')
  await jump('home')
  assert(await page.locator('header a[href="/account/"]').isVisible())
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
  await click('header a[href="/account/"]')
  await page.waitForSelector('#visitor:not([hidden])')
  assert.equal(await page.locator('#riot-profile').isVisible(), false)
  await click('header .nav-toggle')
  await click('header a[href="/tournaments/"]')
  await page.waitForSelector('.coupon.opened')
  assert.equal(await page.locator('.program, .help, .timeline').count(), 0)
  await page.goto(tournament + '#schedule')
  await page.waitForFunction(() => document.body.dataset.ready === 'true', null, { timeout: 20000 })
  await settled()
  await page.waitForFunction(
    () => Math.abs(document.getElementById('schedule').getBoundingClientRect().top - document.querySelector('header').offsetHeight) < 2,
  )
  const far = await checkNotes('schedule')
  await page.mouse.wheel(0, -300)
  await page.waitForFunction(() => document.getElementById('schedule').getBoundingClientRect().top > 120)
  await settled()
  const near = await checkNotes('schedule')
  await page.mouse.wheel(0, 300)
  await page.waitForFunction(() => document.getElementById('schedule').getBoundingClientRect().top < 90)
  await settled()
  const back = await checkNotes('schedule')
  for (const [i, tip] of near.entries()) {
    assert(tip.y > far[i].y && tip.width > far[i].width)
    assert.equal(back[i].anchor, tip.anchor)
    assert(Math.abs(back[i].y - far[i].y) < 1)
  }
  // The face of a heading tapers towards the top, while small controls stay straight.
  const taper = await page.evaluate(() => ['#schedule h2', '.days button'].map(selector => {
    const probe = document.createElement('span')
    probe.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:0'
    document.querySelector(selector).append(probe)
    const top = probe.getBoundingClientRect().width
    probe.style.top = '100%'
    const bottom = probe.getBoundingClientRect().width
    probe.remove()
    return top / bottom
  }))
  assert(taper[0] < .9 && Math.abs(1 - taper[1]) < .01, JSON.stringify(taper))
  const orbits = () => page.locator('.orbits svg').evaluateAll(nodes => nodes.map(el => getComputedStyle(el).transform))
  const start = await orbits()
  assert.equal(start.length, 4)
  await page.waitForTimeout(250)
  assert((await orbits()).every((value, i) => value !== start[i]))
  const position = await page.evaluate(() => scrollY)
  await toggle.evaluate(el => el.click())
  assert.equal(await toggle.getAttribute('aria-checked'), 'false')
  assert.equal(await page.locator('main[data-flat]').count(), 1)
  assert(await page.locator('main .art').evaluateAll(nodes => nodes.every(node => !node.style.transform)))
  assert.equal(await page.locator('.orbits').isVisible(), false)
  assert.equal(await page.evaluate(() => scrollY), position)
  await page.reload({ waitUntil: 'networkidle' })
  assert.equal(await toggle.getAttribute('aria-checked'), 'false')
  assert.equal(await page.locator('main').evaluate(el => getComputedStyle(el).transform), 'none')
  await toggle.evaluate(el => el.click())
  assert.equal(await toggle.getAttribute('aria-checked'), 'true')
  assert.equal(await page.locator('main').evaluate(el => el.style.transform), projection)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('.motion-toggle:disabled').waitFor()
  assert.equal(await toggle.getAttribute('aria-checked'), 'false')
  await page.goto(tournament, { waitUntil: 'networkidle' })
  await page.mouse.wheel(0, 260)
  await page.waitForTimeout(140)
  assert.equal(await page.locator('main').evaluate((el) => getComputedStyle(el).transform), 'none')
  assert.equal(await page.locator('.briefing > div:not([hidden])').count(), 0)
  await jump('about')
  await jump('draft')
  assert.equal(await page.locator('#draft h2').evaluate((el) => getComputedStyle(el).opacity), '1')
  assert.equal(await titleShadow(), 'none')
  let riotId = null
  let twitch = null
  let user = { id: '101', name: 'Игрок', username: 'player' }
  await page.route('**/api/me', (route) =>
    route.fulfill({ json: { configured: true, user, riotId: user && riotId, twitch: user && twitch, twitchProvider: 'discord' } }),
  )
  await page.route('**/api/profile', async (route) => {
    const data = route.request().postDataJSON()
    assert.equal(data.owner, '101')
    riotId = data.riotId
    await route.fulfill({ json: { riotId } })
  })
  await page.route('**/api/logout', async (route) => {
    user = null
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto(base + 'account', { waitUntil: 'networkidle' })
  assert.equal(await page.inputValue('#riot-id'), '')
  assert.equal(await page.locator('.stats, .heatmap').count(), 0)
  await page.getByText('Ближайший турнир').waitFor()
  assert(!await page.isVisible('#riot-profile'))
  await click('#add-id')
  await page.fill('#riot-id', 'Player #RU1')
  await click('#riot-profile [type=submit]')
  assert.equal(await page.getAttribute('#riot-id', 'aria-invalid'), 'true')
  assert.equal(riotId, null)
  await page.fill('#riot-id', 'Игрок#RU1')
  await click('#riot-profile [type=submit]')
  await page.getByText('Riot ID сохранён.').waitFor()
  assert(!await page.isVisible('#riot-profile'))
  await page.reload({ waitUntil: 'networkidle' })
  assert.equal(await page.inputValue('#riot-id'), 'Игрок#RU1')
  riotId = 'Другой#EUW'
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await page.waitForFunction(() => document.querySelector('#riot-id').value === 'Другой#EUW')
  await page.locator('.riot-select').first().press('Enter')
  assert(!await page.isVisible('#riot-profile'))
  await click('#add-id')
  await page.locator('.riot-select').first().click()
  await page.fill('#riot-id', 'Начатый#RU1')
  await click('#twitch-action')
  await page.getByText('Сохраните изменения профиля или отмените ввод перед переходом.').waitFor()
  twitch = { id: '412', name: 'example_channel' }
  riotId = 'Игрок#RU1'
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await page.getByText('example_channel', { exact: true }).waitFor()
  await page.getByText(/изменён в другой вкладке/).waitFor()
  assert.equal(await page.inputValue('#riot-id'), 'Начатый#RU1')
  await click('#logout')
  await page.locator('.discord-button').waitFor()
  assert(!(await page.isVisible('#twitch')))
  assert.equal(await page.inputValue('#riot-id'), '')
  assert.equal(await page.getAttribute('.discord-button', 'href'), '/api/discord/login')
  await page.goto(base + 'account?login=cancelled', { waitUntil: 'networkidle' })
  assert.equal(await page.innerText('#login-note'), 'Вход отменён.')
  assert(!page.url().includes('login='))
  await click('a[href="/account/?demo"]')
  await page.waitForSelector('#reset-demo')
  assert.equal(await page.inputValue('#riot-id'), 'Вега#RU1')
  await click('#demo-tools a')
  await page.waitForSelector('.discord-button')
  assert(!await page.isVisible('#riot-profile'))
  assert.deepEqual(errors, [])
  console.log('All 6 sections, catalog and player profile passed.')
} finally {
  await browser.close()
  await server.close()
}
