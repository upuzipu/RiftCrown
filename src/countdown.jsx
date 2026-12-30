// Both teams are ready: five seconds of flight, then the jump to warp opens the draft.
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { countdown } from './champion-draft.js'
import { play } from './sounds.js'
import { fly } from './warp.js'
import './countdown.css'

const ease = [0.16, 1, 0.3, 1]
const sides = ['blue', 'red']

// `teams` are the names, the blue side first. `now` is the clock of the room, so everybody counts together.
export function Countdown({ deadline, now, teams, title, map, still, onCancel, emblem }) {
  const canvas = useRef(null)
  const dialog = useRef(null)
  const read = useEffectEvent(() => deadline - now())
  // The ring and the jump are CSS animations that start as late as this screen did.
  const [start] = useState(() => deadline - now())
  const [seconds, setSeconds] = useState(() => Math.ceil(start / 1000))
  useEffect(() => {
    let timer
    function tick() {
      const left = read()
      setSeconds(Math.min(countdown / 1000, Math.max(0, Math.ceil(left / 1000))))
      // Awake only when the number changes.
      if (left > 0) timer = setTimeout(tick, (left % 1000 || 1000) + 2)
    }
    tick()
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => still ? undefined : fly(canvas.current, () => read()), [still])
  useEffect(() => { play(seconds ? 'choose' : 'pick', { volume: 0.45, rate: seconds ? 0.8 + (5 - seconds) * 0.07 : 0.8 }) }, [seconds])
  useEffect(() => dialog.current.focus(), [])

  // The bars of the film open with the jump.
  const open = !seconds && !still
  return <motion.div ref={dialog} tabIndex={-1} className="countdown" role="dialog" aria-modal="true" aria-label="Драфт начинается" style={{ '--from': start - countdown + 'ms', '--jump': start - 700 + 'ms', pointerEvents: seconds ? undefined : 'none' }}
    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.9, ease: [0.4, 0, 0.6, 1] } }} transition={{ duration: 0.6, ease }}>
    <canvas ref={canvas} aria-hidden="true"/>
    <motion.p className="countdown-title" initial={{ y: '-100%' }} animate={{ y: open ? '-100%' : 0 }} transition={{ duration: 0.9, ease }}><strong>{title}</strong><span>Карта {map}</span></motion.p>
    <div className="countdown-teams">{teams.map((name, side) => <motion.div key={name} data-side={sides[side]} initial={{ opacity: 0, x: side ? 180 : -180 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.1, delay: 0.15, ease }}>
      {emblem(name)}<h2>{name}</h2><p>{side ? 'Красная сторона' : 'Синяя сторона'}</p></motion.div>)}</div>
    <div className="countdown-number" aria-hidden="true">
      <AnimatePresence>
        {/* A number comes from the depth and flies past the viewer. */}
        {seconds > 0 && <motion.b key={seconds} initial={{ opacity: 0, scale: 0.35 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 2.7, transition: { duration: 0.42, ease: [0.5, 0, 0.9, 0.5] } }} transition={{ duration: 0.55, ease }}>{seconds}</motion.b>}
      </AnimatePresence>
      <div className="countdown-dial"><svg viewBox="0 0 100 100"><circle className="ticks" cx="50" cy="50" r="45.5" pathLength="120"/><circle cx="50" cy="50" r="48.6"/><circle className="ring" cx="50" cy="50" r="48.6" pathLength="1"/></svg><i/></div>
    </div>
    <p className="sr" role="status">Обе команды готовы, драфт начинается через 5 секунд</p>
    <motion.div className="countdown-bottom" initial={{ y: '100%' }} animate={{ y: open ? '100%' : 0 }} transition={{ duration: 0.9, ease }}>
      {onCancel ? <button type="button" disabled={!seconds} onClick={onCancel}>Отменить готовность</button> : <span>Обе команды готовы</span>}</motion.div>
  </motion.div>
}
