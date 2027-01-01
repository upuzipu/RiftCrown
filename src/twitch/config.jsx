import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { request, trial, tryForecast, unavailable, useConnection } from './connection.js'
import { Panel } from './panel.jsx'
import './panel.css'

function Rehearsal({ session }) {
  const [tab, changeTab] = useState('map')
  const [stage, select] = useState(session.stage)
  const [message, status] = useState('')
  const [error, notify] = useState('')
  const [expanded, expand] = useState(true)
  const [data, show] = useState(() => tryForecast(session))
  useEffect(() => {
    window.Twitch.ext.onError(() => status('Twitch не сохранил этап. Откройте настройки заново.'))
  }, [])
  function changeStage(value) {
    select(value)
    show(tryForecast({ ...session, stage: value }))
    status('')
  }
  return <section className="tracker settings">
    <h1>Тест оверлея CTL</h1>
    <p>Пробная сетка Rift Crown. Выберите этап для предпросмотра. После сохранения обновите страницу канала, чтобы увидеть его в плеере.</p>
    <label>Этап турнира<select value={stage} onChange={event => changeStage(event.target.value)}>
      <option value="open">Полуфинал · прогнозы открыты</option>
      <option value="ended">Финал сыгран · результаты</option>
    </select></label>
    <button className="tracker-primary" onClick={() => {
      status('Этап отправлен в Twitch. Проверьте его после обновления страницы.')
      window.Twitch.ext.configuration.set('broadcaster', '1', stage)
    }}>Сохранить этап для канала</button>
    <p role="status">{message}</p>
    <div className="rehearsal">
      {expanded ? <Panel {...{ data, error, tab, changeTab }} collapse={() => expand(false)} submit={ballot => {
        try { show(tryForecast({ ...session, stage }, ballot)) }
        catch (reason) { notify(reason.message) }
      }}/> : <button className="tracker-primary" onClick={() => expand(true)}>Открыть оверлей CTL</button>}
    </div>
  </section>
}

function Settings() {
  const session = useConnection()
  const [message, status] = useState('Подключаемся к Twitch…')
  const [settings, edit] = useState()
  const [saving, busy] = useState(false)
  const loaded = useRef(false)
  useEffect(() => {
    if (trial || !session || loaded.current) return
    let current = true
    request(session, 'GET', undefined, true).then(source => {
      if (!current) return
      loaded.current = true
      edit({ ...source, focus: Math.max(0, source.matches.findIndex(m => m.room === source.focus)) })
      status('')
    }).catch(error => { if (current) status(error.message) })
    return () => { current = false }
  }, [session])
  const matches = settings?.matches || []
  const update = changes => { edit({ ...settings, ...changes }); status('') }
  function change(index, values) {
    update({ matches: matches.map((item, i) => i === index ? { ...item, ...values } : item) })
  }
  async function save(event) {
    event.preventDefault()
    busy(true)
    try {
      await request(session, 'PUT', { ...settings, matches, delay: Number(settings.delay), focus: matches[settings.focus]?.room }, true)
      status(matches.length ? 'Оверлей обновлён.' : 'Показ матчей отключён.')
    } catch (error) {
      status(error.message)
    } finally { busy(false) }
  }
  if (trial && session) return <Rehearsal key={session.stage} session={session}/>
  if (trial) return <div className="tracker settings" role="status">{session === null ? unavailable : message}</div>
  return <section className="tracker settings">
    <h1>Матчи канала</h1>
    <p>Добавьте комнаты одного турнира по порядку. Все команды из этих матчей попадут в прогноз. Когда станет известна пара финалистов, укажите комнату финала до начала драфта.</p>
    {settings && <form onSubmit={save}><fieldset disabled={saving}>
      <label>Код турнира<input value={settings.edition || ''} maxLength={64} placeholder="rift-crown-2027" onChange={event => update({ edition: event.target.value })}/></label>
      <small>Для нового сезона задайте новый код. При смене матча оставляйте его прежним, чтобы сохранить прогнозы.</small>
      {matches.map(({ room, date }, index) => <div key={index}>
        <label><input type="radio" name="focus" checked={index === settings.focus} onChange={() => update({ focus: index })}/>Матч {index + 1} в эфире</label>
        <label>ID комнаты<input required maxLength={32} minLength={32} value={room} onChange={event => change(index, { room: event.target.value.trim() })}/></label>
        <label>Начало по вашему времени<input type="datetime-local" value={date ? new Date(Date.parse(date) - new Date(date).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
          onChange={event => change(index, { date: event.target.value && new Date(event.target.value).toISOString() })}/></label>
        <button type="button" onClick={() => update({ matches: matches.filter((_, i) => i !== index), final: settings.final === room ? '' : settings.final, focus: settings.focus === index ? 0 : settings.focus - Number(index < settings.focus) })}>Удалить матч</button>
      </div>)}
      <button type="button" disabled={matches.length >= 32} onClick={() => update({ matches: [...matches, { room: '' }] })}>Добавить матч</button>
      <label>Финал турнира<select value={settings.final || ''} onChange={event => update({ final: event.target.value })}>
        <option value="">Пока не назначен</option>
        {matches.map(({ room }, i) => room && <option key={i} value={room}>Матч {i + 1}</option>)}
      </select></label>
      <small>Прогнозы закроются, когда начнётся финал. Победитель серии станет победителем турнира.</small>
      <label>Задержка эфира в секундах<input required type="number" min="0" max="300" value={settings.delay} onChange={e => update({ delay: e.target.value })}/></label>
      <button className="tracker-primary">Сохранить</button>
    </fieldset></form>}
    <p role="status">{session === null ? unavailable : message}</p>
  </section>
}

createRoot(document.getElementById('root')).render(<Settings/>)
