import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CalendarX2, Clock3, ExternalLink, Pin, X } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import {
  accept, addDays, averageRank, canCancel, cancel, isSearching, listing, longDay, multisearch, refusal, shortDay, teamById, teamOf,
  timeRange, tournamentStart, home,
} from './scrims.js'
import { update } from './scrims-store.js'
import { DemoBar, Emblem, EmblemIcon, useScrims } from './scrims-ui.jsx'
import './bell.js'

const labels = { free: 'Свободно', busy: 'Занято', live: 'Идёт' }

function Swords() {
  const sword = <path d="M12 1.5 13.8 4v10.5h-3.6V4ZM7.8 14.5h8.4M12 14.5V20m-1.4 1.5h2.8"/>
  return <svg className="swords" viewBox="0 0 24 24" aria-hidden="true"><g>{sword}</g><g>{sword}</g></svg>
}

// For its own teams a card shows the other side, for everyone else the team that made the offer.
const facing = (item, own) => teamById(item.current && item.team === own ? item.opponent : item.team)
const second = (item, own) => item.opponent && teamById(item.current ? own : item.opponent)

function Offer({ item, state, viewer, now, onOpen, onAccept }) {
  const own = teamOf(viewer).id
  const team = facing(item, own)
  const other = second(item, own)
  const reason = item.status === 'free' && !item.own ? refusal(state, viewer, item, now) : ''
  const partial = item.shared?.length > 0 && item.shared.length < item.slots.length
  return <motion.li layout className="offer" data-status={item.status} data-current={item.current || undefined}
    initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
    transition={{ duration: 0.25, layout: { duration: 0.5, delay: item.current ? 0.5 : 0.1, ease: [0.2, 0.75, 0.3, 1] } }}>
    <div className="offer-art" style={{ '--team': team.color }}>
      <EmblemIcon team={team}/>
      <AnimatePresence initial={false}>
        {other && <motion.div key="other" className="offer-rival" style={{ '--team': other.color }}
          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.45, ease: [0.2, 0.75, 0.3, 1] }}>
          <EmblemIcon team={other}/>
        </motion.div>}
      </AnimatePresence>
      {item.current && <span className="pinned"><Pin/>Текущий</span>}
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={item.status} className="status" initial={{ rotateX: -90, scale: 1.25 }} animate={{ rotateX: 0, scale: 1 }}
          exit={{ rotateX: 90 }} transition={{ duration: 0.22 }}>{labels[item.status]}</motion.span>
      </AnimatePresence>
    </div>
    <div className="offer-body">
      <h2><button type="button" aria-haspopup="dialog" onClick={() => onOpen(item.id)}>{team.name}</button></h2>
      <p>{shortDay(item.slots[0])}, <span>{timeRange(item.slots)}</span></p>
      {other ? <p className="offer-extra">против «{other.name}»</p>
        : partial && !reason ? <p className="offer-extra">Общее время {timeRange(item.shared)}</p> : null}
      <div className="offer-foot">
        <dl><dt>AVG ранг</dt><dd>{averageRank(team)}</dd></dl>
        {item.status === 'free' && (item.own ? <span className="offer-note">Ваш оффер</span>
          : reason ? <span className="offer-note">{reason}</span>
            : <button type="button" className="fight" onClick={() => onAccept(item)}
              aria-label={'Принять скрим: ' + team.name + ', ' + shortDay(item.slots[0]) + ', ' + timeRange(item.shared)}><Swords/>Принять</button>)}
      </div>
    </div>
  </motion.li>
}

// The native dialog keeps focus inside, closes on Escape and returns focus.
function TeamCard({ item, viewer, now, onClose }) {
  const dialog = useRef(null)
  const shown = !!item
  useEffect(() => {
    if (shown && !dialog.current.open) dialog.current.showModal()
    if (!shown) dialog.current.close()
  }, [shown])
  const own = teamOf(viewer).id
  const team = item && facing(item, own)
  return <dialog ref={dialog} className="team-card" aria-labelledby="team-card-title" onClose={onClose}
    onClick={event => event.target === dialog.current && dialog.current.close()}>
    {item && <div>
      <div className="card-head">
        <Emblem team={team}/>
        <div><h2 id="team-card-title">{team.name}</h2><p>AVG ранг: {averageRank(team)}</p></div>
        <button type="button" className="close" aria-label="Закрыть" onClick={() => dialog.current.close()}><X/></button>
      </div>
      {item.current && <div className="current-scrim">
        <div>
          <p>{item.status === 'live' ? 'Скрим идёт' : 'Ваш текущий скрим'}</p>
          <strong>{teamById(item.team).name} — {teamById(item.opponent).name}</strong>
          <p>{longDay(item.slots[0])}, {timeRange(item.slots)} МСК</p>
        </div>
        {canCancel(viewer, item, now) && <button type="button" className="outline-action"
          onClick={() => update(value => cancel(value, viewer, item.id, now))}>Отменить скрим</button>}
      </div>}
      <ul className="players">
        {team.players.map(player => <li key={player.id}>
          <div><strong>{player.riotId}</strong><span>{player.role}</span></div>
          <p className="rank">{player.rank || 'Без ранга'}</p>
          <ul aria-label="Топ-3 чемпиона сезона">
            {player.champions.map(([name, games]) => <li key={name}>{name} <span>Игр: {games}</span></li>)}
          </ul>
        </li>)}
      </ul>
      <div className="card-foot">
        <a className="cta" href={multisearch(team)} target="_blank" rel="noreferrer">Мультипоиск OP.GG<ExternalLink/></a>
        <p>Ранги и чемпионы в демо вымышлены. OP.GG может не найти эти аккаунты.</p>
      </div>
    </div>}
  </dialog>
}

function Scrims() {
  const { state, viewer, now } = useScrims()
  const [weeks, setWeeks] = useState(1)
  const [opened, open] = useState(null)
  const [error, setError] = useState('')
  const end = addDays(now.slice(0, 10), weeks * 7)
  const all = listing(state, viewer, now)
  const items = all.filter(item => item.current || item.slots[0] < end)
  const team = teamOf(viewer)

  function take(item) {
    let problem
    update(value => {
      const result = accept(value, viewer, item.id, now)
      problem = result.error
      return result.state
    })
    setError(problem || '')
  }

  const free = items.filter(item => item.current || item.status === 'free')
  const taken = items.filter(item => !item.current && item.status !== 'free')
  const card = item => <Offer key={item.id} item={item} state={state} viewer={viewer} now={now} onOpen={open} onAccept={take}/>
  return <MotionConfig reducedMotion="user">
    <DemoBar/>
    <div className="list-head">
      <p>{team === home && !isSearching(state, now)
        ? <>Чтобы ваш оффер появился в списке, капитан включает поиск на <a href={import.meta.env.BASE_URL + 'tournaments/rift-crown/team/'}>странице команды</a>.</>
        : 'Скрим назначается сразу, как только капитан принял оффер.'}</p>
      <span className="timezone"><Clock3/>МСК</span>
    </div>
    <p className="scrim-note" role="alert">{error}</p>
    {!items.length && <div className="empty"><CalendarX2/><h2>Сейчас никто не ищет скрим</h2><p>Офферы появятся здесь, когда капитаны включат поиск.</p></div>}
    <ul className="offers">
      <AnimatePresence mode="popLayout">
        {free.map(card)}
        {taken.length > 0 && <motion.li layout key="taken" className="offers-divider"><h2>Идут и заняты</h2></motion.li>}
        {taken.map(card)}
      </AnimatePresence>
    </ul>
    {all.length > items.length && end < tournamentStart &&
      <button type="button" className="outline-action more" onClick={() => setWeeks(weeks + 1)}>Показать ещё неделю</button>}
    <TeamCard item={all.find(item => item.id === opened)} viewer={viewer} now={now} onClose={() => open(null)}/>
  </MotionConfig>
}

createRoot(document.querySelector('#scrims')).render(<Scrims/>)
