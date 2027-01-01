import { createHash } from 'node:crypto'
import { jwtVerify } from 'jose'
import { available, check, turn } from '../src/champion-draft.js'
import { body } from './draft.js'

const hash = text => createHash('sha256').update(text).digest('hex')

// Give a reopened turn a new ballot. Pausing, hovering and resuming keep the same one.
function frame(room, state) {
  const { tournament, match, teams, phase, score, deadline } = state
  const map = state.games.length + (['break', 'ended'].includes(phase) ? 0 : 1)
  const locks = []
  let round
  for (const event of state.events) {
    if (event.map !== map) continue
    if (event.type === 'lock') locks.push({ round, kind: event.kind, champion: event.champion })
    if (event.type === 'undo') locks.pop()
    if (['start', 'lock', 'undo'].includes(event.type)) round = hash(room + ':' + event.sequence)
  }
  const last = locks.findLast(item => item.kind === 'ban')
  const step = phase === 'draft' && turn(state)
  const poll = step?.kind === 'ban' && round
    ? { round, team: teams[step.team], deadline, choices: available(state) } : null
  return { tournament, title: match, teams, phase, score, map, poll, last }
}

export function createExtension(db, id, secret, clock = Date.now) {
  if (!id || !secret) return null
  const origin = 'https://' + id + '.ext-twitch.tv'
  const key = Buffer.from(secret, 'base64')
  if (!key.length) throw Error('Проверьте секрет расширения Twitch.')
  db.exec(`
    CREATE TABLE IF NOT EXISTS panel_sources(channel TEXT, room TEXT, date TEXT, focus INTEGER, delay INTEGER, since INTEGER, PRIMARY KEY(channel,room));
    CREATE INDEX IF NOT EXISTS panel_room ON panel_sources(room);
    CREATE TABLE IF NOT EXISTS panel_frames(room TEXT, at INTEGER, data TEXT);
    CREATE INDEX IF NOT EXISTS panel_lookup ON panel_frames(room,at);
    CREATE TABLE IF NOT EXISTS panel_votes(channel TEXT, round TEXT, viewer TEXT, champion TEXT, PRIMARY KEY(channel,round,viewer));
  `)
  const sources = db.prepare('SELECT * FROM panel_sources WHERE channel=? ORDER BY rowid')
  const watched = db.prepare('SELECT 1 FROM panel_sources WHERE room=? LIMIT 1')
  const write = db.prepare('INSERT INTO panel_frames VALUES(?,?,?)')
  const visible = db.prepare('SELECT data FROM panel_frames WHERE room=? AND at BETWEEN ? AND ? ORDER BY at DESC,rowid DESC LIMIT 1')
  // Keep the frame visible at the longest supported delay and everything after it.
  const prune = db.prepare('DELETE FROM panel_frames WHERE room=? AND at < (SELECT max(at) FROM panel_frames WHERE room=? AND at<=?)')
  const vote = db.prepare('INSERT OR IGNORE INTO panel_votes VALUES(?,?,?,?)')
  const mine = db.prepare('SELECT champion FROM panel_votes WHERE channel=? AND round=? AND viewer=?')
  const counts = db.prepare('SELECT count(*) total, count(*) FILTER(WHERE champion=?) correct FROM panel_votes WHERE channel=? AND round=?')

  function record(room, state, now) {
    if (!watched.get(room)) return
    write.run(room, now, JSON.stringify(frame(room, state)))
    prune.run(room, room, now - 300000)
  }

  function configure(channel, input, now) {
    const { matches, delay, focus } = input
    check(Array.isArray(matches) && matches.length <= 32 && Number.isInteger(delay) && delay >= 0 && delay <= 300, 'Укажите до 32 матчей и задержку от 0 до 300 секунд.')
    const rooms = new Map()
    const load = db.prepare('SELECT state FROM draft_rooms WHERE id=?')
    for (const source of matches) {
      check(typeof source?.room === 'string' && /^[\w-]{32}$/.test(source.room) && !rooms.has(source.room), 'Проверьте ID комнат и уберите повторы.')
      check(!source.date || (typeof source.date === 'string' && Number.isFinite(Date.parse(source.date))), 'Проверьте дату матча.')
      const row = load.get(source.room)
      check(row, 'Комната не найдена. Проверьте ID матча.')
      rooms.set(source.room, JSON.parse(row.state))
    }
    check(!rooms.size || rooms.has(focus), 'Выберите матч для прогнозов.')
    check(new Set([...rooms.values()].map(item => item.tournament)).size <= 1, 'Выберите матчи одного турнира.')
    db.exec('BEGIN')
    try {
      db.prepare('DELETE FROM panel_sources WHERE channel=?').run(channel)
      const add = db.prepare('INSERT INTO panel_sources VALUES(?,?,?,?,?,?)')
      for (const { room, date } of matches) {
        add.run(channel, room, date ? new Date(date).toISOString() : null, Number(room === focus), delay * 1000, now)
        record(room, rooms.get(room), now)
      }
      db.exec('DELETE FROM panel_frames WHERE room NOT IN (SELECT room FROM panel_sources)')
      db.exec('COMMIT')
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  function panel(channel, viewer, ballot, now) {
    const matches = []
    let active
    for (const source of sources.all(channel)) {
      const row = visible.get(source.room, source.since, now - source.delay)
      if (!row) continue
      const data = JSON.parse(row.data)
      const { title, teams, phase, score, map } = data
      matches.push({ title, teams, phase, score, map, date: source.date, focus: !!source.focus })
      if (source.focus) active = { ...data, delay: source.delay }
    }
    const poll = active?.poll
    if (poll) {
      poll.deadline += active.delay
      if (poll.deadline <= now) active.poll = null
    }
    if (ballot) {
      check(viewer, 'Войдите в Twitch, чтобы сделать прогноз.', 403)
      check(active?.poll && ballot.round === poll.round && poll.choices.includes(ballot.champion), 'Этот прогноз уже закрыт или чемпион недоступен.', 409)
      check(vote.run(channel, poll.round, viewer, ballot.champion).changes, 'Ваш прогноз уже принят.', 409)
    }
    const choice = round => viewer ? mine.get(channel, round, viewer)?.champion : null
    if (active?.poll) poll.choice = choice(poll.round)
    const result = active?.last
    if (result?.champion) Object.assign(result, counts.get(result.champion, channel, result.round), { choice: choice(result.round) })
    return { tournament: active?.tournament, matches, poll: active?.poll, result, canVote: !!viewer, now }
  }

  async function handle(req, res, url, send) {
    if (req.headers.origin !== origin) return send(403, { error: 'Доступ только из расширения Twitch.' })
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS')
    if (req.method === 'OPTIONS') return send(204)
    let auth
    try {
      const token = /^Bearer (\S+)$/.exec(req.headers.authorization || '')?.[1]
      auth = (await jwtVerify(token, key, { algorithms: ['HS256'], requiredClaims: ['exp', 'channel_id', 'role', 'opaque_user_id'] })).payload
      if (typeof auth.channel_id !== 'string' || !/^\d+$/.test(auth.channel_id) ||
        typeof auth.opaque_user_id !== 'string' || !['viewer', 'moderator', 'broadcaster'].includes(auth.role)) throw Error()
    } catch {
      return send(401, { error: 'Сессия Twitch истекла. Обновите страницу канала.' })
    }
    try {
      const channel = auth.channel_id
      const viewer = /^U.+/.test(auth.opaque_user_id) ? hash(channel + ':' + auth.opaque_user_id) : null
      check(['GET', 'PUT', 'POST'].includes(req.method), 'Метод недоступен.', 405)
      const input = req.method === 'GET' ? null : await body(req)
      check(input || req.method === 'GET', 'Нет данных запроса.')
      if (req.method === 'PUT' || url.searchParams.has('settings')) {
        check(auth.role === 'broadcaster', 'Только владелец канала может выбрать матчи.', 403)
        if (req.method === 'PUT') configure(channel, input, clock())
        const rows = sources.all(channel)
        return send(200, { matches: rows.map(({ room, date }) => ({ room, date })), delay: (rows[0]?.delay || 0) / 1000, focus: rows.find(row => row.focus)?.room })
      }
      return send(200, panel(channel, viewer, input, clock()))
    } catch (error) {
      return send(error.status || 500, { error: error.status ? error.message : 'Не удалось обновить оверлей.' })
    }
  }
  return { record, handle }
}
