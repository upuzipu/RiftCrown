import { restore } from './tournament.js'

const key = 'rift-crown:tournament'
const listeners = new Set()
let state = read()

function read() {
  try {
    return restore(JSON.parse(localStorage.getItem(key)))
  } catch {
    return restore(state)
  }
}
function publish(next) {
  state = next
  for (const listener of listeners) listener()
}
window.addEventListener('storage', event => {
  if (event.key === key || !event.key) publish(read())
})

// Changes start from the stored copy, so another tab's change is not overwritten.
export function update(change) {
  const next = change(read())
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    // The example still works until the page closes.
  }
  publish(next)
}
export const current = () => state
export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
