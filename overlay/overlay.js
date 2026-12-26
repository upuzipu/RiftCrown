const params = new URLSearchParams(location.search)
const match = params.get('match') || 'demo'
const delay = Math.max(0, Number(params.get('delay') || 0))
const root = document.querySelector('.bar')
const status = document.querySelector('#status')
let last = ''

function render(state) {
  if (!state || state.match !== match) return
  const visible = { ...state, updatedAt: Date.now() }
  setTimeout(() => {
    const key = JSON.stringify(visible)
    if (key === last) return
    last = key
    root.replaceChildren()
    if (visible.phase === 'waiting') {
      const empty = document.createElement('div')
      empty.id = 'status'
      empty.textContent = 'Ожидание матча'
      root.append(empty)
      return
    }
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
    const response = await fetch('/api/public/matches/' + encodeURIComponent(match), { cache: 'no-store' })
    if (!response.ok) throw Error()
    render(await response.json())
  } catch {
    status.textContent = 'Связь потеряна · повторяем подключение'
  }
  setTimeout(poll, 2000)
}
poll()
