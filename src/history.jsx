import { useId, useMemo, useState } from 'react'
import { ChevronDown, Info, Swords, Trophy } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import * as Popover from '@radix-ui/react-popover'
import '@arclux/arc-ui/button'
import { GameStats, Pills, ScoreRing, Splash, clock, oneDecimal, roleName, useStill } from './game-stats.jsx'
import { history, points } from './matches.js'
import { localClock, moment } from './local-time.js'
import { useScrims } from './scrims-ui.jsx'
import './history.css'

const dayFormat = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short' })
const shown = 5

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
  { key: 'Турнирная игра', name: 'Турниры', Icon: Trophy, empty: 'Турнирных игр пока нет. Они появятся после подключения результатов турниров.' },
  { key: 'Скрим', name: 'Скримы', Icon: Swords, empty: 'Сыгранных скримов пока нет. Они появятся после подключения результатов скримов.' },
]

function Match({ game, index }) {
  const [open, setOpen] = useState(false)
  const { me, sides } = game
  const id = useId()
  const still = useStill()
  return <li className="match" data-win={game.win} data-open={open} style={{ '--i': index }}>
    <button type="button" className="match-row" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
      <Splash id={me.champion.id}/>
      <span className="pair who"><strong>{me.champion.name}</strong><span>{roleName(me.role)}</span></span>
      <span className="pair result"><strong>{game.win ? 'Победа' : 'Поражение'}</strong><span>Соперник: {sides[1].team.name}</span></span>
      <span className="pair kda"><strong>{me.kills} / {me.deaths} / {me.assists}</strong><span>{oneDecimal(me.kda)} KDA</span></span>
      <span className="pair farm"><strong>{me.cs} CS</strong><span>{oneDecimal(me.csPerMinute)} в минуту</span></span>
      <span className="pair played"><strong>{game.when}</strong><span>Длилась {clock(game.seconds)}</span></span>
      <span className="score"><span className="hidden-text">Оценка </span><ScoreRing value={me.score}/></span>
      <ChevronDown className="match-chevron" aria-hidden="true"/>
    </button>
    <div id={id}><AnimatePresence initial={false}>
      {open && <motion.div className="match-panel" initial={still ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
        exit={{ height: 0, opacity: 0 }} transition={still ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
        <div className="details"><GameStats sides={sides} account={game.account}/></div>
      </motion.div>}
    </AnimatePresence></div>
  </li>
}

export function DemoHistory() {
  const { state, now } = useScrims()
  const games = useMemo(() => history(state, now).map(game => ({
    ...game, when: dayFormat.format(moment(game.date, game.time)) + ', ' + localClock(moment(game.date, game.time)),
  })), [state, now])
  return <History games={games} demo/>
}

export function History({ games = [], demo }) {
  const [type, setType] = useState(modes[0].key)
  const [all, showAll] = useState(false)
  const filtered = games.filter(game => game.type === type)
  const options = modes.map(mode => ({ ...mode, count: games.filter(game => game.type === mode.key).length }))
  return <section className="history" aria-labelledby="history-title">
    <div className="history-head"><h2 id="history-title">Последние игры</h2><Rules/></div>
    {demo && <p className="history-demo">Демоданные · Матчи и показатели игроков вымышлены.</p>}
    <Pills label="Тип игры" options={options} value={type} onChange={key => { setType(key); showAll(false) }}/>
    {filtered.length ? <>
      <ul className="matches" key={type}>{(all ? filtered : filtered.slice(0, shown)).map((game, index) =>
        <Match key={game.id} game={game} index={index % shown}/>)}</ul>
      {filtered.length > shown && <arc-button variant="ghost" class="all-games" onClick={() => showAll(!all)}>
        {all ? 'Свернуть' : 'Показать все (' + filtered.length + ')'}<ChevronDown slot="suffix" data-up={all || undefined}/>
      </arc-button>}
    </> : <p className="history-empty" key={type} role="status">{modes.find(mode => mode.key === type).empty}</p>}
  </section>
}
