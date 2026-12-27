// Ported from beUI (MIT) to plain JSX and CSS, see THIRD_PARTY.txt.
// https://beui.dev/components/motion/animated-badge
// https://beui.dev/micro-interactions/task-check
// https://beui.dev/components/motion/expanding-arrow-button
import { useState } from 'react'
import { AlertTriangle, Check, Circle, Info, LoaderCircle, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import './beui.css'

const easeOut = [0.16, 1, 0.3, 1]
const springLayout = { type: 'spring', stiffness: 360, damping: 32, mass: 0.6 }
const springSwap = { type: 'spring', stiffness: 460, damping: 30, mass: 0.55 }
const springPress = { type: 'spring', stiffness: 500, damping: 30, mass: 0.6 }
const icons = { neutral: Circle, info: Info, success: Check, warning: AlertTriangle, danger: X, loading: LoaderCircle }

const roll = distance => ({
  initial: { opacity: 0, y: distance, filter: 'blur(3px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: springSwap },
  exit: { opacity: 0, y: typeof distance === 'number' ? -distance : '-' + distance, filter: 'blur(3px)', transition: { duration: 0.14, ease: easeOut } },
})
const iconRoll = roll(12)
const textRoll = roll('90%')
const rest = { opacity: 1, y: 0, filter: 'blur(0px)' }
const restExit = { opacity: 0, transition: { duration: 0 } }

export function AnimatedBadge({ status = 'neutral', icon: Icon = icons[status], pulse = status === 'loading', className = '', children }) {
  const reduce = useReducedMotion()
  const slot = (key, variants, content) => <motion.span layout={reduce ? false : 'position'} transition={springLayout} className="badge-slot">
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span key={key} variants={variants} initial={reduce ? false : 'initial'} animate={reduce ? rest : 'animate'} exit={reduce ? restExit : 'exit'}>
        {content}
      </motion.span>
    </AnimatePresence>
  </motion.span>
  return <motion.span layout={!reduce} transition={springLayout} className={'badge ' + className} data-tone={status}>
    {pulse && !reduce && <motion.span aria-hidden="true" className="badge-pulse" initial={{ opacity: 0.06 }}
      animate={{ opacity: [0.06, 0.18, 0.06] }} transition={{ duration: 1.6, repeat: Infinity, ease: [0.77, 0, 0.175, 1] }}/>}
    {slot(status, iconRoll, <Icon aria-hidden="true"/>)}
    {slot(children, textRoll, children)}
  </motion.span>
}

// The Task Check mark on a button: pointing at it plays the check, a press sends a ring out.
export function CheckButton({ onClick, ...props }) {
  const reduce = useReducedMotion()
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [ripples, setRipples] = useState(0)
  const on = hovered || focused
  function enter() {
    setHovered(true)
    setRipples(count => count + 1)
  }
  return <motion.button type="button" className="check-button" {...props} data-on={on || undefined}
    whileTap={reduce ? undefined : { scale: 0.9 }} transition={springPress}
    onPointerEnter={enter} onPointerLeave={() => setHovered(false)}
    onFocus={event => setFocused(event.currentTarget.matches(':focus-visible'))} onBlur={() => setFocused(false)} onClick={onClick}>
    {ripples > 0 && !reduce && <motion.span key={ripples} aria-hidden="true" className="check-ripple"
      initial={{ scale: 1, opacity: 0.5 }} animate={{ scale: 1.7, opacity: 0 }} transition={{ duration: 0.45, ease: easeOut }}/>}
    <motion.span aria-hidden="true" className="check-fill" initial={false}
      animate={{ opacity: on ? 1 : 0, scale: on || reduce ? 1 : 0 }}
      transition={on && !reduce ? { scale: { type: 'spring', stiffness: 520, damping: 14, mass: 0.6 }, opacity: { duration: 0.08 } }
        : { duration: 0.14, ease: easeOut }}/>
    <motion.svg viewBox="0 0 24 24" aria-hidden="true" initial={false} animate={{ scale: on && !reduce ? [0.4, 1] : 1 }}
      transition={{ type: 'spring', stiffness: 600, damping: 13, mass: 0.5, delay: on ? 0.06 : 0 }}>
      <motion.path key={on && !reduce ? 'draw' : 'still'} d="M6 12.5l4 4L18 8" initial={{ pathLength: on && !reduce ? 0 : 1 }}
        animate={{ pathLength: 1 }} transition={{ duration: 0.28, ease: easeOut, delay: 0.06 }}/>
    </motion.svg>
  </motion.button>
}

const trail = [1, 0.78, 0.54, 0.32, 0.16]
const DottedChevron = () => <svg viewBox="0 0 20 28" aria-hidden="true">
  {[[4, 4], [10, 9], [16, 14], [10, 19], [4, 24]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="2"/>)}
</svg>

// Pointing at the button spreads its tile into a trail of arrows. `active` keeps the trail while its panel is open.
export function ArrowButton({ active, children, ...props }) {
  const reduce = useReducedMotion()
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const on = active || hovered || focused
  return <motion.button type="button" className="arrow-button" {...props} whileTap={reduce ? undefined : { scale: 0.97 }} transition={springPress}
    onPointerEnter={event => setHovered(event.pointerType === 'mouse')} onPointerLeave={() => setHovered(false)}
    onFocus={event => setFocused(event.currentTarget.matches(':focus-visible'))} onBlur={() => setFocused(false)}>
    <motion.span layout="size" aria-hidden="true" className="arrow-tile" transition={reduce ? { duration: 0 } : springLayout}
      style={{ width: on ? 'calc(100% - 12px)' : 48, borderRadius: 24 }}>
      <motion.span className="arrow-still" initial={false} animate={{ opacity: on ? 0 : 1 }} transition={{ duration: reduce ? 0 : 0.1, ease: easeOut }}>
        <DottedChevron/>
      </motion.span>
      <span className="arrow-trail">
        {trail.map((opacity, index) => <motion.span key={opacity} initial={false}
          animate={{ opacity: on ? opacity : 0, x: on || reduce ? 0 : -6 }}
          transition={{ duration: reduce ? 0 : 0.18, delay: on && !reduce ? 0.04 + index * 0.025 : 0, ease: easeOut }}><DottedChevron/></motion.span>)}
      </span>
    </motion.span>
    <motion.span className="arrow-label" initial={false} animate={{ opacity: on ? 0 : 1, x: on && !reduce ? 6 : 0 }}
      transition={{ duration: reduce ? 0 : 0.12, ease: easeOut }}>{children}</motion.span>
  </motion.button>
}
