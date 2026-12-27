// The jelly line of Bencho Image Compare (MIT), https://bencho.dev/blocks/image-compare
// Instead of two pictures it uncovers two rosters, see THIRD_PARTY.txt.
import { useEffect, useRef, useState } from 'react'
import { averageRank } from './scrims.js'
import './compare.css'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function Lineup({ team, side }) {
  return <div className="lineup" data-side={side} style={{ '--team': team.color }}>
    <div className="lineup-head"><h3>{team.name}</h3><p>{averageRank(team)}</p></div>
    <ul>{team.players.map(player => <li key={player.id}>
      <div><strong>{player.riotId}</strong><span>{player.role} · {player.rank || 'Без ранга'}</span></div>
      <ul aria-label="Топ-3 чемпиона сезона">
        {player.champions.map(([name, games]) => <li key={name}>{name}<span>Игр: {games}</span></li>)}
      </ul>
    </li>)}</ul>
  </div>
}

export function Compare({ left, right }) {
  const box = useRef(null)
  const drag = useRef(null)
  // `at` is the line, `goal` is where a glide takes it, `ends` lag behind on a spring and bend the line.
  const motion = useRef({ at: 0.5, goal: null, ends: 0.5, speed: 0, frame: 0 })
  const [line, setLine] = useState({ at: 0.5, bend: 0 })
  const [size, setSize] = useState([0, 0])
  const [held, setHeld] = useState(false)
  const [width, height] = size

  useEffect(() => {
    const state = motion.current
    const observer = new ResizeObserver(() => setSize([box.current.clientWidth, box.current.clientHeight]))
    observer.observe(box.current)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(state.frame)
    }
  }, [])

  function run() {
    const state = motion.current
    if (state.frame) return
    let last = performance.now()
    state.frame = requestAnimationFrame(function tick(now) {
      const step = Math.min(0.033, Math.max(0, now - last) / 1000)
      last = now
      if (state.goal !== null) {
        state.at += (state.goal - state.at) * (1 - 0.0004 ** step)
        if (Math.abs(state.goal - state.at) < 0.0005) {
          state.at = state.goal
          state.goal = null
        }
      }
      state.speed += ((state.at - state.ends) * 620 - state.speed * 44) * step
      state.ends += state.speed * step
      const rest = state.goal === null && Math.abs(state.at - state.ends) < 0.0006 && Math.abs(state.speed) < 0.002
      if (rest) Object.assign(state, { ends: state.at, speed: 0 })
      setLine({ at: state.at, bend: clamp((state.at - state.ends) * box.current.clientWidth * 0.5, -9, 9) })
      state.frame = rest ? 0 : requestAnimationFrame(tick)
    })
  }
  function move(at, glide) {
    const state = motion.current
    if (still()) {
      Object.assign(state, { at, goal: null, ends: at, speed: 0 })
      setLine({ at, bend: 0 })
      return
    }
    if (glide) state.goal = at
    else Object.assign(state, { at, goal: null })
    run()
  }
  const place = event => {
    const area = box.current.getBoundingClientRect()
    return clamp((event.clientX - area.left) / area.width, 0, 1)
  }
  function down(event) {
    if (event.button) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { speed: 0, time: event.timeStamp, last: place(event) }
    setHeld(true)
    move(place(event), true)
  }
  function slide(event) {
    if (!drag.current) return
    const at = place(event)
    const time = event.timeStamp
    drag.current = { speed: (at - drag.current.last) / Math.max(1, time - drag.current.time), time, last: at }
    move(at)
  }
  function up(event) {
    // A flick sends the line to the edge. A pause before the release is not a flick.
    const speed = drag.current && event.timeStamp - drag.current.time < 80 ? drag.current.speed : 0
    drag.current = null
    setHeld(false)
    if (Math.abs(speed) > 0.0025) move(speed > 0 ? 1 : 0, true)
  }
  function key(event) {
    const from = motion.current.goal ?? motion.current.at
    const at = { ArrowLeft: from - 0.1, ArrowRight: from + 0.1, Home: 0, End: 1 }[event.key]
    if (at === undefined) return
    event.preventDefault()
    move(clamp(at, 0, 1), true)
  }

  const x = line.at * width
  const edge = x - line.bend
  const curve = `Q ${x + line.bend} ${height / 2} ${edge} ${height}`
  return <div ref={box} className="compare" data-held={held || undefined}
    onPointerDown={down} onPointerMove={slide} onPointerUp={up} onPointerCancel={() => {
      drag.current = null
      setHeld(false)
    }}>
    <Lineup team={right} side="right"/>
    <div className="compare-top" style={width ? { clipPath: `path("M 0 0 L ${edge} 0 ${curve} L 0 ${height} Z")` } : { clipPath: 'inset(0 50% 0 0)' }}>
      <Lineup team={left} side="left"/>
    </div>
    <svg className="compare-line" aria-hidden="true"><path d={`M ${edge} 0 ${curve}`}/></svg>
    <span className="compare-grip" role="slider" tabIndex={0} aria-label="Сравнение составов" aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={Math.round(line.at * 100)} aria-valuetext={`${left.name}: видно ${Math.round(line.at * 100)}%`}
      style={{ left: clamp(x, 22, Math.max(22, width - 22)) }} onKeyDown={key}>
      <svg viewBox="0 0 16 10" aria-hidden="true"><path d="M5 1 1 5l4 4M11 1l4 4-4 4"/></svg>
    </span>
  </div>
}
