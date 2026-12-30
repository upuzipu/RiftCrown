import { motionOff, setupMotion, subscribeMotion } from './motion.js'
import { useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import * as Tabs from '@radix-ui/react-tabs'
import { CalendarDays, Clock3, Plus, UsersRound, Swords, Trophy } from 'lucide-react'
import { motion } from 'motion/react'
import { days } from './schedule.js'
import { catalogEvents } from './catalog-events.js'
import { playArt } from './play-art.js'
import { Help, setupHub, tilt } from './hub.jsx'

const icons = [UsersRound, Swords, Swords, Trophy]
const dates = ['13 марта', '14 марта']

const emblems = {
  hextech: <>
    <path d="M60 4 108 32 108 88 60 116 12 88 12 32Z" fill="#15242c"/>
    <path d="M60 4 108 32 93 41 60 21 27 41 12 32Z M60 116 12 88 27 79 60 99 93 79 108 88Z" fill="#67dfdf"/>
    <path d="M12 32 27 41 27 79 12 88Z M93 41 108 32 108 88 93 79Z" fill="#287c93"/>
    <path d="M60 21 84 54 60 99 36 54Z" fill="#67dfdf"/>
    <path d="M60 21 60 61 36 54Z" fill="#edfffa"/>
    <path d="M60 61 84 54 60 99Z" fill="#155674"/>
  </>,
  nexus: <>
    <path d="M60 11 84 46 60 107 36 46Z" fill="#70361e"/>
    <path d="M60 11 84 46 60 58 36 46Z" fill="#ffd6a8"/>
    <path d="M60 11 60 58 84 46Z" fill="#e68643"/>
    <path d="M60 107 3 19 39 36Z M60 107 117 19 81 36Z" fill="#ffb267"/>
    <path d="M3 19 46 77 19 61Z M117 19 74 77 101 61Z M60 107 16 77 32 78Z M60 107 104 77 88 78Z" fill="#b14e28"/>
  </>,
  void: <>
    <path d="M58 6 16 72 46 113 4 64Z M62 114 104 48 74 7 116 56Z" fill="#7752e2"/>
    <path d="M58 6 16 72 22 42Z M62 114 104 48 98 78Z" fill="#eedfff"/>
    <path d="M22 68 78 19 60 52 98 52 42 101 60 68Z" fill="#bb98ff"/>
    <path d="M22 68 60 52 78 19Z M98 52 60 68 42 101Z" fill="#6143b5"/>
  </>,
}

function Emblem({ id }) {
  return <svg className="event-emblem" viewBox="0 0 120 120" aria-hidden="true">
    {emblems[id]}
  </svg>
}

function Announcement({ event }) {
  const [open, setOpen] = useState(false)
  return <article className="announcement">
    <h3>
      <button type="button" aria-expanded={open} aria-controls={event.id} onClick={() => setOpen(!open)}>
        <time dateTime={event.start}>{event.dates}</time>
        <strong>{event.name}</strong>
        <span>{event.format}</span>
        <Emblem id={event.id}/>
        <Plus aria-hidden="true"/>
      </button>
    </h3>
    <p id={event.id} hidden={!open}>{event.description}</p>
  </article>
}

function Upcoming({ events }) {
  if (!events.length) return null
  return <div className="upcoming">
    <div className="row-head">
      <h2>Следующие турниры</h2>
      <p>Демоанонсы. Даты примерные, регистрация закрыта.</p>
    </div>
    <div className="announcements">
      {events.map(event => <Announcement key={event.id} event={event}/>)}
    </div>
  </div>
}

function Preview({ event }) {
  if (!event) return <h1 className="empty-catalog">Пока нет предстоящих турниров</h1>
  return <article className="featured preview-event">
    <div className="event-copy">
      <p className="eyebrow"><span aria-hidden="true"/>Демоанонс · {event.ongoing ? 'Идёт сейчас' : 'Ближайший турнир'}</p>
      <h1>{event.name}</h1>
      <p className="format">{event.dates}<i/>{event.format}</p>
      <p>{event.description}</p>
      <p className="entry-status">Даты примерные. Регистрация закрыта.</p>
    </div>
    <div className="event-art print"><Emblem id={event.id}/></div>
  </article>
}

function Program() {
  const [day, select] = useState('0')
  const reduced = useSyncExternalStore(subscribeMotion, motionOff)
  return <>
    <Tabs.Root value={day} onValueChange={select} className="program">
      <div className="row-head">
        <h2>Программа Rift Crown</h2>
        <span className="timezone"><Clock3/>МСК</span>
        <Tabs.List aria-label="День турнира" className="switcher">
          {dates.map((date, index) =>
            <Tabs.Trigger key={date} value={String(index)}>{date}</Tabs.Trigger>
          )}
        </Tabs.List>
      </div>
      {days.map((events, index) =>
        <Tabs.Content key={index} value={String(index)}>
          <motion.ol className="timeline" initial={reduced ? false : { x: index ? 20 : -20, opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.24, ease: 'easeOut' }}
            drag={reduced ? false : 'x'} dragConstraints={{left: 0, right: 0}} dragElastic={0.12}
            onDragEnd={(_, {offset}) => {
              if (Math.abs(offset.x) > 45) select(offset.x < 0 ? '1' : '0')
            }}>
            {events.map(([time, name, teams, format], i) => {
              const Icon = i === 3 && !index ? Swords : icons[i]
              return <li key={time}>
                <time dateTime={'2027-03-' + (13 + index) + 'T' + time + ':00+03:00'}>{time}</time>
                <h3>{name}</h3>
                <p><Icon/>{teams} · {format}</p>
              </li>
            })}
          </motion.ol>
        </Tabs.Content>
      )}
    </Tabs.Root>
    <Help/>
  </>
}

const [featured, ...later] = catalogEvents()
const showCrown = featured?.id === 'rift-crown'
if (showCrown) {
  if (featured.ongoing) document.querySelector('.featured .eyebrow').lastChild.textContent = 'Идёт сейчас · League of Legends'
  setupHub()
  playArt()
  tilt(document.querySelector('.event-art'))
  if (import.meta.env.MODE === 'pages') {
    document.querySelector('.entry-status').textContent = 'Демо · Заявка останется в браузере'
  }
  const symbol = document.createElement('span')
  document.querySelector('.actions [href$="#schedule"]').prepend(symbol)
  createRoot(symbol).render(<CalendarDays/>)
} else {
  document.querySelector('.featured').remove()
  setupMotion()
}
createRoot(document.querySelector('#program')).render(<>
  {!showCrown && <Preview event={featured}/>}
  <Upcoming events={later}/>
  {showCrown && <Program/>}
</>)
