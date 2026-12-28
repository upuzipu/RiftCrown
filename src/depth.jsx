// The dent of the Bencho Tilt card (MIT) without its rotation, https://bencho.dev/blocks/tilt
// and the chrome rim of the beUI Metallic button (MIT), https://beui.dev/components/motion/button/metallic
// Both are ported to plain JSX and CSS, see THIRD_PARTY.txt.
import { useState } from 'react'
import { motion, useReducedMotion, useSpring, useTransform } from 'motion/react'
import './depth.css'

const spring = { stiffness: 170, damping: 22, mass: 0.6 }

// One pair of springs holds the pointer from -1 to 1. The dent, the emblem and the rim all read it.
export function useDepth() {
  const reduce = useReducedMotion()
  const [hovered, setHovered] = useState(false)
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  const left = useTransform(x, value => (value + 1) * 50 + '%')
  const top = useTransform(y, value => (value + 1) * 50 + '%')
  const farLeft = useTransform(x, value => (1 - value) * 50 + '%')
  const farTop = useTransform(y, value => (1 - value) * 50 + '%')
  function move(event) {
    if (reduce || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - box.left) / box.width * 2 - 1)
    y.set((event.clientY - box.top) / box.height * 2 - 1)
  }
  function leave() {
    setHovered(false)
    x.set(0)
    y.set(0)
  }
  return {
    hovered, x,
    style: { '--px': x, '--py': y, '--x': left, '--y': top, '--far-x': farLeft, '--far-y': farTop },
    handlers: { onPointerEnter: event => setHovered(event.pointerType === 'mouse'), onPointerMove: move, onPointerLeave: leave },
  }
}

export function MetalRim({ x, hovered }) {
  const reduce = useReducedMotion()
  const shift = useTransform(x, value => value * 12 + '%')
  return <span className="rim" aria-hidden="true">
    <motion.span className="rim-metal" style={{ x: shift }}/>
    <span className="rim-light"/>
    {!reduce && <motion.span className="rim-shine" initial={false} animate={{ x: hovered ? '310%' : '0%' }}
      transition={hovered ? { duration: 0.9, ease: [0.16, 1, 0.3, 1] } : { duration: 0 }}/>}
  </span>
}
