import { Fragment, useEffect, useState, useSyncExternalStore } from 'react'
import {
  AudioLines, Bird, Drama, Fish, Flower2, Hammer, Hourglass, PawPrint, RadioTower, Shield, Snowflake, Star, Trees, Waves, Wind, Zap,
} from 'lucide-react'
import { home, nowSlot, teamOf, teams, current, resetDemo, subscribe, viewAs } from './scrims-store.js'

const emblems = {
  AudioLines, Bird, Drama, Fish, Flower2, Hammer, Hourglass, PawPrint, RadioTower, Shield, Snowflake, Star, Trees, Waves, Wind, Zap,
}

export function useScrims() {
  const snapshot = useSyncExternalStore(subscribe, current)
  const [now, setNow] = useState(() => nowSlot())
  useEffect(() => {
    const timer = setInterval(() => setNow(nowSlot()), 30000)
    return () => clearInterval(timer)
  }, [])
  return { now, ...snapshot }
}

export function EmblemIcon({ team }) {
  const Icon = emblems[team.emblem]
  return <Icon aria-hidden="true"/>
}
export function Emblem({ team }) {
  return <span className="emblem" style={{ '--team': team.color }}><EmblemIcon team={team}/></span>
}

export function MemberOnly({ children }) {
  const { loading, error, viewer, signedIn, waiting, live } = useScrims()
  const url = import.meta.env.BASE_URL
  if (loading) return <p role="status">Загружаем состав…</p>
  if (!viewer) return error ? <p role="alert">{error}</p> : <div className="team-notice">
    <p>{waiting ? 'Капитаны ещё не начали драфт.' : signedIn ? 'Календарь откроется, когда капитан выберет вас в команду.' : 'Войдите через Discord, чтобы увидеть свою команду.'}</p>
    <a className="text-link" href={url + (waiting ? 'tournaments/rift-crown/register/' : signedIn ? 'tournaments/rift-crown/draft/' : 'account/')}>
      {waiting ? 'К регистрации' : signedIn ? 'Открыть драфт' : 'Личный кабинет'}
    </a>
  </div>
  if (!live) return children
  return <Fragment key={viewer}>{error && <p role="alert">{error}</p>}{children}</Fragment>
}

export function DemoBar() {
  const { viewer, live } = useScrims()
  if (live) return <div className="demo-bar">
    <p><strong>{home.name}</strong> · {home.players.length} из 5 · Часовой пояс {Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
    <a className="text-link" href="../team/">Календарь команды</a>
    <a className="text-link" href="../scrims/">Скримы</a>
  </div>
  const name = item => item.riotId.split('#')[0]
  return <div className="demo-bar">
    <p><strong>Rift Crown · {teamOf(viewer).name}</strong><br/>Демо · Изменения хранятся в этом браузере.</p>
    <label>Смотреть как
      <select value={viewer} onChange={event => viewAs(event.target.value)}>
        <optgroup label={home.name}>
          {home.players.map((item, index) => <option key={item.id} value={item.id}>{name(item) + (index ? '' : ' · капитан')}</option>)}
        </optgroup>
        <optgroup label="Капитаны соперников">
          {teams.slice(1).map(team => <option key={team.id} value={team.players[0].id}>{name(team.players[0]) + ' · ' + team.name}</option>)}
        </optgroup>
      </select>
    </label>
    <button type="button" className="text-link" onClick={resetDemo}>Вернуть пример</button>
  </div>
}
