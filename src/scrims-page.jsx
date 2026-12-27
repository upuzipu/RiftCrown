import { Fragment, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CalendarX2, Clock3, Swords } from 'lucide-react'
import { addDays, book, cancel, captain, home, isSearching, listing, teamById, tournamentStart } from './scrims.js'
import { DemoBar, Emblem, TeamCard, longDay, timeRange, update, useScrims } from './scrims-ui.jsx'

const clock = new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow' })

function Row({ row, canAct, onOpen, onBook }) {
  const list = row.teams.map(teamById)
  return <li className={row.booked ? 'scrim booked' : 'scrim'}>
    <div className="sides">
      {list.map((team, index) => <Fragment key={team.id}>
        {index > 0 && <span className="versus">против</span>}
        <button type="button" className="team-button" aria-haspopup="dialog" onClick={() => onOpen(team)}>
          <Emblem team={team}/>{team.name}
        </button>
      </Fragment>)}
    </div>
    <time dateTime={row.slots[0] + ':00+03:00'}>{timeRange(row.slots)}</time>
    <div className="row-action">
      {row.booked ? <>
        <span className="badge"><Swords/>Скрим назначен</span>
        {row.own && canAct && <button type="button" className="text-link"
          onClick={() => update(value => cancel(value, row.teams[1], row.slots[0]))}>Отменить</button>}
      </> : row.teams[0] === home.id ? <span className="quiet">Ваша команда</span>
        : row.shared.length > 0 && canAct
          ? <button type="button" className="outline-action" onClick={() => onBook(row)}
            aria-label={'Забронировать ' + list[0].name + ', ' + timeRange(row.shared)}>Забронировать {timeRange(row.shared)}</button>
          : <span className="quiet">Свободна</span>}
    </div>
  </li>
}

function Scrims() {
  const { state, now } = useScrims()
  const [weeks, setWeeks] = useState(1)
  const [team, setTeam] = useState(null)
  const [note, setNote] = useState('')
  const today = now.slice(0, 10)
  const end = addDays(today, weeks * 7)
  const all = listing(state, now)
  const rows = all.filter(row => row.slots[0] < end)
  const searching = isSearching(state, now)
  const canAct = state.viewer === captain && searching
  const days = Map.groupBy(rows, row => row.slots[0].slice(0, 10))
  if (rows.length && !days.has(today)) days.set(today, [])

  function reserve(row) {
    let error
    update(value => {
      const result = book(value, row.teams[0], row.shared, now)
      error = result.error
      return result.state
    })
    setNote(error || 'Скрим с командой «' + teamById(row.teams[0]).name + '» назначен: ' + longDay(row.slots[0].slice(0, 10)) + ', ' + timeRange(row.shared) + ' МСК.')
  }

  return <>
    <DemoBar/>
    <div className="list-head">
      <p>{canAct ? 'Бронь действует сразу, подтверждение соперника не нужно.'
        : searching ? 'Бронировать скримы может капитан.'
          : <>Чтобы бронировать скримы, капитан включает поиск на <a href={import.meta.env.BASE_URL + 'tournaments/rift-crown/team/'}>странице команды</a>.</>}</p>
      <span className="timezone"><Clock3/>МСК</span>
    </div>
    <p className="scrim-note" role="status">{note}</p>
    {!rows.length && <div className="empty"><CalendarX2/><h2>Сейчас никто не ищет скрим</h2><p>Команды появятся здесь, когда капитаны включат поиск.</p></div>}
    {[...days].sort(([a], [b]) => a.localeCompare(b)).map(([day, items]) => {
      const starts = Map.groupBy(items, row => row.slots[0].slice(11))
      const running = items.filter(row => row.slots[0] <= now).length
      return <section className="scrim-day" key={day} aria-labelledby={'day-' + day}>
        <h2 id={'day-' + day}>{day === today ? 'Сегодня, ' : day === addDays(today, 1) ? 'Завтра, ' : ''}{longDay(day)}</h2>
        {day === today && !running && <p className="now-line">Сейчас {clock.format(new Date())}</p>}
        {day === today && !items.length && <p className="quiet">На сегодня скримов больше нет.</p>}
        {[...starts].map(([hour, list]) => <Fragment key={hour}>
          <h3>{hour}:00</h3>
          <ul>{list.map(row => <Row key={row.teams.join() + row.slots[0]} row={row} canAct={canAct || (state.viewer === captain && row.own)} onOpen={setTeam} onBook={reserve}/>)}</ul>
          {day === today && running > 0 && slotIsLast(starts, hour, now) && <p className="now-line">Сейчас {clock.format(new Date())}</p>}
        </Fragment>)}
      </section>
    })}
    {all.length > rows.length && end < tournamentStart &&
      <button type="button" className="outline-action more" onClick={() => setWeeks(weeks + 1)}>Показать ещё неделю</button>}
    <TeamCard team={team} onClose={() => setTeam(null)}/>
  </>
}

// The current time sits after the last scrim that has already begun.
function slotIsLast(starts, hour, now) {
  return hour === [...starts.keys()].filter(item => item <= now.slice(11)).at(-1)
}

createRoot(document.querySelector('#scrims')).render(<Scrims/>)
