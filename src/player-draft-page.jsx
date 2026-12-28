import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { Crown, FastForward, Pause, Play, RotateCcw, Shuffle, Undo2, X } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import {
  canRedeal, captainAt, captains, finished, hand, pause, pick, players, redeal, roles, rounds, running, shuffling, skipTo, start, step,
  takenBy, team, timeLeft, turnTime,
} from './player-draft.js'
import { current, restart, spectator, subscribe, update, viewAs } from './player-draft-store.js'
import { MetalRim, useDepth } from './depth.jsx'
import './bell.js'

const art = player => ({ '--art': `url(https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${player.champions[0].id}_0.jpg)`, '--rank': player.color })

function Shield({ captain }) {
  return <span className="shield" style={{ '--team': captain.color }} aria-hidden="true">{captain.name.slice(0, 2)}</span>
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

// All captains stay in sight. The frame walks along the row and back, like the snake order.
function Bench({ state, viewer }) {
  const active = captainAt(state.picks.length)
  return <ol className="bench" aria-label="Капитаны">
    {captains.map(captain => {
      const count = team(state.picks, captain).filter(Boolean).length
      return <li key={captain.id} data-captain={captain.id} data-active={captain === active || undefined} aria-current={captain === active ? 'step' : undefined}
        aria-label={`${captain.name}${captain.id === viewer ? ', это вы' : ''}, выбрано игроков: ${count}`}>
        {captain === active && <motion.span className="bench-frame" layoutId="bench-frame" transition={{ duration: 0.4 }}/>}
        {captain === active && <Crown className="bench-crown" aria-hidden="true"/>}
        <Shield captain={captain}/>
        <span className="bench-name">{captain.id === viewer ? 'Вы' : captain.name}</span>
        <span className="dots" aria-hidden="true">{Array.from({ length: rounds }, (_, i) => <i key={i} data-full={i < count || undefined}/>)}</span>
      </li>
    })}
  </ol>
}

// The light, the ring and the sparks of a choice. They play once, when the card is chosen.
function Burst() {
  return <span className="burst" aria-hidden="true">
    <i className="burst-ring"/>
    {Array.from({ length: 14 }, (_, i) => <i key={i} className="spark" style={{ '--turn': i / 14 + 'turn', '--far': 26 + i % 4 * 9 + 'px', '--wait': 100 + i % 3 * 24 + 'ms' }}/>)}
  </span>
}

// A chosen card shines in front of the others, which turn face down until the captain changes their mind.
function Card({ player, index, chosen, away, disabled, onChoose }) {
  const node = useRef(null)
  const depth = useDepth()
  const variants = {
    // No opacity here: it would flatten the card and show its mirrored face.
    dealt: { y: -90, rotateY: 180 },
    open: { x: 0, y: 0, scale: 1, rotateY: 0, transition: { duration: 0.5, delay: index * 0.08 } },
    picked: chosen ? { y: -14, scale: 1.09, rotateY: 0, transition: { type: 'spring', stiffness: 260, damping: 18 } }
      : { y: 0, scale: 0.93, rotateY: 180, transition: { duration: 0.45, delay: index * 0.04 } },
    // The taken card comes forward and flies to the shield of its captain, the others go back to the deck.
    gone: taken => {
      const target = taken?.id === player.id && document.querySelector(`[data-captain="${taken.captain}"]`)
      if (!target) return { rotateY: 180, scale: 0.9, transition: { duration: 0.35 } }
      const card = node.current
      const area = card.parentElement.getBoundingClientRect()
      const to = target.getBoundingClientRect()
      return {
        x: [null, 0, to.left + to.width / 2 - area.left - card.offsetLeft - card.offsetWidth / 2 + card.parentElement.scrollLeft],
        y: [null, -14, to.top + to.height / 2 - area.top - card.offsetTop - card.offsetHeight / 2],
        scale: [null, 1.09, 0.12], rotateY: 0, transition: { duration: 0.95, times: [0, 0.4, 1], ease: ['easeOut', [0.5, 0, 0.3, 1]] },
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
      style={player ? art(player) : { '--team': captain.color }} title={player?.name}>
      <span>{role === captain.role ? 'Капитан' : role === 4 ? 'Сапп' : roles[role]}</span>
    </li>)}
  </ul>
}

// Two halves of the pile fall into each other twice.
function Reshuffle() {
  return <motion.div className="reshuffle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
    <div className="pile" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <span key={i} className="card-back" style={{ '--i': i, '--side': i % 2 ? 1 : -1 }}/>)}</div>
  </motion.div>
}

// The whole deck is laid out as five fans, one for each role. A card that is already taken shows its captain.
function DeckDialog({ picks, open, onClose }) {
  const dialog = useRef(null)
  const [shown, show] = useState(players[0].id)
  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal()
    if (!open) dialog.current.close()
  }, [open])
  const player = players[shown]
  const owner = takenBy(picks, shown)
  return <dialog ref={dialog} className="deck-dialog" aria-labelledby="deck-title" onClose={onClose}
    onClick={event => event.target === dialog.current && dialog.current.close()}>
    {open && <div>
      <div className="deck-head">
        <h2 id="deck-title">Колода игроков</h2>
        <button type="button" className="close" aria-label="Закрыть" onClick={() => dialog.current.close()}><X/></button>
        <div className="deck-player" style={art(player)} aria-live="polite">
          <h3>{player.riotId}</h3><p>{roles[player.role]}, <span className="rank">{player.rank}</span></p>
          <p>Любимые чемпионы: {player.champions.map(item => item.name).join(', ')}</p>
          <p className="deck-owner">{owner ? <><Shield captain={owner}/>В команде капитана {owner.name}</> : 'Ещё в колоде'}</p>
        </div>
      </div>
      {roles.map((role, index) => {
        const cards = players.filter(item => item.role === index)
        return <fieldset key={role}>
          <legend>{role}<span>осталось {cards.filter(item => !picks.includes(item.id)).length} из {cards.length}</span></legend>
          <div className="fan">{cards.map((item, place) => {
            const captain = takenBy(picks, item.id)
            return <label key={item.id} className="fan-card" data-taken={!!captain || undefined} data-shown={item.id === shown || undefined}
              style={{ ...art(item), '--i': place }} onPointerEnter={event => event.pointerType === 'mouse' && show(item.id)}>
              <input type="radio" name="deck-player" checked={item.id === shown} onChange={() => show(item.id)}
                aria-label={`${item.name}, ${item.rank}, ${captain ? 'капитан ' + captain.name : 'в колоде'}`}/>
              <span className="fan-art"><span className="card-copy"><strong>{item.name}</strong><span className="rank">{item.rank}</span></span></span>
              {captain && <Shield captain={captain}/>}
            </label>
          })}</div>
        </fieldset>
      })}
    </div>}
  </dialog>
}

function DeckPanel({ picks }) {
  const [open, setOpen] = useState(false)
  const rest = players.filter(player => !picks.includes(player.id))
  return <div className="deck-panel">
    <div className="mini-pile" aria-hidden="true">{[0, 1, 2, 3].map(i => <span key={i} className="card-back" style={{ '--i': i }}/>)}</div>
    <div><h3>Колода игроков</h3><p>Осталось {rest.length} из {players.length}</p>
      <ul>{roles.map((role, index) => <li key={role}>{role} <b>{rest.filter(player => player.role === index).length}</b></li>)}</ul></div>
    <button type="button" className="outline-action" onClick={() => setOpen(true)}>Посмотреть всех</button>
    <DeckDialog picks={picks} open={open} onClose={() => setOpen(false)}/>
  </div>
}

function Teams({ picks }) {
  return <ul className="teams">{captains.map(captain => <li key={captain.id}>
    <h3><Shield captain={captain}/>{captain.name}</h3>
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
    <DemoBar state={state} viewer={viewer}/>
    <Bench state={state} viewer={viewer}/>
    <p className="turn-news" role="status">{mine && live && !mixing ? 'Ваш ход: выберите карту' : ''}</p>
    {!over && <div className="draft-table">
      <div className="deal-area">
        {waiting ? <div className="deck">
          <div className="deck-cards" aria-hidden="true">{[0, 1, 2, 3, 4].map(i => <span key={i} className="card-back"/>)}</div>
          <button type="button" className="cta" onClick={() => update(value => start(value, Date.now()))}>Начать драфт</button>
        </div> : <>
          <AnimatePresence mode="wait" custom={last}>
            {mixing ? <Reshuffle key={'round-' + round}/> : <motion.div key={state.seed + '-' + turn + (state.redealt ? '-again' : '')} className="deal" initial="dealt" animate={choice ? 'picked' : 'open'} exit="gone">
              {cards.map((player, index) => <Card key={player.id} player={player} index={index} chosen={player === choice} away={!!choice && player !== choice}
                disabled={!mine || !live} onChoose={() => select(choice ? null : player.id)}/>)}
            </motion.div>}
          </AnimatePresence>
          <div className="deal-actions">
            {mixing ? <p className="round-news"><strong>Круг {round}</strong>Перемешиваем колоду</p> : mine ? <>
              <button type="button" className="cta" disabled={!choice || !live} onClick={() => update(value => pick(value, viewer, turn, selected, Date.now()))}>
                {choice ? 'Забрать: ' + choice.name : 'Выберите карту'}</button>
              {choice ? <button type="button" className="outline-action" onClick={() => select(null)}><Undo2/>Выбрать другую</button>
                : <button type="button" className="outline-action" disabled={!live || !canRedeal(state)} onClick={() => update(value => redeal(value, viewer, turn))}>
                  <Shuffle/>{state.redealt ? 'Уже пересдали' : 'Пересдать карты'}</button>}
            </> : <p>Эти карты выпали капитану {captain.name}</p>}
          </div>
        </>}
        <DeckPanel picks={state.picks}/>
      </div>
      <aside>
        <div className="turn" data-mine={mine || undefined}>
          <div className="turn-head"><div><p>{mine ? 'Ваш ход, капитан' : 'Выбирает капитан'}</p><h2>{captain.name}</h2></div><Clock state={state}/></div>
          <p>{live ? '' : waiting ? 'Драфт не начался. ' : 'Пауза. '}Круг {round} из {rounds}, выбор {turn + 1} из {players.length}</p>
          <div className="progress" aria-hidden="true"><span style={{ width: turn / players.length * 100 + '%' }}/></div>
          <Lineup picks={state.picks} captain={captain}/>
        </div>
        {choice && <div className="chosen"><h3>{choice.riotId}</h3><p>{roles[choice.role]}, {choice.rank}</p><p>Любимые чемпионы: {choice.champions.map(item => item.name).join(', ')}</p></div>}
        <div className="queue"><h3>Следующие</h3><ol>{[1, 2, 3, 4].map(offset => captainAt(turn + offset)).filter(Boolean)
          .map((item, index) => <li key={index}><Shield captain={item}/>{item.name}{item.id === viewer && ' (вы)'}</li>)}</ol></div>
        {last && <div className="queue"><h3>Последние выборы</h3><ol>{state.picks.slice(-3).map((id, index, list) => ({ id, turn: turn - list.length + index })).reverse()
          .map(item => <li key={item.turn}><Shield captain={captainAt(item.turn)}/>{captainAt(item.turn).name}<span>{players[item.id].name}</span></li>)}</ol></div>}
      </aside>
    </div>}
    {over ? <div className="results"><h2>Составы собраны</h2><Teams picks={state.picks}/></div>
      : <details className="results"><summary>Составы команд</summary><Teams picks={state.picks}/></details>}
  </MotionConfig>
}

createRoot(document.querySelector('#player-draft')).render(<Draft/>)
