import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1512, height: 945 } })
  await page.route('**/api/me', (route) => route.fulfill({ json: { configured: true, user: null, team: null } }))
  for (const [result, message] of [['cancelled', 'Вход отменён.'], ['failed', 'Discord не ответил. Попробуйте ещё раз.']]) {
    await page.goto(server.resolvedUrls.local[0] + 'account?login=' + result, { waitUntil: 'networkidle' })
    assert.equal(await page.locator('#login-note').innerText(), message)
    assert.equal(new URL(page.url()).search, '')
    assert(await page.locator('#visitor').isVisible())
    assert(!(await page.locator('#member').isVisible()))
    assert.equal(await page.locator('.discord-button').getAttribute('href'), '/api/discord/login')
    assert.equal(await page.locator('.discord-button').getAttribute('aria-disabled'), null)
    // Keep this test offline while checking that retry really follows the link.
    await page.route('**/api/discord/login', (route) => route.fulfill({ contentType: 'text/plain', body: 'Retry reached' }))
    await page.locator('.discord-button').click()
    await page.waitForURL('**/api/discord/login')
    assert.equal(await page.locator('body').innerText(), 'Retry reached')
  }
  console.log('Cancelled/failed login messages, guest state and retry navigation passed with mock provider.')
} finally {
  await browser.close()
  await server.close()
}
