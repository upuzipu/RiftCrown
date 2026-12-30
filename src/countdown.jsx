// Both teams are ready: five seconds of a flight through the stars before the first ban.
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { countdown } from './champion-draft.js'
import { play } from './sounds.js'
import './countdown.css'

const ease = [0.16, 1, 0.3, 1]
const sides = ['blue', 'red']

// Stars fly out of the middle of the screen, faster with every second. Blue ones on the left, red ones on the right.
function fly(canvas, left) {
  const context = canvas.getContext('2d')
  const style = getComputedStyle(canvas)
  const [blue, red] = ['--blue', '--red'].map((name) => style.getPropertyValue(name))
  const stars = Array.from({ length: 420 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() + 0.02, white: Math.random() < 0.45 }))
  let raf = 0
  let last = performance.now()
  function frame(now) {
    const passed = Math.min(0.05, (now - last) / 1000)
    last = now
    const ratio = Math.min(devicePixelRatio, 2)
    const width = canvas.clientWidth * ratio
    const height = canvas.clientHeight * ratio
    if (canvas.width !== Math.round(width) || canvas.height !== Math.round(height)) Object.assign(canvas, { width, height })
    const share = Math.min(1, Math.max(0, 1 - left() / countdown))
    const speed = 0.05 + share ** 3 * 1.5
    const scale = Math.max(width, height) * 0.5
    context.clearRect(0, 0, width, height)
    context.lineCap = 'round'
    for (const star of stars) {
      star.z -= speed * passed
      if (star.z < 0.02) Object.assign(star, { x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: 1 })
      const tail = star.z + 0.004 + speed * 0.045
      context.globalAlpha = Math.min(1, (1 - star.z) * 1.5)
      context.strokeStyle = star.white ? '#fff' : star.x < 0 ? blue : red
      context.lineWidth = Math.max(0.6, (1 - star.z) * 2.4) * ratio
      context.beginPath()
      context.moveTo(width / 2 + star.x / tail * scale * 0.5, height / 2 + star.y / tail * scale * 0.5)
      context.lineTo(width / 2 + star.x / star.z * scale * 0.5, height / 2 + star.y / star.z * scale * 0.5)
      context.stroke()
    }
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  return () => cancelAnimationFrame(raf)
}

// `teams` are the names, the blue side first. `now` is the clock of the room, so everybody counts together.
export function Countdown({ deadline, now, teams, title, map, still, onCancel, emblem }) {
  const canvas = useRef(null)
  const [left, setLeft] = useState(() => deadline - now())
  const read = useEffectEvent(() => deadline - now())
  useEffect(() => {
    const timer = setInterval(() => setLeft(read()), 50)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => still ? undefined : fly(canvas.current, () => read()), [still])
  const seconds = Math.min(countdown / 1000, Math.max(0, Math.ceil(left / 1000)))
  useEffect(() => { play(seconds ? 'choose' : 'pick', { volume: 0.45, rate: seconds ? 0.8 + (5 - seconds) * 0.07 : 0.8 }) }, [seconds])

  const dialog = useRef(null)
  useEffect(() => dialog.current.focus(), [])

  return <motion.div ref={dialog} tabIndex={-1} className="countdown" role="dialog" aria-modal="true" aria-label="Драфт начинается" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: still ? 1 : 1.12 }} transition={{ duration: 0.6, ease }}>
    <canvas ref={canvas} aria-hidden="true"/>
    <motion.p className="countdown-title" initial={{ y: '-100%' }} animate={{ y: 0 }} transition={{ duration: 0.9, ease }}><strong>{title}</strong><span>Карта {map}</span></motion.p>
    <div className="countdown-teams">{teams.map((name, side) => <motion.div key={name} data-side={sides[side]} initial={{ opacity: 0, x: side ? 180 : -180 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.1, delay: 0.15, ease }}>
      {emblem(name)}<h2>{name}</h2><p>{side ? 'Красная сторона' : 'Синяя сторона'}</p></motion.div>)}</div>
    <div className="countdown-number" aria-hidden="true">
      <motion.b key={seconds} data-word={!seconds || undefined} initial={{ opacity: 0, scale: 2.1, filter: 'blur(14px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 0.5, ease }}>{seconds || 'Драфт'}</motion.b>
      <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48"/><circle cx="50" cy="50" r="48" pathLength="1" style={{ strokeDashoffset: 1 - Math.min(1, Math.max(0, left / countdown)) }}/></svg>
    </div>
    <p className="sr" role="status">Обе команды готовы, драфт начинается через 5 секунд</p>
    <motion.div className="countdown-bottom" initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 0.9, ease }}>
      {onCancel && seconds > 0 ? <button type="button" onClick={onCancel}>Отменить готовность</button> : <span>Обе команды готовы</span>}</motion.div>
  </motion.div>
}
