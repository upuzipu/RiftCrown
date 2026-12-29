import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Download, Send, UserRound } from 'lucide-react'
import { setupMotion } from './motion.js'
import { playArt } from './play-art.js'
import { read } from './demo-profile.js'
import { tournaments, readRequest, requestFields } from './applications.js'

const pages = import.meta.env.MODE === 'pages'
const base = import.meta.env.BASE_URL
const root = document.querySelector('#application')
const slug = root.dataset.tournament
const demo = pages || new URLSearchParams(location.search).has('demo')
const account = base + 'account/' + (demo && !pages ? '?demo' : '')
const storageKey = 'ctl:demo:registration:' + slug

async function request(path, method = 'GET', data) {
  let response, body
  try {
    response = await fetch(path, {
      method, cache: 'no-store', signal: AbortSignal.timeout(12000),
      headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data),
    })
    body = await response.json()
  } catch {
    throw Error('Нет ответа от сервера. Проверьте соединение и повторите попытку.')
  }
  if (!response.ok) throw Error(body.error || 'Не удалось сохранить заявку. Повторите попытку.')
  return body
}

function demoPlayer() {
  const {riotIds, version = 0} = read()
  let registration
  try {
    registration = JSON.parse(localStorage.getItem(storageKey))
  } catch { /* Storage may be unavailable in private mode. */ }
  if (!tournaments[slug].roles.includes(registration?.role) || typeof registration?.riotId !== 'string')
    registration = null
  return {user:{id:'demo', name:'Вега'}, riotIds, version, registration}
}

function saveDemo({id, riotId, role, version}) {
  const profile = demoPlayer()
  if (version !== profile.version || (id ? profile.registration?.id !== id : profile.registration || !profile.riotIds.includes(riotId)))
    throw Error('Профиль или заявка изменились. Обновите страницу.')
  const registration = id ? null : {id:crypto.randomUUID(), riotId, role}
  try {
    if (registration) localStorage.setItem(storageKey, JSON.stringify(registration))
    else localStorage.removeItem(storageKey)
  } catch {
    throw Error('Браузер заблокировал сохранение. Разрешите сайту хранить данные.')
  }
  return {registration}
}

function Registration() {
  const [player, setPlayer] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const revision = useRef(0)
  const endpoint = pages ? '' : '/api/tournaments/' + slug + '/registration'
  async function refresh() {
    const current = ++revision.current
    try {
      const next = demo ? demoPlayer() : await request(endpoint)
      if (current === revision.current) setPlayer(next)
    } catch (e) {
      if (current !== revision.current) return
      setPlayer(null)
      setError(e.message)
    }
  }
  useEffect(() => {
    const sync = () => {
      if (document.hidden || busy) return
      setError('')
      setNotice('')
      refresh()
    }
    const restore = event => { if (event.persisted) sync() }
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('pageshow', restore)
    if (demo) window.addEventListener('storage', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pageshow', restore)
      window.removeEventListener('storage', sync)
    }
  }, [busy])
  useEffect(() => { refresh() }, [])

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const {user, version, registration} = player
    const data = {owner:user.id, version, ...(registration ? {id:registration.id} : Object.fromEntries(new FormData(event.currentTarget)))}
    revision.current++
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const saved = demo ? saveDemo(data) : await request(endpoint, registration ? 'DELETE' : 'PUT', data)
      setPlayer({...player, ...saved})
      if (registration) setNotice(demo ? 'Демозаявка удалена.' : 'Заявка отозвана.')
    } catch (e) {
      setError(e.message)
      await refresh()
    } finally {
      setBusy(false)
    }
  }
  function content() {
    if (!player) return error ? <button className="text-link" onClick={() => {setError(''); refresh()}}>Повторить</button>
      : <p role="status">Загружаем профиль…</p>
    const {user, riotIds, registration} = player
    if (!user) return <>
      <p>Войдите через Discord, затем выберите Riot ID и роль для драфта. Своя команда не нужна.</p>
      {player.configured && !pages
        ? <a className="cta" href={'/api/discord/login?register=' + slug}>Войти через Discord</a>
        : <p>Вход через Discord пока недоступен.</p>}
      <a className="text-link" href="?demo">Попробовать с демопрофилем</a>
    </>
    if (registration) return <form onSubmit={submit}>
      <p className="receipt" role="status"><CheckCircle2/>{demo ? 'Демозаявка сохранена' : 'Заявка принята'}</p>
      <p>{registration.riotId} · {registration.role}</p>
      <p>Место в команде зависит от выбора капитана на драфте. Чтобы изменить роль или аккаунт, отзовите заявку и подайте новую.</p>
      <button className="text-link" disabled={busy}>{busy ? 'Отзываем…' : 'Отозвать заявку'}</button>
    </form>
    if (!riotIds.length) return <>
      <p>Добавьте аккаунт на сервере RU в личном кабинете. Затем вернитесь к заявке и выберите роль.</p>
      <a className="cta" href={account}>Добавить Riot ID</a>
    </>
    return <form onSubmit={submit} key={user.id + ':' + player.version}>
      <p>Капитаны выберут игроков на драфте. Участие бесплатное, своя команда не нужна.</p>
      <a href={account} className="profile-link"><UserRound/>{user.name}</a>
      <label>Riot ID на сервере RU
        <select name="riotId" required disabled={busy}>
          {riotIds.map(id => <option key={id}>{id}</option>)}
        </select>
      </label>
      <fieldset disabled={busy}>
        <legend>Ваша роль</legend>
        <div className="roles">
          {tournaments[slug].roles.map(role => <label key={role}>
            <input type="radio" name="role" value={role} required/>{role}
          </label>)}
        </div>
      </fieldset>
      {!demo && <p className="note">Организаторы получат ваш Discord ID, выбранный Riot ID и роль. Заявку можно отозвать здесь.</p>}
      <button className="cta" disabled={busy}>{busy ? 'Сохраняем…' : demo ? 'Сохранить демозаявку' : 'Подать заявку'}</button>
      <a className="text-link" href={account}>Изменить аккаунты Riot</a>
    </form>
  }
  return <>
    {demo && <p className="demo-note">Демо · Заявка останется в этом браузере. Организаторы её не получат.</p>}
    {notice && <p role="status">{notice}</p>}
    {content()}
    {error && <p role="alert">{error}</p>}
  </>
}

function download(values) {
  const lines = Object.entries(requestFields).map(([name,[label]]) => label + ' — ' + (values[name] || 'По договорённости'))
  const url = URL.createObjectURL(new Blob(['CTL · Заявка на проведение турнира\n\n' + lines.join('\n')], {type:'text/plain;charset=utf-8'}))
  const link = document.createElement('a')
  link.download = 'ctl-tournament.txt'
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

function Inquiry() {
  const [busy, setBusy] = useState(false)
  const [receipt, setReceipt] = useState('')
  const [error, setError] = useState('')
  const id = useRef(null)
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const {values, error} = readRequest(Object.fromEntries(new FormData(event.currentTarget)))
    setError(error || '')
    if (error) return
    if (pages) {
      download(values)
      setReceipt('Заявка подготовлена для скачивания. Она не отправлена.')
      return
    }
    setBusy(true)
    try {
      id.current ??= crypto.randomUUID()
      const result = await request('/api/tournament-requests', 'POST', {...values, id:id.current})
      setReceipt(result.id)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  if (receipt && !pages) return <div role="status">
    <p className="receipt"><CheckCircle2/>Заявка принята</p>
    <p>Сохраните номер заявки <strong>{receipt}</strong>. Турнир появится в каталоге только после согласования.</p>
    <a className="text-link" href={base + 'tournaments/'}>К турнирам</a>
  </div>
  return <>
    {pages ? <p className="demo-note">Демо · Здесь можно скачать заполненную заявку. Отправка организаторам пока недоступна.</p>
      : <p>Расскажите, для кого провести турнир. Оставьте почту, чтобы мы могли обсудить детали.</p>}
    <form onSubmit={submit} onInput={() => {setError(''); setReceipt('')}}>
      <fieldset className="request-fields" disabled={busy}>
        {Object.entries(requestFields).map(([key,[label,maxLength]]) =>
          <label key={key}>{label}{key === 'dates' && <span> · необязательно</span>}
            {key === 'details'
              ? <textarea name={key} rows="4" maxLength={maxLength} required placeholder="Кто будет играть, сколько команд ожидаете и какой формат вам подходит?"/>
              : <input name={key} maxLength={maxLength} required={key !== 'dates'} type={key === 'email' ? 'email' : 'text'}
                  autoComplete={key === 'email' ? 'email' : key === 'customer' ? 'organization' : 'off'}/>}
          </label>)}
      </fieldset>
      {error && <p role="alert">{error}</p>}
      {!pages && <p className="note">Заявка сохранится у организаторов CTL. Публикацию турнира согласуем отдельно.</p>}
      <button className="cta" disabled={busy}>{pages ? <><Download/>Скачать заявку</> : <><Send/>{busy ? 'Отправляем…' : 'Отправить заявку'}</>}</button>
      {receipt && <p role="status">{receipt}</p>}
    </form>
  </>
}

setupMotion()
playArt()
createRoot(root).render(slug ? <Registration/> : <Inquiry/>)
