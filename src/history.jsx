import { useEffect, useId, useMemo, useState } from 'react'
import { ChevronDown, Info, Swords, Trophy, UserRound } from 'lucide-react'
import * as Popover from '@radix-ui/react-popover'
import '@arclux/arc-ui/button'
import '@arclux/arc-ui/progress'
import { history, points, scoreboard } from './matches.js'
import { useScrims } from './scrims-ui.jsx'
import './history.css'

// Riot publishes these icons on its Data Dragon CDN. A failed icon leaves two letters.
const cdn = 'https://ddragon.leagueoflegends.com/cdn/15.1.1'
const icon = id => cdn + '/img/champion/' + id + '.png'
const decimal = new Intl.NumberFormat('ru', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const percent = value => Math.round(value * 100) + '%'
const clock = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
const dayFormat = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const roles = ['Верх', 'Лес', 'Центр', 'Низ', 'Поддержка']
const shown = 5

function Champion({ id, name }) {
  const [failed, fail] = useState(false)
  if (failed) return <span className="face" aria-hidden="true">{name.slice(0, 2)}</span>
  return <img className="face" src={icon(id)} alt="" loading="lazy" onError={() => fail(true)}/>
}

function Rules() {
  return <Popover.Root>
    <Popover.Trigger className="rules-button"><Info aria-hidden="true"/>Как считаем оценку</Popover.Trigger>
    <Popover.Portal>
      <Popover.Content className="rules" align="end" sideOffset={8} collisionPadding={16}>
        <p>Оценка за матч складывается из пяти показателей. Максимум за каждый дают при таких значениях:</p>
        <table><tbody>{points.map(({ name, max, full }) => <tr key={name}><th scope="row">{name}</th><td>{full}</td><td>{max}</td></tr>)}</tbody></table>
        <p>Для поддержки фарм не учитываем, поэтому остальные 80 баллов пересчитываем в 100, а порог обзора — 2 в минуту.</p>
        <p>При нуле смертей для расчёта KDA используем делитель 1. Урон и его доля учитывают только урон по чемпионам.</p>
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>
}

const modes = [
  { type: '', label: 'Все' },
  { type: 'Турнирная игра', label: 'Турнирные', Icon: Trophy },
  { type: 'Одиночная игра', label: 'Одиночные', Icon: UserRound },
  { type: 'Скрим', label: 'Скримы', Icon: Swords },
]
const number = new Intl.NumberFormat('ru')
const roleName = role => roles[role] ?? 'Без роли'
let itemCatalog

function Item({ id, name }) {
  const [failed, fail] = useState(false)
  if (!id) return <span aria-hidden="true"/>
  const label = name || 'Предмет ' + id
  return failed ? <span title={label} aria-label={label}>{name?.slice(0, 2) || id}</span>
    : <img alt={label} title={label} src={cdn + '/img/item/' + id + '.png'} onError={() => fail(true)}/>
}

function TeamName({ team }) {
  return <span data-side={team.color}>{team.name}</span>
}

function Team({ side, peak, items, account }) {
  return <div role="group" className="game-team" data-win={side.win} aria-label={side.team.name}>
    <div className="team-summary">
      <h4><span className="team-result">{side.win ? 'Победа' : 'Поражение'}</span> <TeamName team={side.team}/></h4>
      <span>Золото <b>{number.format(side.gold)}</b></span>
      <span>Башни <b>{side.towers ?? '—'}</b></span>
      <span>Драконы <b>{side.dragons ?? '—'}</b></span>
      <span>Бароны <b>{side.barons ?? '—'}</b></span>
    </div>
    <table aria-label={'Статистика игроков · ' + side.team.name}>
      <thead><tr>
        <th>Игрок</th><th>Оценка</th><th>У / С / П</th><th>Урон</th><th>Золото</th><th>Фарм</th><th>Обзор</th><th>Предметы</th>
      </tr></thead>
      <tbody>{side.players.map(player => {
        const { champion, role, self, level } = player
        const name = player.name || (self && account) || champion.name
        return <tr key={player.id ?? champion.id} data-self={self}>
          <th scope="row">
            <div className="lineup-player">
              <div className="portrait-level"><Champion {...champion}/><small>{level}</small></div>
              <div><strong>{name}</strong>{self && <em>Вы</em>}
                <small>{name !== champion.name && champion.name + ' · '}{roleName(role)}</small>
              </div>
            </div>
          </th>
          <td className="player-grade"><small>Оценка </small><b>{player.score}</b></td>
          <td className="player-kda">
            <b>{player.kills} / {player.deaths} / {player.assists}</b>
            <small>{decimal.format(player.kda)} KDA · {percent(player.participation)} уч.</small>
          </td>
          <td className="player-damage">
            <small className="mobile-metric">Урон </small>{number.format(player.damage)} <span>{percent(player.share)}</span>
            <div aria-hidden="true"><i style={{width: percent(player.damage / peak)}}/></div>
          </td>
          <td className="player-gold"><small className="mobile-metric">Золото </small>{number.format(player.gold)}</td>
          <td className="player-farm">{player.cs} CS<small>{decimal.format(player.csPerMinute)}/мин</small></td>
          <td className="player-vision"><small className="mobile-metric">Обзор </small>{player.vision}</td>
          <td className="player-items"><div>{player.items.map((id, i) => <Item key={i + '-' + id} id={id} name={items[id]?.name}/>)}</div></td>
        </tr>
      })}</tbody>
    </table>
  </div>
}

function Details({ game }) {
  const { sides, me, account } = game
  const peak = Math.max(1, ...sides.flatMap(side => side.players.map(p => p.damage)))
  const [items, setItems] = useState({})
  useEffect(() => {
    itemCatalog ??= fetch(cdn + '/data/ru_RU/item.json').then(r => r.json()).then(data => data.data || {}).catch(() => ({}))
    itemCatalog.then(setItems)
  }, [])
  return <div className="details">
    <div className="match-summary">
      <h3>
        <TeamName team={sides[0].team}/> <strong>{sides[0].kills} : {sides[1].kills}</strong> <TeamName team={sides[1].team}/>
      </h3>
      <span>{game.type} · {clock(game.seconds)} · {game.when}</span>
    </div>
    {sides.map(side => <Team key={side.team.name} side={side} items={items} peak={peak} account={account}/>)}
    <div className="grade-details">
      <h4>Ваша оценка · {me.score} из 100</h4>
      <ul>{me.points.map(({ name, value, max }) => <li key={name}>{name} <strong>{value}/{max}</strong></li>)}</ul>
    </div>
  </div>
}

function Match({ game }) {
  const [open, setOpen] = useState(false)
  const { me } = game
  const id = useId()
  const { Icon } = modes.find(mode => mode.type === game.type)
  return <li className="match t-acc" data-win={game.win} data-open={open}>
    <button type="button" className="match-row" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
      <span className="who"><Champion {...me.champion}/>
        <span className="pair"><strong>{me.champion.name}</strong><span>{roleName(me.role)}</span></span></span>
      <span className="game-mode"><Icon aria-hidden="true"/><span>{game.type}</span><small>{clock(game.seconds)}</small></span>
      <span className="pair result"><strong>{game.win ? 'Победа' : 'Поражение'}</strong><span>{game.when}</span></span>
      <span className="pair kda"><strong>{me.kills} / {me.deaths} / {me.assists}</strong><span>{decimal.format(me.kda)} KDA</span></span>
      <span className="pair farm"><strong>{me.cs} CS</strong><span>{decimal.format(me.csPerMinute)} / мин</span></span>
      <span className="score"><strong>{me.score}</strong><arc-progress value={me.score} size="md" aria-hidden="true"/></span>
      <span className="t-acc-chevron"><ChevronDown aria-hidden="true"/></span>
    </button>
    <div id={id} className="t-acc-panel" inert={!open}>
      <div className="t-acc-panel-inner">{open && <Details game={game}/>}</div>
    </div>
  </li>
}

export function DemoHistory() {
  const { state, now } = useScrims()
  const games = useMemo(() => history(state, now).map(game => ({
    ...game, when: dayFormat.format(new Date(game.date + 'T00:00Z')) + ', ' + game.time,
  })), [state, now])
  return <GameList games={games} demo/>
}

const moscow = new Intl.DateTimeFormat('ru', {
  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow',
})

export function History({ solo = [], loading }) {
  const games = useMemo(() => solo.map(game => scoreboard({
    ...game, type: 'Одиночная игра', when: moscow.format(game.started),
  })), [solo])
  return <GameList games={games} loading={loading}/>
}

function GameList({ games, demo, loading }) {
  const [type, setType] = useState('')
  const [all, showAll] = useState(false)
  const filtered = type ? games.filter(game => game.type === type) : games
  const empty = type === 'Турнирная игра' ? 'Турнирных игр пока нет. Они появятся после подключения результатов турниров.'
    : loading ? 'Загружаем игры…' : 'Среди загруженных матчей нет одиночных игр.'
  return <section className="history" aria-labelledby="history-title">
    <div className="history-head"><h2 id="history-title">Последние игры</h2><Rules/></div>
    <p className="history-demo">{demo ? 'Демоданные · Матчи и показатели игроков вымышлены.' : 'До 20 последних матчей Solo/Duo по всем аккаунтам · Время МСК'}</p>
    <div className="game-filters" role="group" aria-label="Тип игры">
      {modes.map(mode => {
        const count = mode.type ? games.filter(game => game.type === mode.type).length : games.length
        if (!count && mode.type === 'Скрим') return null
        return <button type="button" key={mode.label} aria-pressed={type === mode.type}
          onClick={() => { setType(mode.type); showAll(false) }}>{mode.label} <span>{count}</span></button>
      })}
    </div>
    {filtered.length ? <>
      <div className="match-head"><span>Чемпион</span><span>Тип игры</span><span>Итог</span><span>У / С / П</span><span>Фарм</span><span>Оценка</span></div>
      <ul className="matches">{(all ? filtered : filtered.slice(0, shown)).map(game =>
        <Match key={JSON.stringify([game.id, game.account])} game={game}/>)}</ul>
      {filtered.length > shown && <arc-button variant="ghost" class="all-games" onClick={() => showAll(!all)}>
        {all ? 'Свернуть' : (type ? 'Показать все' : 'Все игры') + ' (' + filtered.length + ')'}<ChevronDown slot="suffix" data-up={all || undefined}/>
      </arc-button>}
    </> : <p className="history-empty" role="status">{empty}</p>}
  </section>
}
