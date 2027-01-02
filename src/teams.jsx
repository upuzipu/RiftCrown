import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import * as Popover from '@radix-ui/react-popover'
import { CalendarDays, ChevronRight, Clock3, Crown, Swords, Trophy, UsersRound } from 'lucide-react'
import { tournaments } from './applications.js'
import { playArt } from './play-art.js'
import { bookings, home, shortDay, teamById, teamOf, timeRange } from './scrims-store.js'
import { Emblem, useScrims, MemberOnly } from './scrims-ui.jsx'

// Opens on mouse hover, and as a regular popover from the keyboard or touch.
function Lineup({ team, viewer }) {
  const [open, setOpen] = useState(false)
  const hovered = useRef(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  function hover(on) {
    return event => {
      if (event.pointerType !== 'mouse') return
      clearTimeout(timer.current)
      // The delay lets the pointer cross the gap between the team and its menu.
      timer.current = setTimeout(() => {
        if (on) hovered.current = true
        setOpen(on)
      }, on ? 60 : 140)
    }
  }
  function change(next) {
    clearTimeout(timer.current)
    hovered.current = false
    setOpen(next)
  }
  const keepFocus = event => { if (hovered.current) event.preventDefault() }
  return <Popover.Root open={open} onOpenChange={change}>
    <Popover.Trigger className="team-trigger" aria-label={'Состав команды ' + team.name}
      onPointerEnter={hover(true)} onPointerLeave={hover(false)}
      onClick={event => { if (open && hovered.current) event.preventDefault() }}>
      <Emblem team={team}/>
      <strong>{team.name}</strong>
      <UsersRound aria-hidden="true"/>
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Content className="lineup" side={matchMedia('(min-width: 741px)').matches ? 'right' : 'bottom'} align="start"
        sideOffset={28} collisionPadding={12} aria-label={'Состав команды ' + team.name}
        onPointerEnter={hover(true)} onPointerLeave={hover(false)}
        onOpenAutoFocus={keepFocus} onCloseAutoFocus={keepFocus}>
        <ul>
          {team.players.map((player, index) => <li key={player.id}>
            <div className="member-name">
              <strong>{player.riotId.split('#')[0]}</strong>
              {index === 0 && <Crown aria-label="Капитан" role="img"/>}
              {player.id === viewer && <small>Вы</small>}
            </div>
            <span>{player.role}</span>
            <span>{player.rank || 'Без ранга'}</span>
          </li>)}
        </ul>
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>
}

function TournamentCard({ slug, team, viewer, calendar, next, live }) {
  const tournament = tournaments[slug]
  const url = import.meta.env.BASE_URL + 'tournaments/' + slug + '/'
  return <article className="membership" aria-labelledby={'tournament-' + slug}>
    <a className="tournament-avatar print" href={url} aria-label={'Открыть турнир ' + tournament.name}>
      <canvas className="art" data-art="trophy" aria-hidden="true"/>
    </a>
    <div className="membership-info">
      <h2 id={'tournament-' + slug}>{tournament.name}</h2>
      <div className="tournament-meta">
        <p>{tournament.dates}</p>
        <a href={url}>О турнире<ChevronRight aria-hidden="true"/></a>
      </div>
      <Lineup team={team} viewer={viewer}/>
      {next && <p className="next-scrim"><Clock3 aria-hidden="true"/>
        {shortDay(next.slots[0])}, {timeRange(next.slots)} · {next.opponent}
      </p>}
    </div>
    <div className="team-actions">
      <a href={url + 'scrims/'}><Swords aria-hidden="true"/>Скримы</a>
      {calendar && <a href={url + 'team/'}><CalendarDays aria-hidden="true"/>Календарь команды</a>}
      <a href={url + (live ? 'draft/' : 'bracket/')}><Trophy aria-hidden="true"/>{live ? 'Драфт игроков' : 'Сетка турнира'}</a>
    </div>
  </article>
}

function riftCrownMembership({state, viewer, now}) {
  const team = teamOf(viewer)
  if (!team) return null
  const next = bookings(state, now).filter(item => item.from === team.id || item.to === team.id)
    .sort((a,b) => a.slots[0].localeCompare(b.slots[0]))[0]
  const opponent = next && teamById(next.from === team.id ? next.to : next.from)
  return {
    slug:'rift-crown', team, viewer, calendar:team === home,
    next:next && {slots:next.slots, opponent:opponent.name},
  }
}

function MyTournaments() {
  // One membership per tournament. Sparring partners are never the viewer's teams.
  const data = useScrims()
  const memberships = [riftCrownMembership(data)].filter(Boolean)
  useEffect(playArt, [])
  if (!memberships.length) return <p>Пока нет турниров. <a className="text-link" href={import.meta.env.BASE_URL + 'tournaments/'}>К турнирам</a></p>
  return <>
    {!data.live && <p className="team-notice">Демо · Составы и расписание скримов вымышлены.</p>}
    {memberships.map(item => <TournamentCard key={item.slug} {...item} live={data.live}/>)}
  </>
}

createRoot(document.querySelector('#memberships')).render(<MemberOnly><MyTournaments/></MemberOnly>)
