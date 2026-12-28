import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

// Use a fresh browser for each run. Reusing the GPU process can hide first-use stalls.
const server = await preview({
  mode: 'pages',
  build: { outDir: '.local/pages-build' },
  preview: { host: '127.0.0.1', port: 0 },
})
const url = server.resolvedUrls.local[0] + 'tournaments/rift-crown/'

async function measure(browser) {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 }, reducedMotion: 'no-preference' })
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => document.body.dataset.ready === 'true')
  await page.evaluate(() => {
    const first = [], travel = []
    const end = document.documentElement.scrollHeight - innerHeight
    let start, previous, from
    window.addEventListener('wheel', () => { start = performance.now() }, { once: true })
    requestAnimationFrame(function tick(t) {
      if (start !== undefined && t >= start) {
        const elapsed = t - start
        const phase = from === undefined ? first : travel
        phase.push(t - (previous ?? start))
        if (elapsed >= 1250) {
          from ??= scrollY
          const progress = Math.min(1, (elapsed - 1250) / 5700)
          scrollTo(0, from + (end - from) * progress)
          if (progress === 1) {
            window.scrollSample = { first, travel, from, remaining: end - scrollY }
            return
          }
        }
      }
      previous = t
      requestAnimationFrame(tick)
    })
  })
  await page.mouse.wheel(0, 125)
  const sample = await page.waitForFunction(() => window.scrollSample, null, { timeout: 15000, polling: 100 })
  const { first, travel, from, remaining } = await sample.jsonValue()
  assert(from > 0 && Math.abs(remaining) < 2 && first.length && travel.length)
  assert(await page.locator('main[data-tilted]').count())
  for (const [phase, frames] of Object.entries({ first, travel })) {
    frames.sort((a, b) => a - b)
    const p95 = frames[Math.floor(frames.length * .95)]
    console.log(phase, { p95ms: +p95.toFixed(1), maxMs: +frames.at(-1).toFixed(1), over50ms: frames.filter(ms => ms > 50).length })
  }
}

try {
  for (let run = 1; run <= 3; run++) {
    const browser = await chromium.launch({ channel: 'chrome' })
    try {
      console.log('Chrome 2560×1440, run', run)
      await measure(browser)
    } finally {
      await browser.close()
    }
  }
} finally {
  await server.close()
}
