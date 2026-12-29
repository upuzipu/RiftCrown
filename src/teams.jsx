import { createRoot } from 'react-dom/client'
import { CalendarDays, Clock3, Crown, Swords } from 'lucide-react'
import { tournaments } from './applications.js'
import { bookings, home, shortDay, teamById, teamOf, timeRange } from './scrims.js'
import { EmblemIcon, useScrims } from './scrims-ui.jsx'

function TeamCard({ slug, team, viewer, calendar, next }) {
  const tournament = tournaments[slug]
  const url = import.meta.env.BASE_URL + 'tournaments/' + slug + '/'
  return <article className="membership" aria-labelledby={'team-' + slug}>
    <div className="team-cover print" style={{'--team':team.color}}>
      <a href={url}>{tournament.name}</a>
      <span>{tournament.dates}</span>
      <div className="team-crest" aria-hidden="true">
        <svg viewBox="0 0 300 288" className="crest-shape">
          <path d="M22 33 150 7 278 33 250 189 150 280 50 189Z"/>
          <path d="M150 7 278 33 250 189 150 280Z" opacity=".18" fill="var(--team)"/>
          <path d="M38 44 150 21 262 44 237 182 150 261 63 182Z" stroke="var(--team)" strokeWidth="2" fill="none"/>
          <path d="M0 83 46 95 59 164 0 102ZM300 83 254 95 241 164 300 102Z"/>
          <path d="M133 210 150 184 167 210 150 239Z" fill="var(--team)"/>
        </svg>
        <EmblemIcon team={team}/>
      </div>
      <h2 id={'team-' + slug}>{team.name}</h2>
    </div>
    <div className="lineup-panel">
      <h3>Состав</h3>
      <ul aria-label={'Состав команды ' + team.name}>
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
      {next && <p className="next-scrim"><Clock3 aria-hidden="true"/>
        {shortDay(next.slots[0])}, {timeRange(next.slots)} МСК · {next.opponent}
      </p>}
      <div className="team-actions">
        <a className="cta" href={url + 'scrims/'}><Swords aria-hidden="true"/>Скримы</a>
        {calendar && <a className="text-link" href={url + 'team/'}><CalendarDays aria-hidden="true"/>Календарь команды</a>}
      </div>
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

function MyTeams() {
  // One membership per tournament. Sparring partners are never the viewer's teams.
  const memberships = [riftCrownMembership(useScrims())].filter(Boolean)
  if (!memberships.length) return <p>Пока нет команд. <a className="text-link" href={import.meta.env.BASE_URL + 'tournaments/'}>К турнирам</a></p>
  return memberships.map(item => <TeamCard key={item.slug} {...item}/>)
}

createRoot(document.querySelector('#memberships')).render(<MyTeams/>)
