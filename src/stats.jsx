import { useState } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { motion, useReducedMotion } from 'motion/react'
import { CalendarDays } from 'lucide-react'

// Illustrative match counts, Monday to Sunday. This module loads in demo mode only.
const weeks = [
  '0200312', '1320234', '2110043', '0002120', '2010411', '0200342', '0300124',
  '1202031', '0311103', '0024021', '0301140', '3031422', '0200201', '0102031',
  '4110103', '1002203', '0223112', '0400213', '2011034', '2302143', '3224104',
  '0121032', '2102321', '1102021', '0134002', '2001323', '0303214', '1242033',
]
const dateFormat = new Intl.DateTimeFormat('ru', {day: 'numeric', month: 'long', timeZone: 'UTC'})
const shortDate = new Intl.DateTimeFormat('ru', {day: 'numeric', month: 'numeric', timeZone: 'UTC'})
const month = new Intl.DateTimeFormat('ru', {month: 'short', timeZone: 'UTC'})
const firstDay = Date.UTC(2026, 7, 24)
const matchCount = n => n === 1 ? '1 матч' : n === 0 ? 'Нет матчей' : n + ' матча'
const colors = ['#2b2b30', '#753423', '#a84326', '#e35129', '#ff8853']

// Evil Charts calendar heatmap, adapted to fixed Monday weeks and four match levels.
const activity = [...weeks.join('')].map((n, i) => {
  const date = firstDay + i * 86400000
  const games = Number(n)
  const wins = Math.round(games * [0.6, 0.3, 0.8, 0.5, 0.2, 0.7, 0.4, 0.9, 0.15][i % 9])
  return {
    date, label: dateFormat.format(date), tick: shortDate.format(date),
    column: Math.floor(i / 7) + 1, row: i % 7 + 1, games, wins, losses: games - wins,
  }
})

function Activity() {
  const [selected, select] = useState(activity.length - 1)
  const current = activity[selected]
  function navigate(event, i) {
    const delta = {ArrowUp: -1, ArrowDown: 1, ArrowRight: 7, ArrowLeft: -7}[event.key]
    if (!delta) return
    event.preventDefault()
    const next = i + delta
    if (activity[next]) event.currentTarget.parentElement.children[next].focus()
  }
  return <div className="activity">
    <div className="row-head">
      <h3>Активность</h3>
      <span className="selected-date"><CalendarDays/>{current.label} · {matchCount(current.games)}</span>
    </div>
    <div className="months">
      {activity.filter(d => d.row === 1 && new Date(d.date).getUTCDate() <= 7 && d.column < weeks.length)
        .map(d => <span key={d.date} style={{gridColumn: d.column}}>{month.format(d.date).replace('.', '')}</span>)}
    </div>
    <div className="heatmap" role="group" aria-label="Матчи за 28 недель. Выберите день стрелками">
      {activity.map(({date, games, label, column, row}, i) =>
        <button key={date} style={{gridColumn: column, gridRow: row, backgroundColor: colors[games]}}
          tabIndex={i === selected ? 0 : -1} aria-label={label + ', ' + matchCount(games)}
          onClick={() => select(i)} onFocus={() => select(i)} onPointerEnter={e => {
            if (!e.currentTarget.parentElement.matches(':focus-within')) select(i)
          }} onKeyDown={e => navigate(e, i)}/>)}
    </div>
    <div className="heat-key">
      <span>24 авг 2026 – 7 мар 2027</span>
      Меньше {colors.map(color => <i key={color} style={{backgroundColor: color}}/>)} Больше
    </div>
  </div>
}

function MatchInfo({active, payload}) {
  if (!active || !payload?.length) return null
  const day = payload[0].payload
  return <div className="chart-info">{day.label}<br/>Побед {day.wins} · Поражений {day.losses}</div>
}

function Results({period}) {
  const data = activity.slice(-period)
  const total = data.reduce((n, day) => n + day.games, 0)
  const wins = data.reduce((n, day) => n + day.wins, 0)
  const reduced = useReducedMotion()
  return <motion.div initial={reduced ? false : {opacity: 0.6, y: 5}} animate={{opacity: 1, y: 0}}
    transition={{duration: 0.18}}>
    <dl className="scoreline">
      <div><dt>Матчи</dt><dd>{total}</dd></div>
      <div><dt>Победы</dt><dd>{wins}</dd></div>
      <div><dt>Поражения</dt><dd>{total - wins}</dd></div>
      <div><dt>Доля побед</dt><dd>{Math.round(wins / total * 100)}%</dd></div>
    </dl>
    <div className="bars">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} accessibilityLayer aria-label="Победы и поражения по дням" margin={{top: 6, right: 2, left: 0, bottom: 0}}>
          <CartesianGrid vertical={false} stroke="#343438" strokeDasharray="3 5"/>
          <XAxis dataKey="tick" tickLine={false} axisLine={false} tickMargin={9} minTickGap={32} tick={{fill: '#b7b6ba', fontSize: 12}}/>
          <YAxis width={20} tickLine={false} axisLine={false} allowDecimals={false} tick={{fill: '#b7b6ba', fontSize: 12}}/>
          <Tooltip content={<MatchInfo/>} cursor={{fill: '#ffffff0b'}} isAnimationActive={false}/>
          <Bar dataKey="wins" name="Победы" stackId="games" fill="#ff622e" maxBarSize={38} isAnimationActive={false}/>
          <Bar dataKey="losses" name="Поражения" stackId="games" fill="#76757b" maxBarSize={38} isAnimationActive={false}/>
        </BarChart>
      </ResponsiveContainer>
    </div>
  </motion.div>
}

export function Stats() {
  const [period, choose] = useState('30')
  return <>
    <Tabs.Root value={period} onValueChange={choose} className="stats">
      <div className="row-head">
        <div>
          <h2>Статистика игр</h2>
          <p>Демоданные · {period === '30' ? '6 февраля – 7 марта' : '1–7 марта'} 2027</p>
        </div>
        <Tabs.List className="switcher" aria-label="Период статистики">
          <Tabs.Trigger value="7">7 дней</Tabs.Trigger>
          <Tabs.Trigger value="30">30 дней</Tabs.Trigger>
        </Tabs.List>
      </div>
      {[7,30].map(period =>
        <Tabs.Content key={period} value={String(period)}><Results period={period}/></Tabs.Content>
      )}
    </Tabs.Root>
    <Activity/>
  </>
}
