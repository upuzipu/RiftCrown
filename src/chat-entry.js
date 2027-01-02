import { current, subscribe, home, teamOf } from './scrims-store.js'

// Keep React off the tournament landing page until a chat is possible.
// Rival captains also have prearranged demo fixtures.
function start() {
  const { state, viewer } = current()
  if (!viewer) return
  if (!state.bookings.length && teamOf(viewer) === home) return
  stop()
  import('./chat-launcher.jsx')
}
const stop = subscribe(start)
start()
