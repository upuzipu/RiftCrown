import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const event = 'tournaments/rift-crown/'
const paths = ['', 'tournaments/', 'tournaments/hextech-cup/', 'tournaments/nexus-open/', 'tournaments/void-series/', 'teams/', 'account/?demo', 'organize/', event, event + 'register/?demo', event + 'scrims/', event + 'team/', event + 'draft/', 'draft.html']
const server = await createServer({ server: { host: '127.0.0.1', port: 0, watch: null }, logLevel: 'error' })
await server.listen()
const base = server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []

async function open(path, options) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options })
  const page = await context.newPage()
  if (path === 'tournaments/') await page.clock.setFixedTime(new Date('2027-03-01T10:00:00Z'))
  page.on('pageerror', error => errors.push(path + ': ' + error.message))
  page.setDefaultTimeout(7500)
  await page.goto(base + path)
  await page.locator('.bell-button').waitFor()
  await page.waitForLoadState('networkidle')
  return page
}
// Records what the page animates through the Web Animations API, so that short animations are not missed.
const record = page => page.evaluate(() => {
  window.played = []
  const { animate } = Element.prototype
  Element.prototype.animate = function (frames, options) {
    window.played.push({ node: this, names: Array.isArray(frames) ? Object.keys(frames[0]) : Object.keys(frames) })
    return animate.call(this, frames, options)
  }
})
const names = page => page.evaluate(() => window.played.splice(0).flatMap(item => item.names))

try {
  // Every visible button of every page answers to a press and to a click.
  // Avoid starting all of the WebGL pages in Chrome at once.
  for (const path of paths) {
    const page = await open(path)
    await record(page)
    const silent = await page.evaluate(() => {
      // Our listener comes first, the handlers of the page don't run.
      document.addEventListener('click', event => { event.preventDefault(); event.stopImmediatePropagation() }, true)
      const own = '.slide, .check-button, .player-card, .ld-trigger'
      return [...document.querySelectorAll('button:enabled, a[href], summary, .roles label')].filter(node => node.checkVisibility() && !node.matches(own)).flatMap(node => {
        const answers = type => {
          window.played.length = 0
          node.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, detail: 1, pointerType: 'mouse' }))
          return window.played.length > 0
        }
        const down = answers('pointerdown')
        const click = answers('click')
        return down && (click || node.matches('.close')) ? [] : [node.outerHTML.slice(0, 90)]
      })
    })
    assert.deepEqual(silent, [], path)
    await page.context().close()
  }

  // Kinds, the keyboard and touch.
  const home = await open('')
  await record(home)
  const bell = home.locator('.bell-button')
  await bell.press('Enter')
  assert((await names(home)).includes('rotate'))
  await home.locator('.switcher button').last().click()
  assert((await names(home)).includes('translate'))
  const touch = await home.evaluate(() => {
    window.played.length = 0
    document.querySelector('.cta').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }))
    return window.played.length
  })
  assert.equal(touch, 0, 'a finger that starts to scroll must not press the button')

  // The main button throws sparks and cleans them up.
  const apply = await open(event + 'register/?demo')
  await apply.locator('.roles input').first().check()
  await apply.locator('form .cta').click()
  await apply.locator('.press-sparks').waitFor({ state: 'attached' })
  await apply.locator('.press-sparks').waitFor({ state: 'detached' })

  // A long press on the very corner of a stretched link still opens the card.
  const scrims = await open(event + 'scrims/')
  const card = scrims.locator('article:has(h3 button)').first()
  await card.scrollIntoViewIfNeeded()
  await scrims.waitForTimeout(600)
  const box = await card.boundingBox()
  await scrims.mouse.move(box.x + box.width / 2, box.y + 4)
  await scrims.mouse.down()
  await scrims.waitForTimeout(250)
  await scrims.mouse.up()
  await scrims.locator('.team-card[open]').waitFor()
  await scrims.locator('.team-card .close').click()
  await scrims.locator('.team-card[open]').waitFor({ state: 'detached' })

  // Nothing moves with reduced motion or with the switch of the site turned off.
  for (const [path, options, off] of [['', { reducedMotion: 'reduce' }], ['account/?demo', {}, true]]) {
    const page = await open(path, options)
    if (off) await page.getByRole('switch', { name: 'Анимации' }).click()
    await record(page)
    await page.locator('.bell-button').click()
    assert.deepEqual(await names(page), [], 'still: ' + path)
    assert.equal(await page.locator('.press-sparks').count(), 0)
  }
  assert.deepEqual(errors, [])
  console.log('Press animations: ok')
} finally {
  await browser.close()
  await server.close()
}
