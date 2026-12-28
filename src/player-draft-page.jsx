import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { Crown, FastForward, Pause, Play, RotateCcw, Search, Shuffle, Undo2, X } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import {
  canRedeal, captainAt, captains, finished, hand, pause, pick, players, redeal, roles, rounds, running, shuffling, skipTo, start, step,
  takenBy, team, timeLeft, turnTime,
} from './player-draft.js'
import { current, restart, spectator, subscribe, update, viewAs } from './player-draft-store.js'
import { MetalRim, useDepth } from './depth.jsx'
import { LivingDeck } from './living-deck.js'
import './bell.js'

const image = (kind, champion) => `url(https://ddragon.leagueoflegends.com/cdn/img/champion/${kind}/${champion.id}_0.jpg)`
const art = player => ({ '--art': image('loading', player.champions[0]), '--rank': player.color })

function CaptainCard({ captain }) {
  return <span className="captain-card" style={{ '--team': captain.color, '--art': image('loading', captain.champion) }} aria-hidden="true"><span><Crown/></span></span>
}

// Where the face is on the wide picture of a champion, in shares of its size, and how many heads fit its width.
const faces = {
  Garen: [0.493, 0.32, 8], Viego: [0.5, 0.25, 6.4], Viktor: [0.522, 0.26, 6.4], Ezreal: [0.512, 0.31, 6.8],
  Leona: [0.478, 0.31, 8.4], Darius: [0.522, 0.26, 7], Diana: [0.505, 0.31, 7.4], Azir: [0.485, 0.27, 8],
}
const masks = import.meta.glob('./captains/*.webp', { eager: true, query: '?url', import: 'default' })
const look = new URLSearchParams(location.search).get('captains') ?? 'heroes'
// The champion of a captain without the background of the picture.
function Hero({ captain, scene }) {
  const [x, y, heads] = faces[captain.champion.id]
  return <i className="hero" style={{ '--face-x': x, '--face-y': y, '--heads': heads, '--wide': image('centered', captain.champion),
    '--mask': scene ? 'none' : `url(${masks[`./captains/${captain.champion.id}.webp`]})` }}/>
}

// Twisted Fate deals the cards behind the table. Every round has its own scene.
const scenes = [13, 5, 3, 45]
function Backdrop({ round }) {
  const scene = scenes[Math.min(round, rounds) - 1]
  return <div className="backdrop" aria-hidden="true"><AnimatePresence>
    <motion.span key={scene} style={{ '--scene': `url(https://ddragon.leagueoflegends.com/cdn/img/champion/splash/TwistedFate_${scene}.jpg)` }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.4 }}/>
  </AnimatePresence></div>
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
      {running(state)
        ? <button type="button" onClick={() => update(value => pause(value, Date.now()))}><Pause/>Пауза</button>
        : !over && state.picks.length > 0 && <button type="button" onClick={() => update(value => start(value, Date.now()))}><Play/>Продолжить</button>}
      {!over && captainAt(state.picks.length).id !== viewer && <button type="button" onClick={() => update(value => skipTo(value, viewer, Date.now()))}>
        <FastForward/>{viewer === spectator ? 'До конца' : 'До моего хода'}</button>}
      <button type="button" onClick={restart}><RotateCcw/>Сначала</button>
    </div>
  </div>
}

// A modal window that grows out of a card on the page and goes back into it.
function usePopup(open, origin) {
  const dialog = useRef(null)
  useEffect(() => {
    const node = dialog.current
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (open && !node.open) {
      node.showModal()
      const from = document.querySelector(origin).getBoundingClientRect()
      const box = node.getBoundingClientRect()
      node.style.transformOrigin = `${from.left + from.width / 2 - box.left}px ${from.top + from.height / 2 - box.top}px`
      if (!reduce) node.animate([{ transform: 'scale(0.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
    }
    if (open || !node.open) return
    if (reduce) return node.close()
    const leaving = node.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(0.75)', opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' })
    leaving.onfinish = () => {
      node.close()
      leaving.cancel()
    }
    return () => leaving.cancel()
  }, [open, origin])
  return dialog
}

// The captain and the four players of the team, in the order of the rounds.
function CaptainDialog({ captain, taken, mine, open, onClose }) {
  const dialog = usePopup(open, `[data-captain="${captain.id}"]`)
  return <dialog ref={dialog} className="captain-dialog" aria-labelledby="captain-title" style={{ '--team': captain.color }} onClose={onClose}
    onCancel={event => { event.preventDefault(); onClose() }} onClick={event => event.target === dialog.current && onClose()}>
    <div>
      <div className="captain-head">
        <CaptainCard captain={captain}/>
        <div><p>{mine ? 'Вы капитан' : 'Капитан'}, {roles[captain.role]}</p><h2 id="captain-title">{captain.name}</h2><p>Выбрано игроков: {taken.length} из {rounds}</p></div>
        <button type="button" className="close" aria-label="Закрыть" onClick={onClose}><X/></button>
      </div>
      <ol className="captain-hand">{Array.from({ length: rounds }, (_, index) => {
        const player = taken[index]
        return <li key={player?.id ?? 'empty-' + index} style={player && { ...art(player), '--i': index }} data-full={!!player || undefined}>
          <div className="captain-pick">{player ? <><span className="card-role">{roles[player.role]}</span>
            <span className="card-copy"><strong>{player.name}</strong><span className="rank">{player.rank}</span></span></> : <span>Ещё не выбран</span>}</div>
          <p>Круг {index + 1}</p>
          {player && <p>{player.champions.map(item => item.name).join(', ')}</p>}
        </li>
      })}</ol>
    </div>
  </dialog>
}

// All captains stay in sight. Each one is a named card, the players it has taken fan out behind it.
function Bench({ state, viewer }) {
  const [shown, show] = useState(captains[0])
  const [open, setOpen] = useState(false)
  const active = captainAt(state.picks.length)
  const teamOf = captain => state.picks.filter((id, turn) => captainAt(turn) === captain).map(id => players[id])
  return <><ol className="bench" data-look={look} aria-label="Капитаны">
    {captains.map(captain => {
      const taken = teamOf(captain)
      return <li key={captain.id} data-captain={captain.id} data-active={captain === active || undefined} aria-current={captain === active ? 'step' : undefined}
        style={{ '--team': captain.color, '--count': taken.length }} data-mine={captain.id === viewer || undefined}>
        <span className="seat" aria-hidden="true"><span className="seat-frame"><span className="seat-scene"><Hero captain={captain} scene={look === 'ribbon'}/></span></span><span className="seat-front"><Hero captain={captain}/></span></span>
        <span className="bench-name"><b>{captain.id === viewer ? 'Вы' : captain.name}</b><small>{roles[captain.role]}</small></span>
        <span className="bench-picks" aria-hidden="true">{Array.from({ length: rounds }, (_, index) => <i key={taken[index]?.id ?? 'empty-' + index}
          data-full={!!taken[index] || undefined} style={taken[index] && art(taken[index])}/>)}</span>
        <button type="button" className="bench-open" aria-haspopup="dialog" onClick={() => { show(captain); setOpen(true) }}
          aria-label={`${captain.name}${captain.id === viewer ? ', это вы' : ''}, ${roles[captain.role]}, выбрано игроков: ${taken.length}`}/>
      </li>
    })}
  </ol>
  <CaptainDialog captain={shown} taken={teamOf(shown)} mine={shown.id === viewer} open={open} onClose={() => setOpen(false)}/></>
}

// The light, the ring and the sparks of a choice. They play once, when the card is chosen.
function Burst() {
  return <span className="burst" aria-hidden="true">
    <i className="burst-ring"/>
    {Array.from({ length: 14 }, (_, i) => <i key={i} className="spark" style={{ '--turn': i / 14 + 'turn', '--far': 26 + i % 4 * 9 + 'px', '--wait': 100 + i % 3 * 24 + 'ms' }}/>)}
  </span>
}

// Where the deck lies, seen from the place of a card. On the first render there is no deck yet.
function deckPose(index) {
  const place = document.querySelectorAll('.hand-slot')[index]?.getBoundingClientRect()
  const deck = document.querySelector('.ld-anchor')?.getBoundingClientRect()
  if (!place || !deck) return { x: 0, y: -90, scale: 1, rotate: 0 }
  return {
    x: deck.left + deck.width / 2 - place.left - place.width / 2, y: deck.top + deck.height / 2 - place.top - place.height / 2,
    scale: deck.width / place.width, rotate: -6,
  }
}

// A chosen card shines in front of the others, which turn face down until the captain changes their mind.
function Card({ player, index, chosen, away, disabled, onChoose }) {
  const node = useRef(null)
  const depth = useDepth()
  const variants = {
    // No opacity here: it would flatten the card and show its mirrored face.
    dealt: () => ({ ...deckPose(index), rotateY: 180 }),
    open: { x: 0, y: 0, scale: 1, rotate: 0, rotateY: 0, transition: { duration: 0.6, delay: index * 0.09, ease: [0.16, 0.7, 0.25, 1] } },
    picked: chosen ? { x: 0, y: -14, scale: 1.09, rotate: 0, rotateY: 0, transition: { type: 'spring', stiffness: 260, damping: 18 } }
      : { x: 0, y: 0, scale: 0.93, rotate: 0, rotateY: 180, transition: { duration: 0.45, delay: index * 0.04 } },
    // The taken card comes forward and flies to its captain, the others go back to the deck.
    gone: taken => {
      const target = taken?.id === player.id && document.querySelector(`[data-captain="${taken.captain}"]`)
      if (!target) return { ...deckPose(index), rotateY: 180, transition: { duration: 0.42, delay: index * 0.04, ease: [0.5, 0, 0.7, 1] } }
      const card = node.current
      const area = card.parentElement.getBoundingClientRect()
      const to = target.getBoundingClientRect()
      return {
        x: [null, 0, to.left + to.width / 2 - area.left - card.offsetLeft - card.offsetWidth / 2 + card.parentElement.scrollLeft],
        y: [null, -14, to.top + to.height / 2 - area.top - card.offsetTop - card.offsetHeight / 2],
        scale: [null, 1.09, 0.12], rotate: 0, rotateY: 0, transition: { duration: 0.95, times: [0, 0.4, 1], ease: ['easeOut', [0.5, 0, 0.3, 1]] },
      }
    },
  }
  const glow = {
    dealt: { opacity: 0 }, open: { opacity: 0 }, picked: { opacity: chosen ? 1 : 0 },
    gone: taken => ({ opacity: taken?.id === player.id ? 1 : 0 }),
  }
  return <motion.button ref={node} type="button" className="player-card" variants={variants} style={{ ...art(player), ...depth.style }} {...depth.handlers}
    disabled={disabled} data-chosen={chosen || undefined} data-away={away || undefined} aria-pressed={chosen}
    aria-label={away ? 'Вернуть карту: ' + player.name : `${player.name}, ${roles[player.role]}, ${player.rank}`} onClick={onChoose}>
    <motion.span className="card-glow" variants={glow}/>
    <span className="card-face"><MetalRim x={depth.x} hovered={chosen || depth.hovered && !disabled}/>
      <span className="card-art"><span className="card-role">{roles[player.role]}</span>
        <span className="card-copy"><strong>{player.name}</strong><span className="rank">{player.rank}</span></span>
        <span className="card-light"/>{chosen && <span className="card-sweep"/>}</span></span>
    {chosen && <Burst/>}
    <span className="card-back"/>
  </motion.button>
}

function Lineup({ picks, captain }) {
  return <ul className="slots" aria-label={'Состав капитана ' + captain.name}>
    {team(picks, captain).map((player, role) => <li key={role} data-full={!!player || undefined} data-captain-slot={role === captain.role || undefined}
      style={player ? art(player) : { '--team': captain.color, '--art': image('loading', captain.champion) }} title={player?.name}>
      <span>{role === captain.role ? 'Капитан' : role === 4 ? 'Сапп' : roles[role]}</span>
    </li>)}
  </ul>
}

// All players in five fans, one for each role. A search or a role lays the found cards side by side.
// A card that is already taken shows its captain.
function DeckDialog({ picks, open, onClose, onClosed }) {
  const dialog = usePopup(open, '.ld-anchor')
  const [present, setPresent] = useState(false)
  const [shown, show] = useState(players[0].id)
  const [query, search] = useState('')
  const [role, filter] = useState('')
  if (open && !present) setPresent(true)
  function finish() {
    setPresent(false)
    search('')
    filter('')
    onClose()
    onClosed()
  }
  const text = query.trim().toLocaleLowerCase('ru')
  const found = players.filter(item => (!role || item.role === Number(role)) && item.name.toLocaleLowerCase('ru').includes(text))
  const player = found.find(item => item.id === shown) ?? found[0]
  const owner = player && takenBy(picks, player.id)
  return <dialog ref={dialog} className="deck-dialog" aria-labelledby="deck-title" onClose={finish}
    onCancel={event => { event.preventDefault(); onClose() }}
    onKeyDown={event => {
      // A filled search field would keep the key for itself.
      if (event.key !== 'Escape') return
      event.preventDefault()
      onClose()
    }}
    onClick={event => event.target === dialog.current && onClose()}>
    {present && <div>
      <div className="deck-head">
        <h2 id="deck-title">Колода игроков</h2>
        <button type="button" className="close" aria-label="Закрыть" onClick={onClose}><X/></button>
        <div className="deck-search">
          <label><Search aria-hidden="true"/><input type="search" aria-label="Найти игрока" placeholder="Найти игрока" autoComplete="off" value={query} onChange={event => search(event.target.value)}/></label>
          <select aria-label="Роль" value={role} onChange={event => filter(event.target.value)}>
            <option value="">Все роли</option>{roles.map((item, index) => <option key={item} value={index}>{item}</option>)}</select>
        </div>
        {player && <div className="deck-player" style={art(player)} aria-live="polite">
          <h3>{player.riotId}</h3><p>{roles[player.role]}, <span className="rank">{player.rank}</span></p>
          <p>Любимые чемпионы: {player.champions.map(item => item.name).join(', ')}</p>
          <p className="deck-owner">{owner ? <><CaptainCard captain={owner}/>В команде капитана {owner.name}</> : 'Ещё в колоде'}</p>
        </div>}
      </div>
      {!player && <p className="deck-empty">Никого не нашли. Попробуйте другое имя или роль.</p>}
      {roles.map((name, index) => {
        const cards = found.filter(item => item.role === index)
        return cards.length > 0 && <fieldset key={name}>
          <legend>{name}<span>осталось {cards.filter(item => !picks.includes(item.id)).length} из {cards.length}</span></legend>
          <div className="fan" data-grid={!!text || !!role || undefined}>{cards.map((item, place) => {
            const captain = takenBy(picks, item.id)
            return <label key={item.id} className="fan-card" data-taken={!!captain || undefined} data-shown={item === player || undefined}
              style={{ ...art(item), '--i': place }} onPointerEnter={event => event.pointerType === 'mouse' && show(item.id)}>
              <input type="radio" name="deck-player" checked={item === player} onChange={() => show(item.id)}
                aria-label={`${item.name}, ${item.rank}, ${captain ? 'капитан ' + captain.name : 'в колоде'}`}/>
              <span className="fan-art"><span className="card-copy"><strong>{item.name}</strong><span className="rank">{item.rank}</span></span></span>
              {captain && <CaptainCard captain={captain}/>}
            </label>
          })}</div>
        </fieldset>
      })}
    </div>}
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
    living.close().then(() => gone || living.reshuffle({ round, force: true })).then(() => gone || setMixed(true))
    return () => {
      gone = true
      living.setInteractionEnabled(true)
      setMixed(false)
      setOpen(false)
    }
  }, [mixing, round])
  return <>
    <div ref={root} className="living-deck" data-centre={waiting || mixing && !mixed || undefined}/>
    <p className="deck-count" data-hidden={waiting || mixing || undefined}>В колоде <b>{count}</b></p>
    <DeckDialog picks={picks} open={open && !mixing} onClose={() => setOpen(false)}
      onClosed={() => deck.current.close().then(() => deck.current.trigger.focus({ preventScroll: true }))}/>
  </>
}

function Teams({ picks }) {
  return <ul className="teams">{captains.map(captain => <li key={captain.id}>
    <h3><CaptainCard captain={captain}/>{captain.name}</h3>
    <dl>{team(picks, captain).map((player, role) => <div key={role}><dt>{roles[role]}</dt>
      <dd>{role === captain.role ? captain.name : player?.name ?? '—'}</dd></div>)}</dl>
  </li>)}</ul>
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

function Draft() {
  const { state, viewer } = useSyncExternalStore(subscribe, current)
  const [selected, select] = useState(null)
  const turn = state.picks.length
  const over = finished(state)
  const captain = captainAt(turn)
  const mine = captain?.id === viewer
  const live = running(state)
  const waiting = !live && !turn
  const mixing = useShuffling(state)
  const round = Math.floor(turn / captains.length) + 1
  const cards = hand(state)
  const choice = cards.find(player => player.id === selected)
  const last = turn > 0 ? { id: state.picks[turn - 1], captain: captainAt(turn - 1).id } : null

  useEffect(() => {
    if (!live) return
    const timer = setInterval(() => { if (!document.hidden) update(value => step(value, viewer, Date.now())) }, 300)
    return () => clearInterval(timer)
  }, [live, viewer])

  return <MotionConfig reducedMotion="user">
    <Backdrop round={round}/>
    <DemoBar state={state} viewer={viewer}/>
    <Bench state={state} viewer={viewer}/>
    <p className="turn-news" role="status">{mine && live && !mixing ? 'Ваш ход: выберите карту' : ''}</p>
    {!over && <div className="draft-table">
      <div className="deal-area">
        <Deck picks={state.picks} round={round} waiting={waiting} mixing={mixing}/>
        <div className="hand" data-hidden={waiting || mixing || undefined} data-waiting={waiting || undefined}>
          <div className="hand-cards">
            {[1, 2, 3, 4, 5].map(place => <span key={place} className="hand-slot" aria-hidden="true">{place}</span>)}
            <AnimatePresence mode="wait" custom={last}>
              {!waiting && !mixing && <motion.div key={state.seed + '-' + turn + (state.redealt ? '-again' : '')} className="deal" initial="dealt" animate={choice ? 'picked' : 'open'} exit="gone">
                {cards.map((player, index) => <Card key={player.id} player={player} index={index} chosen={player === choice} away={!!choice && player !== choice}
                  disabled={!mine || !live} onChoose={() => select(choice ? null : player.id)}/>)}
              </motion.div>}
            </AnimatePresence>
          </div>
        </div>
        <div className="deal-actions" data-wide={waiting || mixing || undefined}>
          {waiting ? <button type="button" className="cta" onClick={() => update(value => start(value, Date.now()))}>Начать драфт</button>
            : mixing ? <p className="round-news"><strong>Круг {round}</strong>Перемешиваем колоду</p> : mine ? <>
              <button type="button" className="cta" disabled={!choice || !live} onClick={() => update(value => pick(value, viewer, turn, selected, Date.now()))}>
                {choice ? 'Забрать: ' + choice.name : 'Выберите карту'}</button>
              {choice ? <button type="button" className="outline-action" onClick={() => select(null)}><Undo2/>Выбрать другую</button>
                : <button type="button" className="outline-action" disabled={!live || !canRedeal(state)} onClick={() => update(value => redeal(value, viewer, turn))}>
                  <Shuffle/>{state.redealt ? 'Уже пересдали' : 'Пересдать карты'}</button>}
            </> : <p>Эти карты выпали капитану {captain.name}</p>}
        </div>
      </div>
      <aside>
        <div className="turn" data-mine={mine || undefined} style={{ '--team': captain.color, '--art': image('loading', captain.champion) }}>
          <div className="turn-head"><CaptainCard captain={captain}/><div><p>{mine ? 'Ваш ход, капитан' : 'Выбирает капитан'}</p><h2>{captain.name}</h2><p>{roles[captain.role]}</p></div><Clock state={state}/></div>
          <p>{live ? '' : waiting ? 'Драфт не начался. ' : 'Пауза. '}Круг {round} из {rounds}, выбор {turn + 1} из {players.length}</p>
          <div className="progress" aria-hidden="true"><span style={{ width: turn / players.length * 100 + '%' }}/></div>
          <Lineup picks={state.picks} captain={captain}/>
        </div>
        {choice && <div className="chosen"><h3>{choice.riotId}</h3><p>{roles[choice.role]}, {choice.rank}</p><p>Любимые чемпионы: {choice.champions.map(item => item.name).join(', ')}</p></div>}
        <div className="queue"><h3>Следующие</h3><ol>{[1, 2, 3, 4].map(offset => captainAt(turn + offset)).filter(Boolean)
          .map((item, index) => <li key={index}><CaptainCard captain={item}/>{item.name}{item.id === viewer && ' (вы)'}</li>)}</ol></div>
        {last && <div className="queue"><h3>Последние выборы</h3><ol>{state.picks.slice(-3).map((id, index, list) => ({ id, turn: turn - list.length + index })).reverse()
          .map(item => <li key={item.turn}><CaptainCard captain={captainAt(item.turn)}/>{captainAt(item.turn).name}<span>{players[item.id].name}</span></li>)}</ol></div>}
      </aside>
    </div>}
    {over ? <div className="results"><h2>Составы собраны</h2><Teams picks={state.picks}/></div>
      : <details className="results"><summary>Составы команд</summary><Teams picks={state.picks}/></details>}
  </MotionConfig>
}

createRoot(document.querySelector('#player-draft')).render(<Draft/>)
