import './theme.js'
import './chat-entry.js'
const byId = (id) => document.getElementById(id)
const roomId = new URLSearchParams(location.search).get('room')
const key = new URLSearchParams(location.hash.slice(1)).get('key')
const api = '/api/draft/rooms' + (roomId ? '/' + encodeURIComponent(roomId) : '')
const phases = {
  waiting: 'Ожидание старта', draft: 'Драфт', paused: 'Пауза',
  playing: 'Карта в игре', break: 'Перерыв', ended: 'Серия завершена',
}
const labels = { ban: 'Бан', pick: 'Пик' }
let state
let connected = false
let busy = false
let clockOffset = 0

function element(tag, text) {
  const node = document.createElement(tag)
  node.textContent = text
  return node
}

async function request(data, secret = key) {
  const response = await fetch(api, {
    method: data ? 'POST' : 'GET',
    headers: {
      ...(secret ? { Authorization: 'Bearer ' + secret } : {}),
      ...(data ? { 'Content-Type': 'application/json' } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(6000),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error)
  return result
}

byId('create').hidden = !!roomId
// The page of a match fills the form of a new room.
for (const [name, value] of new URLSearchParams(location.search)) {
  if (['match', 'team0', 'team1', 'bestOf', 'blue'].includes(name)) byId('create').elements[name].value = value
}
byId('create').onsubmit = async (event) => {
  event.preventDefault()
  const form = event.currentTarget
  const fields = Object.fromEntries(new FormData(form))
  const button = form.querySelector('button')
  button.disabled = true
  byId('error').textContent = ''
  try {
    const { room, links } = await request({
      tournament: fields.tournament, match: fields.match, teams: [fields.team0, fields.team1],
      bestOf: Number(fields.bestOf), mode: fields.mode, blue: Number(fields.blue),
      seconds: Number(fields.seconds), timeout: fields.timeout,
      pool: fields.pool.split(/\r?\n/).map((name) => name.trim()).filter(Boolean),
    }, fields.organizer)
    form.reset()
    form.hidden = true
    byId('links').hidden = false
    for (const [role, label] of Object.entries({
      judge: 'Судья', team0: fields.team0, team1: fields.team1, viewer: 'Зритель',
    })) {
      const url = new URL(location.pathname, location.origin)
      url.searchParams.set('room', room)
      if (links[role]) url.hash = 'key=' + links[role]
      const link = element('a', label)
      link.href = url.href
      const copy = element('button', 'Копировать')
      copy.type = 'button'
      copy.setAttribute('aria-label', 'Копировать ссылку: ' + label)
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(url.href)
          byId('connection').textContent = 'Ссылка скопирована.'
        } catch {
          byId('error').textContent = 'Скопируйте адрес ссылки через контекстное меню.'
        }
      }
      const row = element('p', '')
      row.append(copy, link)
      byId('room-links').append(row)
    }
  } catch (error) {
    byId('error').textContent = error.message
  } finally {
    button.disabled = false
  }
}

function tick() {
  const remaining = state?.deadline == null ? state?.remaining : state.deadline - Date.now() - clockOffset
  byId('timer').textContent = remaining == null ? '' : Math.max(0, Math.ceil(remaining / 1000)) + ' с'
}

function refreshPool() {
  const list = byId('champions')
  const selected = list.value
  const query = byId('search').value.trim().toLowerCase()
  list.replaceChildren(...state.available.filter((name) => name.toLowerCase().includes(query))
    .map((name) => new Option(name, name)))
  list.value = selected
  controls()
}

function controls() {
  byId('lock').disabled = busy || !connected || !byId('champions').value
  for (const button of byId('judge-controls').querySelectorAll('button')) button.disabled = busy || !connected
}

function show(next) {
  if (state && next.revision < state.revision) return
  clockOffset = next.serverTime - Date.now()
  if (state?.revision === next.revision) return
  state = next
  const { teams, role, blueSide, moves, games, phase, turn, score, events } = state
  byId('room').hidden = false
  byId('series').textContent = state.tournament + ' · BO' + state.bestOf +
    (state.mode === 'fearless' ? ' · Fearless' : ' · Обычный драфт')
  byId('match').textContent = state.match
  byId('role').textContent = ({
    judge: 'Судья', viewer: 'Зритель', team0: 'Капитан · ' + teams[0], team1: 'Капитан · ' + teams[1],
  })[role]
  byId('score').replaceChildren(...[blueSide, 1 - blueSide].map((team, side) => element('div',
    (side ? 'Красная' : 'Синяя') + ' сторона · ' + teams[team] + ' · ' + score[team],
  )))
  byId('phase').textContent = 'Карта ' + state.map + ' · ' + phases[phase] +
    (turn ? ' · ' + labels[turn.kind] + ' · ' + teams[turn.team] : '')
  const displayedMoves = ['break', 'ended'].includes(phase) ? games.at(-1).moves : moves
  byId('order').replaceChildren(...state.order.map((step, index) => {
    const item = element('li', labels[step.kind] + ' · ' + teams[step.team] +
      (displayedMoves[index] ? ' — ' + displayedMoves[index].champion : ''))
    if (turn && index === moves.length) item.setAttribute('aria-current', 'step')
    return item
  }))
  byId('picker').hidden = phase !== 'draft' || role !== 'team' + turn?.team
  refreshPool()
  byId('judge').hidden = role !== 'judge'
  const judge = byId('judge-controls')
  judge.replaceChildren()
  function action(label, data) {
    const button = element('button', label)
    button.onclick = () => submit(data)
    judge.append(button)
  }
  if (role === 'judge') {
    if (phase === 'waiting') {
      const settings = element('form', '')
      const poolLabel = element('label', 'Пул чемпионов, по одному на строку')
      const pool = element('textarea', state.available.join('\n'))
      pool.rows = 4
      pool.required = true
      poolLabel.append(pool)
      const timerLabel = element('label', 'Секунд на ход')
      const seconds = element('input', '')
      Object.assign(seconds, { type: 'number', min: '10', max: '120', value: state.seconds, required: true })
      timerLabel.append(seconds)
      const timeoutLabel = element('label', 'По истечении времени')
      const timeout = element('select', '')
      timeout.append(new Option('Пауза для судьи', 'pause'), new Option('Первый доступный чемпион', 'auto'))
      timeout.value = state.timeout
      timeoutLabel.append(timeout)
      settings.append(poolLabel, timerLabel, timeoutLabel, element('button', 'Сохранить настройки'))
      settings.onsubmit = (event) => {
        event.preventDefault()
        submit({
          action: 'configure', seconds: Number(seconds.value), timeout: timeout.value,
          pool: pool.value.split(/\r?\n/).map((name) => name.trim()).filter(Boolean),
        })
      }
      judge.append(settings)
    }
    if (['waiting', 'break'].includes(phase)) {
      action('Старт · синие ' + teams[blueSide], { action: 'start', blue: blueSide })
      action('Старт · синие ' + teams[1 - blueSide], { action: 'start', blue: 1 - blueSide })
    }
    if (phase === 'draft') action('Пауза', { action: 'pause' })
    if (phase === 'paused') action('Продолжить', { action: 'resume' })
    if (['paused', 'playing'].includes(phase) && moves.length) action('Отменить последний ход', { action: 'undo' })
    if (phase === 'playing') teams.forEach((name, winner) => action('Победа · ' + name, { action: 'result', winner }))
  }
  byId('games').replaceChildren(...games.map((game, index) => {
    const details = element('details', '')
    const list = element('ol', '')
    list.append(...game.moves.map((move) => element('li', teams[move.team] + ' · ' + labels[move.kind] + ' · ' + move.champion)))
    details.append(element('summary', 'Карта ' + (index + 1) + ' · победа ' + teams[game.winner] +
      ' · синие ' + teams[game.blue]), list)
    return details
  }))
  byId('events').replaceChildren(...events.slice().reverse().map((entry) => {
    const name = ({
      lock: labels[entry.kind] + ' · ' + teams[entry.team] + ' · ' + entry.champion + (entry.automatic ? ' (таймер)' : ''),
      start: 'Старт · синие ' + teams[entry.blue],
      undo: 'Судья отменил ход · ' + entry.removed?.champion,
      result: 'Победа · ' + teams[entry.winner],
      configure: 'Судья обновил настройки',
      timeout: 'Время вышло', pause: 'Пауза', resume: 'Драфт продолжен',
    })[entry.type]
    return element('li', 'Карта ' + entry.map + ' · ' + name)
  }))
  tick()
  controls()
}

async function submit(data) {
  if (busy || !connected) return
  busy = true
  controls()
  byId('error').textContent = ''
  try {
    show(await request({ ...data, revision: state.revision }))
  } catch (error) {
    byId('error').textContent = error.message
  } finally {
    busy = false
    controls()
  }
}

async function poll() {
  try {
    const next = await request()
    connected = true
    byId('connection').textContent = ''
    show(next)
  } catch (error) {
    connected = false
    byId('connection').textContent = 'Комната недоступна · ' + error.message
  }
  controls()
  setTimeout(poll, 1200)
}

byId('search').oninput = refreshPool
byId('champions').onchange = controls
byId('lock').onclick = () => submit({ action: 'lock', champion: byId('champions').value })
if (roomId) {
  poll()
  setInterval(tick, 250)
}
