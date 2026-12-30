import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { CalendarDays } from 'lucide-react'
import { eventDates, events } from './catalog-events.js'
import { demoSchedule } from './schedule.js'
import { Emblem } from './event-emblem.jsx'
import { localStart } from './local-time.js'
import { setupMotion } from './motion.js'

function Blueprint() {
  return <>
    <path d="M-120 0H120M0 -120V120M-120 69 120-69M-120-69 120 69" opacity=".3"/>
    <g className="gear">
      <circle r="87" strokeDasharray=".6 3.2" strokeWidth="3"/>
      <circle r="94" strokeDasharray="37 12.22" strokeWidth=".8"/>
      <circle r="108" opacity=".3"/>
      {Array.from({ length: 6 }, (_, i) =>
        <g key={i} transform={'rotate(' + i * 60 + ')'}>
          <path d="M-41 -72H41L46 -65H-46Z" fill="currentColor" fillOpacity=".08"/>
          <path d="M-15 -94H15M0 -102V-86" strokeWidth="1.5"/>
          <circle cy="-108" r="2" fill="currentColor"/>
        </g>)}
    </g>
  </>
}

function Wings() {
  return <>
    <circle r="82" fill="#130f0d"/>
    <circle r="95" strokeDasharray="1 3" strokeWidth="2"/>
    {[-1, 1].map(side => <g key={side} transform={'scale(' + side + ' 1)'}>
      <g className="wing">
        {Array.from({length: 16}, (_, i) =>
          <path key={i} transform={'translate(0 ' + i * 6 + ')'} d="M30 -13 112 -88 82 -40Z"
            fill="currentColor" fillOpacity={i % 5 === 0 ? 0.6 : 0} strokeWidth=".28"/>)}
      </g>
    </g>)}
    <path d="M0 -96V96" opacity=".4"/>
  </>
}

function Eclipse() {
  return <>
    <g className="space-fold">
      {Array.from({length: 28}, (_, i) =>
        <ellipse key={i} rx="111" ry="62" transform={'rotate(' + (i * 3 - 64) + ')'} opacity={0.24 + i * 0.02}/>)}
    </g>
    <circle r="55" fill="#110e1c"/>
    <g className="orbit">
      {[62, 82, 105].map((r, i) => <g key={r} transform={'rotate(' + i * 130 + ')'}>
        <circle r={r} strokeDasharray="1 3" opacity=".6"/>
        <path transform={'translate(0 ' + r + ')'} d="M0 -7 4 0 0 7 -4 0Z" fill="currentColor"/>
      </g>)}
    </g>
  </>
}

const art = { hextech: Blueprint, nexus: Wings, void: Eclipse }
const dayLabel = new Intl.DateTimeFormat('ru-RU', {day:'numeric', month:'long', timeZone:'UTC'})

function Landing({ event }) {
  useEffect(() => {
    if (location.hash !== '#schedule') return
    // Let the browser finish restoring its scroll position on a reload.
    const reveal = () => requestAnimationFrame(() => {
      document.getElementById('schedule').scrollIntoView({ behavior: 'instant' })
    })
    if (document.readyState === 'complete') reveal()
    else window.addEventListener('pageshow', reveal, { once: true })
  }, [])
  const Drawing = art[event.id]
  const [title, subtitle] = event.name.split(' ')
  return <>
    <article className="event-hero">
      <div className="event-intro">
        <p className="eyebrow"><span aria-hidden="true"/>League of Legends</p>
        <h1>{title} <em>{subtitle}</em></h1>
        <p className="event-date">{eventDates(event)}<i/>{event.format}</p>
        <p className="description">{event.description}</p>
        <a className="cta" href="#schedule"><CalendarDays aria-hidden="true"/>Расписание</a>
        <p className="demo-label">Демоанонс · Регистрация закрыта</p>
      </div>
      <div className="event-visual" aria-hidden="true">
        <svg className="event-pattern" viewBox="-120 -120 240 240"><Drawing/></svg>
        <Emblem id={event.id}/>
      </div>
    </article>
    <div className="event-schedule" id="schedule">
      <div className="row-head">
        <h2>Расписание</h2>
        <p>Примерные даты и время</p>
      </div>
      <div className="event-days">
        {demoSchedule[event.id].map((rounds, index) => {
          const day = index ? event.end : event.start
          return <div key={day}>
            <h3><time dateTime={day}>{dayLabel.format(new Date(day))}</time></h3>
            <ol>
              {rounds.map(([time, stage]) => <li key={time}>
                <time dateTime={day + 'T' + time + ':00+03:00'}>{localStart(day, time)}</time>
                {stage}
              </li>)}
            </ol>
          </div>
        })}
      </div>
    </div>
  </>
}

setupMotion()
const root = document.getElementById('announcement')
const event = events.find(item => item.id === root.dataset.event)
createRoot(root).render(<Landing event={event}/>)
