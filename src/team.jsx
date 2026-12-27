import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Check, ChevronLeft, ChevronRight, CircleAlert, Clock3, Search, Swords, Trophy } from 'lucide-react'
import {
  addDays, bookings, cancel, canCancel, captain, commonHours, home, hours, isSearching, longDay, memberHours, readiness,
  setSearching, shortDay, slot, teamById, teamOf, timeRange, toggleHours, tournamentStart, weekday,
} from './scrims.js'
import { update } from './scrims-store.js'
import { DemoBar, Emblem, useScrims } from './scrims-ui.jsx'
import './bell.js'

const names = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const monthName = new Intl.DateTimeFormat('ru', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const shift = (month, count) => {
  const date = new Date(month + '-01')
  date.setUTCMonth(date.getUTCMonth() + count)
  return date.toISOString().slice(0, 7)
}

function Calendar() {
  const { state, viewer, now } = useScrims()
  const today = now.slice(0, 10)
  const last = addDays(tournamentStart, -1)
  const [picked, setDay] = useState(today)
  const [month, setMonth] = useState(() => today > tournamentStart ? tournamentStart.slice(0, 7) : today.slice(0, 7))
  const day = picked < today ? today : picked
  const mine = memberHours(state, viewer, now)
  const { common } = readiness(state, now)
  const others = commonHours(state, now, viewer)
  const locked = bookings(state, now).filter(item => [item.from, item.to].includes(home.id)).flatMap(item => item.slots)
  const first = month + '-01'
  const lead = (weekday(first) + 6) % 7
  const count = new Date(Date.parse(shift(month, 1) + '-01') - 1).getUTCDate()
  const chosen = hours.map(hour => slot(day, hour)).filter(item => mine.includes(item))

  function repeat() {
    const target = hours.map(hour => slot(day, hour)).filter(item => item > now)
    update(value => {
      let next = value
      for (let date = addDays(day, 7); date < tournamentStart; date = addDays(date, 7)) {
        const list = target.map(item => date + item.slice(10))
        next = toggleHours(next, viewer, list, false, now)
        next = toggleHours(next, viewer, list.filter((_, index) => mine.includes(target[index])), true, now)
      }
      return next
    })
  }

  return <section className="availability" aria-labelledby="calendar-title">
    <div className="row-head">
      <h2 id="calendar-title">Моё свободное время</h2>
      <span className="timezone"><Clock3/>МСК</span>
    </div>
    <div className="calendar-layout">
      <div>
        <div className="month-head">
          <button type="button" aria-label="Предыдущий месяц" disabled={month <= today.slice(0, 7)} onClick={() => setMonth(shift(month, -1))}><ChevronLeft/></button>
          <h3 aria-live="polite">{monthName.format(new Date(first))}</h3>
          <button type="button" aria-label="Следующий месяц" disabled={month >= tournamentStart.slice(0, 7)} onClick={() => setMonth(shift(month, 1))}><ChevronRight/></button>
        </div>
        <div className="month" role="group" aria-label="Дни месяца">
          {names.map(name => <span key={name} aria-hidden="true">{name}</span>)}
          {Array.from({ length: count }, (_, index) => {
            const date = addDays(first, index)
            const start = date === tournamentStart
            const total = mine.filter(item => item.startsWith(date)).length
            const shared = common.some(item => item.startsWith(date))
            return <button type="button" key={date} style={index ? undefined : { gridColumnStart: lead + 1 }}
              className={start ? 'start' : undefined} disabled={date < today || date > last}
              aria-pressed={date === day && !start} aria-current={date === today ? 'date' : undefined}
              aria-label={longDay(date) + (start ? ', старт турнира' : total ? ', свободных часов: ' + total : '') + (shared ? ', есть общее время команды' : '')}
              onClick={() => setDay(date)}>
              <b>{index + 1}</b>
              {start ? <small><Trophy/><span>Старт</span></small> : total > 0 && <small className={shared ? 'shared' : ''}>{total} ч</small>}
            </button>
          })}
        </div>
        <p className="month-key"><span><i/>Есть общее время команды</span></p>
      </div>
      {today < tournamentStart ? <div className="day-hours">
        <h3>{longDay(day)}</h3>
        <p className="month-key"><span>Отметьте часы, когда готовы играть.</span><span><i/>Свободны остальные участники</span></p>
        <div className="hours" role="group" aria-label={'Свободные часы, ' + longDay(day)}>
          {hours.map(hour => {
            const item = slot(day, hour)
            const busy = locked.includes(item)
            return <button type="button" key={hour} disabled={item <= now || busy} aria-pressed={mine.includes(item)}
              className={others.includes(item) && !busy ? 'shared' : undefined}
              aria-label={hour + ':00' + (busy ? ', назначен скрим' : others.includes(item) ? ', остальные свободны' : '')}
              onClick={() => update(value => toggleHours(value, viewer, [item], !mine.includes(item), now))}>
              {hour}:00{busy ? <small>скрим</small> : mine.includes(item) && <Check/>}
            </button>
          })}
        </div>
        <button type="button" className="text-link" disabled={!chosen.length || addDays(day, 7) > last} onClick={repeat}>
          Повторять каждую неделю до турнира
        </button>
      </div> : <p>Турнир начался. Время для скримов больше не выбирается.</p>}
    </div>
  </section>
}

function Team() {
  const { state, viewer, now } = useScrims()
  const { missing, common, ready } = readiness(state, now)
  const searching = isSearching(state, now)
  const isCaptain = viewer === captain
  const upcoming = bookings(state, now).filter(item => [item.from, item.to].includes(home.id)).sort((a, b) => a.slots[0].localeCompare(b.slots[0]))
  const reason = missing.length
    ? 'Календарь не заполнен: ' + missing.map(item => item.riotId.split('#')[0]).join(', ') + '.'
    : common.length ? '' : 'У состава нет общего свободного времени.'
  if (teamOf(viewer) !== home) return <>
    <DemoBar/>
    <p>В демо календарь есть только у команды «{home.name}». Выберите её участника в списке «Смотреть как».</p>
  </>
  return <>
    <DemoBar/>
    <div className="team-top">
      <div className="team-title"><Emblem team={home}/><h2>{home.name}</h2></div>
      <div className="search-action">
        {isCaptain && (searching
          ? <button type="button" className="outline-action" onClick={() => update(value => setSearching(value, viewer, false, now))}>Остановить поиск</button>
          : <button type="button" className="cta" disabled={!ready} aria-describedby="search-note"
            onClick={() => update(value => setSearching(value, viewer, true, now))}><Search/>Искать скримы</button>)}
        <p id="search-note" role="status">
          {searching ? <>Команда ищет скримы. <a className="text-link" href={import.meta.env.BASE_URL + 'tournaments/rift-crown/scrims/'}>Открыть список</a></>
            : reason || (isCaptain ? 'Все заполнили календарь. Можно искать соперника.' : 'Все заполнили календарь. Поиск запускает капитан.')}
        </p>
      </div>
    </div>
    <ul className="roster" aria-label="Состав команды">
      {home.players.map((item, index) => {
        const filled = !missing.includes(item)
        return <li key={item.id} data-me={item.id === viewer || undefined}>
          <strong>{item.riotId.split('#')[0]}</strong>
          <span>{item.role}{index ? '' : ' · капитан'}</span>
          <p data-filled={filled}>{filled ? <Check/> : <CircleAlert/>}{filled ? 'Время указано' : 'Нет времени'}</p>
        </li>
      })}
    </ul>
    {upcoming.length > 0 && <section className="upcoming" aria-labelledby="upcoming-title">
      <h2 id="upcoming-title">Назначенные скримы</h2>
      <ul>{upcoming.map(item => <li key={item.id}>
        <Swords/><strong>{teamById(item.from === home.id ? item.to : item.from).name}</strong>
        <span>{shortDay(item.slots[0])}, {timeRange(item.slots)} МСК</span>
        {canCancel(viewer, item, now) && <button type="button" className="text-link" onClick={() => update(value => cancel(value, viewer, item.id, now))}>Отменить</button>}
      </li>)}</ul>
    </section>}
    <Calendar key={viewer}/>
  </>
}

createRoot(document.querySelector('#team')).render(<Team/>)
