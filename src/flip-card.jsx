// The Flip Card of React Bits by David Haz, https://reactbits.dev/micro/flip-card, without the parts this site doesn't use.
// Licence: MIT + Commons Clause, used here as a part of this site, see THIRD_PARTY.txt.
import { useEffect, useRef } from 'react'
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import './flip-card.css'

const tiltSpring = { stiffness: 240, damping: 24, mass: 0.6 }
const liftSpring = { stiffness: 320, damping: 26 }
const tiltMax = 12
const clamp = (value, low, high) => Math.min(high, Math.max(low, value))
const snap = degrees => Math.round(degrees / 180) * 180
const isBack = degrees => Math.abs(Math.round(degrees / 180)) % 2 === 1

// A click or a drag turns the card, the pointer tilts it and moves the glare.
export default function FlipCard({ front, back, flipped, onFlipChange }) {
  const reduce = useReducedMotion()
  const root = useRef(null)
  const grip = useRef(null)
  const spin = useRef(null)
  const target = useRef(0)
  const turn = useMotionValue(0)
  const tiltX = useSpring(0, tiltSpring)
  const tiltY = useSpring(0, tiltSpring)
  const lift = useSpring(1, liftSpring)
  const sheen = useSpring(0, liftSpring)
  const x = useSpring(50, tiltSpring)
  const y = useSpring(50, tiltSpring)
  const turned = useTransform([turn, tiltY], ([degrees, tilt]) => degrees + tilt)
  const transform = useMotionTemplate`perspective(1100px) scale(${lift}) rotateX(${tiltX}deg) rotateY(${turned}deg)`
  const facing = useTransform(turn, degrees => Math.abs(Math.cos(degrees * Math.PI / 180)))
  const scaleX = useTransform(facing, value => 0.08 + 0.92 * value)
  const opacity = useTransform(facing, value => 0.1 + 0.9 * value * value)
  const glareX = useMotionTemplate`${x}%`
  const glareY = useMotionTemplate`${y}%`

  const settle = (to, velocity = 0) => {
    spin.current?.stop()
    target.current = to
    if (reduce) turn.jump(to)
    else spin.current = animate(turn, to, { type: 'spring', stiffness: 170, damping: 20, velocity, restDelta: 0.05 })
    if (isBack(to) !== flipped) onFlipChange(isBack(to))
  }
  const other = () => target.current + (isBack(target.current) ? -180 : 180)
  const rest = () => {
    tiltX.set(0)
    tiltY.set(0)
    sheen.set(0)
    lift.set(1)
  }
  useEffect(() => {
    if (isBack(target.current) !== flipped) settle(other())
  }, [flipped])
  useEffect(() => () => spin.current?.stop(), [])

  function down(event) {
    // The links on the back stay links.
    if (event.button || grip.current || event.target.closest('a, button')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    spin.current?.stop()
    grip.current = { id: event.pointerId, x: event.clientX, base: turn.get(), moved: false, history: [] }
    if (!reduce) lift.set(0.985)
  }
  function move(event) {
    const held = grip.current
    const box = event.currentTarget.getBoundingClientRect()
    if (held?.id === event.pointerId) {
      const far = event.clientX - held.x
      if (!held.moved) {
        if (Math.abs(far) < (event.pointerType === 'touch' ? 8 : 4) || reduce) return
        held.moved = true
        rest()
      }
      const degrees = held.base + far / box.width * 180
      turn.set(degrees)
      held.history.push({ time: performance.now(), degrees })
      while (held.history.length > 2 && performance.now() - held.history[0].time > 90) held.history.shift()
      return
    }
    if (reduce || event.pointerType === 'touch') return
    const across = clamp((event.clientX - box.left) / box.width, 0, 1)
    const along = clamp((event.clientY - box.top) / box.height, 0, 1)
    tiltX.set((0.5 - along) * 2 * tiltMax)
    tiltY.set((across - 0.5) * 2 * tiltMax)
    x.set(across * 100)
    y.set(along * 100)
    sheen.set(1)
    lift.set(1.02)
  }
  function release(event, cancelled) {
    const held = grip.current
    if (held?.id !== event.pointerId) return
    grip.current = null
    if (event.pointerType === 'touch') rest()
    if (!held.moved) return settle(cancelled ? target.current : other())
    const [first] = held.history
    const last = held.history.at(-1)
    const velocity = last.time > first.time && performance.now() - last.time < 60 ? (last.degrees - first.degrees) / (last.time - first.time) * 1000 : 0
    const here = turn.get()
    settle(cancelled ? target.current : clamp(snap(here + velocity * 0.16), snap(here) - 180, snap(here) + 180), velocity)
  }
  const glare = <span className="flip-card-glare" aria-hidden="true"/>
  return <div ref={root} className="flip-card" data-fade={reduce ? (flipped ? 'back' : 'front') : undefined} onPointerDown={down} onPointerMove={move}
    onPointerUp={event => release(event, false)} onPointerCancel={event => release(event, true)} onPointerLeave={() => grip.current || rest()}
    onDragStart={event => event.preventDefault()}>
    <motion.span className="flip-card-shadow" aria-hidden="true" style={{ scaleX, opacity }}/>
    <motion.div className="flip-card-rotor" style={reduce ? undefined : { transform, '--glare-x': glareX, '--glare-y': glareY, '--sheen': sheen }}>
      <div className="flip-card-side" aria-hidden={flipped} inert={flipped}>{front}{glare}</div>
      <div className="flip-card-side flip-card-back" aria-hidden={!flipped} inert={!flipped}>{back}{glare}</div>
    </motion.div>
  </div>
}
