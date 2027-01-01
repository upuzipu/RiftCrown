import { useState } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import { ChartColumn, Check, ChevronDown, Clock3, GitBranch, Radio, Shield, Trophy, X } from 'lucide-react'
import { championOf } from '../champions.js'
import { localClock } from '../local-time.js'
import './panel.css'

function Time({ date }) {
  if (!date) return 'Время уточняется'
  const start = new Date(date)
  return <time dateTime={date}>{start.toLocaleDateString('ru', { day: 'numeric', month: 'short' })} · {localClock(start)}</time>
}

const active = phase => !['waiting', 'ended'].includes(phase)

function Journey({ matches, team, select, names }) {
  const games = matches.filter(match => match.teams.includes(team))
  const wins = games.filter(m => m.phase === 'ended' && m.score[m.teams.indexOf(team)] > m.score[1 - m.teams.indexOf(team)]).length
  const next = games.find(m => m.phase !== 'ended')
  const losses = games.filter(m => m.phase === 'ended').length - wins
  return <>
    <label className="tracker-select">
      <Shield aria-hidden="true"/>
      <select aria-label="Команда" value={team} onChange={event => select(event.target.value)}>
        {names.map(name => <option key={name}>{name}</option>)}
      </select>
      <ChevronDown aria-hidden="true"/>
    </label>
    <div className="tracker-caption"><span>Серии</span><strong>{wins} В / {losses} П</strong></div>
    <ol className="tracker-route">
      {games.map((match, index) => {
        const { teams, title, score, phase, map, date } = match
        const side = teams.indexOf(team)
        const ended = phase === 'ended'
        const live = active(phase)
        const won = ended && score[side] > score[1 - side]
        const Symbol = ended ? won ? Check : X : live ? Radio : Clock3
        return <li key={index} data-state={ended ? won ? 'win' : 'loss' : live ? 'live' : 'waiting'}>
          <i><Symbol aria-hidden="true"/></i>
          <div><small>{title}</small>
            <strong>{teams[1 - side] || 'Соперник уточняется'}</strong>
            <small>{live ? phase === 'paused' ? 'Пауза' : phase === 'break' ? 'Перерыв' : 'В эфире · Карта ' + map : <Time date={date}/>}</small>
          </div>
          {phase !== 'waiting' && <b aria-label={(ended ? won ? 'Победа' : 'Поражение' : 'Счёт') + ' ' + score[side] + ' — ' + score[1 - side]}>{score[side]} : {score[1 - side]}</b>}
        </li>
      })}
    </ol>
    {!next && <p className="tracker-note">Новых матчей для этой команды пока нет.</p>}
  </>
}

const number = new Intl.NumberFormat('ru-RU')
function LastMap({ game }) {
  if (!game) return <p className="tracker-note">Здесь появится результат первой завершённой карты.</p>
  const { title, teams, score, winner, stats, picks, bans } = game
  const metrics = stats ? [['Убийства', stats.kills], ['Золото', stats.gold], ['Урон', stats.damage]] : []
  return <div className="last-map">
    <div className="map-meta"><span>{title} · Карта {game.number}</span>
      {stats && <strong><Clock3/>{Math.floor(stats.seconds / 60)}:{String(stats.seconds % 60).padStart(2, '0')}</strong>}</div>
    <div className="map-win"><Trophy/>Победа · {teams[winner]}</div>
    <div className="map-row map-teams"><strong>{teams[0]}</strong><span>Серия</span><strong>{teams[1]}</strong></div>
    {[['Счёт', score], ...metrics].map(([label, pair]) =>
      <div className="map-row" key={label}>
        <b>{number.format(pair[0])}</b><span>{label}</span><b>{number.format(pair[1])}</b>
      </div>)}
    {!stats && <p className="tracker-note">Подробную статистику карты пока не передали.</p>}
    {[[picks, 'Пики'], [bans, 'Баны']].map(([list, label]) => <div key={label} className="map-row draft-summary">
      <span>{list[0].map(id => championOf(id).name).join(', ') || '—'}</span><span>{label}</span>
      <span>{list[1].map(id => championOf(id).name).join(', ') || '—'}</span>
    </div>)}
  </div>
}

function Forecast({ poll, canVote, submit, pending, offline, trial }) {
  const [picked, pick] = useState('')
  const { round, choices, choice, closed, winner, results } = poll
  const total = results.reduce((sum, item) => sum + item.votes, 0)
  const selected = choices.includes(picked) && picked
  return <>
    <div className="tracker-question"><strong>{winner ? 'Победитель турнира' : 'Кто выиграет турнир?'}</strong></div>
    {winner && <div className="map-win"><Trophy/>{winner}</div>}
    {choice && <p className="tracker-locked" role="status"><Check/>Ваш прогноз · {choice}</p>}
    {closed && <p className="tracker-note">{winner && choice ? (winner === choice ? 'Вы угадали победителя!' : 'Ваш прогноз не сбылся.') : 'Приём прогнозов завершён.'}</p>}
    {!choice && !closed && (!canVote ? <p className="tracker-note">Войдите в Twitch, чтобы выбрать победителя.</p> :
      <form className="tracker-form" onSubmit={event => {
        event.preventDefault()
        if (selected && !pending && !offline) submit({ round, team: picked })
      }}>
        <small>Один выбор на турнир. После подтверждения изменить его нельзя.</small>
        <div className="tracker-options" role="group" aria-label="Команды турнира">
          {choices.map(team => <button key={team} type="button" disabled={pending}
            aria-pressed={selected === team} onClick={() => pick(team)}>
            {team}{selected === team && <Check aria-hidden="true"/>}
          </button>)}
        </div>
        <button className="tracker-primary" disabled={pending || !selected || offline}>{pending ? 'Отправляем…' : selected ? 'Выбрать · ' + selected : 'Выберите команду'}</button>
      </form>)}
    {trial && <p className="tracker-note">Тестовый прогноз хранится только в этом браузере.</p>}
    {total > 0 && <div className="tracker-result">
      <strong>Прогнозы зрителей · {total}</strong>
      {results.map(({ team, votes }) => <div key={team}>
        <span>{team} · {Math.round(votes * 100 / total)}%</span>
        <progress value={votes} max={total} aria-label={team}/>
      </div>)}
    </div>}
  </>
}

const teamKey = 'rift-crown:panel-team'

export function Panel({ data, submit, pending, error, tab, changeTab, collapse }) {
  const [selection, remember] = useState(() => {
    try { return sessionStorage.getItem(teamKey) } catch { return null }
  })
  const select = name => {
    remember(name)
    try { sessionStorage.setItem(teamKey, name) } catch { /* The embed can run without browser storage. */ }
  }
  const { tournament, matches = [], poll, canVote, lastMap, trial } = data || {}
  const match = matches.find(m => m.focus)
  const names = [...new Set(matches.flatMap(m => m.teams).filter(Boolean))]
  const team = names.includes(selection) ? selection : match?.teams[0] || names[0]
  return <section className="tracker" aria-label="Оверлей CTL">
    <div className="tracker-brand"><i aria-hidden="true"/><strong>{tournament || 'CTL'}</strong>
      <small>{error ? 'Нет связи' : trial ? 'Тест' : match && active(match.phase) ? 'В эфире' : ''}</small>
      <button className="tracker-close" autoFocus aria-label="Свернуть оверлей" onClick={collapse}><X aria-hidden="true"/></button>
    </div>
    {error && <p className="tracker-note" role="alert">{error}</p>}
    {!match ? !error && <p className="tracker-note" role="status">{data ? 'Ждём матчи от стримера.' : 'Подключаемся к Twitch…'}</p> :
      <Tabs.Root value={tab} onValueChange={changeTab}>
        <Tabs.List aria-label="Зрителям">
          <Tabs.Trigger value="map" aria-label="Последняя карта"><ChartColumn aria-hidden="true"/>Карта</Tabs.Trigger>
          <Tabs.Trigger value="path" aria-label="Путь команды"><GitBranch aria-hidden="true"/>Путь</Tabs.Trigger>
          <Tabs.Trigger value="vote"><Trophy aria-hidden="true"/>Прогноз</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="map"><LastMap game={lastMap}/></Tabs.Content>
        <Tabs.Content value="path"><Journey {...{ matches, team, select, names }}/></Tabs.Content>
        <Tabs.Content value="vote">
          {poll && <Forecast key={poll.round} {...{ poll, canVote, submit, pending, trial, offline: !!error }}/>}
        </Tabs.Content>
      </Tabs.Root>}
  </section>
}
