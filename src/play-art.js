import { motionOff, subscribeMotion } from './motion.js'
import { animateArt } from './flight.js'

export function playArt(fps = 60) {
  const render = animateArt()
  let frame, last = 0
  function paint(time) {
    if (time - last >= 1000 / fps) {
      render(time / 1000)
      last = time
    }
    frame = requestAnimationFrame(paint)
  }
  function playback() {
    cancelAnimationFrame(frame)
    if (motionOff()) render(0)
    else if (!document.hidden) frame = requestAnimationFrame(paint)
  }
  subscribeMotion(playback)
  document.addEventListener('visibilitychange', playback)
  playback()
}
