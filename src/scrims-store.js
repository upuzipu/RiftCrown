import { captain, restore, viewers } from './scrims.js'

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
let snapshot = { state, viewer }

function read() {
  try {
    return restore(JSON.parse(localStorage.getItem(key)))
  } catch {
    return restore(state)
  }
}
function publish(next, id = viewer) {
  state = next
  viewer = id
  snapshot = { state, viewer }
  for (const listener of listeners) listener()
}
window.addEventListener('storage', event => {
  if (!event.key) seen.clear()
  if (event.key?.startsWith(readPrefix)) {
    seen.delete(event.key)
    publish(state)
  }
  if (event.key === key || !event.key) publish(read())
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
export function update(change) {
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
