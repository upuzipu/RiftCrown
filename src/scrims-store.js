import { createScrims, demoScrims, restore } from './scrims.js'
import { connect, preview } from './tournament-sync.js'
export * from './scrims.js'
export let { teams, home, captain, teamById, isCaptain, teamOf, viewers, memberHours, commonHours, bookings, finished, freeHours, readiness, lots, postLot, listing, toggleHours, notesFor, refusal, accept, canCancel, cancel, sendMessage } = demoScrims

const key = 'rift-crown:scrims'
const viewerKey = key + ':viewer'
const readPrefix = 'rift-crown:read:'
const seen = new Map()
const listeners = new Set()
let state
state = read()
let viewer = captain
// The viewer belongs to one tab, so two tabs can act as two captains.
try {
  const saved = sessionStorage.getItem(viewerKey)
  if (viewers.includes(saved)) viewer = saved
} catch { /* Storage is disabled. */ }
// Keep the contact form offline unless this tab already has a team chat.
let chat = false
try { chat = sessionStorage.getItem('ctl:team-chat') === 'active' } catch { /* Optional hint. */ }
const local = preview || (location.pathname.includes('/organize/') && !chat)
let snapshot = local ? { state, viewer } : { loading: true }
let previous

function receive(data) {
  try {
    if (data.viewer) sessionStorage.setItem('ctl:team-chat', 'active')
    else sessionStorage.removeItem('ctl:team-chat')
  } catch { /* Optional hint. */ }
  if (data.demo) return publish(read(), viewer, {})
  const key = JSON.stringify(data)
  if (previous === key && !snapshot.error) return
  previous = key
  if (data.viewer) {
    const own = data.teams.find(team => team.players.some(p => p.id === data.viewer))
    const rules = createScrims(data.teams, own, true)
    ;({ teams, home, captain, teamById, isCaptain, teamOf, viewers, memberHours, commonHours, bookings, finished, freeHours, readiness, lots, postLot, listing, toggleHours, notesFor, refusal, accept, canCancel, cancel, sendMessage } = rules)
  }
  const { state: next, viewer: id, ...extra } = data
  publish(next, id ?? null, { ...extra, live: true })
}
function fail(error, writing) {
  if (!writing) previous = null
  publish(writing ? state : null, writing ? viewer : null, writing ? { ...snapshot, error } : { live: true, error })
}
const send = !local && connect('scrims', receive, fail, 3000)

function read() {
  try {
    return restore(JSON.parse(localStorage.getItem(key)))
  } catch {
    return restore(state)
  }
}
function publish(next, id = viewer, extra = snapshot) {
  state = next
  viewer = id
  snapshot = { ...extra, state, viewer }
  for (const listener of listeners) listener()
}
window.addEventListener('storage', event => {
  if (snapshot.loading) return
  if (!event.key) seen.clear()
  if (event.key?.startsWith(readPrefix)) {
    seen.delete(event.key)
    publish(state)
  }
  if (!snapshot.live && (event.key === key || !event.key)) publish(read())
})

// The card, floating launcher and other tabs share one read marker per player and scrim.
function lastRead(key) {
  if (!seen.has(key)) {
    let value = 0
    try { value = Number(localStorage.getItem(key)) || 0 } catch { /* In-memory only. */ }
    seen.set(key, value)
  }
  return seen.get(key)
}
export function unreadCount(viewer, room, messages = []) {
  const id = lastRead(readPrefix + viewer + ':' + room)
  return messages.filter(message => message.author !== viewer && message.id > id).length
}
export function markRead(viewer, room, id) {
  const key = readPrefix + viewer + ':' + room
  if (lastRead(key) >= id) return
  seen.set(key, id)
  try { localStorage.setItem(key, id) } catch { /* In-memory only. */ }
  publish(state)
}

function save(change) {
  const next = change(read())
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    // The example still works until the page closes.
  }
  publish(next)
}
// A reply and a cancellation can arrive in separate tabs at the same time.
// Lock the entire read-modify-write, including the fresh read inside save.
export function update(change, command) {
  if (snapshot.live) {
    if (!viewer) return false
    if (!command) {
      // Send only changed slots. Other tabs may have edited a different day.
      const before = state.hours[viewer]
      const after = change(state).hours[viewer]
      command = { action: 'hours', add: after.filter(s => !before.includes(s)), remove: before.filter(s => !after.includes(s)) }
    }
    return send({ ...command, owner: snapshot.owner, viewer })
  }
  if (navigator.locks) return navigator.locks.request(key, () => save(change))
  return save(change)
}
export function viewAs(id) {
  try { sessionStorage.setItem(viewerKey, id) } catch { /* Storage is disabled. */ }
  publish(read(), id)
}
export const resetDemo = () => update(() => restore())
export const current = () => snapshot
export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
