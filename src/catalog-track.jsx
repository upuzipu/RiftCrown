import { useLayoutEffect, useRef, useState } from 'react'
import { motionOff, subscribeMotion } from './motion.js'
import { Emblem } from './event-emblem.jsx'

const gap = 422
const x = i => i % 2 ? 649 : 385
const y = i => 530 + gap * i

export function Artwork({ event }) {
  return event.id === 'rift-crown'
    ? <canvas className="art" data-art="cup" aria-hidden="true"/>
    : <Emblem id={event.id}/>
}

const platform = <svg className="base" viewBox="0 0 520 230" aria-hidden="true">
  <g transform="translate(260 87)">
    <ellipse cy="44" rx="250" ry="78" fill="#060608"/>
    <ellipse cy="45" rx="240" ry="76" stroke="currentColor" strokeOpacity=".35"/>
    <ellipse cy="32" rx="208" ry="70" fill="currentColor"/>
    <path d="M-225 0v30a225 72 0 0 0 450 0V0" fill="#121217" stroke="#42424a"/>
    {Array.from({ length: 51 }, (_, i) => {
      const t = Math.PI * i / 50
      return <path key={i} stroke={i % 4 ? '#42424a' : 'currentColor'} strokeWidth={i % 4 ? 1 : 3}
        d={`M${225 * Math.cos(t)} ${72 * Math.sin(t) + 6}v15`}/>
    })}
    <ellipse cy="4" rx="225" ry="72" fill="currentColor"/>
    <ellipse rx="225" ry="72" stroke="currentColor" fill="#1a1b20" strokeWidth="2"/>
    <ellipse rx="201" ry="63" stroke="currentColor" strokeWidth="2" strokeDasharray="2 7"/>
    <ellipse rx="168" ry="54" fill="currentColor" fillOpacity=".08" stroke="#09090b" strokeWidth="5"/>
    <ellipse rx="153" ry="48" stroke="currentColor" strokeDasharray="105 12" strokeWidth="3"/>
    <ellipse cy="-7" rx="111" ry="35" fill="#0c0c10" stroke="currentColor"/>
    <ellipse rx="81" ry="20" fill="currentColor" fillOpacity=".18"/>
  </g>
</svg>

function Rails({ count }) {
  const last = count - 1
  let path = 'M780 -140 C1100 280 385 206 385 530'
  for (let i = 0; i < last; i++) {
    path += ` C${x(i)} ${y(i) + 220} ${x(i + 1)} ${y(i + 1) - 220} ${x(i + 1)} ${y(i + 1)}`
  }
  path += ` C${x(last)} ${y(last) + 248} ${x(last + 1)} ${y(last) + 234} ${x(last + 1)} ${y(last) + 540}`
  return <svg viewBox={`0 0 1000 ${y(last) + 540}`} className="rails" aria-hidden="true">
    <path d={path} stroke="#4a4b51" strokeWidth="53"/>
    <path d={path} stroke="#191a1e" strokeWidth="49"/>
    <path d={path} className="route-ink" stroke="var(--tint)" strokeWidth="47" strokeDasharray="5000"/>
    <path d={path} stroke="#101014" strokeWidth="39"/>
    <path d={path} className="dots" stroke="var(--tint)" strokeWidth="6" strokeDasharray="2 16"/>
    <g fill="#e9e9ee">
      {Array.from({ length: 34 }, (_, i) =>
        <path key={i} transform={`translate(${(113 + i * 337) % 1000} ${(217 + i * i * 157) % (y(last) + 430)}) scale(${i % 6 ? 1.75 : 6})`}
          d="M0 -1 .2 -.2 1 0 .2 .2 0 1 -.2 .2 -1 0 -.2 -.2Z"/>)}
    </g>
  </svg>
}

export function Track({ events, active, choose }) {
  return <>
    <svg className="tether" aria-hidden="true" stroke="currentColor">
      <path strokeWidth="1.5"/>
      <path className="signal" strokeWidth="3" strokeLinecap="round" strokeDasharray="14 560"/>
      <circle r="4" fill="currentColor"/>
      <path d="M0 -7L7 0 0 7 -7 0Z" fill="#0b0b0d" strokeWidth="2"/>
    </svg>
    <div className="land">
      <div className="terrain">
        <svg className="track-grid" viewBox="0 0 1000 1000" aria-hidden="true">
          <defs><pattern id="grid" width="116" height="62" patternUnits="userSpaceOnUse">
            <path d="M0 0L116 62M116 0L0 62" stroke="#2b2c33"/>
            <path d="M54 31h8m-4 -4v8" stroke="#71737b"/>
          </pattern></defs>
          <rect width="1000" height="1400" y="-180" fill="url(#grid)"/>
        </svg>
        <div className="world">
          <Rails count={events.length}/>
          {events.map((event, i) => <button key={event.id} className="station" tabIndex={-1}
            style={{ '--ticket': event.color, left: x(i) / 10 + '%', top: y(i) / 10 + '%' }}
            onClick={() => choose(i)} aria-pressed={i === active}
            aria-label={(i === active ? 'Перевернуть билет ' : 'Выбрать ') + event.name}>
            {platform}
            <span className="relic"><Artwork event={event}/></span>
            <span className="station-tag">{event.name}<small>{event.date}</small></span>
          </button>)}
        </div>
      </div>
    </div>
  </>
}

// Both endpoints move while the ticket expands and the camera passes another stop.
function connect(wire, ticket, station) {
  if (!wire.clientWidth) return
  const frame = wire.getBoundingClientRect()
  const card = ticket.getBoundingClientRect()
  const base = station.querySelector('.base').getBoundingClientRect()
  const start = card.right - frame.left
  const from = card.top + card.height / 2 - frame.top
  const end = base.left + base.width * .065 - frame.left
  const to = base.top + base.height * .437 - frame.top
  const space = Math.max(0, end - start)
  const elbow = Math.min(space * .66, Math.abs(from - to))
  const bend = start + (space - elbow) * .42
  const d = `M${start} ${from}H${bend}L${bend + elbow} ${to}H${end}`
  const [line, signal, dot, tip] = wire.children
  line.setAttribute('d', d)
  signal.setAttribute('d', d)
  dot.setAttribute('cx', start)
  dot.setAttribute('cy', from)
  tip.setAttribute('transform', `translate(${end} ${to})`)
}

export function useTrack(view, count, onChange) {
  const [active, setActive] = useState(0)
  const navigate = useRef(null)
  useLayoutEffect(() => {
    const root = view.current
    const tickets = root.querySelectorAll('.coupon')
    const stations = root.querySelectorAll('.station')
    const grid = root.querySelector('.track-grid')
    const world = root.querySelector('.world')
    const line = root.querySelector('.route-ink')
    const wire = root.querySelector('.tether')
    const last = count - 1
    let current = 0, frame = 0, distance = 0, progress = 0

    function select(i) {
      if (current === i) return
      current = i
      onChange()
      setActive(i)
    }
    const follow = () => connect(wire, tickets[current], stations[current])
    function update() {
      const f = distance ? Math.max(0, Math.min(last, scrollY / distance * last)) : current
      progress = f
      if (!frame) select(Math.round(f))
      // Ease into each stop, leaving a short rest at both ends of a segment.
      const t = Math.max(0, Math.min(1, (f % 1 - .1) / .8))
      const p = motionOff() ? current : Math.floor(f) + t * t * (3 - 2 * t)
      root.classList.toggle('crossing', Math.abs(p - current) > .88)
      world.style.transform = `translate3d(0, ${-gap * p / 10}%, 0)`
      grid.style.transform = `translateY(${-p * 3.1}%)`
      line.style.strokeDashoffset = 5000 - (811 + p * 493)
      stations.forEach((station, i) => {
        const d = Math.min(1, Math.abs(i - p))
        station.style.setProperty('--scale', 1 - .41 * d)
        station.style.setProperty('--fade', Math.min(1, (1 - d) * 2))
        station.style.zIndex = 10 - Math.round(d * 8)
        station.style.visibility = Math.abs(i - p) > 1.65 ? 'hidden' : 'visible'
      })
      follow()
    }
    function interrupt() {
      cancelAnimationFrame(frame)
      frame = 0
    }
    function jump(i) {
      interrupt()
      if (distance) window.scrollTo({ top: distance * i / last, behavior: 'instant' })
      update()
    }
    navigate.current = i => {
      interrupt()
      select(i)
      if (!distance || motionOff()) return jump(i)
      // Only animate direct selections. Moving focus can cancel a browser smooth
      // scroll and emit scrollend before the requested station has arrived.
      const start = scrollY
      const end = distance * i / last
      const begin = performance.now()
      const move = now => {
        const t = Math.max(0, (now - begin) / 550)
        if (t >= 1) return jump(i)
        frame = requestAnimationFrame(move)
        window.scrollTo({ top: start + (end - start) * t * t * (3 - 2 * t), behavior: 'instant' })
      }
      frame = requestAnimationFrame(move)
      update()
    }
    function resize() {
      const previous = distance
      distance = last && getComputedStyle(root).position === 'sticky'
        ? Math.max(0, document.documentElement.scrollHeight - innerHeight) : 0
      if (previous !== distance && (previous || progress)) jump(frame ? current : progress)
      else update()
    }
    const observer = new ResizeObserver(follow)
    tickets.forEach(ticket => observer.observe(ticket))
    const controller = new AbortController()
    const listen = (type, fn) => window.addEventListener(type, fn, { passive: true, signal: controller.signal })
    listen('scroll', update)
    listen('resize', resize)
    listen('wheel', interrupt)
    // A second tap can flip a ticket mid-transition. Only a swipe takes over scrolling.
    listen('touchmove', interrupt)
    listen('keydown', e => {
      if (!e.defaultPrevented && ['Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) interrupt()
    })
    const reset = () => {
      world.style.removeProperty('--mx')
      world.style.removeProperty('--my')
    }
    root.addEventListener('pointermove', e => {
      if (motionOff() || e.pointerType !== 'mouse') return
      world.style.setProperty('--mx', e.clientX / innerWidth * 2 - 1)
      world.style.setProperty('--my', e.clientY / innerHeight * 2 - 1)
    }, { signal: controller.signal })
    root.addEventListener('pointerleave', reset, { signal: controller.signal })
    const unsubscribe = subscribeMotion(() => {
      reset()
      if (frame) jump(current)
      else update()
    })
    resize()
    return () => {
      interrupt()
      unsubscribe()
      controller.abort()
      observer.disconnect()
    }
  }, [count, view])
  return [active, i => navigate.current(i)]
}
