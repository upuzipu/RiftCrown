import { createRoot } from 'react-dom/client'
import { setupMotion } from './motion.js'
import { catalogEvents } from './catalog-events.js'
import { Emblem } from './event-emblem.jsx'
import { playArt } from './play-art.js'
import { setupHub, tilt } from './hub.jsx'

const eventUrl = event => import.meta.env.BASE_URL + 'tournaments/' + event.slug + '/'

function Announcement({ event }) {
  return <article className="announcement">
    <a href={eventUrl(event)}>
      <time dateTime={event.start}>{event.dates}</time>
      <h3>{event.name}</h3>
      <span>{event.format}</span>
      <Emblem id={event.id}/>
      <span className="about-event">О турнире</span>
    </a>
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
  return <a className="featured preview-event" href={eventUrl(event)}>
    <div className="event-copy">
      <p className="eyebrow"><span aria-hidden="true"/>Демоанонс · {event.ongoing ? 'Идёт сейчас' : 'Ближайший турнир'}</p>
      <h1>{event.name}</h1>
      <p className="format">{event.dates}<i/>{event.format}</p>
      <p>{event.description}</p>
      <p className="entry-status">Даты примерные. Регистрация закрыта.</p>
      <span className="about-event">О турнире</span>
    </div>
    <div className="event-art print"><Emblem id={event.id}/></div>
  </a>
}

const [featured, ...later] = catalogEvents()
const showCrown = featured?.id === 'rift-crown'
if (showCrown) {
  if (featured.ongoing) document.querySelector('.featured .eyebrow').lastChild.textContent = 'Идёт сейчас · League of Legends'
  setupHub()
  playArt()
  tilt(document.querySelector('.event-art'))
  if (import.meta.env.MODE === 'pages') {
    document.querySelector('.entry-status').textContent = 'Демо · Регистрация останется в браузере'
  }
} else {
  document.querySelector('.featured').remove()
  setupMotion()
}
createRoot(document.querySelector('#catalog')).render(<>
  {!showCrown && <Preview event={featured}/>}
  <Upcoming events={later}/>
</>)
