import { createHash, randomBytes } from 'node:crypto'

const token = () => randomBytes(24).toString('base64url')
const digest = (value) => createHash('sha256').update(value).digest('hex')
const order = ['ban:010101', 'pick:011001', 'ban:1010', 'pick:1001']
  .flatMap((phase) => {
    const [kind, sides] = phase.split(':')
    return [...sides].map((side) => ({ kind, side: Number(side) }))
  })

function check(condition, message, status = 400) {
  if (!condition) throw Object.assign(new Error(message), { status })
}

function createRoom(input) {
  const { tournament, match, teams, bestOf, mode, seconds, timeout, blue, pool } = input
  check([tournament, match, ...(Array.isArray(teams) ? teams : [])].every(
    (part) => typeof part === 'string' && part.trim() && part.length <= 80,
  ) && teams?.length === 2 && Array.isArray(teams), 'Укажите турнир, матч и две команды.')
  check(teams[0].trim() !== teams[1].trim(), 'Названия команд должны различаться.')
  check([1, 3, 5].includes(bestOf) && ['classic', 'fearless'].includes(mode), 'Выберите режим и формат серии.')
  check([0, 1].includes(blue) && Number.isInteger(seconds) && seconds >= 10 && seconds <= 120 &&
    ['pause', 'auto'].includes(timeout), 'Проверьте стороны, таймер и действие по таймеру.')
  check(Array.isArray(pool) && pool.length <= 250 && pool.every(
    (name) => typeof name === 'string' && name.trim() && name.length <= 50,
  ), 'Проверьте список чемпионов.')
  const champions = [...new Map(pool.map((name) => [name.trim().normalize().toLowerCase(), name.trim()])).values()]
  const minimum = 20 + (mode === 'fearless' ? (bestOf - 1) * 10 : 0)
  check(champions.length >= minimum, 'Нужно минимум ' + minimum + ' разных чемпионов.')
  return {
    tournament: tournament.trim(), match: match.trim(), teams: teams.map((name) => name.trim()),
    bestOf, mode, seconds, timeout, pool: champions, blue, revision: 0,
    phase: 'waiting', score: [0, 0], games: [], moves: [], events: [], deadline: null, remaining: null,
  }
}

function turn(state) {
  const step = order[state.moves.length]
  return step && teamStep(step, state.blue)
}

const teamStep = ({ kind, side }, blue) => ({ kind, team: side === 0 ? blue : 1 - blue })

function available(state) {
  const used = new Set(state.moves.map((move) => move.champion))
  if (state.mode === 'fearless') {
    for (const game of state.games)
      for (const move of game.moves)
        if (move.kind === 'pick') used.add(move.champion)
  }
  return state.pool.filter((name) => !used.has(name))
}

function event(state, type, data, now) {
  state.events.push({ sequence: state.events.length + 1, type, map: state.games.length + 1, at: now, ...data })
}

function lock(state, champion, now, automatic = false) {
  const move = { ...turn(state), champion }
  state.moves.push(move)
  event(state, 'lock', { ...move, automatic }, now)
  state.phase = turn(state) ? 'draft' : 'playing'
  state.deadline = turn(state) ? now + state.seconds * 1000 : null
}

function expire(state, now) {
  if (state.phase !== 'draft' || now < state.deadline) return false
  if (state.timeout === 'auto') {
    while (state.phase === 'draft' && now >= state.deadline)
      lock(state, available(state)[0], state.deadline, true)
  }
  else {
    state.phase = 'paused'
    state.remaining = state.seconds * 1000
    state.deadline = null
    event(state, 'timeout', {}, now)
  }
  state.revision++
  return true
}

function act(state, role, input, now) {
  const { action, revision, champion, winner, blue } = input
  check(role !== 'viewer', 'У зрителя нет прав на изменение.', 403)
  check(revision === state.revision, 'Состояние изменилось. Повторите действие.', 409)
  if (action === 'lock') {
    check(state.phase === 'draft', 'Драфт сейчас недоступен.', 409)
    check(role === 'team' + turn(state).team, 'Сейчас ход другой команды.', 403)
    check(available(state).includes(champion), 'Чемпион недоступен.', 409)
    lock(state, champion, now)
    return
  }
  check(role === 'judge', 'Действие доступно судье.', 403)
  if (action === 'configure' && state.phase === 'waiting') {
    const settings = createRoom({ ...state, seconds: input.seconds, timeout: input.timeout, pool: input.pool })
    Object.assign(state, { seconds: settings.seconds, timeout: settings.timeout, pool: settings.pool })
    event(state, 'configure', {}, now)
  } else if (action === 'start' && ['waiting', 'break'].includes(state.phase)) {
    check([0, 1].includes(blue), 'Выберите синюю сторону.')
    state.blue = blue
    state.phase = 'draft'
    state.deadline = now + state.seconds * 1000
    event(state, 'start', { blue }, now)
  } else if (action === 'pause' && state.phase === 'draft') {
    state.remaining = state.deadline - now
    state.deadline = null
    state.phase = 'paused'
    event(state, 'pause', {}, now)
  } else if (action === 'resume' && state.phase === 'paused') {
    state.deadline = now + state.remaining
    state.remaining = null
    state.phase = 'draft'
    event(state, 'resume', {}, now)
  } else if (action === 'undo' && ['paused', 'playing'].includes(state.phase) && state.moves.length) {
    event(state, 'undo', { removed: state.moves.pop() }, now)
    state.phase = 'paused'
    state.remaining = state.seconds * 1000
    state.deadline = null
  } else if (action === 'result' && state.phase === 'playing') {
    check([0, 1].includes(winner), 'Выберите победителя карты.')
    event(state, 'result', { winner }, now)
    state.games.push({ blue: state.blue, winner, moves: state.moves })
    state.moves = []
    state.score[winner]++
    state.phase = state.score[winner] > state.bestOf / 2 ? 'ended' : 'break'
  } else check(false, 'Действие недоступно в текущей фазе.', 409)
}

async function body(req) {
  let text = ''
  req.setEncoding('utf8')
  for await (const chunk of req) {
    text += chunk
    if (text.length > 24000) return null
  }
  try {
    const data = JSON.parse(text)
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null
  } catch {
    return null
  }
}

export function createDraftApi(db, organizerKey, clock = Date.now) {
  db.exec('CREATE TABLE IF NOT EXISTS draft_rooms (id TEXT PRIMARY KEY, state TEXT NOT NULL, roles TEXT NOT NULL)')
  const load = db.prepare('SELECT state, roles FROM draft_rooms WHERE id = ?')
  const insert = db.prepare('INSERT INTO draft_rooms VALUES (?, ?, ?)')
  const save = db.prepare('UPDATE draft_rooms SET state = ? WHERE id = ?')
  return async (req, url, root, send) => {
    try {
      const match = /^\/api\/(draft\/rooms|public\/matches)(?:\/([\w-]{32}))?$/.exec(url.pathname)
      check(match, 'Маршрут не найден.', 404)
      const [, scope, id] = match
      const supplied = /^Bearer ([!-~]{1,256})$/.exec(req.headers.authorization || '')?.[1]
      const key = supplied && digest(supplied)
      const write = req.method === 'POST' && scope === 'draft/rooms'
      check(write || (req.method === 'GET' && id), 'Метод недоступен.', 405)
      const data = write ? await body(req) : null
      if (write) check(req.headers.origin === root && data, 'Некорректный запрос.', 400)
      if (!id) {
        check(organizerKey && key === digest(organizerKey), 'Нужен ключ организатора.', 403)
        const state = createRoom(data)
        const room = token()
        const links = Object.fromEntries(['judge', 'team0', 'team1'].map((role) => [role, token()]))
        const roles = Object.fromEntries(Object.entries(links).map(([role, secret]) => [digest(secret), role]))
        insert.run(room, JSON.stringify(state), JSON.stringify(roles))
        return send(201, { room, links })
      }
      const row = load.get(id)
      check(row, 'Комната не найдена.', 404)
      const state = JSON.parse(row.state)
      const role = scope === 'draft/rooms' && key ? JSON.parse(row.roles)[key] || 'viewer' : 'viewer'
      const now = clock()
      if (expire(state, now)) save.run(JSON.stringify(state), id)
      if (write) {
        act(state, role, data, now)
        state.revision++
        save.run(JSON.stringify(state), id)
      }
      const publicState = { ...state }
      delete publicState.pool
      const [blue, red] = [state.blue, 1 - state.blue]
      return send(200, {
        ...publicState, id, stage: state.match, blueSide: blue, blue: state.teams[blue], red: state.teams[red],
        blueScore: state.score[blue], redScore: state.score[red],
        map: state.games.length + (['break', 'ended'].includes(state.phase) ? 0 : 1),
        order: order.map((step) => teamStep(step, blue)),
        turn: ['draft', 'paused'].includes(state.phase) ? turn(state) : null, serverTime: now,
        ...(scope === 'draft/rooms' ? { role, available: role === 'viewer' ? [] : available(state) } : {}),
      })
    } catch (error) {
      return send(error.status || 500, { error: error.status ? error.message : 'Комната временно недоступна.' })
    }
  }
}
