// Sounds of the earshot library by Leon Lin (MIT), see THIRD_PARTY.txt.
import choose from './sounds/choose.mp3'
import deal from './sounds/deal.mp3'
import pick from './sounds/pick.mp3'
import shuffle from './sounds/shuffle.mp3'

const files = { choose, deal, pick, shuffle }
const key = 'rift-crown:sound'
let enabled = true
try { enabled = localStorage.getItem(key) !== 'off' } catch { /* Storage is disabled. */ }

export const soundOn = () => enabled
export function setSound(value) {
  enabled = value
  try { localStorage.setItem(key, value ? 'on' : 'off') } catch { /* Storage is disabled. */ }
}
export function play(name, { volume = 0.5, rate = 1 } = {}) {
  if (!enabled || document.hidden) return
  const audio = new Audio(files[name])
  audio.volume = volume
  audio.playbackRate = rate
  // The browser stays silent until the first click on the page.
  audio.play().catch(() => {})
}
