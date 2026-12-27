import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { build, createServer, preview } from 'vite'
import { mkdir } from 'node:fs/promises'

await build()
await mkdir('.local/route-checks', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const mode of ['dev', 'preview']) {
    const server = mode === 'dev'
      ? await createServer({ server: { host: '127.0.0.1', port: 0 } })
      : await preview({ preview: { host: '127.0.0.1', port: 0 } })
    if (mode === 'dev') await server.listen()
    const context = await browser.newContext({ viewport: { width: 1512, height: 945 } })
    const page = await context.newPage()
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
      await page.screenshot({ path: `.local/route-checks/${mode}-${expected === 'Rift Crown' ? 'tournaments' : 'account'}.png` })
    }
    try {
      // HTML itself must contain the route even without JavaScript.
      for (const [path, title] of [['account', 'Личный кабинет'], ['tournaments', 'Rift Crown']]) {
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
      await check(() => page.locator('header a[href="/tournaments/"]').click(), 'Rift Crown')
      await check(() => page.goBack(), 'Личный кабинет')
      await check(() => page.goForward(), 'Rift Crown')
      await page.locator('main a[href="/tournaments/rift-crown/#schedule"]').click()
      await page.waitForFunction(
        () => Math.abs(document.getElementById('schedule').getBoundingClientRect().top - document.querySelector('header').offsetHeight) < 2,
      )
      assert.equal(await page.locator('main section').count(), 6)
      await page.waitForLoadState('networkidle')
      assert.equal(await page.evaluate(() => window.homeVisibleFrames), 0)
      let releaseProfile
      const profileResponse = new Promise((resolve) => { releaseProfile = resolve })
      await page.route('**/api/me', async (route) => {
        await profileResponse
        await route.fulfill({ json: {
          configured: true, user: { id: '101', name: 'Captain', username: 'captain' }, riotId: null,
        } })
      })
      await page.goto(base + 'account', { waitUntil: 'domcontentloaded' })
      try {
        await page.waitForTimeout(350)
        assert(!(await page.locator('.discord-button').isVisible()))
      } finally {
        releaseProfile()
      }
      await page.locator('#member').waitFor({ state: 'visible' })
      assert.deepEqual(errors, [])
      console.log(mode + ': initial HTML, delayed-JS frames, direct URLs, reload, links, history and schedule passed')
    } finally {
      await context.close()
      if (mode === 'dev') await server.close()
      else await new Promise((resolve, reject) => server.httpServer.close((error) => error ? reject(error) : resolve()))
    }
  }
} finally {
  await browser.close()
}
