import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { request, unavailable, useConnection } from './connection.js'
import './panel.css'

function Settings() {
  const session = useConnection()
  const [message, status] = useState('Подключаемся к Twitch…')
  const [settings, edit] = useState()
  const [saving, busy] = useState(false)
  const loaded = useRef(false)
  useEffect(() => {
    if (!session || loaded.current) return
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
      await request(session, 'PUT', { matches, delay: Number(settings.delay), focus: matches[settings.focus]?.room }, true)
      status(matches.length ? 'Оверлей обновлён.' : 'Показ матчей отключён.')
    } catch (error) {
      status(error.message)
    } finally { busy(false) }
  }
  return <section className="tracker settings">
    <h1>Матчи канала</h1>
    <p>Добавьте публичные ID комнат одного турнира по порядку. Отметьте матч для прогнозов. Чтобы отключить показ, удалите все комнаты и сохраните.</p>
    {settings && <form onSubmit={save}><fieldset disabled={saving}>
      {matches.map(({ room, date }, index) => <div key={index}>
        <label><input type="radio" name="focus" checked={index === settings.focus} onChange={() => update({ focus: index })}/>Матч {index + 1} для прогнозов</label>
        <label>ID комнаты<input required maxLength={32} minLength={32} value={room} onChange={event => change(index, { room: event.target.value.trim() })}/></label>
        <label>Начало по вашему времени<input type="datetime-local" value={date ? new Date(Date.parse(date) - new Date(date).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
          onChange={event => change(index, { date: event.target.value && new Date(event.target.value).toISOString() })}/></label>
        <button type="button" onClick={() => update({ matches: matches.filter((_, i) => i !== index), focus: settings.focus === index ? 0 : settings.focus - Number(index < settings.focus) })}>Удалить матч</button>
      </div>)}
      <button type="button" disabled={matches.length >= 32} onClick={() => update({ matches: [...matches, { room: '' }] })}>Добавить матч</button>
      <label>Задержка эфира в секундах<input required type="number" min="0" max="300" value={settings.delay} onChange={e => update({ delay: e.target.value })}/></label>
      <button className="tracker-primary">Сохранить</button>
    </fieldset></form>}
    <p role="status">{session === null ? unavailable : message}</p>
  </section>
}

createRoot(document.getElementById('root')).render(<Settings/>)
