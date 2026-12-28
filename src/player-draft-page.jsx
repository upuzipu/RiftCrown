import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { Crown, FastForward, Pause, Play, RotateCcw, Shuffle } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import {
  canRedeal, captainAt, captains, finished, hand, pause, pick, players, redeal, roles, rounds, running, skipTo, start, step, team, timeLeft,
} from './player-draft.js'
import { current, restart, spectator, subscribe, update, viewAs } from './player-draft-store.js'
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
    <p>Демо, все участники вымышлены.</p>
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

function Card({ player, index, chosen, disabled, onChoose }) {
  const node = useRef(null)
  const variants = {
    // No opacity here: it would flatten the card and show its mirrored face.
    dealt: { y: -90, rotateY: 180 },
    open: { x: 0, y: 0, opacity: 1, scale: 1, rotateY: 0, transition: { duration: 0.5, delay: index * 0.08 } },
    // The chosen card flies to the shield of its captain, the others go back to the deck.
    gone: taken => {
      const target = taken?.id === player.id && document.querySelector(`[data-captain="${taken.captain}"]`)
      if (!target) return { rotateY: 180, scale: 0.9, transition: { duration: 0.3 } }
      const from = node.current.getBoundingClientRect()
      const to = target.getBoundingClientRect()
      return {
        x: to.left + to.width / 2 - from.left - from.width / 2, y: to.top + to.height / 2 - from.top - from.height / 2,
        scale: 0.12, opacity: 0.4, transition: { duration: 0.6, ease: [0.5, 0, 0.3, 1] },
      }
    },
  }
  return <motion.button ref={node} type="button" className="player-card" variants={variants} style={art(player)} disabled={disabled}
    aria-pressed={chosen} aria-label={`${player.name}, ${roles[player.role]}, ${player.rank}`} onClick={onChoose}>
    <span className="card-face"><span className="card-role">{roles[player.role]}</span><span className="card-copy"><strong>{player.name}</strong>{player.rank}</span></span>
    <span className="card-back"><Crown/></span>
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

function Teams({ picks }) {
  return <ul className="teams">{captains.map(captain => <li key={captain.id}>
    <h3><Shield captain={captain}/>{captain.name}</h3>
    <dl>{team(picks, captain).map((player, role) => <div key={role}><dt>{roles[role]}</dt>
      <dd>{role === captain.role ? captain.name : player?.name ?? '—'}</dd></div>)}</dl>
  </li>)}</ul>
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
    <p className="turn-news" role="status">{mine && live ? 'Ваш ход: выберите карту' : ''}</p>
    {!over && <div className="draft-table">
      <div className="deal-area">
        {waiting ? <div className="deck">
          <div className="deck-cards" aria-hidden="true">{[0, 1, 2, 3, 4].map(i => <span key={i} className="card-back"><Crown/></span>)}</div>
          <button type="button" className="cta" onClick={() => update(value => start(value, Date.now()))}>Начать драфт</button>
        </div> : <>
          <AnimatePresence mode="wait" custom={last}>
            <motion.div key={state.seed + '-' + turn + (state.redealt ? '-again' : '')} className="deal" initial="dealt" animate="open" exit="gone">
              {cards.map((player, index) => <Card key={player.id} player={player} index={index} chosen={player.id === selected}
                disabled={!mine || !live} onChoose={() => select(player.id)}/>)}
            </motion.div>
          </AnimatePresence>
          <div className="deal-actions">
            {mine ? <>
              <button type="button" className="cta" disabled={!choice || !live} onClick={() => update(value => pick(value, viewer, turn, selected, Date.now()))}>
                {choice ? 'Забрать: ' + choice.name : 'Выберите карту'}</button>
              <button type="button" className="outline-action" disabled={!live || !canRedeal(state)} onClick={() => update(value => redeal(value, viewer, turn))}>
                <Shuffle/>{state.redealt ? 'Уже пересдали' : 'Пересдать карты'}</button>
            </> : <p>Эти карты выпали капитану {captain.name}</p>}
          </div>
        </>}
      </div>
      <aside>
        <div className="turn" data-mine={mine || undefined}>
          <div className="turn-head"><div><p>{mine ? 'Ваш ход, капитан' : 'Выбирает капитан'}</p><h2>{captain.name}</h2></div><Clock state={state}/></div>
          <p>{live ? '' : waiting ? 'Драфт не начался. ' : 'Пауза. '}Круг {Math.floor(turn / captains.length) + 1} из {rounds}, выбор {turn + 1} из {players.length}</p>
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
