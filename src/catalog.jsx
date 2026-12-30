import { useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motionOff, setupMotion, subscribeMotion } from './motion.js'
import { catalogEvents } from './catalog-events.js'
import { Emblem } from './event-emblem.jsx'
import { playArt } from './play-art.js'
import { setupHub, tilt } from './hub.jsx'

gsap.registerPlugin(ScrollTrigger)

const eventUrl = event => import.meta.env.BASE_URL + 'tournaments/' + event.slug + '/'

function animateRoute(list) {
  const timeline = gsap.timeline({
    scrollTrigger: { trigger: list, start: 'top 72%', end: 'clamp(bottom 72%)', scrub: true },
  })
  Array.from(list.children).forEach((row, i) => {
    timeline.fromTo(row.querySelector('.route-progress'),
      { clipPath: 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'none' }, i)
    timeline.from(row.querySelector('a'),
      { y: 14, opacity: 0.78, duration: 0.48, ease: 'power1.out' }, i)
  })
  return timeline
}

function RouteSegment() {
  // Extend the tangent past both edges so the whole stroke meets its mirrored neighbour.
  const bend = 'M225 -19 L200 0 C150 38 100 59 100 120 S150 202 200 240 L225 259'
  return <div className="event-path" aria-hidden="true">
    <svg viewBox="0 0 400 240" preserveAspectRatio="none">
      <path d={bend} className="route-bed"/>
      <path d={bend} className="route-progress"/>
      <path d={bend} className="route-centre"/>
      <path d="M100 120 H62 L32 150 H0" className="route-link"/>
    </svg>
    <span className="route-stop"/>
  </div>
}

function Announcement({ event }) {
  const [days, ...month] = event.dates.split(' ')
  const dateId = 'dates-' + event.id
  return <li className="announcement" data-event={event.id}>
    <RouteSegment/>
    <time id={dateId} dateTime={event.start}><b>{days}</b> {month.join(' ')}</time>
    <a href={eventUrl(event)} aria-describedby={dateId}>
      <h3>{event.name}</h3>
      <span>{event.format}</span>
      <Emblem id={event.id}/>
      <span className="about-event">О турнире</span>
    </a>
  </li>
}

function Upcoming({ events }) {
  const list = useRef(null)
  useLayoutEffect(() => {
    let timeline
    function syncMotion() {
      timeline?.revert()
      if (!motionOff()) timeline = animateRoute(list.current)
    }
    syncMotion()
    const unsubscribe = subscribeMotion(syncMotion)
    return () => {
      unsubscribe()
      timeline?.revert()
    }
  }, [events])
  return <div className="upcoming">
    <div className="row-head">
      <h2 id="upcoming-title">Следующие турниры</h2>
      <p>Демоанонсы. Даты примерные, регистрация закрыта.</p>
    </div>
    <ol className="announcements" aria-labelledby="upcoming-title" ref={list}>
      {events.map(event => <Announcement key={event.id} event={event}/>)}
    </ol>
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
  {later.length > 0 && <Upcoming events={later}/>}
</>)
