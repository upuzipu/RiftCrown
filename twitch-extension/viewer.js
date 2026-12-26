const params = new URLSearchParams(location.search)
const match = params.get('match') || ''
const delay = Math.max(0, Number(params.get('delay') || 0))
const app = document.querySelector('#app')
let timer

function show(state) {
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (!state || state.phase === 'waiting') {
      app.innerHTML = '<p class="message">Ожидание матча</p>'
      return
    }
    if (state.phase === 'ended') {
      app.innerHTML = '<p class="message">Матч завершён</p>'
      return
    }
    app.innerHTML = `<div class="state"><div class="team">${escapeHtml(state.blue)} <strong class="score">${state.blueScore}</strong></div><div class="meta">${escapeHtml(state.stage)}<br>карта ${state.map}</div><div class="team"><strong class="score">${state.redScore}</strong> ${escapeHtml(state.red)}</div></div>`
  }, delay)
}
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]) }
async function poll() {
  if (!match) return show({ phase: 'waiting' })
  try {
    const response = await fetch('/api/public/matches/' + encodeURIComponent(match), { cache: 'no-store' })
    if (!response.ok) throw Error()
    show(await response.json())
  } catch { app.innerHTML = '<p class="message">Временная потеря связи</p>' }
  setTimeout(poll, 3000)
}
poll()
