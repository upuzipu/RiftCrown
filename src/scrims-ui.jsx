import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ExternalLink, Flower2, Hammer, PawPrint, RadioTower, Waves, Wind, X } from 'lucide-react'
import { home, multisearch, nowSlot, restore } from './scrims.js'

const key = 'rift-crown:scrims'
const emblems = { Flower2, Hammer, PawPrint, RadioTower, Waves, Wind }
const listeners = new Set()
let state = read()

function read() {
  try {
    return restore(JSON.parse(localStorage.getItem(key)))
  } catch {
    return restore(state)
  }
}
function publish(next) {
  state = next
  for (const listener of listeners) listener()
}
window.addEventListener('storage', event => {
  if (event.key === key || !event.key) publish(read())
})

// Changes start from the stored copy, so another tab's booking is not overwritten.
export function update(change) {
  const next = change(read())
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    // The example still works until the page closes.
  }
  publish(next)
}
export const resetDemo = () => update(() => restore())

const subscribe = listener => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export function useScrims() {
  const current = useSyncExternalStore(subscribe, () => state)
  const [now, setNow] = useState(() => nowSlot())
  useEffect(() => {
    const timer = setInterval(() => setNow(nowSlot()), 30000)
    return () => clearInterval(timer)
  }, [])
  return { state: current, now }
}

const format = options => {
  const formatter = new Intl.DateTimeFormat('ru', { ...options, timeZone: 'UTC' })
  return day => formatter.format(new Date(day))
}
export const longDay = format({ weekday: 'long', day: 'numeric', month: 'long' })
export const shortDay = format({ weekday: 'short', day: 'numeric', month: 'long' })
export const timeRange = slots =>
  slots[0].slice(11) + ':00–' + String(Number(slots.at(-1).slice(11)) + 1).padStart(2, '0') + ':00'

export function Emblem({ team }) {
  const Icon = emblems[team.emblem]
  return <span className="emblem" style={{ '--team': team.color }} aria-hidden="true"><Icon/></span>
}

export function DemoBar() {
  const { state: { viewer } } = useScrims()
  return <div className="demo-bar">
    <p>Демо. Команды и игроки вымышлены, изменения хранятся в этом браузере.</p>
    <label>Смотреть как
      <select value={viewer} onChange={event => update(value => ({ ...value, viewer: event.target.value }))}>
        {home.players.map((item, index) => <option key={item.id} value={item.id}>
          {item.riotId.split('#')[0] + (index ? '' : ' · капитан')}
        </option>)}
      </select>
    </label>
    <button type="button" className="text-link" onClick={resetDemo}>Вернуть пример</button>
  </div>
}

// The native dialog keeps focus inside, closes on Escape and returns focus.
export function TeamCard({ team, onClose }) {
  const dialog = useRef(null)
  useEffect(() => {
    if (team) dialog.current.showModal()
  }, [team])
  return <dialog ref={dialog} className="team-card" aria-labelledby="team-card-title" onClose={onClose}
    onClick={event => event.target === dialog.current && dialog.current.close()}>
    {team && <div>
      <div className="card-head">
        <Emblem team={team}/>
        <h2 id="team-card-title">{team.name}</h2>
        <button type="button" className="close" aria-label="Закрыть" onClick={() => dialog.current.close()}><X/></button>
      </div>
      <ul className="players">
        {team.players.map(item => <li key={item.id}>
          <div><strong>{item.riotId}</strong><span>{item.role}</span></div>
          <p className="rank">{item.rank || 'Без ранга'}</p>
          <ul aria-label="Топ-3 чемпиона сезона">
            {item.champions.map(([name, games]) => <li key={name}>{name} <span>Игр: {games}</span></li>)}
          </ul>
        </li>)}
      </ul>
      <div className="card-foot">
        <a className="cta" href={multisearch(team)} target="_blank" rel="noreferrer">Мультипоиск OP.GG<ExternalLink/></a>
        <p>Ранги и чемпионы в демо вымышлены. OP.GG может не найти эти аккаунты.</p>
      </div>
    </div>}
  </dialog>
}
