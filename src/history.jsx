import { useMemo, useState } from 'react'
import { ChevronDown, Info } from 'lucide-react'
import * as Popover from '@radix-ui/react-popover'
import '@arclux/arc-ui/button'
import '@arclux/arc-ui/progress'
import { history, points } from './matches.js'
import { ScoreChart } from './score-chart.jsx'
import { useScrims } from './scrims-ui.jsx'
import './history.css'

// Riot publishes these icons on its Data Dragon CDN. A failed icon leaves two letters.
const icon = id => 'https://ddragon.leagueoflegends.com/cdn/15.1.1/img/champion/' + id + '.png'
const decimal = new Intl.NumberFormat('ru', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const percent = value => Math.round(value * 100) + '%'
const clock = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
const dayFormat = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const shortFormat = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'numeric', timeZone: 'UTC' })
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
        <p>Номер рядом с чемпионом показывает место по оценке среди десяти игроков матча.</p>
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>
}

// The panel is the Accordion transition of Transitions.dev.
function Match({ game }) {
  const [open, setOpen] = useState(false)
  const { me } = game
  const id = 'match-' + game.id
  return <li className="match t-acc" data-win={game.win} data-open={open}>
    <button type="button" className="match-row" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
      <span className="who"><Champion {...me.champion}/>
        <span className="pair"><strong>{me.champion.name}</strong><span title="Место по оценке среди десяти игроков">№{me.place} · {roles[me.role]}</span></span></span>
      <span className="pair result"><strong>{game.win ? 'Победа' : 'Поражение'}</strong><span>{game.when}</span></span>
      <span className="pair"><strong>{me.kills} / {me.deaths} / {me.assists}</strong><span>{decimal.format(me.kda)} KDA</span></span>
      <span className="pair farm"><strong>{me.cs} CS</strong><span>{decimal.format(me.csPerMinute)} / мин</span></span>
      <span className="score"><strong>{me.score}</strong><arc-progress value={me.score} size="md" aria-hidden="true"/></span>
      <span className="t-acc-chevron"><ChevronDown aria-hidden="true"/></span>
    </button>
    <div id={id} className="t-acc-panel" inert={!open}>
      <div className="t-acc-panel-inner"><div className="details">
        <p>{game.type} против «{game.rival}» · {clock(game.seconds)} · Участие в убийствах {percent(me.participation)} · Доля урона {percent(me.share)} · Обзор {me.vision}</p>
        <ul>{me.points.map(({ name, value, max }) => <li key={name}>{name} <strong>{value}/{max}</strong></li>)}</ul>
      </div></div>
    </div>
  </li>
}

export function History() {
  const { state, now } = useScrims()
  const [all, showAll] = useState(false)
  const games = useMemo(() => history(state, now).map(game => {
    const date = new Date(game.date + 'T00:00Z')
    return { ...game, day: shortFormat.format(date), when: dayFormat.format(date) + ', ' + game.time }
  }), [state, now])
  return <section className="history" aria-labelledby="history-title">
    <div className="history-head"><h2 id="history-title">Последние игры</h2><Rules/></div>
    <p className="history-demo">Демоданные: скримы и турнирные игры вымышлены.</p>
    <div className="match-head" aria-hidden="true"><span>Чемпион</span><span>Итог</span><span>У / С / П</span><span>Фарм</span><span>Оценка</span></div>
    <ul className="matches">{(all ? games : games.slice(0, shown)).map(game => <Match key={game.id} game={game}/>)}</ul>
    <arc-button variant="ghost" class="all-games" onClick={() => showAll(!all)}>
      {all ? 'Свернуть' : 'Все игры (' + games.length + ')'}<ChevronDown slot="suffix" data-up={all || undefined}/>
    </arc-button>
    <ScoreChart games={games.map(game => ({ score: game.me.score, isWin: game.win, champion: game.me.champion.name, day: game.day, when: game.when }))}/>
  </section>
}
