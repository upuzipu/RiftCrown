// One interface for two places where a draft lives: a room of the server and this browser.
// Both give { state, seat, local, connected, error } and take actions of src/champion-draft.js.
import { act, createRoom, expire, idlePhase, minimumPool, upgrade, view } from './champion-draft.js'
import { botMove } from './champion-bot.js'
import { champions } from './champions.js'
import { series, teamsOf, tournament } from './tournament.js'
import { current as tournamentState } from './tournament-store.js'

export const params = new URLSearchParams(location.search)

function channel(first) {
  let snapshot = first
  const listeners = new Set()
  return {
    current: () => snapshot,
    set(part) {
      snapshot = { ...snapshot, ...part }
      for (const listener of listeners) listener()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

// Teams of the example tournament, also those of a match opened from the bracket.
export const demoTeams = teamsOf({ ...tournamentState(), size: 16 })

export function serverRoom(room, key) {
  const store = channel({ state: null, seat: 'viewer', local: false, connected: false, error: '' })
  const url = '/api/draft/rooms/' + encodeURIComponent(room)
  let offset = 0
  let latest = 0
  let busy = false
  async function request(data) {
    const response = await fetch(url, {
      method: data ? 'POST' : 'GET',
      headers: { ...(key ? { Authorization: 'Bearer ' + key } : {}), ...(data ? { 'Content-Type': 'application/json' } : {}) },
      body: data ? JSON.stringify(data) : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    })
    const result = await response.json()
    if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status })
    return result
  }
  function show(state) {
    const { state: old } = store.current()
    // A slow answer must not bring back an older state.
    if (state.serverTime < latest) return
    latest = state.serverTime
    offset = state.serverTime - Date.now()
    if (store.current().connected && old?.revision === state.revision && old.hover === state.hover) return
    store.set({ state, seat: state.role, connected: true })
  }
  async function poll() {
    try {
      show(await request())
    } catch (error) {
      store.set({ connected: false, error: 'Комната недоступна · ' + error.message, offline: true })
    }
    if (store.current().connected && store.current().offline) store.set({ error: '', offline: false })
    setTimeout(poll, 1200)
  }
  poll()
  return {
    ...store,
    now: () => Date.now() + offset,
    async send(data) {
      const { state } = store.current()
      const hint = data.action === 'hover'
      // After a lost poll the press still goes out, a real loss of the server answers with an error.
      if (!state || busy && !hint) return false
      if (!hint) busy = true
      try {
        show(await request({ ...data, revision: state.revision }))
        store.set({ error: '' })
        return true
      } catch (error) {
        if (!hint) store.set({ error: error.message })
        return false
      } finally {
        if (!hint) busy = false
      }
    },
  }
}

const storage = 'rift-crown:champion-draft'
const seatKey = storage + ':seat'
export const seats = ['team0', 'team1', 'judge', 'viewer']
const judged = ['toss', 'sides', 'pause', 'resume', 'undo', 'reveal', 'result', 'configure']

// The organizer sets the mode, the time and the banned champions in the settings of the tournament.
export function newRoom({ ids = [0, 3], bestOf = 3, match = 'Тренировочный драфт', bot = true } = {}) {
  const { mode, seconds, banned: chosen } = tournamentState().draft
  const banned = chosen.slice(0, champions.length - minimumPool(mode, bestOf))
  const teams = ids.map((id) => demoTeams[id] ?? demoTeams[0])
  const pool = champions.map((champion) => champion.id).filter((id) => !banned.includes(id))
  return {
    ...createRoom({
      tournament: 'Rift Crown', match, teams: teams.map((team) => team.name), players: teams.map((team) => team.players.map((player) => player.name)),
      bestOf, mode, seconds, timeout: 'auto', pool,
    }), ids, bot,
  }
}

// The match page of the bracket passes the id of a match, a scrim passes the names of its teams.
function fromMatch() {
  const ids = ['team0', 'team1'].map((key) => demoTeams.findIndex((team) => team.name === params.get(key)))
  if (ids.every((id) => id >= 0) && ids[0] !== ids[1]) {
    const bestOf = Number(params.get('bestOf'))
    return newRoom({ ids, bestOf: series.includes(bestOf) ? bestOf : 1, match: params.get('match')?.trim().slice(0, 80) || 'Скрим' })
  }
  const id = params.get('id')
  const event = id && tournament(tournamentState())
  const match = event && event.matches.find((item) => item.id === id)
  return match?.ready ? newRoom({ ids: match.teams, bestOf: match.bo, match: match.title }) : null
}

export function localRoom() {
  const fallback = fromMatch()
  function read(old) {
    try {
      const saved = upgrade(JSON.parse(localStorage.getItem(storage)))
      view(saved, 0, 'judge')
      return saved
    } catch {
      return old ?? fallback ?? newRoom()
    }
  }
  let raw = read()
  // Another pair of teams came from the bracket, so the saved draft is not theirs.
  if (fallback && (raw.match !== fallback.match || raw.teams.join() !== fallback.teams.join())) write(fallback)
  // The organizer changed the settings before the first map. The sides stay.
  else if (raw.phase === 'waiting') {
    const { ids, bestOf, match, bot, toss, blue, first } = raw
    write({ ...newRoom({ ids, bestOf: fallback?.bestOf ?? bestOf, match, bot }), toss, blue, first })
  }
  // Nobody was here while the time ran out: a draft never goes on by itself.
  if (Date.now() > raw.deadline + 3000) {
    if (raw.phase === 'draft') write({ ...raw, phase: 'paused', remaining: raw.seconds * 1000, deadline: null })
    if (raw.phase === 'countdown') write({ ...raw, phase: idlePhase(raw), ready: [false, false], deadline: null })
  }
  let seat = 'team0'
  try {
    const saved = sessionStorage.getItem(seatKey)
    if (seats.includes(saved)) seat = saved
  } catch { /* Storage is disabled. */ }
  const picture = () => ({ state: { ...view(raw, Date.now(), seat), ids: raw.ids, bot: raw.bot }, seat })
  const store = channel({ ...picture(), local: true, connected: true, error: '' })

  function write(next) {
    raw = next
    try {
      localStorage.setItem(storage, JSON.stringify(next))
    } catch { /* The draft still works until the page closes. */ }
  }
  // Changes start from the stored copy, so another tab's move is not overwritten.
  function change(edit) {
    const next = structuredClone(read(raw))
    if (edit(next) === false) return
    write(next)
    store.set(picture())
  }
  function play(role, data, state, now, revision = state.revision) {
    act(state, role, { ...data, revision }, now)
    if (data.action !== 'hover') state.revision++
  }
  window.addEventListener('storage', (event) => {
    if (event.key !== storage && event.key) return
    raw = read(raw)
    store.set(picture())
  })
  setInterval(() => {
    const now = Date.now()
    const due = raw.deadline !== null && now >= raw.deadline
    const botActive = raw.bot && (raw.request || raw.toss !== null && ['waiting', 'break', 'draft', 'roles'].includes(raw.phase))
    if (!due && !botActive) return
    change(state => {
      if (expire(state, now)) return
      if (!state.bot) return false
      // A judge or a viewer watches two bots.
      const teams = [0, 1].filter(item => 'team' + item !== seat)
      for (const team of teams) {
        const move = botMove(state, team, now, teams.length > 1)
        if (move) return play('team' + team, move, state, now)
      }
      return false
    })
  }, 300)
  return {
    ...store,
    now: Date.now,
    async send(data) {
      try {
        const revision = store.current().state.revision
        const now = Date.now()
        let expired = false
        change(state => {
          expired = expire(state, now)
          if (!expired) play(judged.includes(data.action) ? 'judge' : seat, data, state, now, revision)
        })
        if (store.current().error) store.set({ error: '' })
        return !expired
      } catch (error) {
        if (data.action !== 'hover') store.set({ error: error.message })
        return false
      }
    },
    sit(next) {
      seat = next
      try { sessionStorage.setItem(seatKey, next) } catch { /* Storage is disabled. */ }
      store.set(picture())
    },
    setBot: (bot) => change((state) => { state.bot = bot }),
    // The same series from the beginning, with a new toss.
    restart() {
      const { ids, bestOf, match, bot } = raw
      write(newRoom({ ids, bestOf, match, bot }))
      store.set({ ...picture(), error: '' })
    },
  }
}
