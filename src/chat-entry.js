import { current, subscribe } from './scrims-store.js'
import { home, teamOf } from './scrims.js'

// Keep React off the tournament landing page until a chat is possible.
// Rival captains also have prearranged demo fixtures.
function start() {
  const { state, viewer } = current()
  if (!state.bookings.length && teamOf(viewer) === home) return
  stop()
  import('./chat-launcher.jsx')
}
const stop = subscribe(start)
start()
