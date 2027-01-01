import { createHash } from 'node:crypto'
import { jwtVerify } from 'jose'
import { check } from '../src/champion-draft.js'
import { previousMap } from '../src/twitch/previous-map.js'
import { body } from './draft.js'

const hash = text => createHash('sha256').update(text).digest('hex')

function frame(state) {
  const { tournament, match: title, teams, phase, score, games } = state
  const map = games.length + (['break', 'ended'].includes(phase) ? 0 : 1)
  const match = { tournament, title, teams, phase, score, map }
  const previous = previousMap(games, map)
  if (!previous) return match
  const { game, number } = previous
  const moves = kind => teams.map((_, team) =>
    game.moves.filter(move => move.kind === kind && team === move.team).map(move => move.champion).filter(Boolean))
  match.lastMap = {
    title, teams, score: previous.score, number, winner: game.winner,
    picks: moves('pick'), bans: moves('ban'), stats: game.stats,
  }
  return match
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
    CREATE TABLE IF NOT EXISTS panel_events(channel TEXT PRIMARY KEY, edition TEXT, final TEXT);
    CREATE TABLE IF NOT EXISTS tournament_votes(channel TEXT, round TEXT, viewer TEXT, team TEXT, PRIMARY KEY(channel,round,viewer));
  `)
  const sources = db.prepare('SELECT * FROM panel_sources WHERE channel=? ORDER BY rowid')
  const watched = db.prepare('SELECT 1 FROM panel_sources WHERE room=? LIMIT 1')
  const write = db.prepare('INSERT INTO panel_frames VALUES(?,?,?)')
  const visible = db.prepare('SELECT data FROM panel_frames WHERE room=? AND at BETWEEN ? AND ? ORDER BY at DESC,rowid DESC LIMIT 1')
  // Keep the frame visible at the longest supported delay and everything after it.
  const prune = db.prepare('DELETE FROM panel_frames WHERE room=? AND at < (SELECT max(at) FROM panel_frames WHERE room=? AND at<=?)')
  const settings = db.prepare('SELECT edition,final FROM panel_events WHERE channel=?')
  const vote = db.prepare('INSERT OR IGNORE INTO tournament_votes VALUES(?,?,?,?)')
  const mine = db.prepare('SELECT team FROM tournament_votes WHERE channel=? AND round=? AND viewer=?')
  const counts = db.prepare('SELECT team, count(*) votes FROM tournament_votes WHERE channel=? AND round=? GROUP BY team')

  function record(room, state, now) {
    if (!watched.get(room)) return
    write.run(room, now, JSON.stringify(frame(state)))
    prune.run(room, room, now - 300000)
  }

  function configure(channel, input, now) {
    const { matches, delay, focus, edition = '', final = '' } = input
    check(typeof edition === 'string' && edition.length <= 64, 'Проверьте код турнира.')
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
    check(!rooms.size || rooms.has(focus), 'Выберите матч в эфире.')
    check(final === '' || rooms.has(final), 'Укажите комнату финала из списка матчей.')
    check(new Set([...rooms.values()].map(item => item.tournament)).size <= 1, 'Выберите матчи одного турнира.')
    db.exec('BEGIN')
    try {
      db.prepare('INSERT OR REPLACE INTO panel_events VALUES(?,?,?)').run(channel, edition.trim(), final)
      const previous = sources.all(channel)
      db.prepare('DELETE FROM panel_sources WHERE channel=?').run(channel)
      const add = db.prepare('INSERT INTO panel_sources VALUES(?,?,?,?,?,?)')
      for (const { room, date } of matches) {
        add.run(channel, room, date ? new Date(date).toISOString() : null, Number(room === focus), delay * 1000, previous.find(item => item.room === room)?.since ?? now)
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
    const { edition, final } = settings.get(channel) || {}
    let tournament, lastMap, decider
    for (const source of sources.all(channel)) {
      const row = visible.get(source.room, source.since, now - source.delay)
      if (!row) continue
      const data = JSON.parse(row.data)
      const { title, teams, phase, score, map } = data
      matches.push({ title, teams, phase, score, map, date: source.date, focus: !!source.focus })
      tournament = data.tournament
      if (source.room === final) decider = data
      if (source.focus && data.lastMap?.number === map - 1) lastMap = data.lastMap
    }

    // A series can change during the competition. A new edition gets its own ballot.
    const round = hash(JSON.stringify([tournament, edition]))
    const choices = [...new Set(matches.flatMap(match => match.teams))]
    // Never let the video delay give someone watching an undelayed feed extra voting time.
    const finalFrame = final && visible.get(final, 0, now)
    const closed = !!final && (!finalFrame || JSON.parse(finalFrame.data).phase !== 'waiting')
    const winner = decider?.phase === 'ended' ? decider.teams[Number(decider.score[1] > decider.score[0])] : null
    if (ballot) {
      check(viewer, 'Войдите в Twitch, чтобы сделать прогноз.', 403)
      check(!closed && ballot.round === round && choices.includes(ballot.team), 'Приём прогнозов закрыт или команда недоступна.', 409)
      check(vote.run(channel, round, viewer, ballot.team).changes, 'Ваш прогноз уже принят.', 409)
    }
    const choice = viewer ? mine.get(channel, round, viewer)?.team : null
    const results = choice || closed ? counts.all(channel, round).sort((a, b) => b.votes - a.votes) : []
    const poll = tournament ? { round, choices, choice, closed, winner, results } : null
    return { tournament, matches, lastMap, poll, canVote: !!viewer }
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
        return send(200, { ...settings.get(channel), matches: rows.map(({ room, date }) => ({ room, date })), delay: (rows[0]?.delay || 0) / 1000, focus: rows.find(row => row.focus)?.room })
      }
      return send(200, panel(channel, viewer, input, clock()))
    } catch (error) {
      return send(error.status || 500, { error: error.status ? error.message : 'Не удалось обновить оверлей.' })
    }
  }
  return { record, handle }
}
