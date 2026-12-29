import { captain, restore, viewers } from './scrims.js'

const key = 'rift-crown:scrims'
const viewerKey = key + ':viewer'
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
  if (event.key === key || !event.key) publish(read())
})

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
