import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, Ban, Play, Radio, RotateCcw, SkipForward } from 'lucide-react'
import { championOf, champions } from '../champions.js'
import { EmblemIcon } from '../scrims-ui.jsx'
import { base, useTournament } from '../tournament-ui.jsx'
import { Panel } from './panel.jsx'
import './preview.css'

const script = ['Ahri', 'Yasuo', 'Jinx', 'LeeSin', 'Ashe', 'Teemo']
const key = 'rift-crown:twitch-preview'
function read(id) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (saved?.id === id && Array.isArray(saved.bans) && saved.bans.length <= script.length) return saved
  } catch { /* Storage is optional in the demo. */ }
  return { id, bans: [] }
}

function Demo({ series, teams, banned, id }) {
  const match = series.find(m => m.focus && m.phase !== 'ended')
  const [tab, changeTab] = useState('path')
  const [game, set] = useState(() => read(id))
  const { bans, deadline, choice, result } = game
  const options = script.filter(name => !banned.includes(name))
  const round = bans.length
  const finished = round >= options.length
  const team = match?.teams[round % 2]
  const poll = !finished && match && { round, team, deadline, choice, choices: champions.map(c => c.id).filter(name => !banned.includes(name) && !bans.includes(name)) }
  const start = () => {
    changeTab('vote')
    set(current => ({ ...current, deadline: Date.now() + 45000 }))
    if (window.innerWidth < 800) document.querySelector('.tracker').scrollIntoView({ block: 'center' })
  }
  function finish(skip) {
    set(current => {
      if (!current.deadline || current.bans.length !== round) return current
      const champion = skip ? null : options[round]
      return { id, bans: [...current.bans, champion], result: { champion, choice: current.choice, total: Number(!!current.choice), correct: Number(champion === current.choice) } }
    })
  }
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(game)) } catch { /* Keep playing in memory. */ }
    if (!deadline) return
    const timer = setTimeout(() => finish(false), Math.max(0, deadline - Date.now()))
    return () => clearTimeout(timer)
  }, [game])
  function Crest({ name }) {
    const team = teams.find(t => t.name === name)
    return <span style={{ color: team.color }}><EmblemIcon team={team}/></span>
  }
  return <div className="broadcast">
    <article>
      <div className="demo-match">
        <div className="show-label"><Radio aria-hidden="true"/>Twitch · Демо</div>
        <h1>Rift Crown</h1>
        <p>{match ? match.title + ' · BO' + match.bo : 'Турнир завершён'}</p>
        {match && <div className="demo-versus">
          <div><Crest name={match.teams[0]}/><strong>{match.teams[0]}</strong></div>
          <b>VS</b>
          <div><Crest name={match.teams[1]}/><strong>{match.teams[1]}</strong></div>
        </div>}
      </div>
      {match && <div className="demo-controls">
        <strong>{finished ? 'Баны завершены' : deadline ? 'Бан ' + (round + 1) + ' · ' + team : result ? 'Последний бан' : 'Угадайте следующий бан'}</strong>
        <p>{deadline ? 'Сделайте прогноз и дождитесь таймера или завершите бан вручную.' : result ?
          (result.champion ? 'В бане ' + championOf(result.champion).name + '. ' : 'Команда пропустила бан. ') + 'Результат во вкладке «Прогноз».' :
          'Откройте «Прогноз» и выберите чемпиона. В демо учитывается только ваш голос.'}</p>
        <div>{deadline ? <>
          <button onClick={() => finish(false)}><Ban aria-hidden="true"/>Показать бан</button>
          <button onClick={() => finish(true)}><SkipForward aria-hidden="true"/>Пропустить</button>
        </> : finished ? <button onClick={() => set({ id, bans: [] })}><RotateCcw aria-hidden="true"/>Сначала</button> :
          <button onClick={start}><Play aria-hidden="true"/>{result ? 'Следующий бан' : 'Начать прогноз'}</button>}</div>
      </div>}
    </article>
    <Panel demo Crest={Crest} tab={tab} changeTab={value => {
      changeTab(value)
      if (value === 'vote' && !deadline && !result && poll) start()
    }}
      data={{ tournament: 'Rift Crown', matches: series, poll: deadline && poll, canVote: true, result }}
      submit={({ champion }) => set(current => current.choice || !current.deadline ? current : { ...current, choice: champion })}/>
  </div>
}

function Preview() {
  const { event, state } = useTournament()
  const focus = event.matches.find(m => !m.score && m.ready) || event.matches.at(-1)
  const series = event.matches.map(m => {
    const next = m.id === focus.id && !m.score && event.matches.find(item => item.id === m.next)
    return {
      teams: [0, 1].map(side => event.teams[m.teams[side]]?.name),
      title: m.title, date: m.date, bo: m.bo, map: 1, score: m.score || [0, 0],
      focus: m.id === focus.id, phase: m.score ? 'ended' : m.id === focus.id ? 'draft' : 'waiting',
      potential: next && { ...next, teams: [null, next.teams.map(team => event.teams[team]?.name).find(Boolean)], conditional: true, phase: 'waiting' },
    }
  })
  const id = [state.format, state.size, state.seed, focus.id, !!focus.score, ...state.draft.banned].join('/')
  return <>
    <a className="text-link" href={base + 'bracket/'}><ArrowLeft aria-hidden="true"/>Турнирная сетка</a>
    <Demo key={id} id={id} series={series} teams={event.teams} banned={state.draft.banned}/>
  </>
}

createRoot(document.querySelector('#twitch-preview')).render(<Preview/>)
