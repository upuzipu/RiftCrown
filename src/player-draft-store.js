import { captains, initialState, restore } from './player-draft.js'

const key = 'rift-crown:player-draft'
const viewerKey = key + ':viewer'
export const spectator = -1
export const organizer = -2
const listeners = new Set()
let state = read()
let viewer = captains[0].id
// The viewer belongs to one tab, so two tabs can act as two captains.
try {
  const saved = sessionStorage.getItem(viewerKey)
  if ([spectator, organizer].some(id => String(id) === saved) || captains.some(item => String(item.id) === saved)) viewer = Number(saved)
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

// Changes start from the stored copy, so another tab's choice is not overwritten.
export function update(change) {
  const saved = read()
  const next = change(saved)
  if (next === saved) return
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    // The example still works until the page closes.
  }
  publish(next)
}
export function viewAs(id) {
  try { sessionStorage.setItem(viewerKey, id) } catch { /* Storage is disabled. */ }
  publish(read(), id)
}
export const restart = () => update(value => ({ ...initialState(value.seed + 1), bots: value.bots }))
export const current = () => snapshot
export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
