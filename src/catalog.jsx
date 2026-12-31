import { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowUpRight, Mail, Plus, RotateCcw } from 'lucide-react'
import { setupMotion } from './motion.js'
import { catalogEvents } from './catalog-events.js'
import { playArt } from './play-art.js'
import { Artwork, Track, useTrack } from './catalog-track.jsx'

const events = catalogEvents()
const base = import.meta.env.BASE_URL
const demo = import.meta.env.MODE === 'pages'

const barcode = <svg viewBox="0 0 174 32" className="barcode" preserveAspectRatio="none" aria-hidden="true">
  {Array.from({ length: 60 }, (_, i) =>
    <rect key={i} x={i * 2.9} width={[1, 1.8, .7, 2.4, .8, 1.2, 2.6, .6][(i * i + 3 * i + Math.floor(i / 7)) % 8]} height="32"/>)}
</svg>

function Heading() {
  return <div className="catalog-head">
    <h1>Турниры <span>{events[0]?.start.slice(0, 4)}</span></h1>
    <div data-motion=""/>
    <a href={base + 'organize/'} aria-label="Написать нам" title="Написать нам">
      <Mail aria-hidden="true"/><span>Написать нам</span>
    </a>
  </div>
}

function Ticket({ event, index, active, flipped, choose, flip }) {
  const [days, month] = event.date.split(' ')
  const [first, ...rest] = event.name.split(' ')
  const href = base + 'tournaments/' + event.slug + '/'
  const label = event.ongoing ? 'Идёт сейчас' : 'Ближайший турнир'
  const controls = back => <div className="ticket-actions">
    <a className="open-event" href={href} aria-label={'О турнире ' + event.name}>
      О турнире <ArrowUpRight aria-hidden="true"/>
    </a>
    {back && event.registration && <a className="register" href={href + 'register/'}>Регистрация</a>}
    <button className="turn" aria-label={'Перевернуть билет ' + event.name} aria-pressed={back} onClick={flip}>
      <RotateCcw aria-hidden="true"/><span>{back ? 'Обратно' : 'Перевернуть'}</span>
    </button>
  </div>
  return <article className={'coupon' + (active ? ' opened' : '') + (flipped ? ' flipped' : '')}
    data-event={event.id} style={{ '--ticket': event.color }} aria-label={event.name}>
    <button className="fold" inert={active} onClick={choose} aria-label={'Раскрыть билет ' + event.name + ', ' + event.dates}>
      <Artwork event={event}/>
      <strong>{event.name}</strong><span>{event.date}</span><Plus aria-hidden="true"/>
    </button>
    <div className="leaf" inert={!active}>
      <div className="ticket-turn">
        <div className="face obverse" inert={flipped}>
          <div className="tear">
            <div className="issue">
              <div className="eyebrow"><span aria-hidden="true"/>{event.registration ? label : 'Демоанонс'}</div>
              <h2>{event.id === 'rift-crown' ? <>Rif<span className="kern-t">t</span></> : first} <br/>{rest.join(' ')}</h2>
              <p>{event.format}<i aria-hidden="true"/>{event.stat}</p>
            </div>
            {controls(false)}
          </div>
          <div className="date-end">
            <time dateTime={event.start} aria-label={event.dates}><b>{days}</b>{month}</time>
            {event.registration && <a className="register" href={href + 'register/'}>
              {demo && <span>Демо</span>}<u>Регистрация</u>
            </a>}
            {barcode}
            <small aria-hidden="true">CTL–{event.start.slice(2, 4)} / {String(index + 1).padStart(2, '0')}</small>
          </div>
        </div>
        <div className="face verso" inert={!flipped}>
          <div className="issue">
            <div className="eyebrow"><span aria-hidden="true"/>{event.name} · {event.date}</div>
            <h2>Условия участия</h2>
            <p>{event.description}</p>
            <strong>{event.registration
              ? demo ? 'RU · В демо заявка хранится в браузере.' : 'Сервер RU. Нужны Discord и Riot ID.'
              : 'Даты предварительные. Регистрация закрыта.'}</strong>
          </div>
          {controls(true)}
        </div>
      </div>
    </div>
  </article>
}

function Catalog() {
  const view = useRef(null)
  const [back, setBack] = useState(false)
  const focusTurn = useRef(false)
  const [active, go] = useTrack(view, events.length, () => {
    focusTurn.current = !!document.activeElement?.closest('.coupon')
    setBack(false)
  })
  const event = events[active]
  function flip() {
    focusTurn.current = !!document.activeElement?.closest('.coupon')
    setBack(value => !value)
  }
  useLayoutEffect(() => {
    if (focusTurn.current) view.current.querySelector('.opened .face:not([inert]) .turn').focus({ preventScroll: true })
    focusTurn.current = false
  }, [active, back])

  function navigate(e) {
    if (!e.target.closest('.coupon, .station') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    if (e.key === 'Escape' && back) flip()
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (step) {
      e.preventDefault()
      go(Math.max(0, Math.min(events.length - 1, active + step)))
    }
  }

  return <div className="catalog-view" ref={view} onKeyDown={navigate} style={{ '--tint': event.color }}>
    <div className="rack">
      <Heading/>
      <div className="stack">
        {events.map((item, i) => <Ticket key={item.id} index={i} event={item} active={active === i}
          flipped={active === i && back} choose={() => go(i)} flip={flip}/>)}
      </div>
      <span className="catalog-status" role="status">{event.name}, {event.dates}</span>
    </div>
    <Track events={events} active={active} choose={i => i === active ? flip() : go(i)}/>
  </div>
}

function Page() {
  useLayoutEffect(() => {
    setupMotion()
    if (events.some(event => event.id === 'rift-crown')) playArt(30)
  }, [])
  if (!events.length) return <div className="empty-catalog"><Heading/><p>Пока нет предстоящих турниров</p></div>
  return <Catalog/>
}

const root = document.getElementById('catalog')
root.style.setProperty('--steps', Math.max(0, events.length - 1))
createRoot(root).render(<Page/>)
