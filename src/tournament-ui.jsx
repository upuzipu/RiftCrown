import { useMemo, useSyncExternalStore } from 'react'
import { ExternalLink } from 'lucide-react'
import { averageRank, multisearch } from './scrims.js'
import { Emblem } from './scrims-ui.jsx'
import { tournament } from './tournament.js'
import { current, subscribe } from './tournament-store.js'

export const base = import.meta.env.BASE_URL + 'tournaments/rift-crown/'
export const matchUrl = match => base + 'match/?id=' + match.id

export function useTournament() {
  const state = useSyncExternalStore(subscribe, current)
  return { state, event: useMemo(() => tournament(state), [state]) }
}

export function OpGG({ team, className = 'opgg' }) {
  return <a className={className} href={multisearch(team)} target="_blank" rel="noreferrer" aria-label={'Мультипоиск OP.GG: ' + team.name}>OP.GG<ExternalLink aria-hidden="true"/></a>
}

export function Roster({ team }) {
  return <ul className="roster" aria-label={'Состав команды ' + team.name}>{team.players.map(player => <li key={player.id}>
    <strong>{player.name}{player.captain && <small>Капитан</small>}</strong><span>{player.role}</span><span>{player.rank}</span>
  </li>)}</ul>
}

export { averageRank, Emblem }
