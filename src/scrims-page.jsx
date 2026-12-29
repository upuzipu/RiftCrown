import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CalendarX2, Clock3, ExternalLink, Lock, Pin, Radio, UserRound, X } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import {
  accept, addDays, averageRank, canCancel, cancel, captain, chatRoom, home, listing, longDay, multisearch, postLot, refusal, shortDay, teamById,
  teamOf, timeRange, tournamentStart,
} from './scrims.js'
import { update } from './scrims-store.js'
import { AnimatedBadge, CheckButton } from './beui.jsx'
import { Compare, Lineup } from './compare.jsx'
import { MetalRim, useDepth } from './depth.jsx'
import { AddLot } from './lots.jsx'
import { Ink } from './signature.jsx'
import { DemoBar, Emblem, EmblemIcon, useScrims } from './scrims-ui.jsx'
import { ScrimChat } from './scrim-chat.jsx'
import './bell.js'

// beUI badge status, label and icon for every state of an offer.
const badges = {
  free: { status: 'success', label: 'Свободно' },
  busy: { status: 'danger', label: 'Занято', icon: Lock },
  live: { status: 'warning', label: 'Идёт', icon: Radio, pulse: true },
}
const sections = [
  { id: 'mine', title: 'Мои скримы', empty: 'Пока нет назначенных скримов. Примите свободный оффер ниже.', has: item => item.current },
  { id: 'free', title: 'Свободные офферы', empty: 'Сейчас нет свободных офферов.', has: item => item.status === 'free' },
  { id: 'taken', title: 'Занятые', empty: 'Другие команды пока ни о чём не договорились.', has: item => item.status !== 'free' && !item.current },
]

// For its own teams a card shows the other side, for everyone else the team that made the offer.
const facing = (item, own) => teamById(item.current && item.team === own ? item.opponent : item.team)
const second = (item, own) => item.opponent && teamById(item.current ? own : item.opponent)

function Offer({ item, state, viewer, now, onOpen, onAccept }) {
  const own = teamOf(viewer).id
  const team = facing(item, own)
  const other = second(item, own)
  const room = item.current && chatRoom(item)
  const reason = item.status === 'free' && !item.own ? refusal(state, viewer, item, now) : ''
  const badge = badges[item.status]
  const depth = useDepth()
  const partial = item.shared?.length > 0 && item.shared.length < item.slots.length
  return <motion.article layout className="offer" data-status={item.status} data-current={item.current || undefined}
    style={{ ...depth.style, '--team': team.color }} {...depth.handlers}
    initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
    transition={{ duration: 0.25, layout: { duration: 0.5, delay: item.current ? 0.5 : 0.1, ease: [0.2, 0.75, 0.3, 1] } }}>
    <MetalRim x={depth.x} hovered={depth.hovered}/>
    <div className="offer-face">
      <div className="offer-art">
        <EmblemIcon team={team}/>
        <AnimatePresence initial={false}>
          {other && <motion.div key="other" className="offer-rival" style={{ '--team': other.color }}
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.45, ease: [0.2, 0.75, 0.3, 1] }}>
            <EmblemIcon team={other}/>
          </motion.div>}
        </AnimatePresence>
      </div>
      <div className="offer-dent" aria-hidden="true"/>
      <div className="offer-badges">
        <AnimatedBadge status={badge.status} icon={badge.icon} pulse={badge.pulse}>{badge.label}</AnimatedBadge>
        {item.current && <AnimatedBadge status="info" icon={Pin}>Текущий</AnimatedBadge>}
        {item.own && <AnimatedBadge status="info" icon={UserRound}>Ваш лот</AnimatedBadge>}
      </div>
      <div className="offer-body">
        <h3><button type="button" aria-haspopup="dialog" onClick={() => onOpen(item.id)}>{team.name}</button></h3>
        <p>{shortDay(item.slots[0])}, <span>{timeRange(item.slots)}</span></p>
        {other ? <p className="offer-extra">против «{other.name}»</p>
          : partial && !reason ? <p className="offer-extra">Общее время {timeRange(item.shared)}</p> : null}
        <div className="offer-foot">
          <dl><dt>AVG ранг</dt><dd>{averageRank(team)}</dd></dl>
          {room && <ScrimChat key={viewer + room} viewer={viewer} room={room} team={team} slots={item.slots} messages={state.chats[room]}/>}
          {item.status === 'free' && (item.own ? viewer === captain && <button type="button" className="text-link" aria-label={'Снять лот: ' + shortDay(item.slots[0]) + ', ' + timeRange(item.slots)}
            onClick={() => update(value => postLot(value, viewer, item.slots, false, now))}>Снять</button>
            : reason ? <span className="offer-note">{reason}</span>
              : <CheckButton onClick={() => onAccept(item)} title="Принять скрим"
                aria-label={'Принять скрим: ' + team.name + ', ' + shortDay(item.slots[0]) + ', ' + timeRange(item.shared)}/>)}
        </div>
      </div>
    </div>
  </motion.article>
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
  // Our roster is on the left when we are one of the sides or may become one.
  const sides = item && (item.current || !item.opponent ? [teamById(own), team] : [team, teamById(item.opponent)])
  // The request is signed by the captain who made the offer.
  const signer = item && teamById(item.team).players[0].riotId.split('#')[0]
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
      {sides[0] === sides[1] ? <Lineup team={team}/> : <Compare key={item.id} left={sides[0]} right={sides[1]}/>}
      <div className="signed">
        <div>
          <h3>Заявка на скрим</h3>
          <p>{longDay(item.slots[0])}, {timeRange(item.slots)} МСК</p>
          <p>{teamById(item.team).name}, капитан {signer}</p>
        </div>
        <div className="signed-ink"><Ink strokes={item.sign ?? null} name={signer}/></div>
      </div>
      <div className="card-foot">
        <a className="cta" href={multisearch(team)} target="_blank" rel="noreferrer">Мультипоиск OP.GG<ExternalLink/></a>
        <p>Ранги и чемпионы в демо вымышлены. OP.GG может не найти эти аккаунты.</p>
      </div>
    </div>}
  </dialog>
}

function Scrims() {
  const { state, viewer, now } = useScrims()
  const [opened, open] = useState(null)
  const [error, setError] = useState('')
  const grid = useRef(null)
  // Demo rivals repeat the same hours every week, so one week of them is enough.
  const end = addDays(now.slice(0, 10), 7)
  const all = listing(state, viewer, now)
  const items = all.filter(item => item.current || item.team === home.id || item.slots[0] < end)

  async function take(item) {
    let problem
    await update(value => {
      const result = accept(value, viewer, item.id, now)
      problem = result.error
      return result.state
    })
    setError(problem || '')
    // The accepted card moves to the first section, which may be above the screen.
    if (!problem) grid.current.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return <MotionConfig reducedMotion="user">
    <DemoBar/>
    <div className="list-head">
      {viewer === captain && now < tournamentStart && <AddLot state={state} viewer={viewer} now={now}/>}
      <span className="timezone"><Clock3/>МСК</span>
    </div>
    <p className="scrim-note" role="alert">{error}</p>
    {!items.length && <div className="empty"><CalendarX2/><h2>Сейчас никто не ищет скрим</h2><p>Офферы появятся здесь, когда капитаны добавят лоты.</p></div>}
    {items.length > 0 && <div ref={grid} className="offers">
      <AnimatePresence mode="popLayout">
        {/* One grid for all sections: a card keeps its identity and glides when it changes the section. */}
        {sections.flatMap(({ id, title, empty, has }) => {
          const cards = items.filter(has)
          return [
            <motion.h2 layout="position" key={id}>{title}</motion.h2>,
            ...cards.map(item => <Offer key={item.id} item={item} state={state} viewer={viewer} now={now} onOpen={open} onAccept={take}/>),
            !cards.length && <motion.p layout="position" key={id + '-empty'} className="offers-empty">{empty}</motion.p>,
          ]
        })}
      </AnimatePresence>
    </div>}
    <TeamCard item={all.find(item => item.id === opened)} viewer={viewer} now={now} onClose={() => open(null)}/>
  </MotionConfig>
}

createRoot(document.querySelector('#scrims')).render(<Scrims/>)
