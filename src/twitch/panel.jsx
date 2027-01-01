import { useEffect, useState } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import { Ban, Check, ChevronDown, Clock3, Crosshair, GitBranch, Radio, Search, Shield, Timer, X } from 'lucide-react'
import { championOf, icon } from '../champions.js'
import { localClock } from '../local-time.js'
import './panel.css'

function Time({ date }) {
  if (!date) return 'Время уточняется'
  const start = new Date(date)
  return <time dateTime={date}>{start.toLocaleDateString('ru', { day: 'numeric', month: 'short' })} · {localClock(start)}</time>
}

const active = phase => !['waiting', 'ended'].includes(phase)

function Journey({ matches, team, select, names, Crest }) {
  const games = matches.filter(match => match.teams.includes(team))
  const wins = games.filter(m => m.phase === 'ended' && m.score[m.teams.indexOf(team)] > m.score[1 - m.teams.indexOf(team)]).length
  const next = games.find(m => m.phase !== 'ended')
  const rows = next?.potential ? [...games, next.potential] : games
  const losses = games.filter(m => m.phase === 'ended').length - wins
  return <>
    <label className="tracker-select">
      <Crest name={team} aria-hidden="true"/>
      <select aria-label="Команда" value={team} onChange={event => select(event.target.value)}>
        {names.map(name => <option key={name}>{name}</option>)}
      </select>
      <ChevronDown aria-hidden="true"/>
    </label>
    <div className="tracker-caption"><span>Серии</span><strong>{wins} В / {losses} П</strong></div>
    <ol className="tracker-route">
      {rows.map((match, index) => {
        const { teams, title, score, phase, map, date } = match
        const side = match.conditional ? 0 : teams.indexOf(team)
        const ended = phase === 'ended'
        const live = active(phase)
        const won = ended && score[side] > score[1 - side]
        const Symbol = ended ? won ? Check : X : live ? Radio : Clock3
        return <li key={index} data-state={ended ? won ? 'win' : 'loss' : live ? 'live' : 'waiting'}>
          <i><Symbol aria-hidden="true"/></i>
          <div><small>{title}{match.conditional ? ' · При победе' : ''}</small>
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

function Result({ result }) {
  if (!result) return null
  const { champion, choice, correct, total } = result
  if (!champion) return <p className="tracker-note" role="status">Бан пропущен. Прогнозы не учитываются.</p>
  const percent = total ? Math.round(correct * 100 / total) : 0
  return <div className="tracker-result" role="status">
    <strong><Ban aria-hidden="true"/>{championOf(champion).name}</strong>
    <span>{choice ? choice === champion ? 'Вы угадали' : 'Ваш выбор — ' + championOf(choice).name : 'Последний бан'}</span>
    {total ? <><progress value={correct} max={total} aria-label="Доля верных прогнозов"/><span>Угадали {percent}% · {correct} из {total}</span></> : <span>Прогнозов не было</span>}
  </div>
}

function Remaining({ until }) {
  const [now, set] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => set(Date.now()), 250)
    return () => clearInterval(timer)
  }, [])
  return <b role="timer"><Timer aria-hidden="true"/>{Math.max(0, Math.ceil((until - now) / 1000))} с</b>
}

const normalize = text => text.toLowerCase().replace(/[^a-zа-яё0-9]/g, '')

function Forecast({ poll, canVote, submit, pending, offline }) {
  const [query, search] = useState('')
  const [picked, pick] = useState('')
  const options = poll.choices.map(championOf).filter(champion => normalize(champion.search).includes(normalize(query)))
  const selected = poll.choices.includes(picked) && picked
  return <>
    <div className="tracker-question"><strong>Кого забанит {poll.team}?</strong><Remaining until={poll.deadline}/></div>
    {!canVote ? <p className="tracker-note">Войдите в Twitch, чтобы сделать прогноз.</p> : poll.choice ?
      <p className="tracker-locked" role="status"><Check aria-hidden="true"/>Ваш прогноз · {championOf(poll.choice).name}</p> :
      <form className="tracker-form" onSubmit={event => {
        event.preventDefault()
        if (selected && !pending && !offline && Date.now() < poll.deadline) submit({ round: poll.round, champion: picked })
      }}>
        <label><Search aria-hidden="true"/><input type="search" aria-label="Поиск чемпиона" placeholder="Имя чемпиона" value={query} onChange={event => { search(event.target.value); pick('') }}/></label>
        <div className="tracker-options" role="group" aria-label="Доступные чемпионы" key={query}>
          {options.map((champion, i) => <button key={champion.id} type="button" tabIndex={selected ? selected === champion.id ? 0 : -1 : i === 0 ? 0 : -1}
            aria-pressed={selected === champion.id} onClick={() => pick(champion.id)} onKeyDown={event => {
              const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: options.length - 1 }[event.key]
              if (!Number.isInteger(next)) return
              event.preventDefault()
              event.currentTarget.parentElement.children[(next + options.length) % options.length].focus()
            }}>
            {champion.key && <img loading="lazy" decoding="async" alt="" width="30" height="30" src={icon(champion.id)} onError={event => { event.target.hidden = true }}/>}
            {champion.name}{selected === champion.id && <Check aria-hidden="true"/>}
          </button>)}
          {!options.length && <span role="status">Нет доступных чемпионов с таким именем.</span>}
        </div>
        <button className="tracker-primary" disabled={pending || !selected || offline}>{pending ? 'Отправляем…' : selected ? 'Выбрать · ' + championOf(selected).name : 'Выберите чемпиона'}</button>
      </form>}
  </>
}

const messages = { waiting: 'Матч ещё не начался.', ended: 'Серия завершена.', paused: 'Драфт на паузе.', countdown: 'Скоро первый бан.', break: 'Перерыв между картами.', roles: 'Команды распределяют роли.', playing: 'Карта в игре.' }

const teamKey = 'rift-crown:panel-team'

export function Panel({ data, submit, pending, error, demo, Crest = Shield, tab, changeTab }) {
  const [selection, remember] = useState(() => {
    try { return sessionStorage.getItem(teamKey) } catch { return null }
  })
  const select = name => {
    remember(name)
    try { sessionStorage.setItem(teamKey, name) } catch { /* The embed can run without browser storage. */ }
  }
  const { tournament, matches = [], poll, canVote, result } = data || {}
  const match = matches.find(m => m.focus)
  const names = [...new Set(matches.flatMap(m => m.teams).filter(Boolean))]
  const team = names.includes(selection) ? selection : match?.teams[0] || names[0]
  return <section className="tracker" aria-label="Панель Twitch">
    <div className="tracker-brand"><i aria-hidden="true"/><strong>{tournament || 'CTL'}</strong><small>{demo ? 'Демо' : error ? 'Нет связи' : match && active(match.phase) ? 'В эфире' : 'Twitch'}</small></div>
    {error && <p className="tracker-note" role="alert">{error}</p>}
    {!match ? !error && <p className="tracker-note" role="status">{data ? 'Ждём матчи от стримера.' : 'Подключаемся к Twitch…'}</p> :
      <Tabs.Root defaultValue="path" value={tab} onValueChange={changeTab}>
        <Tabs.List aria-label="Зрителям">
          <Tabs.Trigger value="path"><GitBranch aria-hidden="true"/>Путь команды</Tabs.Trigger>
          <Tabs.Trigger value="vote"><Crosshair aria-hidden="true"/>Прогноз</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="path"><Journey {...{ matches, team, select, names, Crest }}/></Tabs.Content>
        <Tabs.Content value="vote" forceMount>
          {poll ? <Forecast key={poll.round} {...{ poll, canVote, submit, pending, offline: !!error }}/> :
            <p className="tracker-note">{messages[match.phase] || (demo ? 'Голосование закрыто.' : 'Прогноз откроется на следующем бане.')}</p>}
          <Result result={result}/>
        </Tabs.Content>
      </Tabs.Root>}
  </section>
}
