const params = new URLSearchParams(location.search)
const match = params.get('match') || ''
const delay = Math.min(300000, Math.max(0, Number(params.get('delay')) || 0))
const app = document.querySelector('#app')
let generation = 0
let lastSnapshot

function show(state) {
  const snapshot = JSON.stringify(state)
  if (snapshot === lastSnapshot) return
  lastSnapshot = snapshot
  const currentGeneration = generation
  setTimeout(() => {
    if (currentGeneration !== generation) return
    if (!state || state.phase === 'waiting') {
      app.innerHTML = '<p class="message">Ожидание матча</p>'
      return
    }
    if (state.phase === 'ended') {
      app.innerHTML = '<p class="message">Матч завершён</p>'
      return
    }
    app.innerHTML = `<div class="state"><div class="team">${escapeHtml(state.blue)} <strong class="score">${escapeHtml(state.blueScore)}</strong></div><div class="meta">${escapeHtml(state.stage)}<br>карта ${escapeHtml(state.map)}</div><div class="team"><strong class="score">${escapeHtml(state.redScore)}</strong> ${escapeHtml(state.red)}</div></div>`
  }, delay)
}
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]) }
async function poll() {
  if (!match) return show({ phase: 'waiting' })
  try {
    const response = await fetch('/api/public/matches/' + encodeURIComponent(match), { cache: 'no-store', signal: AbortSignal.timeout(5000) })
    if (!response.ok) throw Error()
    show(await response.json())
  } catch {
    generation++
    lastSnapshot = undefined
    app.innerHTML = '<p class="message">Временная потеря связи</p>'
  }
  setTimeout(poll, 3000)
}
poll()
