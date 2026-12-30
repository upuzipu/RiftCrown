// The gesture of React Bits Swipe Row (https://reactbits.dev/micro/swipe-row) without React, see THIRD_PARTY.txt.
// A short swipe to the left uncovers the action, a long one runs it.
const width = 72
const ease = 'cubic-bezier(0.23, 1, 0.32, 1)'
const rubber = (over, size) => over * size * 0.55 / (size + 0.55 * over)

export function swipe(row, surface, action, { onHold, onRest, onCommit }) {
  let grip = null
  let open = false
  let shown = 0
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const far = () => Math.max(row.clientWidth * 0.55, width * 1.5)

  function place(next, smooth) {
    shown = next
    const time = smooth && !still.matches ? `translate 300ms ${ease}` : 'none'
    surface.style.transition = time
    surface.style.translate = -next + 'px 0'
    // The red of the action must not shine through the corners of a closed row.
    if (next > 0) row.toggleAttribute('data-swiped', true)
    // Past the mark the icon leaves the edge and stands in the middle of the uncovered part.
    const ready = next >= far()
    row.toggleAttribute('data-ready', ready)
    action.style.translate = ready ? -(next - width) / 2 + 'px 0' : ''
  }
  function settle(next) {
    open = next
    action.inert = !open
    place(open ? width : 0, true)
    if (!open) onRest()
  }
  function commit() {
    surface.style.pointerEvents = 'none'
    place(row.clientWidth, true)
    setTimeout(onCommit, still.matches ? 0 : 200)
  }
  surface.addEventListener('transitionend', event => {
    if (event.target === surface && !shown) row.toggleAttribute('data-swiped', false)
  })
  action.inert = true
  action.style.width = width + 'px'
  action.addEventListener('click', commit)
  surface.addEventListener('pointerdown', event => {
    if (event.button || event.target.closest('button')) return
    grip = { x: event.clientX, y: event.clientY, from: shown, moved: false, last: event.clientX, time: event.timeStamp, speed: 0 }
    onHold()
  })
  // The page keeps vertical scrolling, a sideways move after ten pixels belongs to the row.
  surface.addEventListener('pointermove', event => {
    if (!grip) return
    const x = grip.x - event.clientX
    if (!grip.moved) {
      if (Math.abs(x) < 10 || Math.abs(x) < Math.abs(event.clientY - grip.y)) return
      grip.moved = true
      grip.x -= Math.sign(x) * 10
      surface.setPointerCapture(event.pointerId)
    }
    grip.speed = (grip.last - event.clientX) / Math.max(1, event.timeStamp - grip.time)
    grip.last = event.clientX
    grip.time = event.timeStamp
    const next = grip.from + grip.x - event.clientX
    place(next < 0 ? -rubber(-next, row.clientWidth) : Math.min(next, row.clientWidth))
  })
  const release = event => {
    if (!grip) return
    const { moved, speed } = grip
    grip = null
    if (!moved) return settle(false)
    if (event.type === 'pointerup' && shown >= far()) return commit()
    settle(event.type === 'pointerup' && (Math.abs(speed) > 0.4 ? speed > 0 : shown > width / 2))
  }
  surface.addEventListener('pointerup', release)
  surface.addEventListener('pointercancel', release)
  return { held: () => !!grip || open, commit }
}
