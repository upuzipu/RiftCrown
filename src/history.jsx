import { useMemo, useState } from 'react'
import { ChevronDown, Coins, Crosshair, Swords } from 'lucide-react'
import { captain } from './scrims.js'
import { history } from './matches.js'
import { useScrims } from './scrims-ui.jsx'
import './history.css'

// Riot publishes these icons on its Data Dragon CDN. A failed icon leaves a plain tile.
const cdn = 'https://ddragon.leagueoflegends.com/cdn/15.1.1/img/'
const number = new Intl.NumberFormat('ru')
const clock = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
const day = date => date.split('-').toReversed().join('.')

function Icon({ path, label = '', className = 'item' }) {
  const [failed, fail] = useState(false)
  if (!path || failed) return <span className={className} role={label ? 'img' : undefined} aria-label={label || undefined}>{label.slice(0, 2)}</span>
  return <img className={className} src={cdn + path + '.png'} alt={label} title={label || undefined} loading="lazy" onError={() => fail(true)}/>
}
const Champion = ({ player }) => <span className="champion">
  <Icon className="face" path={'champion/' + player.champion.id} label={player.champion.name}/><b aria-label={'Уровень ' + player.level}>{player.level}</b>
</span>
const Spells = ({ player }) => <span className="spells">{player.spells.map(id => <Icon key={id} path={'spell/' + id}/>)}</span>
const Items = ({ player }) => <span className="items">
  {Array.from({ length: 6 }, (_, i) => <Icon key={i} path={player.items[i] && 'item/' + player.items[i]}/>)}
  <Icon path={'item/' + player.trinket} className="item trinket"/>
</span>
const Kda = ({ value }) => <span className="kda" aria-label={'Убийства ' + value.kills + ', смерти ' + value.deaths + ', помощь ' + value.assists}>
  {value.kills} / {value.deaths} / {value.assists}
</span>

function Side({ side, name }) {
  return <table className="side" data-side={name}>
    <caption><span>{side.team.name}</span><Kda value={side}/><span className="amount"><Coins aria-hidden="true"/>{number.format(side.gold)}</span></caption>
    <thead><tr><th>Игрок</th><th>Предметы</th><th><Swords aria-label="Убийства, смерти, помощь"/></th><th><Crosshair aria-label="Миньоны"/></th><th><Coins aria-label="Золото"/></th></tr></thead>
    <tbody>{side.players.map(player => <tr key={player.id} data-me={player.id === captain || undefined}>
      <td><div className="who"><Spells player={player}/><Champion player={player}/><strong>{player.name}</strong></div></td>
      <td><Items player={player}/></td>
      <td><Kda value={player}/></td><td>{player.cs}</td><td>{number.format(player.gold)}</td>
    </tr>)}</tbody>
  </table>
}

function Match({ game }) {
  const [open, setOpen] = useState(false)
  const me = game.sides[0].players[0]
  const result = game.win ? 'Победа' : 'Поражение'
  return <li className="match" data-win={game.win}>
    <button type="button" className="match-row" aria-expanded={open} aria-controls={'match-' + game.id} onClick={() => setOpen(!open)}>
      <Champion player={me}/>
      <span className="outcome"><strong>{result}</strong><span>{game.type} · {game.sides[1].team.name}</span><Spells player={me}/></span>
      <span className="build"><Items player={me}/>
        <span className="numbers"><Kda value={me}/><span className="amount">{me.cs}<Crosshair aria-label="миньонов"/></span><span className="amount">{number.format(me.gold)}<Coins aria-label="золота"/></span></span>
      </span>
      <span className="when"><span>Ущелье призывателей</span><span>{clock(game.seconds)} · {day(game.date)}</span></span>
      <ChevronDown className="chevron" aria-hidden="true"/>
    </button>
    <div id={'match-' + game.id} hidden={!open} className="scoreboard">
      {open && <><Side side={game.sides[0]} name="own"/><Side side={game.sides[1]} name="rival"/></>}
    </div>
  </li>
}

export function History() {
  const { state, now } = useScrims()
  const games = useMemo(() => history(state, now), [state, now])
  return <section className="history" aria-labelledby="history-title">
    <div className="row-head"><h2 id="history-title">История игр</h2><p>Скримы и турнирные игры. Демоданные.</p></div>
    <ul>{games.map(game => <Match key={game.id} game={game}/>)}</ul>
  </section>
}
