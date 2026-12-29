import { useEffect, useId, useState, useSyncExternalStore } from 'react'
import { Castle, Coins, Crown, Eye, Flame, Swords, Users, Wheat } from 'lucide-react'
import { MotionConfig, motion, useSpring, useTransform } from 'motion/react'
import { motionOff, subscribeMotion } from './motion.js'
import './game-stats.css'

// Riot publishes this art on its Data Dragon CDN. A failed icon leaves two letters.
const art = 'https://ddragon.leagueoflegends.com/cdn/'
const cdn = art + '15.1.1'
const number = new Intl.NumberFormat('ru')
const decimal = new Intl.NumberFormat('ru', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const percent = value => Math.round(value * 100) + '%'
const roles = ['Верх', 'Лес', 'Центр', 'Низ', 'Поддержка']
let itemCatalog

export const roleName = role => roles[role] ?? 'Без роли'
export const oneDecimal = value => decimal.format(value)
export const clock = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
export const useStill = () => useSyncExternalStore(subscribeMotion, motionOff)

export function Champion({ id, name }) {
  const [failed, fail] = useState(false)
  if (failed) return <span className="face" aria-hidden="true">{name.slice(0, 2)}</span>
  return <img className="face" src={cdn + '/img/champion/' + id + '.png'} alt="" loading="lazy" onError={() => fail(true)}/>
}

export function Splash({ id }) {
  return <img className="splash" src={art + 'img/champion/centered/' + id + '_0.jpg'} alt="" loading="lazy"
    onError={event => { event.currentTarget.hidden = true }}/>
}

// Count-up from https://beui.dev/guides/animated-number-counter-react. Screen readers get the final value.
export function Count({ value, format = number.format }) {
  const still = useStill()
  const spring = useSpring(still ? value : 0, { stiffness: 90, damping: 22 })
  const text = useTransform(spring, current => format(Math.round(current)))
  useEffect(() => { if (still) spring.jump(value); else spring.set(value) }, [value, still, spring])
  return <span className="count"><span className="hidden-text">{format(value)}</span><motion.span aria-hidden="true">{text}</motion.span></span>
}

export function ScoreRing({ value, children = <Count value={value}/> }) {
  return <span className="score-ring" style={{ '--value': value }}>
    <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" pathLength="100"/><circle cx="20" cy="20" r="18" pathLength="100"/></svg>
    {children}
  </span>
}

// Sliding indicator from https://beui.dev/guides/framer-motion-animated-tabs
export function Pills({ label, options, value, onChange }) {
  const id = useId()
  const still = useStill()
  return <MotionConfig reducedMotion={still ? 'always' : 'never'}>
    <div className="pills" role="group" aria-label={label}>{options.map(({ key, name, count, Icon }) =>
      <button type="button" key={key} aria-pressed={key === value} onClick={() => onChange(key)}>
        {key === value && <motion.span className="pill" layoutId={id} style={{ borderRadius: 5 }} transition={{ type: 'spring', stiffness: 400, damping: 34 }}/>}
        <Icon aria-hidden="true"/><span>{name}</span>{count !== undefined && <small>{count}</small>}
      </button>)}</div>
  </MotionConfig>
}

function Item({ id, name }) {
  const [failed, fail] = useState(false)
  if (!id) return <span aria-hidden="true"/>
  const label = name || 'Предмет ' + id
  return failed ? <span title={label} aria-label={label}>{name?.slice(0, 2) || id}</span>
    : <img alt={label} title={label} src={cdn + '/img/item/' + id + '.png'} onError={() => fail(true)}/>
}

function useItems() {
  const [items, setItems] = useState({})
  useEffect(() => {
    itemCatalog ??= fetch(cdn + '/data/ru_RU/item.json').then(r => r.json()).then(data => data.data || {}).catch(() => ({}))
    itemCatalog.then(setItems)
  }, [])
  return items
}

const metrics = [
  { key: 'damage', name: 'Урон', Icon: Flame, note: player => percent(player.share) + ' команды' },
  { key: 'gold', name: 'Золото', Icon: Coins },
  { key: 'cs', name: 'Фарм', Icon: Wheat, note: player => decimal.format(player.csPerMinute) + ' в минуту' },
  { key: 'vision', name: 'Обзор', Icon: Eye, note: player => decimal.format(player.visionPerMinute) + ' в минуту' },
  { key: 'participation', name: 'Участие', Icon: Users, format: percent },
]
const goals = [
  { key: 'gold', name: 'Золото', Icon: Coins },
  { key: 'towers', name: 'Башни', Icon: Castle },
  { key: 'dragons', name: 'Драконы', Icon: Flame },
  { key: 'barons', name: 'Бароны', Icon: Crown },
]

function Versus({ sides }) {
  return <div className="versus">
    {sides.map(side => <div key={side.team.id ?? side.team.name} className="versus-side" data-side={side.team.color} data-win={side.win}>
      <Splash id={side.players.reduce((best, player) => player.score > best.score ? player : best).champion.id}/>
      <span className="outcome">{side.win ? 'Победа' : 'Поражение'}</span>
      <h4>{side.team.name}</h4>
    </div>)}
    <p className="versus-kills"><Swords aria-hidden="true"/><span className="hidden-text">Убийства </span>
      <strong data-side={sides[0].team.color}><Count value={sides[0].kills}/></strong><i aria-hidden="true">:</i>
      <strong data-side={sides[1].team.color}><Count value={sides[1].kills}/></strong></p>
  </div>
}

function Goals({ sides }) {
  return <ul className="goals">{goals.map(({ key, name, Icon }, index) => {
    const [left, right] = sides.map(side => side[key])
    const total = (left ?? 0) + (right ?? 0)
    return <li key={key} style={{ '--i': index, '--left': total ? left / total : 0.5 }}>
      <b data-lead={left > right || undefined}>{left === undefined ? '—' : <Count value={left}/>}</b>
      <span><Icon aria-hidden="true"/>{name}</span>
      <b data-lead={right > left || undefined}>{right === undefined ? '—' : <Count value={right}/>}</b>
      <span className="tug" data-empty={!total || undefined} aria-hidden="true"><i data-side={sides[0].team.color}/><i data-side={sides[1].team.color}/></span>
    </li>
  })}</ul>
}

function Player({ player, name, items, selected, onSelect }) {
  const { champion } = player
  return <div className="lane-player" data-self={player.self || undefined} data-selected={selected || undefined}>
    <button type="button" aria-pressed={selected} onClick={onSelect}>
      <span className="portrait-level"><ScoreRing value={player.score}><Champion {...champion}/></ScoreRing><small>{player.level}</small></span>
      <span className="lane-name">
        <strong>{name}{player.self && <em>Вы</em>}{player.place === 1 && <em className="mvp"><Crown aria-hidden="true"/>MVP</em>}</strong>
        <small>{name !== champion.name && champion.name + ' · '}оценка {player.score}</small>
      </span>
      <span className="lane-kda"><b>{player.kills} / {player.deaths} / {player.assists}</b><small>{decimal.format(player.kda)} KDA</small></span>
    </button>
    <div className="lane-items">{player.items.map((id, i) => <Item key={i + '-' + id} id={id} name={items[id]?.name}/>)}</div>
  </div>
}

function Grade({ player, name }) {
  return <div className="grade" aria-live="polite">
    <ScoreRing value={player.score}/>
    <div className="grade-name"><h4>{player.self ? 'Ваша оценка' : name}</h4><p>{player.champion.name}, {player.place}-е место в матче</p></div>
    <ul>{player.points.map(({ name: point, value, max }, index) => <li key={point} style={{ '--i': index, '--value': value / max }}>
      <span>{point}</span><strong>{value}/{max}</strong><i aria-hidden="true"/>
    </li>)}</ul>
  </div>
}

// `sides` come from scoreboard() in matches.js. The first side stands on the left.
export function GameStats({ sides, account }) {
  const items = useItems()
  const [metric, setMetric] = useState('damage')
  const players = sides.flatMap(side => side.players)
  const [picked, pick] = useState(() => players.indexOf(players.find(player => player.self) ?? players.find(player => player.place === 1)))
  const { note, format = number.format } = metrics.find(item => item.key === metric)
  const peak = Math.max(...players.map(player => player[metric])) || 1
  const nameOf = player => player.name || (player.self && account) || player.champion.name
  return <div className="game-stats">
    <Versus sides={sides}/>
    <Goals sides={sides}/>
    <Pills label="Показатель игроков" options={metrics} value={metric} onChange={setMetric}/>
    <ul className="lanes">{sides[0].players.map((first, lane) => {
      const pair = [first, sides[1].players[lane]]
      const cell = side => {
        const player = pair[side]
        const index = players.indexOf(player)
        return <Player player={player} name={nameOf(player)} items={items} selected={picked === index} onSelect={() => pick(index)}/>
      }
      return <li key={lane} style={{ '--i': lane }}>
        {cell(0)}
        <div className="duel">
          <span className="duel-role">{roleName(first.role)}</span>
          {pair.map((player, side) => <p key={side} data-side={sides[side].team.color} data-lead={player[metric] > pair[1 - side][metric] || undefined}
            style={{ '--value': player[metric] / peak }}>
            <b>{metric === 'participation' ? format(player[metric]) : <Count value={player[metric]} format={format}/>}</b>
            <i aria-hidden="true"/>{note && <small>{note(player)}</small>}
          </p>)}
        </div>
        {cell(1)}
      </li>
    })}</ul>
    <Grade player={players[picked]} name={nameOf(players[picked])}/>
  </div>
}
