import { useMemo, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import * as Tabs from '@radix-ui/react-tabs'
import { MotionConfig, motion } from 'motion/react'
import './chat-entry.js'
import { motionOff, setupMotion, subscribeMotion } from './motion.js'
import { setupGradientWaves } from './gradient-waves.js'
import { Champion, GameStats, clock } from './game-stats.jsx'
import { tournamentGame } from './matches.js'
import { when } from './tournament.js'
import { Emblem, OpGG, Roster, averageRank, base, useTournament } from './tournament-ui.jsx'

const ease = [0.16, 1, 0.3, 1]
// A part of the page rises once, when it comes into view.
function Reveal(props) {
  return <motion.div initial={{ opacity: 0, y: 34 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.75, ease }} {...props}/>
}

const sideNames = { blue: 'Синяя', red: 'Красная' }

function Draft({ game }) {
  return <div className="game-draft">{game.sides.map(side => <div key={side.team.id} data-side={side.team.color}>
    <h4><span>{sideNames[side.team.color]} сторона</span>{side.team.name}</h4>
    <ul className="picks" aria-label="Пики">{side.players.map(player => <li key={player.id}><Champion {...player.champion}/><strong>{player.champion.name}</strong><span>{player.name}</span></li>)}</ul>
    <p>Баны</p><ul className="bans" aria-label="Баны">{side.bans.map(champion => <li key={champion.id} title={champion.name}><Champion {...champion}/><span className="hidden-text">{champion.name}</span></li>)}</ul>
  </div>)}</div>
}

function Games({ match, teams, seed }) {
  const games = useMemo(() => match.games.map(({ winner, blue }, index) => tournamentGame({
    id: [seed, match.id, match.teams, index].join('-'), teams: [teams[blue], teams[1 - blue]], winner: winner === blue ? 0 : 1,
  })), [match, teams, seed])
  const [chosen, choose] = useState('0')
  return <Tabs.Root value={chosen} onValueChange={choose} className="games" id="draft">
    <div className="row-head"><h2>Карты</h2><Tabs.List className="switcher" aria-label="Карты матча">{games.map((game, index) => <Tabs.Trigger key={game.id} value={String(index)}>
      {chosen === String(index) && <motion.i layoutId="game-pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }}/>}<span>Карта {index + 1}</span></Tabs.Trigger>)}</Tabs.List></div>
    {games.map((game, index) => {
      const winner = game.sides.find(side => side.win)
      return <Tabs.Content key={game.id} value={String(index)}>
        <p className="game-result">Победа: <strong>{winner.team.name}</strong>. Время {clock(game.seconds)}, убийства {game.sides.map(side => side.kills).join(':')}</p>
        <h3>Драфт</h3><Draft game={game}/>
        <h3>Статистика</h3>
        <GameStats sides={game.sides}/>
      </Tabs.Content>
    })}
  </Tabs.Root>
}

// The draft runs in the browser. With the server the organizer can also open a room for both captains.
function Room({ match, teams }) {
  const query = new URLSearchParams({ create: 1, match: match.title, team0: teams[0].name, team1: teams[1].name, bestOf: match.bo })
  const page = import.meta.env.BASE_URL + 'draft.html?'
  return <div className="room-links"><a className="cta" href={page + 'id=' + match.id}><span>Открыть драфт</span><ExternalLink aria-hidden="true"/></a>
    {import.meta.env.MODE !== 'pages' && <a className="text-link" href={page + query}>Создать комнату для капитанов</a>}</div>
}

function Page() {
  const { state, event } = useTournament()
  const still = useSyncExternalStore(subscribeMotion, motionOff)
  const [id] = useState(() => new URLSearchParams(location.search).get('id'))
  const match = event.matches.find(item => item.id === id)
  const teams = useMemo(() => match ? match.teams.map(team => event.teams[team]) : [], [match, event])
  const back = <a className="text-link back" href={base + 'bracket/'}><ArrowLeft aria-hidden="true"/>Турнирная сетка</a>
  if (!match) return <>{back}<h1>Матч не найден</h1><p>Сетка изменилась или ссылка неполная.</p></>
  const played = match.winner !== undefined
  return <MotionConfig reducedMotion={still ? 'always' : 'never'}>
    {back}
    <h1 className="match-title">{match.title}</h1>
    <p className="match-facts"><strong>BO{match.bo}</strong><span>{when(match, true)}</span><span>{played ? 'Сыгран' : event.next === match.id ? 'Следующий матч' : 'Впереди'}</span>{played && <a href="#draft">Драфт и статистика</a>}</p>
    <div className="versus-board">
      {[0, 1].map(side => {
        const team = teams[side]
        return <div key={side} className="versus-team print" style={team && { '--team': team.color }} data-lost={played && match.winner !== side || undefined}>
          {team ? <><Emblem team={team}/><h2>{team.name}</h2><p>{played ? (match.winner === side ? 'Победа' : 'Поражение') : 'Средний ранг: ' + averageRank(team)}</p></> : <h2>{match.waiting[side]}</h2>}
        </div>
      })}
      <div className="versus-score">{played ? <strong role="img" aria-label={'Счёт ' + match.score.join(':')}>{match.score.map((value, side) => <span key={side}>{side > 0 && ':'}<b><i style={{ '--digit': value }}>{Array.from({ length: value + 1 }, (_, digit) => <em key={digit}>{digit}</em>)}</i></b></span>)}</strong> : <strong>VS</strong>}</div>
    </div>
    <Reveal className="sides"><h2>Стороны</h2>{match.games ? <ol>{match.games.map((game, index) => <li key={index}>
      <h3>Карта {index + 1}</h3>
      {['blue', 'red'].map(color => <p key={color} data-side={color}><span>{sideNames[color]}</span>{teams[color === 'blue' ? game.blue : 1 - game.blue].name}</p>)}
    </li>)}</ol> : match.ready ? <p>Стороны первой карты выберет монета перед драфтом.</p> : <p>Стороны появятся, когда определятся обе команды.</p>}
      {match.ready && !played && match.bo > 1 && <p>После каждой карты команды меняются сторонами.</p>}</Reveal>
    <Reveal className="members"><h2>Участники</h2><div>{[0, 1].map(side => teams[side] ? <div key={side}>
      <div className="panel-row"><h3><Emblem team={teams[side]}/>{teams[side].name}</h3><OpGG team={teams[side]}/></div><Roster team={teams[side]}/></div>
      : <p key={side}>{match.waiting[side]}</p>)}</div></Reveal>
    {played ? <Games match={match} teams={teams} seed={state.seed}/>
      : <Reveal className="room"><h2>Драфт и статистика</h2><p>Пики, баны и статистика карт появятся после матча.</p>{match.ready && <Room match={match} teams={teams}/>}</Reveal>}
    <p className="demo-note">Демо. Результаты и показатели игроков вымышлены.</p>
  </MotionConfig>
}

setupMotion()
setupGradientWaves()
createRoot(document.querySelector('#match')).render(<Page/>)
