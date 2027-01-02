import { connect, preview } from './tournament-sync.js'
import { demoDraft, draftRules, captains, initialState, restore } from './player-draft.js'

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
export let rules = demoDraft
let snapshot = { state, viewer, loading: !preview }
function receive(data) {
  if (data.demo) return publish(read(), viewer, {})
  if (data.waiting) return publish(null, spectator, { waiting: true })
  if (data.roster) rules = draftRules(data.roster.captains, data.roster.players)
  if (snapshot.revision === data.revision && snapshot.owner === data.owner && !snapshot.error) return
  const next = data.state
  if (next.ends !== null) next.ends += Date.now() - data.now
  publish(next, data.viewer, { remote: true, owner: data.owner, revision: data.revision, member: data.member })
}
function fail(error) {
  publish(state, viewer, { ...snapshot, error })
}
const send = !preview && connect('player-draft', receive, fail, 900)

function read() {
  try {
    return restore(JSON.parse(localStorage.getItem(key)))
  } catch {
    return restore(state)
  }
}
function publish(next, id = viewer, extra = {}) {
  state = next
  viewer = id
  snapshot = { ...extra, state, viewer }
  for (const listener of listeners) listener()
}
window.addEventListener('storage', event => {
  if (snapshot.remote || snapshot.loading || snapshot.waiting) return
  if (event.key === key || !event.key) publish(read())
})

// Changes start from the stored copy, so another tab's choice is not overwritten.
export function update(change, command) {
  if (snapshot.remote) return command && send({ ...command, owner: snapshot.owner, revision: snapshot.revision })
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
