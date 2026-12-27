// The handle and the trail of Bencho Slide to confirm (MIT), https://bencho.dev/blocks/slide-confirm
// Here the slide opens a panel, see THIRD_PARTY.txt.
import { useEffect, useRef } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import './slide.css'

const grip = 48
const travel = 186
const arrows = [0, 1, 2, 3].map(index => index * travel / 4)
const spring = { type: 'spring', stiffness: 580, damping: 40, mass: 0.9 }
const clamp = value => Math.min(travel, Math.max(0, value))

const Chevron = () => <svg viewBox="0 0 20 28" aria-hidden="true">
  {[[4, 4], [10, 9], [16, 14], [10, 19], [4, 24]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="2"/>)}
</svg>

// An arrow of the trail lights up when the handle has passed its place.
function Trail({ x, at }) {
  const opacity = useTransform(x, [at + 14, at + travel / 4], [0, 1])
  return <motion.span style={{ left: at, opacity }}><Chevron/></motion.span>
}

// The arrow can be dragged to the end or pressed. It follows `open`, so closing the panel brings it back.
export function SlideButton({ open, onSlide, children, ...props }) {
  const reduce = useReducedMotion()
  const x = useMotionValue(open ? travel : 0)
  const width = useTransform(x, value => value + grip)
  const label = useTransform(x, [0, travel * 0.55], [1, 0])
  const drag = useRef(null)
  const moved = useRef(false)

  const settle = to => reduce ? x.jump(to ? travel : 0) : animate(x, to ? travel : 0, spring)
  useEffect(() => {
    if (reduce) x.jump(open ? travel : 0)
    else animate(x, open ? travel : 0, spring)
  }, [open, reduce, x])

  function down(event) {
    moved.current = false
    if (event.button) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { start: event.clientX, grab: null }
  }
  function move(event) {
    const held = drag.current
    if (!held) return
    if (held.grab === null) {
      if (Math.abs(event.clientX - held.start) < 4) return
      // The offset is taken at the first move, so the handle never jumps to the pointer.
      x.stop()
      held.grab = event.clientX - x.get()
      moved.current = true
    }
    x.set(clamp(event.clientX - held.grab))
  }
  function up() {
    const dragged = drag.current?.grab !== null && drag.current
    drag.current = null
    if (!dragged) return
    // Past the mark the handle finishes the slide itself, before it the handle returns.
    const next = open ? x.get() > travel * 0.4 : x.get() > travel * 0.6
    if (next === open) settle(open)
    else onSlide(next)
  }
  return <button type="button" className="slide" {...props} data-open={open || undefined}
    onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => {
      drag.current = null
      settle(open)
    }}
    onClick={event => {
      // The drag has already decided, a press toggles the panel.
      event.preventDefault()
      if (!moved.current) onSlide(!open)
      moved.current = false
    }}>
    <motion.span className="slide-label" style={{ opacity: label }}>{children}</motion.span>
    <motion.span className="slide-trail" aria-hidden="true" style={{ width }}>
      {arrows.map(at => <Trail key={at} x={x} at={at}/>)}
      <motion.span style={{ x }}><Chevron/></motion.span>
    </motion.span>
  </button>
}
