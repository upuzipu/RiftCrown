import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ArrowRight, CalendarX2, Clock3, ExternalLink, Lock, Radio, UserRound, X } from 'lucide-react'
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
import { RankCrest } from './rank.jsx'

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
const dayOf = item => item.slots[0].slice(0, 10)
const parts = item => {
  const [week, date] = shortDay(item.slots[0]).split(', ')
  const [number, month] = date.split(' ')
  return { week, number, month }
}

// What every card can do, whatever its shape.
function useOffer(item, { state, viewer, now, onOpen, onAccept }) {
  const own = teamOf(viewer).id
  const team = facing(item, own)
  const other = second(item, own)
  const room = item.current && chatRoom(item)
  const reason = item.status === 'free' && !item.own ? refusal(state, viewer, item, now) : ''
  const badge = badges[item.status]
  const partial = item.shared?.length > 0 && item.shared.length < item.slots.length
  return {
    team, other, rank: averageRank(team),
    note: partial && !reason ? 'Общее время ' + timeRange(item.shared) : '',
    title: <h3><button type="button" aria-haspopup="dialog" onClick={() => onOpen(item.id)}>{team.name}</button></h3>,
    badges: <div className="sc-badges">
      <AnimatedBadge status={badge.status} icon={badge.icon} pulse={badge.pulse}>{badge.label}</AnimatedBadge>
      {item.own && <AnimatedBadge status="info" icon={UserRound}>Ваш лот</AnimatedBadge>}
    </div>,
    action: <div className="sc-action">
      {room && <ScrimChat key={viewer + room} viewer={viewer} room={room} team={team} slots={item.slots} messages={state.chats[room]}/>}
      {item.status === 'free' && (item.own ? viewer === captain && <button type="button" className="text-link" aria-label={'Снять лот: ' + shortDay(item.slots[0]) + ', ' + timeRange(item.slots)}
        onClick={() => update(value => postLot(value, viewer, item.slots, false, now))}>Снять</button>
        : reason ? <span className="offer-note">{reason}</span>
          : <CheckButton onClick={() => onAccept(item)} title="Принять скрим"
            aria-label={'Принять скрим: ' + team.name + ', ' + shortDay(item.slots[0]) + ', ' + timeRange(item.shared)}/>)}
    </div>,
  }
}
const appear = { initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, scale: 0.95 }, transition: { duration: 0.45, ease: [0.2, 0.75, 0.3, 1] } }

function Shell({ item, team, className, style, children, ...props }) {
  const depth = useDepth()
  return <motion.article {...appear} className={'offer sc ' + className} data-status={item.status} data-current={item.current || undefined}
    {...props} {...depth.handlers} style={{ ...depth.style, '--team': team.color, ...style }}>
    <MetalRim x={depth.x} hovered={depth.hovered}/>
    <div className="sc-face">{children}<div className="offer-dent" aria-hidden="true"/></div>
  </motion.article>
}
const Avg = ({ rank }) => <dl className="sc-avg"><dt>AVG ранг</dt><dd>{rank}</dd></dl>

// Our agreed scrim: two sides, a slanted seam and the time between them.
function Versus({ item, ctx }) {
  const own = teamById(teamOf(ctx.viewer).id)
  const card = useOffer(item, ctx)
  const day = parts(item)
  return <Shell item={item} team={card.team} className="versus-card" style={{ '--own': own.color }}>
    <div className="vs-side vs-own"><EmblemIcon team={own}/><strong>{own.name}</strong><Avg rank={averageRank(own)}/><RankCrest rank={averageRank(own)}/></div>
    <div className="vs-time">{item.status === 'live' && card.badges}<span>{day.week}, {day.number} {day.month}</span><b>{timeRange(item.slots)}</b>{card.action}</div>
    <div className="vs-side vs-rival"><EmblemIcon team={card.team}/>{card.title}<Avg rank={card.rank}/><RankCrest rank={card.rank}/></div>
  </Shell>
}

// Tall slanted blades in one strip. The one under the pointer opens, the rest stay narrow.
function Blade({ item, ctx, active, onActive }) {
  const card = useOffer(item, ctx)
  const day = parts(item)
  return <Shell item={item} team={card.team} className="blade" data-day={dayOf(item)} data-active={active || undefined} onPointerOver={onActive} onFocus={onActive}>
    <EmblemIcon team={card.team}/>
    <div className="blade-date"><b>{day.number}</b><span>{day.month}<br/>{day.week}</span></div>
    <RankCrest rank={card.rank}/>
    <div className="blade-text">
      {item.own && <AnimatedBadge status="info" icon={UserRound}>Ваш лот</AnimatedBadge>}
      {card.title}<p>{timeRange(item.slots)}</p>{card.note && <p className="sc-note">{card.note}</p>}
      <div className="sc-foot"><Avg rank={card.rank}/>{card.action}</div>
    </div>
  </Shell>
}
function Blades({ items, ctx }) {
  const track = useRef(null)
  const [picked, pick] = useState(null)
  const [view, setView] = useState({ start: true, end: true, days: [] })
  const current = items.find(item => item.id === picked) ?? items[0]
  const days = [...new Set(items.map(dayOf))]
  const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

  // The days whose blades are on the screen are lit, the arrows stop at the ends.
  function measure() {
    const box = track.current
    const { left, right } = box.getBoundingClientRect()
    const seen = [...box.children].filter(node => {
      const place = node.getBoundingClientRect()
      const middle = (place.left + place.right) / 2
      return middle > left && middle < right
    }).map(node => node.dataset.day)
    const next = { start: box.scrollLeft < 8, end: box.scrollLeft + box.clientWidth > box.scrollWidth - 8, days: [...new Set(seen)] }
    setView(old => JSON.stringify(old) === JSON.stringify(next) ? old : next)
  }
  useEffect(() => {
    const observer = new ResizeObserver(measure)
    observer.observe(track.current)
    return () => observer.disconnect()
  }, [])
  useEffect(measure, [items.length])
  function show(day) {
    const box = track.current
    const node = [...box.children].find(item => item.dataset.day === day)
    box.scrollTo({ left: node.offsetLeft - box.offsetLeft, behavior: smooth() })
  }
  const turn = side => track.current.scrollBy({ left: side * track.current.clientWidth * 0.8, behavior: smooth() })

  return <div className="strip" data-start={view.start || undefined} data-end={view.end || undefined}>
    {!(view.start && view.end) && <div className="strip-head">
      <div className="strip-days" role="group" aria-label="Дни">{days.map(day => {
        const { week, number, month } = parts({ slots: [day] })
        return <button type="button" key={day} data-seen={view.days.includes(day) || undefined} onClick={() => show(day)}
          aria-label={`${number} ${month}, офферов: ${items.filter(item => dayOf(item) === day).length}`}>
          <b>{number}</b><span>{week}</span><i>{items.filter(item => dayOf(item) === day).length}</i></button>
      })}</div>
      <div className="strip-turn">
        <button type="button" aria-label="Предыдущие офферы" disabled={view.start} onClick={() => turn(-1)}><ArrowLeft/></button>
        <button type="button" aria-label="Следующие офферы" disabled={view.end} onClick={() => turn(1)}><ArrowRight/></button>
      </div>
    </div>}
    <div className="blades" ref={track} onScroll={measure} data-lenis-prevent-horizontal=""><AnimatePresence mode="popLayout" initial={false}>
      {items.map(item => <Blade key={item.id} item={item} ctx={ctx} active={item === current} onActive={() => pick(item.id)}/>)}
    </AnimatePresence></div>
  </div>
}

// Later scrims of our team and scrims of other teams are quiet rows.
function Row({ item, ctx }) {
  const card = useOffer(item, ctx)
  const day = parts(item)
  return <Shell item={item} team={card.team} className="taken" style={{ '--other': card.other.color }}>
    <EmblemIcon team={card.team}/>
    <div className="taken-text"><div className="taken-teams">{card.title}<span>против</span><strong>{card.other.name}</strong></div>
      <p>{day.week}, {day.number} {day.month}, {timeRange(item.slots)}</p></div>
    {item.current ? card.action : card.badges}
    <div className="taken-rank"><RankCrest rank={card.rank}/><Avg rank={card.rank}/></div>
  </Shell>
}
const rowLimit = 6
function Rows({ items, ctx }) {
  const [all, showAll] = useState(false)
  return <>
    <div className="taken-list">{(all ? items : items.slice(0, rowLimit)).map(item => <Row key={item.id} item={item} ctx={ctx}/>)}</div>
    {items.length > rowLimit && !all && <button type="button" className="outline-action" onClick={() => showAll(true)}>Показать все ({items.length})</button>}
  </>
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

  const ctx = { state, viewer, now, onOpen: open, onAccept: take }
  const [mine, free, taken] = sections.map(({ has }) => items.filter(has))
  return <MotionConfig reducedMotion="user">
    <div className="page-top">
      <h1>Скримы</h1>
      {viewer === captain && now < tournamentStart && <AddLot state={state} viewer={viewer} now={now}/>}
      <span className="timezone"><Clock3/>Время московское</span>
    </div>
    <p className="scrim-note" role="alert">{error}</p>
    {!items.length ? <div className="empty"><CalendarX2/><h2>Сейчас никто не ищет скрим</h2><p>Офферы появятся здесь, когда капитаны добавят лоты.</p></div>
      : <div ref={grid} className="zones">
      <div className="zone" data-zone="mine"><h2>{sections[0].title}</h2>
        {mine.length ? <Versus key={mine[0].id} item={mine[0]} ctx={ctx}/> : <p className="offers-empty">{sections[0].empty}</p>}
        {mine.length > 1 && <Rows items={mine.slice(1)} ctx={ctx}/>}</div>
      <div className="zone" data-zone="free"><h2>{sections[1].title}<sup>{free.length}</sup></h2>
        {free.length ? <Blades items={free.toSorted((a, b) => a.slots[0].localeCompare(b.slots[0]))} ctx={ctx}/> : <p className="offers-empty">{sections[1].empty}</p>}</div>
      <div className="zone" data-zone="taken"><h2>{sections[2].title}<sup>{taken.length}</sup></h2>
        {taken.length ? <Rows items={taken} ctx={ctx}/> : <p className="offers-empty">{sections[2].empty}</p>}</div>
    </div>}
    <DemoBar/>
    <TeamCard item={all.find(item => item.id === opened)} viewer={viewer} now={now} onClose={() => open(null)}/>
  </MotionConfig>
}

createRoot(document.querySelector('#scrims')).render(<Scrims/>)
