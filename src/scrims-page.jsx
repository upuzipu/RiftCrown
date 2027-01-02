import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import * as Tabs from '@radix-ui/react-tabs'
import { CalendarX2, Copy, ExternalLink, Lock, Radio, Swords, X } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import {
  accept, addDays, averageRank, canCancel, cancel, captain, chatRoom, home, isCaptain, listing, longDay, multisearch, postLot, refusal, shortDay, slotDay, teamById,
  teamOf, timeRange, tournamentStart, update, finished,
} from './scrims-store.js'
import { roles } from './applications.js'
import { AnimatedBadge, CheckButton } from './beui.jsx'
import { MetalRim, useDepth } from './depth.jsx'
import { AddLot } from './lots.jsx'
import { DemoBar, EmblemIcon, useScrims, MemberOnly } from './scrims-ui.jsx'
import { ScrimChat } from './scrim-chat.jsx'
import { RankCrest } from './rank.jsx'
import RoleIcon from './role-icon.jsx'

// beUI badge status, label and icon of a taken scrim.
const badges = {
  busy: { status: 'danger', label: 'Занято', icon: Lock },
  live: { status: 'warning', label: 'Идёт', icon: Radio, pulse: true },
}
const sections = [
  { id: 'mine', title: 'Мои скримы', empty: 'Пока нет назначенных скримов.', has: item => item.current },
  { id: 'free', title: 'Свободные офферы', empty: 'Сейчас нет свободных офферов.', has: item => item.status === 'free' },
  { id: 'taken', title: 'Занятые', empty: 'Другие команды пока ни о чём не договорились.', has: item => item.status !== 'free' && !item.current },
]

// For its own teams a card shows the other side, for everyone else the team that made the offer.
const facing = (item, own) => teamById(item.current && item.team === own ? item.opponent : item.team)
const dayOf = item => slotDay(item.slots[0])
const parts = item => {
  const [week, date] = shortDay(item.slots[0]).split(', ')
  const [number, month] = date.split(' ')
  return { week, number, month }
}
// The champion drafter knows the teams of a scrim by their names.
const draftUrl = item => import.meta.env.BASE_URL + 'draft.html?' + new URLSearchParams({
  // The day tells two scrims of the same teams apart. It is the Moscow day, so both teams get one link.
  match: 'Скрим ' + shortDay(item.slots[0].slice(0, 10)).split(', ')[1], team0: teamById(item.team).name, team1: teamById(item.opponent).name, bestOf: 1,
})
const DraftLink = ({ item }) => <a className="draft-link" href={draftUrl(item)}><Swords aria-hidden="true"/>Драфт</a>

// A card is still until the pointer comes, then it gets its depth and its metal rim.
function Shell({ item, team, className, style, children, ...props }) {
  const depth = useDepth()
  const [rim, showRim] = useState(false)
  return <motion.article className={'offer sc ' + className} data-status={item.status} data-current={item.current || undefined}
    onPointerOver={() => showRim(true)} onFocus={() => showRim(true)}
    {...props} {...depth.handlers} style={{ ...depth.style, '--team': team.color, ...style }}>
    {rim && <MetalRim x={depth.x} hovered={depth.hovered}/>}
    <div className="sc-face">{children}<div className="offer-dent" aria-hidden="true"/></div>
  </motion.article>
}
const Title = ({ item, team, onOpen }) =>
  <h3><button type="button" aria-haspopup="dialog" onClick={() => onOpen(item.id)}>{team.name}</button></h3>
const Badge = ({ status }) => {
  const { label, ...badge } = badges[status]
  return <AnimatedBadge {...badge}>{label}</AnimatedBadge>
}
const Rank = ({ team }) => {
  const rank = averageRank(team)
  return <div className="sc-rank"><RankCrest rank={rank}/><dl><dt>AVG ранг</dt><dd>{rank}</dd></dl></div>
}

// Every agreed scrim of the viewer's team looks the same. A running one leads to the draft.
function Mine({ item, ctx }) {
  const { state, viewer } = ctx
  const own = teamOf(viewer).id
  const team = facing(item, own)
  const room = chatRoom(item)
  const day = parts(item)
  return <Shell item={item} team={team} className="mine">
    <div className="mine-when"><b>{timeRange(item.slots)}</b>{ctx.live && <span>Текущий</span>}{item.status === 'live' ? <Badge status="live"/> : <span>{day.week}, {day.number} {day.month}</span>}</div>
    <div className="sc-team"><EmblemIcon team={team}/><Title item={item} team={team} onOpen={ctx.onOpen}/></div>
    <div className="sc-foot"><Rank team={team}/>
      <div className="sc-action">{item.status === 'live' && <DraftLink item={item}/>}
        <ScrimChat key={viewer + room} viewer={viewer} room={room} team={team} slots={item.slots} messages={state.chats[room]}/></div></div>
  </Shell>
}

// A slanted free offer. Players who cannot accept see no controls.
function Blade({ item, ctx, side }) {
  const { state, viewer, now } = ctx
  const team = teamById(item.team)
  const when = shortDay(item.slots[0]) + ', ' + timeRange(item.slots)
  const reason = item.own || !isCaptain(viewer) ? '' : refusal(state, viewer, item, now)
  const partial = item.shared.length > 0 && item.shared.length < item.slots.length
  return <Shell item={item} team={team} className="blade" variants={offerMotion} custom={side} exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}>
    <div className="blade-when"><b>{timeRange(item.slots)}</b>{item.own && <span>Ваш лот</span>}</div>
    <div className="sc-team"><EmblemIcon team={team}/><Title item={item} team={team} onOpen={ctx.onOpen}/></div>
    <Rank team={team}/>
    {isCaptain(viewer) && <div className="blade-foot">
      <p>{reason || partial && 'Вместе ' + timeRange(item.shared)}</p>
      <div className="sc-action">{item.own ? viewer === captain && <button type="button" className="text-link" aria-label={'Снять лот: ' + when}
        onClick={() => update(value => postLot(value, viewer, item.slots, false, now), { action: 'lot', slots: item.slots, on: false })}>Снять</button>
        : !reason && <CheckButton onClick={() => ctx.onAccept(item)} title="Принять скрим"
          aria-label={'Принять скрим: ' + team.name + ', ' + shortDay(item.slots[0]) + ', ' + timeRange(item.shared)}/>}</div>
    </div>}
  </Shell>
}

// The cards of a day fly out to one side while the next day comes from the other, one card after another.
const ease = [0.2, 0.75, 0.3, 1]
const dayMotion = {
  before: {}, shown: { transition: { staggerChildren: 0.035 } },
  after: side => ({ x: side * -70, opacity: 0, transition: { duration: 0.2, ease: 'easeIn' } }),
}
const offerMotion = {
  before: side => ({ x: side * 130, opacity: 0 }),
  shown: { x: 0, opacity: 1, transition: { duration: 0.5, ease } },
}
function Days({ items, ctx }) {
  const [picked, pick] = useState('')
  const [side, setSide] = useState(1)
  const days = [...new Set(items.map(dayOf))].sort()
  // The last offer of a day can be taken, then the nearest day opens.
  const day = days.includes(picked) ? picked : days.find(value => value > picked) ?? days.at(-1)
  const shown = items.filter(item => dayOf(item) === day)
  function show(next) {
    setSide(next > day ? 1 : -1)
    pick(next)
  }
  // A new lot of the captain opens its day.
  const lots = items.filter(item => item.own)
  const known = useRef(lots.map(item => item.id))
  useEffect(() => {
    const added = lots.find(item => !known.current.includes(item.id))
    known.current = lots.map(item => item.id)
    if (added && dayOf(added) !== day) show(dayOf(added))
  }, [items])
  return <Tabs.Root value={day} onValueChange={show} className="offer-days">
      <Tabs.List className="days-list" aria-label="Дни">{days.map(value => {
        const { week, number, month } = parts({ slots: [value] })
        const count = items.filter(item => dayOf(item) === value).length
        return <Tabs.Trigger key={value} value={value} aria-label={`${number} ${month}, офферов: ${count}`}>
          {value === day && <motion.i layoutId="day" transition={{ type: 'spring', stiffness: 420, damping: 36 }}/>}
          <b>{number}</b><span>{week}</span><small>{count}</small></Tabs.Trigger>
      })}</Tabs.List>
    <div className="days-stage"><AnimatePresence mode="popLayout" custom={side}>
      <Tabs.Content key={day} value={day} forceMount asChild>
        <motion.div className="blades" custom={side} variants={dayMotion} initial="before" animate="shown" exit="after">
          <AnimatePresence mode="popLayout">{shown.map(item => <Blade key={item.id} item={item} ctx={ctx} side={side}/>)}</AnimatePresence>
        </motion.div>
      </Tabs.Content>
    </AnimatePresence></div>
  </Tabs.Root>
}

// Scrims of other teams are quiet rows.
function Taken({ item, ctx }) {
  const team = teamById(item.team)
  const day = parts(item)
  return <Shell item={item} team={team} className="taken">
    <EmblemIcon team={team}/>
    <div className="taken-text"><div className="taken-teams"><Title item={item} team={team} onOpen={ctx.onOpen}/><span>против</span><strong>{teamById(item.opponent).name}</strong></div>
      <p>{day.week}, {day.number} {day.month}, {timeRange(item.slots)}</p></div>
    <Badge status={item.status}/>
    <RankCrest rank={averageRank(team)}/>
  </Shell>
}
const limit = 6
function Short({ items, Card, ctx }) {
  const [all, showAll] = useState(false)
  return <>
    <div className="cards">{(all ? items : items.slice(0, limit)).map(item => <Card key={item.id} item={item} ctx={ctx}/>)}</div>
    {items.length > limit && !all && <button type="button" className="outline-action" onClick={() => showAll(true)}>Показать все ({items.length})</button>}
  </>
}

// The same link as in the drafter: both teams open the coin toss and the draft of this scrim.
function DraftRoom({ item }) {
  const [note, setNote] = useState('')
  const url = new URL(draftUrl(item), location.origin).href
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setNote('Ссылка скопирована')
    } catch { setNote('Не удалось скопировать ссылку') }
  }
  return <div className="draft-room">
    <h3>Ссылка на драфт</h3>
    <div><input readOnly value={decodeURI(url)} aria-label="Ссылка на драфт" onFocus={event => event.target.select()}/>
      <button type="button" aria-label="Скопировать ссылку на драфт" title="Скопировать" onClick={copy}><Copy aria-hidden="true"/></button>
      <DraftLink item={item}/></div>
    <p role="status">{note}</p>
  </div>
}

const Lineup = ({ team }) => <div className="lineup" style={{ '--team': team.color }}>
  <div className="sc-team"><EmblemIcon team={team}/><h3>{team.name}</h3></div>
  <ul>{team.players.map(player => <li key={player.id}>
    <RoleIcon role={roles.indexOf(player.role)}/>
    <div><strong>{player.riotId.split('#')[0]}<small>#{player.riotId.split('#')[1]}</small></strong>
      <p>{player.champions.map(([name]) => name).join(', ')}</p></div>
    <div className="lineup-rank"><RankCrest rank={player.rank}/><span>{player.rank || 'Без ранга'}</span></div>
  </li>)}</ul>
</div>

// The native dialog keeps focus inside, closes on Escape and returns focus.
function TeamCard({ item, viewer, now, onClose, live }) {
  const dialog = useRef(null)
  const shown = !!item
  useEffect(() => {
    if (shown && !dialog.current.open) dialog.current.showModal()
    if (!shown) dialog.current.close()
  }, [shown])
  const own = teamOf(viewer).id
  const team = item && facing(item, own)
  // Our roster comes first in our own scrim. A free offer has one team so far.
  const sides = item && (item.current ? [teamById(own), team] : [team, teamById(item.opponent)]).filter(Boolean)
  return <dialog ref={dialog} className="team-card" data-sides={sides?.length} aria-labelledby="team-card-title" onClose={onClose}
    onClick={event => event.target === dialog.current && dialog.current.close()}>
    {item && <div>
      <div className="card-head">
        <div><h2 id="team-card-title">{sides.map(side => side.name).join(' — ')}</h2>
          <p>{longDay(item.slots[0])}, {timeRange(item.slots)}{item.status === 'live' && <Badge status="live"/>}</p></div>
        <button type="button" className="close" aria-label="Закрыть" onClick={() => dialog.current.close()}><X/></button>
      </div>
      {item.current && <DraftRoom key={item.id} item={item}/>}
      <div className="lineups">{sides.map(side => <Lineup key={side.id} team={side}/>)}</div>
      <div className="card-foot">
        <a className="outline-action" href={multisearch(team)} target="_blank" rel="noreferrer">Мультипоиск OP.GG<ExternalLink/></a>
        {canCancel(viewer, item, now) && <button type="button" className="text-link"
          onClick={() => update(value => cancel(value, viewer, item.id, now), { action: 'cancel', id: item.id, acceptedAt: item.acceptedAt })}>Отменить скрим</button>}
        {!live && <p>Ранги и чемпионы в демо вымышлены. OP.GG может не найти эти аккаунты.</p>}
      </div>
    </div>}
  </dialog>
}

function Scrims() {
  const { state, viewer, now, live } = useScrims()
  const [opened, open] = useState(null)
  const [error, setError] = useState('')
  const grid = useRef(null)
  // Demo rivals repeat the same hours every week, so one week of them is enough.
  const end = addDays(now.slice(0, 10), 7)
  const all = listing(state, viewer, now)
  const history = live ? finished(state, now) : []
  const items = live ? all : all.filter(item => item.current || item.team === home.id || item.slots[0] < end)

  async function take(item) {
    let problem
    const saved = await update(value => {
      const result = accept(value, viewer, item.id, now)
      problem = result.error
      return result.state
    }, { action: 'accept', id: item.id, slots: item.shared })
    if (saved === false) return
    setError(problem || '')
    // The accepted card moves to the first section, which may be above the screen.
    if (!problem) grid.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  const ctx = { state, viewer, now, live, onOpen: open, onAccept: take }
  const [mine, free, taken] = sections.map(({ has }) => items.filter(has))
  return <MotionConfig reducedMotion="user">
    <div className="page-top">
      <h1>Скримы</h1>
      {viewer === captain && now < tournamentStart && <AddLot state={state} viewer={viewer} now={now}/>}
    </div>
    <p className="scrim-note" role="alert">{error}</p>
    {!items.length ? <div className="empty"><CalendarX2/><h2>Сейчас никто не ищет скрим</h2><p>Офферы появятся здесь, когда капитаны добавят лоты.</p></div>
      : <div ref={grid} className="zones">
      <div className="zone" data-zone="mine"><h2>{sections[0].title}</h2>
        {mine.length ? <Short items={mine} Card={Mine} ctx={ctx}/> : <p className="offers-empty">{sections[0].empty}{isCaptain(viewer) && ' Примите свободный оффер ниже.'}</p>}</div>
      <div className="zone" data-zone="free"><h2>{sections[1].title}<sup>{free.length}</sup></h2>
        {free.length ? <Days items={free.toSorted((a, b) => a.slots[0].localeCompare(b.slots[0]))} ctx={ctx}/> : <p className="offers-empty">{sections[1].empty}</p>}</div>
      <div className="zone" data-zone="taken"><h2>{sections[2].title}<sup>{taken.length}</sup></h2>
        {taken.length ? <Short items={taken} Card={Taken} ctx={ctx}/> : <p className="offers-empty">{sections[2].empty}</p>}</div>
    </div>}
    {history.length > 0 && <section className="zone"><h2>История скримов</h2>
      {history.toSorted((a, b) => b.slots[0].localeCompare(a.slots[0])).map(item =>
        <p key={item.id}>{shortDay(item.slots[0])}, {timeRange(item.slots)} · {teamById(item.from === home.id ? item.to : item.from).name}</p>)}
    </section>}
    <DemoBar/>
    <TeamCard live={live} item={all.find(item => item.id === opened)} viewer={viewer} now={now} onClose={() => open(null)}/>
  </MotionConfig>
}

createRoot(document.querySelector('#scrims')).render(<MemberOnly><Scrims/></MemberOnly>)
