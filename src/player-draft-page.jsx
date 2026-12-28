import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import {
  ChevronLeft, ChevronRight, Crosshair, ExternalLink, FastForward, HeartPulse, Info, Pause, Play, RotateCcw, Search, Shuffle, Swords, Trees, Undo2,
  Volume2, VolumeX, WandSparkles, X,
} from 'lucide-react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import {
  canRedeal, captainAt, captains, details, finished, hand, pause, pick, players, redeal, roles, rounds, running, shuffling, skipTo, start, step,
  takenBy, team, timeLeft, turnTime,
} from './player-draft.js'
import { current, restart, spectator, subscribe, update, viewAs } from './player-draft-store.js'
import { LivingDeck } from './living-deck.js'
import { play, setSound, soundOn } from './sounds.js'
import DotGrid from './dot-grid.jsx'
import Silk from './silk.jsx'
import './bell.js'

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
        <FastForward/>{viewer === spectator ? 'До конца' : 'До моего хода'}</button>}
      <button type="button" onClick={restart}><RotateCcw/>Сначала</button>
    </div>
  </div>
}

// The numbers of a player next to the pointer. A right click on a card opens it.
function usePlayerInfo() {
  const [shown, show] = useState(null)
  const node = useRef(null)
  useEffect(() => {
    const box = node.current
    if (!shown || !box) return
    const from = document.activeElement
    box.showPopover()
    box.style.left = Math.max(12, Math.min(shown.x + 8, innerWidth - box.offsetWidth - 12)) + 'px'
    box.style.top = Math.max(12, Math.min(shown.y + 8, innerHeight - box.offsetHeight - 12)) + 'px'
    box.focus({ preventScroll: true })
    const outside = event => { if (!box.contains(event.target)) show(null) }
    const key = event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      show(null)
      from?.focus({ preventScroll: true })
    }
    window.addEventListener('pointerdown', outside, true)
    window.addEventListener('scroll', outside, true)
    window.addEventListener('keydown', key, true)
    return () => {
      window.removeEventListener('pointerdown', outside, true)
      window.removeEventListener('scroll', outside, true)
      window.removeEventListener('keydown', key, true)
    }
  }, [shown])
  const open = useCallback((event, player) => {
    event.preventDefault()
    const box = event.currentTarget.getBoundingClientRect()
    // The keyboard and the button have no pointer position.
    const pointer = event.type === 'contextmenu' && event.clientX > 0
    show({ player, x: pointer ? event.clientX : box.left + box.width / 2, y: pointer ? event.clientY : box.top + box.height / 2 })
  }, [])
  return [open, shown && <PlayerInfo key={shown.player.id} box={node} player={shown.player}/>, () => show(null)]
}
function PlayerInfo({ box, player }) {
  const stats = details(player)
  const number = value => value.toFixed(1).replace('.', ',')
  return <div ref={box} popover="manual" role="dialog" aria-label={player.name} tabIndex={-1} className="player-info">
    <h3>{player.name}</h3>
    <p>{roles[player.role]}<span className="rank" style={{ '--rank': player.color }}>{player.rank}</span></p>
    <dl>
      <div><dt>КДА</dt><dd>{number(stats.kda)}</dd><dd>{[stats.kills, stats.deaths, stats.assists].map(number).join(' / ')}</dd></div>
      <div><dt>Победы</dt><dd>{stats.wins}%</dd><dd>{stats.games} игр</dd></div>
    </dl>
    <h4>Чемпионы</h4>
    <ul>{player.champions.map(item => <li key={item.id}><img src={`https://ddragon.leagueoflegends.com/cdn/img/champion/tiles/${item.id}_0.jpg`} alt="" width="44" height="44"/>{item.name}</li>)}</ul>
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

// A chosen card comes forward and glows, the others turn face down until the captain changes their mind.
function Card({ player, index, chosen, away, disabled, onChoose, onInfo, onFocus }) {
  const node = useRef(null)
  const variants = {
    // No opacity here: it would flatten the card and show its mirrored face.
    dealt: () => ({ ...deckPose(node.current), rotateY: 180 }),
    open: { x: 0, y: 0, scale: 1, rotate: 0, rotateY: 0, transition: { duration: 0.6, delay: index * 0.09, ease: [0.16, 0.7, 0.25, 1] } },
    picked: chosen ? { x: 0, y: -10, scale: 1.08, rotate: 0, rotateY: 0, transition: { type: 'spring', stiffness: 260, damping: 20 } }
      : { x: 0, y: 0, scale: 0.94, rotate: 0, rotateY: 180, transition: { duration: 0.4, delay: index * 0.03 } },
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
    onClick={() => onChoose(disabled)} onContextMenu={event => onInfo(event, player)} onFocus={event => event.currentTarget.matches(':focus-visible') && onFocus()}>
    <span className="card-glow"/><CardFace player={player}/><span className="card-back"/>
  </motion.button>
}

// Five cards on a turning ring, like the Carousel of Bencho (https://bencho.dev/blocks/carousel).
// They drift at rest and follow a swipe, a card at the side comes forward on a click.
const gap = 360 / 5
const nearest = (angle, target) => target + Math.round((angle - target) / 360) * 360
function Ring({ cards, choice, disabled, onSelect, onInfo }) {
  const stage = useRef(null)
  const spots = useRef([])
  const turn = useRef({ at: 0, to: 0, held: false, drag: null, moved: false })
  const reduce = useReducedMotion()
  const chosen = choice ? cards.indexOf(choice) : -1
  const bring = index => { turn.current.to = nearest(turn.current.at, -index * gap) }

  useEffect(() => { if (chosen >= 0) bring(chosen) }, [chosen])
  useEffect(() => {
    let frame = 0
    let last = performance.now()
    // The cards are dealt first and start to drift afterwards.
    const begin = last + 1400
    function draw(now) {
      if (!stage.current) return
      frame = requestAnimationFrame(draw)
      const seconds = Math.min(0.05, (now - last) / 1000)
      last = now
      const state = turn.current
      if (!reduce && chosen < 0 && !state.held && !state.drag && now > begin) state.to -= seconds * 11
      state.at = reduce ? state.to : state.at + (state.to - state.at) * (1 - Math.exp(-seconds * 8))
      const width = stage.current.clientWidth
      const size = spots.current[0]?.offsetWidth ?? 0
      const across = Math.min(width / 2 - size * 0.3, size * 2.7)
      for (const [index, spot] of spots.current.entries()) {
        if (!spot) continue
        const angle = (index * gap + state.at) * Math.PI / 180
        const back = 1 - Math.cos(angle)
        spot.style.transform = `translate3d(${Math.sin(angle) * across}px, ${back * -13}px, ${back * -size * 1.7}px) rotateY(${Math.sin(angle) * 30}deg)`
        spot.style.setProperty('--shade', back * 0.27)
      }
    }
    draw(last)
    return () => cancelAnimationFrame(frame)
  }, [chosen, reduce])

  function down(event) {
    if (event.button) return
    turn.current.moved = false
    turn.current.drag = { x: event.clientX, from: turn.current.at, last: event.clientX, speed: 0, time: event.timeStamp }
  }
  function moveBy(event) {
    const { drag } = turn.current
    if (!drag || chosen >= 0) return
    const far = event.clientX - drag.x
    if (!turn.current.moved) {
      if (Math.abs(far) < 7) return
      turn.current.moved = true
      stage.current.setPointerCapture(event.pointerId)
    }
    const time = Math.max(8, event.timeStamp - drag.time)
    drag.speed = drag.speed * 0.5 + (event.clientX - drag.last) / time * 0.5
    drag.last = event.clientX
    drag.time = event.timeStamp
    turn.current.to = drag.from + far / stage.current.clientWidth * 230
  }
  function up() {
    const { drag, moved } = turn.current
    turn.current.drag = null
    // A throw goes on for a while and stops with a card in front.
    if (moved && drag) turn.current.to = Math.round((turn.current.to + Math.max(-150, Math.min(150, drag.speed * 90))) / gap) * gap
  }
  function key(event) {
    const by = { ArrowLeft: 1, ArrowRight: -1 }[event.key]
    if (!by || chosen >= 0) return
    event.preventDefault()
    turn.current.to = (Math.round(turn.current.to / gap) + by) * gap
    turn.current.held = true
  }
  return <div ref={stage} className="ring" role="group" aria-label="Карты на выбор" onPointerDown={down} onPointerMove={moveBy} onPointerUp={up} onPointerCancel={up}
    onPointerEnter={event => { turn.current.held = event.pointerType === 'mouse' }} onPointerLeave={() => { turn.current.held = false }}
    onFocus={() => { turn.current.held = true }} onBlur={() => { turn.current.held = false }} onKeyDown={key}
    onClickCapture={event => { if (turn.current.moved) { event.stopPropagation(); turn.current.moved = false } }}>
    <div className="ring-cards">{cards.map((player, index) => <div key={player.id} className="spot" ref={node => { spots.current[index] = node }}>
      <span className="spot-shadow"/>
      <Card player={player} index={index} chosen={player === choice} away={!!choice && player !== choice} disabled={disabled} onInfo={onInfo} onFocus={() => bring(index)}
        onChoose={off => { bring(index); if (!off) onSelect(choice ? null : player.id) }}/>
    </div>)}</div>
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

// Small tables in the manner of Evil Charts: thin lines, quiet labels, a hatched place for a player who is not chosen yet.
function Teams({ picks, active }) {
  const [info, infoBox] = usePlayerInfo()
  return <div className="results"><h2>Составы команд</h2><ul className="teams">{captains.map(captain => {
    const lineup = team(picks, captain)
    return <li key={captain.id} data-active={captain === active || undefined} style={{ '--team': captain.color }}>
      <h3>{captain.name}<span>{lineup.filter(Boolean).length}/{rounds}</span></h3>
      <dl>{lineup.map((player, role) => <div key={role}><dt>{roles[role]}</dt>
        <dd>{role === captain.role ? <span className="leader">Капитан</span>
          : player ? <button type="button" onClick={event => info(event, player)} onContextMenu={event => info(event, player)}>{player.name}<span className="rank" style={{ '--rank': player.color }}>{player.short}</span></button>
            : <span className="vacant"><span>Не выбран</span></span>}</dd></div>)}</dl>
    </li>
  })}</ul>{infoBox}</div>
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

function Draft() {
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
  const choice = cards.find(player => player.id === selected)
  const last = turn > 0 ? { id: state.picks[turn - 1], captain: captainAt(turn - 1).id } : null
  const deal = state.seed + '-' + turn + (state.redealt ? '-again' : '')
  useDraftSounds(turn, live && !mixing && !over && deal, cards.length)

  useEffect(() => {
    if (!live) return
    const timer = setInterval(() => { if (!document.hidden) update(value => step(value, viewer, Date.now())) }, 300)
    return () => clearInterval(timer)
  }, [live, viewer])
  function choose(id) {
    hideInfo()
    play('choose')
    select(id)
  }

  return <MotionConfig reducedMotion="user">
    {createPortal(<div className="backdrop" aria-hidden="true"><Silk color="#c9502c" sheenColor="#ffc7a0" speed={3} scale={0.9} rotation={0.35} noiseIntensity={0.6} sheen={0.35} depth={0.5} glow={0.25} dpr={1}
      mouseInteraction={false} clickRipple={false}/></div>, document.body)}
    <DemoBar state={state} viewer={viewer}/>
    {!over && <>
      <Queue state={state} viewer={viewer}/>
      <div className="turn-line"><p>Круг {round} из {rounds}</p><Clock state={state}/><p>Выбор {turn + 1} из {total}</p></div>
      <p className="turn-news" role="status">{mine && live && !mixing ? 'Ваш ход: выберите карту' : ''}</p>
      <div className="deal-area">
        <DotGrid className="floor" dotSize={3} gap={17} baseColor="#b0745c" activeColor="#ffb08f" proximity={170} strength={0.7} glow={0.35} fade={0.5} intro={false}/>
        <Deck picks={state.picks} round={round} waiting={waiting} mixing={mixing}/>
        <div className="hand">
          <AnimatePresence mode="wait" custom={last}>
            {!waiting && !mixing && <motion.div key={deal} className="deal" initial="dealt" animate={choice ? 'picked' : 'open'} exit="gone">
              <Ring cards={cards} choice={choice} disabled={!mine || !live} onSelect={choose} onInfo={info}/>
            </motion.div>}
          </AnimatePresence>
        </div>
        <div className="deal-actions" data-wide={waiting || mixing || undefined}>
          {waiting ? <button type="button" className="cta" onClick={() => update(value => start(value, Date.now()))}>Начать драфт</button>
            : mixing ? <p className="round-news"><strong>Круг {round}</strong>Перемешиваем колоду</p> : mine ? <>
              <button type="button" className="cta" disabled={!choice || !live} onClick={() => update(value => pick(value, viewer, turn, selected, Date.now()))}>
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

createRoot(document.querySelector('#player-draft')).render(<Draft/>)
