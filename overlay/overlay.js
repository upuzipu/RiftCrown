const params = new URLSearchParams(location.search)
const match = params.get('match') || 'demo'
const delay = Math.min(300000, Math.max(0, Number(params.get('delay')) || 0))
const root = document.querySelector('.bar')
let last = ''
let generation = 0

function showStatus(message) {
  const status = document.createElement('div')
  status.id = 'status'
  status.textContent = message
  root.replaceChildren(status)
}

function render(state) {
  if (!state || state.match !== match) return
  const visible = state
  const key = JSON.stringify(visible)
  if (key === last) return
  last = key
  const currentGeneration = generation
  setTimeout(() => {
    if (generation !== currentGeneration) return
    if (visible.phase === 'waiting') {
      showStatus('Ожидание матча')
      return
    }
    root.replaceChildren()
    for (const [name, score] of [[visible.blue, visible.blueScore], [visible.red, visible.redScore]]) {
      const team = document.createElement('div')
      team.className = 'team'
      team.textContent = name
      const value = document.createElement('strong')
      value.className = 'score'
      value.textContent = ' ' + score
      team.append(value)
      root.append(team)
    }
    const meta = document.createElement('div')
    meta.className = 'meta'
    meta.textContent = `${visible.stage} · карта ${visible.map}`
    root.append(meta)
  }, delay)
}

async function poll() {
  try {
    const response = await fetch('/api/public/matches/' + encodeURIComponent(match), { cache: 'no-store', signal: AbortSignal.timeout(5000) })
    if (!response.ok) throw Error()
    render(await response.json())
  } catch {
    generation++
    last = ''
    showStatus('Связь потеряна · повторяем подключение')
  }
  setTimeout(poll, 2000)
}
poll()
