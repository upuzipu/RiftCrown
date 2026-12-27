import { animateArt } from './flight.js'

// The directory keeps its normal layout. Only the tournament has scroll effects.
animateArt(true)
if (import.meta.env.MODE !== 'pages') {
  const link = document.querySelector('.organizer')
  link.href = '/draft.html'
  link.hidden = false
}
