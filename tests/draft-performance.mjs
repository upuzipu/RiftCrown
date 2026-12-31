// Run manually against the Pages build. A fresh Chrome profile forces a cold GPU pipeline.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { act, countdown, createRoom, expire, order } from '../src/champion-draft.js'
import { champions } from '../src/champions.js'
import { initialState, teamsOf } from '../src/tournament.js'

const teams = teamsOf(initialState()).slice(0, 2)
const state = createRoom({
  tournament: 'Rift Crown', match: 'Четвертьфинал', teams: teams.map(team => team.name),
  players: teams.map(team => team.players.map(player => player.name)),
  bestOf: 3, mode: 'fearless', seconds: 30, timeout: 'auto', pool: champions.map(c => c.id),
})
state.toss = 0
state.bot = false
const now = Date.now()
for (const seat of ['team0', 'team1']) act(state, seat, { action: 'ready' }, now)
expire(state, now + countdown)
const picks = 'Garen Illaoi Yasuo Yuumi Braum Nautilus Ornn Vi Azir Galio Jinx Thresh Leona Bard Nami Lulu Ashe Vayne Fiora Shen'.split(' ')
order.forEach(({ side }, index) => act(state, 'team' + side, { action: 'lock', champion: picks[index], revision: state.revision }, now + countdown))

const models = process.argv.includes('--models')
const server = await preview({
  mode: 'pages', build: { outDir: '.local/pages-build' }, preview: { host: '127.0.0.1', port: 0 },
})
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 }, reducedMotion: 'no-preference' })
  await page.addInitScript(({ state, models }) => {
    if (window !== top || location.protocol !== 'http:') return
    localStorage.setItem('rift-crown:champion-draft', JSON.stringify(state))
    localStorage.setItem('rift-crown:draft-models', JSON.stringify(models))
    const times = window.frameTimes = []
    requestAnimationFrame(function tick(t) {
      times.push(t)
      if (t < 6000) requestAnimationFrame(tick)
    })
  }, { state, models })
  await page.goto(server.resolvedUrls.local[0] + 'draft.html', { waitUntil: 'domcontentloaded' })
  await page.locator('.assign').first().waitFor()
  await page.waitForFunction(() => window.frameTimes.at(-1) >= 6000)
  const gap = await page.evaluate(() => {
    const times = window.frameTimes
    return Math.max(...times.slice(1).map((t, i) => t - times[i]))
  })
  console.log('Максимальный интервал между кадрами страницы за первые 6 с, мс', Math.round(gap))
  if (models) {
    await page.locator('.model[data-ready] iframe').nth(9).waitFor()
    await page.waitForTimeout(6000)
    // The parent RAF count cannot tell us how often the ten cross-origin surfaces submit frames.
    const session = await browser.newBrowserCDPSession()
    const counts = new Map()
    session.on('Tracing.dataCollected', ({ value }) => {
      for (const event of value) {
        if (event.name !== 'Surface::CommitFrame') continue
        const id = event.args.SurfaceId
        counts.set(id, (counts.get(id) ?? 0) + 1)
      }
    })
    await session.send('Tracing.start', { categories: '-*,viz' })
    const start = performance.now()
    await page.waitForTimeout(4000)
    const seconds = (performance.now() - start) / 1000
    const done = new Promise(resolve => session.once('Tracing.tracingComplete', resolve))
    await session.send('Tracing.end')
    await done
    console.log('Частота обновления поверхностей Chrome, включая страницу, кадров/с', [...counts.values()].map(n => Math.round(n / seconds)).join(', '))
    assert.equal(await page.locator('.model[data-ready] iframe').count(), 10)
  }
  assert(gap < 1000, 'Пауза при открытии заполненной комнаты превысила секунду')
} finally {
  await browser.close()
  await server.close()
}
