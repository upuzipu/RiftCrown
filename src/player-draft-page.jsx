import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import {
  ChevronLeft, ChevronRight, Crosshair, Crown, ExternalLink, FastForward, HeartPulse, Info, Pause, Play, RotateCcw, Search, Shuffle, Swords, Trees, Undo2,
  Volume2, VolumeX, WandSparkles, X,
} from 'lucide-react'
import { AnimatePresence, MotionConfig, animate, motion, useReducedMotion } from 'motion/react'
import {
  canRedeal, captainAt, captains, details, finished, hand, pause, pick, players, redeal, roles, rounds, running, shuffling, skipTo, start, step,
  takenBy, team, timeLeft, turnTime,
} from './player-draft.js'
import { current, organizer, restart, spectator, subscribe, update, viewAs } from './player-draft-store.js'
import { LivingDeck } from './living-deck.js'
import { motionOff } from './motion.js'
import { currentTheme } from './theme.js'
import { mix } from './themes.js'
import { play, setSound, soundOn } from './sounds.js'
import DotGrid from './dot-grid.jsx'
import FlipCard from './flip-card.jsx'
import Silk from './silk.jsx'
import SpecularButton from './specular-button.jsx'
import { create, formats } from './tournament.js'
import * as tournament from './tournament-store.js'
import { SettingsButton, bestOf } from './tournament-settings.jsx'

const image = (kind, champion) => `url(https://ddragon.leagueoflegends.com/cdn/img/champion/${kind}/${champion.id}_0.jpg)`
const total = captains.length * rounds

// Where the face is on the wide picture of a champion, in shares of its size, and how many heads fit its width.
const faces = {
  Garen: [0.493, 0.32, 8], Viego: [0.5, 0.25, 6.4], Viktor: [0.522, 0.26, 6.4], Ezreal: [0.512, 0.31, 6.8],
  Leona: [0.478, 0.31, 8.4], Darius: [0.522, 0.26, 7], Diana: [0.505, 0.31, 7.4], Azir: [0.485, 0.27, 8],
}
const masks = import.meta.glob('./captains/*.webp', { eager: true, query: '?url', import: 'default' })
// The champion of a captain without the background of the picture.
function Hero({ captain }) {
  const [x, y, heads] = faces[captain.champion.id]
  return <i className="hero" style={{ '--face-x': x, '--face-y': y, '--heads': heads, '--wide': image('centered', captain.champion),
    '--mask': `url(${masks[`./captains/${captain.champion.id}.webp`]})` }}/>
}

// Roles are the suits of this deck.
const suits = [Swords, Trees, WandSparkles, Crosshair, HeartPulse]
function Suit({ role }) {
  const Icon = suits[role]
  return <Icon aria-hidden="true"/>
}
// The face of a playing card: the short rank and the suit in the corners, the name, the role and the rank in the middle.
function CardFace({ player }) {
  const corner = <span className="corner" aria-hidden="true"><b>{player.short}</b><Suit role={player.role}/></span>
  return <span className="card-face" data-suit={player.role} style={{ '--rank': player.color }}>{corner}
    <span className="card-pip"><Suit role={player.role}/></span>
    <span className="card-copy"><strong>{player.name}</strong><span>{roles[player.role]}</span><span className="rank">{player.rank}</span></span>
    {corner}</span>
}

function Clock({ state }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [])
  const seconds = Math.ceil(timeLeft(state, now) / 1000)
  return <strong className="clock" role="timer" data-low={seconds <= 5 || undefined}>0:{String(seconds).padStart(2, '0')}</strong>
}

function DemoBar({ state, viewer }) {
  const [sound, setOn] = useState(soundOn)
  const over = finished(state)
  return <div className="demo-bar">
    <p><strong>Демо</strong>Все участники вымышлены</p>
    <label>Смотреть как
      <select value={viewer} onChange={event => viewAs(Number(event.target.value))}>
        <option value={spectator}>Зритель</option>
        <option value={organizer}>Организатор</option>
        <optgroup label="Капитаны">{captains.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</optgroup>
      </select>
    </label>
    <label><input type="checkbox" checked={state.bots} onChange={event => { const bots = event.target.checked; update(value => ({ ...value, bots })) }}/>Соперники выбирают сами</label>
    <div className="demo-actions">
      <button type="button" aria-pressed={sound} onClick={() => { setSound(!sound); setOn(!sound) }}>{sound ? <Volume2/> : <VolumeX/>}Звук</button>
      {running(state)
        ? <button type="button" onClick={() => update(value => pause(value, Date.now()))}><Pause/>Пауза</button>
        : !over && state.picks.length > 0 && <button type="button" onClick={() => update(value => start(value, Date.now()))}><Play/>Продолжить</button>}
      {!over && captainAt(state.picks.length).id !== viewer && <button type="button" onClick={() => update(value => skipTo(value, viewer, Date.now()))}>
        <FastForward/>{viewer < 0 ? 'До конца' : 'До моего хода'}</button>}
      <button type="button" onClick={restart}><RotateCcw/>Сначала</button>
    </div>
  </div>
}

// A right click on a card brings it closer and turns it over: the numbers of the player are on its back.
function usePlayerInfo() {
  const [shown, show] = useState(null)
  const open = useCallback((event, player) => {
    event.preventDefault()
    show({ player, from: event.currentTarget })
  }, [])
  const hide = useCallback(() => show(null), [])
  return [open, shown && <PlayerInfo key={shown.player.id} from={shown.from} player={shown.player} onClose={hide}/>, hide]
}
// The way from the middle of the window to the place where the card lies.
function wayBack(from, width) {
  const box = from.getBoundingClientRect()
  if (!box.width) return { x: 0, y: 0, scale: 0.6 }
  return { x: box.left + box.width / 2 - innerWidth / 2, y: box.top + box.height / 2 - innerHeight / 2, scale: Math.min(1, from.offsetWidth / width) }
}
function PlayerInfo({ from, player, onClose }) {
  const dialog = useRef(null)
  const flight = useRef(null)
  const [flipped, flip] = useState(false)
  const [leaving, leave] = useState(false)
  const reduce = useReducedMotion()
  useModal(dialog)
  // After useModal: a closed window has no size.
  useEffect(() => {
    // The card itself flies to the front, its place stays empty.
    const card = from.querySelector('.card-face') ? from : null
    if (card) card.style.visibility = 'hidden'
    flip(true)
    const start = wayBack(from, flight.current.offsetWidth)
    const way = reduce ? null : animate(flight.current, { x: [start.x, 0], y: [start.y, 0], scale: [start.scale, 1] }, { duration: 0.65, ease: [0.16, 1, 0.3, 1] })
    return () => {
      way?.stop()
      if (card) card.style.visibility = ''
    }
  }, [from, reduce])
  const close = () => {
    if (leaving) return
    if (reduce) return onClose()
    flip(false)
    leave(true)
    animate(flight.current, wayBack(from, flight.current.offsetWidth), { duration: 0.34, ease: [0.4, 0, 0.3, 1] }).then(onClose)
  }
  return <dialog ref={dialog} className="player-info" aria-label={player.name} data-leaving={leaving || undefined} tabIndex={-1}
    onCancel={event => { event.preventDefault(); close() }} onKeyDown={event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      close()
    }}
    onContextMenu={event => { event.preventDefault(); close() }} onClick={event => { event.stopPropagation(); if (event.target === dialog.current) close() }}>
    <div ref={flight} className="info-card">
      <FlipCard flipped={flipped} onFlipChange={flip} front={<CardFace player={player}/>} back={<PlayerStats player={player}/>}/>
      <button type="button" className="close" aria-label="Закрыть" onClick={close}><X/></button>
    </div>
  </dialog>
}
function PlayerStats({ player }) {
  const stats = details(player)
  const number = value => value.toFixed(1).replace('.', ',')
  return <div className="card-stats">
    <h3>{player.name}</h3>
    <p>{roles[player.role]}<span className="rank" style={{ '--rank': player.color }}>{player.rank}</span></p>
    <dl>
      <div><dt>КДА</dt><dd>{number(stats.kda)}</dd><dd>{[stats.kills, stats.deaths, stats.assists].map(number).join(' / ')}</dd></div>
      <div><dt>Победы</dt><dd>{stats.wins}%</dd><dd>{stats.games} игр</dd></div>
    </dl>
    <h4>Чемпионы</h4>
    <ul>{player.champions.map(item => <li key={item.id}><img src={`https://ddragon.leagueoflegends.com/cdn/img/champion/tiles/${item.id}_0.jpg`} alt="" width="56" height="56"/>{item.name}</li>)}</ul>
    <h4>Аккаунты на турнире</h4>
    {stats.accounts.map(item => <a key={item.riotId} href={item.url} target="_blank" rel="noreferrer">{item.riotId}<ExternalLink aria-hidden="true"/></a>)}
  </div>
}

// Opens at once and gives the focus back to the button that opened it.
function useModal(dialog) {
  useEffect(() => {
    const from = document.activeElement
    dialog.current.showModal()
    return () => from?.focus({ preventScroll: true })
  }, [dialog])
}

// The captain and the four players of the team, in the order of the rounds.
function CaptainDialog({ captain, picks, viewer, onClose }) {
  const dialog = useRef(null)
  const [info, infoBox] = usePlayerInfo()
  useModal(dialog)
  const taken = picks.filter((id, turn) => captainAt(turn) === captain).map(id => players[id])
  return <dialog ref={dialog} className="captain-dialog" aria-labelledby="captain-title" style={{ '--team': captain.color }} onClose={onClose}
    onClick={event => event.target === dialog.current && onClose()}>
    <div>
      <div className="captain-head">
        <span className="captain-face"><Hero captain={captain}/></span>
        <div><h2 id="captain-title">{captain.name}</h2><p>{captain.id === viewer ? 'Вы капитан' : 'Капитан'}, {roles[captain.role]}. Выбрано игроков: {taken.length} из {rounds}</p></div>
        <button type="button" className="close" aria-label="Закрыть" onClick={onClose}><X/></button>
      </div>
      <ol className="captain-hand">{Array.from({ length: rounds }, (_, index) => {
        const player = taken[index]
        return <li key={index}>{player
          ? <button type="button" onClick={event => info(event, player)} onContextMenu={event => info(event, player)} aria-label={'Подробнее: ' + player.name}><CardFace player={player}/></button>
          : <span className="card-empty">Ещё не выбран</span>}<p>Круг {index + 1}</p></li>
      })}</ol>
    </div>
    {infoBox}
  </dialog>
}

// The queue: five turns side by side, the captain on turn glows. The arrows look through the other turns.
const places = 5
function Queue({ state, viewer }) {
  const turn = state.picks.length
  const [browsed, browse] = useState(null)
  const [open, setOpen] = useState(null)
  const wide = turn => Math.max(0, Math.min(turn - 2, total - places))
  const from = browsed?.turn === turn ? browsed.from : wide(turn)
  const move = by => browse({ turn, from: Math.max(0, Math.min(from + by, total - places)) })
  return <><div className="queue" role="group" aria-label="Очередь капитанов">
    <button type="button" className="queue-arrow" aria-label="Предыдущие ходы" disabled={!from} onClick={() => move(-1)}><ChevronLeft/></button>
    <ol><AnimatePresence initial={false} mode="popLayout">
      {Array.from({ length: places }, (_, index) => from + index).map(place => {
        const captain = captainAt(place)
        const taken = state.picks.filter((id, index) => captainAt(index) === captain).map(id => players[id])
        const active = place === turn
        return <motion.li key={state.seed + '-' + place} layout="position" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} data-captain={captain.id} data-active={active || undefined} data-done={place < turn || undefined}
          aria-current={active ? 'step' : undefined} style={{ '--team': captain.color }}>
          <span className="queue-hero" aria-hidden="true"><Hero captain={captain}/></span>
          <b>{captain.id === viewer ? 'Вы' : captain.name}</b>
          <span className="queue-picks" aria-hidden="true">{Array.from({ length: rounds }, (_, index) => <i key={index} data-suit={taken[index]?.role}>
            {taken[index] && <Suit role={taken[index].role}/>}</i>)}</span>
          <button type="button" aria-haspopup="dialog" onClick={() => setOpen(captain)}
            aria-label={`${captain.name}${captain.id === viewer ? ', это вы' : ''}, ${roles[captain.role]}, ход ${place + 1}, выбрано игроков: ${taken.length}`}/>
        </motion.li>
      })}
    </AnimatePresence></ol>
    <button type="button" className="queue-arrow" aria-label="Следующие ходы" disabled={from >= total - places} onClick={() => move(1)}><ChevronRight/></button>
  </div>
  {open && <CaptainDialog captain={open} picks={state.picks} viewer={viewer} onClose={() => setOpen(null)}/>}</>
}

// Where the deck lies, seen from the place of a card. On the first render there is no deck yet.
function deckPose(node) {
  const place = node?.parentElement.getBoundingClientRect()
  const deck = document.querySelector('.ld-anchor')?.getBoundingClientRect()
  if (!place?.width || !deck) return { x: -300, y: 0, scale: 0.8, rotate: -6 }
  const zoom = node.offsetWidth / place.width
  return {
    x: (deck.left + deck.width / 2 - place.left - place.width / 2) * zoom, y: (deck.top + deck.height / 2 - place.top - place.height / 2) * zoom,
    scale: deck.width / node.offsetWidth * zoom, rotate: -6,
  }
}

// The Card hover tilt of Transitions.dev, https://transitions.dev/detail.html?t=3d-tilt: the button stays flat, the card inside it leans to the pointer.
const lean = 30
function tilt(event) {
  if (event.pointerType === 'touch') return
  const { style, classList } = event.currentTarget
  const { offsetX, offsetY } = flatPoint(event)
  classList.add('is-tilting')
  style.setProperty('--tilt-ry', (offsetX - 0.5) * lean + 'deg')
  style.setProperty('--tilt-rx', (0.5 - offsetY) * lean + 'deg')
  style.setProperty('--tilt-gx', offsetX * 100 + '%')
  style.setProperty('--tilt-gy', offsetY * 100 + '%')
}
// The place of the pointer on the card, from 0 to 1.
function flatPoint(event) {
  const box = event.currentTarget.getBoundingClientRect()
  const share = (at, from, size) => Math.min(1, Math.max(0, (at - from) / size))
  return { offsetX: share(event.clientX, box.left, box.width), offsetY: share(event.clientY, box.top, box.height) }
}
function level(event) {
  const { style, classList } = event.currentTarget
  classList.remove('is-tilting')
  style.setProperty('--tilt-rx', '0deg')
  style.setProperty('--tilt-ry', '0deg')
}

// A chosen card comes forward and glows, the others turn face down until the captain changes their mind.
function Card({ player, index, chosen, away, disabled, onChoose, onInfo, onFocus }) {
  const node = useRef(null)
  const variants = {
    // No opacity here: it would flatten the card and show its mirrored face.
    dealt: () => ({ ...deckPose(node.current), rotateY: 180 }),
    // The cards jump out of the deck one after another, like Bounce Cards.
    open: { x: 0, y: 0, scale: 1, rotate: 0, rotateY: 0, transition: { type: 'spring', stiffness: 170, damping: 15, delay: index * 0.06, rotateY: { duration: 0.45, delay: index * 0.06 } } },
    picked: { x: 0, y: 0, scale: chosen ? 1.05 : 0.96, rotate: 0, rotateY: chosen ? 0 : 180, transition: { duration: 0.4, delay: chosen ? 0 : index * 0.03 } },
    // The taken card flies to its captain, the others go back to the deck.
    gone: taken => {
      const target = taken?.id === player.id && document.querySelector(`.queue [data-captain="${taken.captain}"]`)
      if (!target) return { ...deckPose(node.current), rotateY: 180, transition: { duration: 0.4, delay: index * 0.03, ease: [0.5, 0, 0.7, 1] } }
      const from = node.current.parentElement.getBoundingClientRect()
      const to = target.getBoundingClientRect()
      const zoom = node.current.offsetWidth / from.width
      return {
        x: [null, 0, (to.left + to.width / 2 - from.left - from.width / 2) * zoom], y: [null, -14, (to.top + to.height / 2 - from.top - from.height / 2) * zoom],
        scale: [null, 1.08, 0.12], rotate: 0, rotateY: 0, transition: { duration: 0.85, times: [0, 0.35, 1], ease: ['easeOut', [0.5, 0, 0.3, 1]] },
      }
    },
  }
  return <motion.button ref={node} type="button" className="player-card" variants={variants} aria-disabled={disabled || undefined} data-chosen={chosen || undefined}
    aria-pressed={chosen} aria-label={away ? 'Вернуть карту: ' + player.name : `${player.name}, ${roles[player.role]}, ${player.rank}`}
    onPointerMove={tilt} onPointerLeave={level} onClick={() => onChoose(disabled)} onContextMenu={event => onInfo(event, player)} onFocus={event => event.currentTarget.matches(':focus-visible') && onFocus()}>
    <span className="tilt-card"><span className="card-glow"/><CardFace player={player}/><span className="card-back"/><span className="tilt-glare"/></span>
  </motion.button>
}

// Five overlapping cards like Bounce Cards of React Bits (https://reactbits.dev/components/bounce-cards): a card under the pointer
// straightens up and pushes the others away. They go round all the time: the last card on the right leaves the row and returns on the left behind it.
const lap = 5
const slants = [2, 7, -4, 5, -7, 2]
const nearest = (at, target) => target + Math.round((at - target) / lap) * lap
const ease = value => value * value * (3 - 2 * value)
// The place of a card by its way round: 0 to 4 are the places in the row, 4 to 5 is the way back.
function placeOf(way, step, size) {
  const index = Math.floor(way)
  const slant = slants[index] + (slants[index + 1] - slants[index]) * (way - index)
  if (way <= 4) return { x: (way - 2) * step, slant, size: 1, layer: 10 + Math.round(way * 10) }
  const part = way - 4
  const aside = 1.4 * step + size
  if (part < 0.4) return { x: 2 * step + (aside - 2 * step) * ease(part / 0.4), slant, size: 1, layer: 60 }
  const back = ease((part - 0.4) / 0.6)
  return { x: aside - (aside + 2 * step) * back, slant, size: 1 - Math.sin(back * Math.PI) * 0.12, layer: 1 }
}
function Ring({ cards, choice, disabled, still, onSelect, onInfo }) {
  const stage = useRef(null)
  const spots = useRef([])
  // The way is counted in cards.
  const turn = useRef({ at: 0, to: 0, over: -1, focused: false, drag: null, moved: false, step: 1, bodies: [] })
  const reduce = useReducedMotion()
  const chosen = choice ? cards.indexOf(choice) : -1
  const wayOf = index => ((index + turn.current.at) % lap + lap) % lap
  const bring = index => { turn.current.to = nearest(turn.current.at, 2 - index) }

  useEffect(() => { if (chosen >= 0) bring(chosen) }, [chosen])
  useLayoutEffect(() => {
    let frame = 0
    let last = performance.now()
    function draw(now) {
      if (!stage.current) return
      frame = requestAnimationFrame(draw)
      const seconds = Math.max(0, Math.min(0.1, (now - last) / 1000))
      const parts = Math.ceil(seconds * 240)
      last = now
      const state = turn.current
      const front = chosen >= 0 ? chosen : state.over
      if (!reduce && !still && front < 0 && !state.focused && !state.drag) state.to += seconds * 0.42
      state.at = reduce ? state.to : state.at + (state.to - state.at) * (1 - Math.exp(-seconds * 8))
      const size = spots.current[0]?.offsetWidth ?? 0
      const room = stage.current.clientWidth
      const step = state.step = Math.min(size * 0.66, (room - size * 1.08) / 4)
      const push = Math.min(size * 0.5, (room - size) / 2 - step)
      for (const [index, spot] of spots.current.entries()) {
        if (!spot) continue
        const place = placeOf(wayOf(index), step, size)
        const active = index === front
        const aim = {
          aside: front < 0 || active || place.layer === 1 ? 0 : Math.sign(wayOf(index) - wayOf(front)) * push,
          up: active ? -size * 0.05 : 0, slant: active ? 0 : place.slant, size: active ? 1.06 : place.size,
        }
        const body = state.bodies[index] ??= { ...aim, speed: { aside: 0, up: 0, slant: 0, size: 0 } }
        for (const key of Object.keys(aim)) {
          if (reduce) { body[key] = aim[key]; continue }
          // A spring in small steps, the numbers come from Bounce Cards.
          for (let part = 0; part < parts; part++) {
            body.speed[key] += ((aim[key] - body[key]) * 210 - body.speed[key] * 20.9) * seconds / parts
            body[key] += body.speed[key] * seconds / parts
          }
        }
        spot.style.transform = `translate(${(place.x + body.aside).toFixed(2)}px, ${body.up.toFixed(2)}px) rotate(${body.slant.toFixed(2)}deg) scale(${body.size.toFixed(4)})`
        spot.style.zIndex = active ? 99 : place.layer
      }
    }
    draw(last)
    return () => cancelAnimationFrame(frame)
  }, [chosen, reduce, still])

  // The card under the pointer by its place in the row, so that the cards that move away don't change it.
  function over(event) {
    const box = stage.current.getBoundingClientRect()
    const size = spots.current[0].offsetWidth
    const x = event.clientX - box.left - box.width / 2
    if (Math.abs(event.clientY - box.top - box.height / 2) > size * 0.86) return -1
    let best = -1
    let distance = size * 0.55
    for (const index of cards.keys()) {
      const place = placeOf(wayOf(index), turn.current.step, size)
      if (place.layer === 1 || Math.abs(x - place.x) >= distance) continue
      best = index
      distance = Math.abs(x - place.x)
    }
    return best
  }
  function down(event) {
    if (event.button) return
    turn.current.moved = false
    turn.current.drag = { x: event.clientX, from: turn.current.at, last: event.clientX, speed: 0, time: event.timeStamp }
  }
  function moveBy(event) {
    const state = turn.current
    const { drag } = state
    if (!drag || chosen >= 0) {
      if (event.pointerType !== 'touch') state.over = over(event)
      return
    }
    const far = event.clientX - drag.x
    if (!state.moved) {
      if (Math.abs(far) < 7) return
      state.moved = true
      state.over = -1
      stage.current.setPointerCapture(event.pointerId)
    }
    const time = Math.max(8, event.timeStamp - drag.time)
    drag.speed = drag.speed * 0.5 + (event.clientX - drag.last) / time * 0.5
    drag.last = event.clientX
    drag.time = event.timeStamp
    state.to = drag.from + far / state.step
  }
  function up() {
    const { drag, moved, step } = turn.current
    turn.current.drag = null
    // A throw goes on for a while.
    if (moved && drag) turn.current.to += Math.max(-2, Math.min(2, drag.speed * 160 / step))
  }
  function key(event) {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!by || chosen >= 0) return
    event.preventDefault()
    turn.current.to = Math.round(turn.current.to) + by
  }
  return <div ref={stage} className="ring" role="group" aria-label="Карты на выбор" onPointerDown={down} onPointerMove={moveBy} onPointerUp={up} onPointerCancel={up}
    onPointerLeave={() => { turn.current.over = -1 }} onBlur={() => { turn.current.focused = false }} onKeyDown={key}
    onClickCapture={event => { if (turn.current.moved) { event.stopPropagation(); turn.current.moved = false } }}>
    {cards.map((player, index) => <div key={player.id} className="spot" ref={node => { spots.current[index] = node }}>
      <Card player={player} index={index} chosen={player === choice} away={!!choice && player !== choice} disabled={disabled} onInfo={onInfo}
        onFocus={() => { turn.current.focused = true; bring(index) }} onChoose={off => { if (off) bring(index); else onSelect(choice ? null : player.id) }}/>
    </div>)}
  </div>
}

// All players in one grid that scrolls inside the window. A taken player shows the captain.
function DeckDialog({ picks, onClose }) {
  const dialog = useRef(null)
  const [query, search] = useState('')
  const [role, filter] = useState('')
  const [info, infoBox] = usePlayerInfo()
  useModal(dialog)
  const text = query.trim().toLocaleLowerCase('ru')
  const found = players.filter(item => (!role || item.role === Number(role)) && item.name.toLocaleLowerCase('ru').includes(text))
  return <dialog ref={dialog} className="deck-dialog" aria-labelledby="deck-title" onClose={onClose}
    onKeyDown={event => {
      // A filled search field would keep the key for itself.
      if (event.key !== 'Escape') return
      event.preventDefault()
      onClose()
    }}
    onClick={event => event.target === dialog.current && onClose()}>
    <div className="deck-window">
      <div className="deck-head">
        <h2 id="deck-title">Колода игроков</h2>
        <p>Свободно {players.length - picks.length} из {players.length}</p>
        <label><Search aria-hidden="true"/><input type="search" aria-label="Найти игрока" placeholder="Найти игрока" autoComplete="off" value={query} onChange={event => search(event.target.value)}/></label>
        <select aria-label="Роль" value={role} onChange={event => filter(event.target.value)}>
          <option value="">Все роли</option>{roles.map((item, index) => <option key={item} value={index}>{item}</option>)}</select>
        <button type="button" className="close" aria-label="Закрыть" onClick={onClose}><X/></button>
      </div>
      <ul className="deck-grid" tabIndex={-1}>{found.map(player => {
        const captain = takenBy(picks, player.id)
        return <li key={player.id}><button type="button" data-taken={!!captain || undefined} data-suit={player.role} onClick={event => info(event, player)} onContextMenu={event => info(event, player)}>
          <Suit role={player.role}/><strong>{player.name}</strong><span>{roles[player.role]}</span>
          <span className="rank" style={{ '--rank': player.color }}>{player.rank}</span>{captain && <span className="owner" style={{ '--team': captain.color }}>Капитан {captain.name}</span>}
        </button></li>
      })}</ul>
      {!found.length && <p className="deck-empty">Никого не нашли. Попробуйте другое имя или роль.</p>}
    </div>
    {infoBox}
  </dialog>
}

// The deck lies on the table for the whole draft. It moves to the middle before the start and for every shuffle.
function Deck({ picks, round, waiting, mixing }) {
  const root = useRef(null)
  const deck = useRef(null)
  const [open, setOpen] = useState(false)
  const [mixed, setMixed] = useState(false)
  const count = players.length - picks.length
  useEffect(() => {
    const node = root.current
    const living = deck.current = new LivingDeck(node, { playerCount: players.length })
    const show = () => setOpen(true)
    node.addEventListener('deck:opened', show)
    return () => {
      node.removeEventListener('deck:opened', show)
      living.destroy()
    }
  }, [])
  useEffect(() => {
    deck.current.round = round
    deck.current.setPlayerCount(count)
  }, [count, round])
  useEffect(() => {
    if (!mixing) return
    let gone = false
    const living = deck.current
    living.setInteractionEnabled(false)
    play('shuffle')
    const again = setTimeout(play, 1250, 'shuffle')
    living.reshuffle({ round, force: true }).then(() => gone || setMixed(true))
    return () => {
      gone = true
      clearTimeout(again)
      living.setInteractionEnabled(true)
      setMixed(false)
      setOpen(false)
    }
  }, [mixing, round])
  return <>
    <div ref={root} className="living-deck" data-centre={waiting || mixing && !mixed || undefined}/>
    <p className="deck-count" data-hidden={waiting || mixing || undefined}>В колоде <b>{count}</b></p>
    {open && !mixing && <DeckDialog picks={picks} onClose={() => setOpen(false)}/>}
  </>
}

// Small tables after the Table blocks of Tremor (https://blocks.tremor.so/blocks/tables): two columns and thin lines.
function Teams({ picks, active }) {
  const [info, infoBox] = usePlayerInfo()
  return <div className="results"><h2>Составы команд</h2><div className="teams">{captains.map(captain => {
    const lineup = team(picks, captain)
    return <table key={captain.id} data-active={captain === active || undefined}>
      <caption>{captain.name}</caption>
      <thead><tr><th scope="col">Ник</th><th scope="col">Роль</th></tr></thead>
      <tbody>{lineup.map((player, role) => <tr key={role} data-vacant={!player && role !== captain.role || undefined}>
        <td>{role === captain.role ? <span className="leader">{captain.name}<Crown role="img" aria-label="Капитан"/></span>
          : player ? <button type="button" onClick={event => info(event, player)} onContextMenu={event => info(event, player)}>{player.name}</button> : 'Не выбран'}</td>
        <td>{roles[role]}</td></tr>)}</tbody>
    </table>
  })}</div>{infoBox}</div>
}

// Tells when the shuffle is over: the state itself doesn't change at that moment.
function useShuffling(state) {
  const [, refresh] = useState(0)
  const now = Date.now()
  const active = shuffling(state, now)
  useEffect(() => {
    if (!active) return
    const timer = setTimeout(() => refresh(value => value + 1), state.ends - turnTime - Date.now() + 20)
    return () => clearTimeout(timer)
  }, [active, state.ends])
  return active
}

// The sounds follow the state: they are the same for a captain, a rival and a spectator.
function useDraftSounds(turn, dealt, count) {
  const before = useRef(turn)
  useEffect(() => {
    if (turn === before.current + 1) play('pick', { volume: 0.35 })
    before.current = turn
  }, [turn])
  useEffect(() => {
    if (!dealt) return
    const timers = Array.from({ length: count }, (_, index) => setTimeout(play, 380 + index * 90, 'deal', { volume: 0.4, rate: 0.94 + index * 0.04 }))
    return () => timers.forEach(clearTimeout)
  }, [dealt, count])
}

// The organizer sets the tournament up before the end of the draft and makes the bracket after it.
const bracketUrl = import.meta.env.BASE_URL + 'tournaments/rift-crown/bracket/'
function TournamentPlan({ viewer }) {
  const plan = useSyncExternalStore(tournament.subscribe, tournament.current)
  return <div className="tournament-plan"><p>Формат турнира <strong>{formats[plan.format].name}</strong> <span>{bestOf(plan)}</span></p>
    {viewer === organizer && <SettingsButton/>}</div>
}
function DraftEnd({ picks, viewer }) {
  const [leaving, leave] = useState(false)
  // The rosters step aside first, then the bracket deals them out.
  async function make() {
    leave(true)
    if (!motionOff()) await animate(document.querySelector('.player-draft main'), { opacity: 0, y: -26 }, { duration: 0.42, ease: [0.5, 0, 0.75, 0] })
    tournament.update(value => create(value, picks))
  }
  return <motion.div className="draft-end" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
    <div><h2>Драфт завершён</h2>
      <p>{viewer === organizer ? 'Все составы собраны. После создания сетки вместо драфта откроется она.' : 'Составы собраны. Сетку формирует организатор.'}</p></div>
    {viewer === organizer ? <button type="button" className="cta" disabled={leaving} onClick={make}>Сформировать сетку</button>
      : <button type="button" className="outline-action" onClick={() => viewAs(organizer)}>Смотреть как организатор</button>}
  </motion.div>
}
// The bracket takes the place of the draft, in every tab.
function toBracket() {
  if (!tournament.current().picks) return false
  location.replace(bracketUrl)
  return true
}

// WebGL takes the colours of the theme from the style sheet as numbers.
const watchTheme = listener => {
  window.addEventListener('themechange', listener)
  return () => window.removeEventListener('themechange', listener)
}
function useColors() {
  const theme = useSyncExternalStore(watchTheme, currentTheme)
  return useMemo(() => {
    const style = getComputedStyle(document.documentElement)
    // The build shortens colours, #ffffff becomes #fff.
    const [silk, sheen] = ['--silk', '--sheen'].map(name => style.getPropertyValue(name).trim().replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3'))
    return { silk, sheen, dots: mix(silk, '#8c8c8c', 0.35), lit: mix(silk, sheen, 0.7), rim: mix(silk, '#141416', 0.5) }
  }, [theme])
}

function Draft() {
  const colors = useColors()
  const { state, viewer } = useSyncExternalStore(subscribe, current)
  const [selected, select] = useState(null)
  const [info, infoBox, hideInfo] = usePlayerInfo()
  const turn = state.picks.length
  const over = finished(state)
  const captain = captainAt(turn)
  const mine = captain?.id === viewer
  const live = running(state)
  const waiting = !live && !turn
  const mixing = useShuffling(state)
  const round = Math.min(rounds, Math.floor(turn / captains.length) + 1)
  const cards = hand(state)
  const last = turn > 0 ? { id: state.picks[turn - 1], captain: captainAt(turn - 1).id } : null
  const deal = state.seed + '-' + turn + (state.redealt ? '-again' : '')
  // A choice belongs to one deal: the same card may come again later.
  const choice = selected?.deal === deal ? cards.find(player => player.id === selected.id) : undefined
  useDraftSounds(turn, live && !mixing && !over && deal, cards.length)

  useEffect(() => {
    if (!live) return
    const timer = setInterval(() => { if (!document.hidden) update(value => step(value, viewer, Date.now())) }, 300)
    return () => clearInterval(timer)
  }, [live, viewer])
  function choose(id) {
    hideInfo()
    play('choose')
    select({ deal, id })
  }

  return <MotionConfig reducedMotion="user">
    {createPortal(<div className="backdrop" aria-hidden="true"><Silk color={colors.silk} sheenColor={colors.sheen} speed={3} scale={0.9} rotation={0.35} noiseIntensity={0.6} sheen={0.35} depth={0.5} glow={0.25} dpr={1}
      mouseInteraction={false} clickRipple={false}/></div>, document.body)}
    <DemoBar state={state} viewer={viewer}/>
    <TournamentPlan viewer={viewer}/>
    {over && <DraftEnd picks={state.picks} viewer={viewer}/>}
    {!over && <>
      <Queue state={state} viewer={viewer}/>
      <div className="turn-line"><p>Круг {round} из {rounds}</p><Clock state={state}/><p>Выбор {turn + 1} из {total}</p></div>
      <p className="turn-news" role="status">{mine && live && !mixing ? 'Ваш ход: выберите карту' : ''}</p>
      <div className="deal-area">
        <DotGrid className="floor" dotSize={3} gap={17} baseColor={colors.dots} activeColor={colors.lit} proximity={170} strength={0.7} glow={0.35} fade={0.5} intro={false}/>
        <Deck picks={state.picks} round={round} waiting={waiting} mixing={mixing}/>
        <div className="hand" data-waiting={waiting || undefined}>
          <AnimatePresence mode="wait" custom={last}>
            {!waiting && !mixing && <motion.div key={deal} className="deal" initial="dealt" animate={choice ? 'picked' : 'open'} exit="gone">
              <Ring cards={cards} choice={choice} disabled={!mine || !live} still={!!infoBox} onSelect={choose} onInfo={info}/>
            </motion.div>}
          </AnimatePresence>
        </div>
        <div className="deal-actions" data-wide={waiting || mixing || undefined}>
          {waiting ? <SpecularButton radius={14} tint="#0b0d10" tintOpacity={0.55} lineColor={colors.sheen} baseColor={colors.rim} intensity={1.2} thickness={1.6}
            onClick={() => update(value => start(value, Date.now()))}>Начать драфт</SpecularButton>
            : mixing ? <p className="round-news"><strong>Круг {round}</strong>Перемешиваем колоду</p> : mine ? <>
              <button type="button" className="cta" disabled={!choice || !live} onClick={() => update(value => pick(value, viewer, turn, choice.id, Date.now()))}>
                {choice ? 'Забрать: ' + choice.name : 'Выберите карту'}</button>
              {choice ? <>
                <button type="button" className="outline-action" onClick={event => info(event, choice)}><Info/>Подробнее</button>
                <button type="button" className="outline-action" onClick={() => choose(null)}><Undo2/>Выбрать другую</button></>
                : <button type="button" className="outline-action" disabled={!live || !canRedeal(state)} onClick={() => update(value => redeal(value, viewer, turn))}>
                  <Shuffle/>{state.redealt ? 'Уже пересдали' : 'Пересдать карты'}</button>}
            </> : <p>Эти карты выпали капитану {captain.name}</p>}
        </div>
      </div>
    </>}
    <Teams picks={state.picks} active={live ? captain : undefined}/>
    {infoBox}
  </MotionConfig>
}

tournament.subscribe(toBracket)
if (!toBracket()) createRoot(document.querySelector('#player-draft')).render(<Draft/>)
