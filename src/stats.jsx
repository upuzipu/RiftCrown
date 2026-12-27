import { motionOff, subscribeMotion } from './motion.js'
import { useMemo, useState, useSyncExternalStore } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { motion } from 'motion/react'
import { CalendarDays } from 'lucide-react'

// Illustrative match counts, Seven days per column. Only the demo uses these fixtures.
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
const day = 86400000
const rangeDate = new Intl.DateTimeFormat('ru', {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'})
function dateRange(first, last) {
  const from = new Date(first)
  const to = new Date(last)
  if (from.getUTCFullYear() !== to.getUTCFullYear()) return rangeDate.format(first) + ' – ' + rangeDate.format(last)
  const sameMonth = from.getUTCMonth() === to.getUTCMonth()
  const beginning = sameMonth ? from.getUTCDate() + '–' : dateFormat.format(first) + ' – '
  return beginning + dateFormat.format(last) + ' ' + to.getUTCFullYear()
}
const plural = new Intl.PluralRules('ru')
const matchCount = n => !n ? 'Нет матчей' : n + ' ' + ({one:'матч', few:'матча', many:'матчей'})[plural.select(n)]
const colors = [0, 29, 49, 73, 100].map(share => 'color-mix(in srgb, var(--swatch) ' + share + '%, #28282d)')
function seriesColor(index) {
  return ['var(--swatch)', 'color-mix(in srgb, var(--swatch) 48%, #404054)', 'var(--third-series, #ffd594)'][index]
    || 'hsl(' + (index * 137.508 % 360) + ' 64% 67%)'
}

function example(id) {
  const offset = [...id].reduce((n,c) => n + c.codePointAt(0), 0)
  const pattern = weeks.join('')
  return Array.from({length:196}, (_,i) => {
    const games = Number(pattern[(i+offset) % pattern.length])
    const wins = Math.round(games * [.2,.7,.5,.95,.1,.4,.6][(i+offset)%7])
    return {date: firstDay + i * day, games, wins}
  })
}

function combine(accounts, history, demo) {
  const start = demo ? firstDay : history.start
  const series = demo ? accounts.map(example) : history.series
  const days = Array.from({length:196}, (_,i) => {
    const date = start + i * day
    return {
      date, label: dateFormat.format(date), tick: shortDate.format(date),
      column: Math.floor(i / 7) + 1, row: i % 7 + 1, games: 0, wins: 0,
    }
  })
  series.forEach((matches, i) => {
    for (const {date, games, wins} of matches) {
      const row = days[(date - start) / day]
      if (!row) continue
      row.games += games
      row.wins += wins
      row['id' + i] = games
    }
  })
  return days
}

function Activity({activity}) {
  const [selected, select] = useState(activity.length - 1)
  const maxGames = Math.max(1, ...activity.map(row => row.games))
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
        <button key={date} style={{gridColumn: column, gridRow: row, backgroundColor: colors[Math.min(4, Math.ceil(4 * games / maxGames))]}}
          tabIndex={i === selected ? 0 : -1} aria-label={label + ', ' + matchCount(games)}
          onClick={() => select(i)} onFocus={() => select(i)} onPointerEnter={e => {
            if (!e.currentTarget.parentElement.matches(':focus-within')) select(i)
          }} onKeyDown={e => navigate(e, i)}/>)}
    </div>
    <div className="heat-key">
      <span>{rangeDate.format(activity[0].date)} – {rangeDate.format(activity.at(-1).date)}</span>
      Меньше {colors.map(color => <i key={color} style={{backgroundColor: color}}/>)} Больше
    </div>
  </div>
}

function MatchInfo({active, payload}) {
  if (!active || !payload?.length) return null
  const day = payload[0].payload
  return <div className="chart-info">{day.label}<br/>Побед {day.wins} · Поражений {day.games - day.wins}
    {payload.filter(item => item.value).map(item =>
      <div key={item.dataKey}><i style={{'--series':item.color}}/>{item.name} · {matchCount(item.value)}</div>
    )}
  </div>
}

function Results({period, accounts, activity}) {
  const data = activity.slice(-period)
  const total = data.reduce((n, day) => n + day.games, 0)
  const wins = data.reduce((n, day) => n + day.wins, 0)
  const reduced = useSyncExternalStore(subscribeMotion, motionOff)
  return <motion.div initial={reduced ? false : {opacity: 0.6, y: 5}} animate={{opacity: 1, y: 0}}
    transition={{duration: 0.18}}>
    <dl className="scoreline">
      <div><dt>Матчи</dt><dd>{total}</dd></div>
      <div><dt>Победы</dt><dd>{wins}</dd></div>
      <div><dt>Поражения</dt><dd>{total - wins}</dd></div>
      <div><dt>Доля побед</dt><dd>{total ? Math.round(wins / total * 100) + '%' : '—'}</dd></div>
    </dl>
    <div className="bars">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} accessibilityLayer aria-label="Матчи по аккаунтам и дням" margin={{top: 6, right: 2, left: 0, bottom: 0}}>
          <CartesianGrid vertical={false} stroke="#343438" strokeDasharray="3 5"/>
          <XAxis dataKey="tick" tickLine={false} axisLine={false} tickMargin={9} minTickGap={32} tick={{fill: '#b7b6ba', fontSize: 12}}/>
          <YAxis width={20} tickLine={false} axisLine={false} allowDecimals={false} tick={{fill: '#b7b6ba', fontSize: 12}}/>
          <Tooltip content={<MatchInfo/>} cursor={{fill: '#ffffff0b'}} isAnimationActive={false}/>
          {accounts.map((id,i) => <Bar key={id} dataKey={'id' + i} name={id} stackId="games"
            fill={seriesColor(i)} maxBarSize={38} isAnimationActive={false}/>)}
        </BarChart>
      </ResponsiveContainer>
    </div>
    <div className="legend" aria-label="Матчи по аккаунтам">
      {accounts.map((id,i) => <span key={id}>
        <i style={{'--series':seriesColor(i)}}/>{id} · {data.reduce((n,row) => n + (row['id' + i] || 0), 0)}
      </span>)}
    </div>
  </motion.div>
}

export function Stats({accounts, history, demo}) {
  const activity = useMemo(() => combine(accounts, history, demo), [accounts, history, demo])
  const [period, choose] = useState('30')
  return <>
    <Tabs.Root value={period} onValueChange={choose} className="stats">
      <div className="row-head">
        <div>
          <h2>Статистика игр</h2>
          <p>{demo ? 'Демоданные' : history.more || history.skipped || history.missing.length ? 'Неполные данные' : 'Все аккаунты'} · {dateRange(activity.at(-period).date, activity.at(-1).date)}</p>
        </div>
        <Tabs.List className="switcher" aria-label="Период статистики">
          <Tabs.Trigger value="7">7 дней</Tabs.Trigger>
          <Tabs.Trigger value="30">30 дней</Tabs.Trigger>
        </Tabs.List>
      </div>
      {[7,30].map(period =>
        <Tabs.Content key={period} value={String(period)}><Results period={period} activity={activity} accounts={accounts}/></Tabs.Content>
      )}
    </Tabs.Root>
    <Activity activity={activity}/>
  </>
}
