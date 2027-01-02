import { createRoot } from 'react-dom/client'
import './chat-entry.js'
import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, UserRound } from 'lucide-react'
import { setupMotion } from './motion.js'
import { playArt } from './play-art.js'
import { read } from './demo-profile.js'

const pages = import.meta.env.MODE === 'pages'
const base = import.meta.env.BASE_URL
const root = document.querySelector('#application')
const slug = root.dataset.tournament
const demo = pages || new URLSearchParams(location.search).has('demo')
const account = base + 'account/' + (demo && !pages ? '?demo' : '')
const shared = 'Организаторы получат ваш Discord ID, роль и основной Riot ID из профиля. Регистрацию можно отменить.'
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
  if (!response.ok) throw Error(body.error || 'Не удалось сохранить регистрацию. Повторите попытку.')
  return body
}

function demoPlayer() {
  const {riotIds, role} = read()
  let registration
  try {
    registration = JSON.parse(localStorage.getItem(storageKey))
  } catch { /* Storage may be unavailable in private mode. */ }
  return {user:{id:'demo', name:'Вега'}, riotIds, role, registration: typeof registration?.id === 'string' ? {id:registration.id} : null}
}

function saveDemo({id}) {
  const current = demoPlayer().registration
  if (id && current?.id !== id) throw Error('Регистрация изменилась. Обновите страницу.')
  const registration = id ? null : current ?? {id:crypto.randomUUID()}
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

  async function confirmEntry() {
    const { user, registration, riotIds, role } = player
    revision.current++
    setBusy(true)
    setError('')
    try {
      const data = await request(endpoint, 'POST', { owner: user.id, id: registration.id, riotId: riotIds[0], role })
      setPlayer({ ...player, ...data })
    } catch (e) {
      setError(e.message)
      await refresh()
    } finally {
      setBusy(false)
    }
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const {user, registration} = player
    const data = {owner:user.id, id:registration?.id}
    revision.current++
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const saved = demo ? saveDemo(data) : await request(endpoint, registration ? 'DELETE' : 'PUT', data)
      setPlayer({...player, entry: null, ...saved})
      if (registration) setNotice('Регистрация отменена.')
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
    const {user, riotIds, role, registration, entry} = player
    if (player.closed) return <>
      <p>{entry?.locked ? 'Вы в драфте · ' + entry.riotId + ' · ' + entry.role : 'Список участников утверждён. Регистрация закончилась.'}</p>
      <a className="cta" href="../draft/">Открыть драфт</a>
    </>
    if (!user) return <>
      <p>Своя команда не нужна, капитаны выберут игроков на драфте. Участие бесплатное.</p>
      {player.configured && !pages
        ? <>
          <a className="cta" href={'/api/discord/login?register=' + slug}>Зарегистрироваться через Discord</a>
          <p className="note">{shared}</p>
        </>
        : <p>Вход через Discord пока недоступен.</p>}
      <a className="text-link" href="?demo">Попробовать с демопрофилем</a>
    </>
    if (registration) {
      const missing = [!role && 'роль', !riotIds.length && 'аккаунт Riot на сервере RU'].filter(Boolean).join(' и ')
      return <form onSubmit={submit}>
        <p className="receipt" role="status"><CheckCircle2/>{demo ? 'Демо: вы зарегистрированы' : 'Вы зарегистрированы'}</p>
        {riotIds.length || role ? <p className="player-entry">{[riotIds[0], role].filter(Boolean).join(' · ')}</p> : null}
        <p>{missing ? 'Укажите в профиле ' + missing + ', чтобы капитаны могли выбрать вас на драфте.'
          : 'Роль и основной аккаунт взяты из профиля. Если изменить их там, здесь они тоже обновятся.'}</p>
        <a className={missing ? 'cta' : 'profile-link'} href={account}><UserRound/>{missing ? 'Заполнить профиль' : 'Изменить в профиле'}</a>
        {!demo && !missing && (entry?.riotId === riotIds[0] && entry.role === role
          ? <p role="status">Участие в драфте подтверждено. После утверждения состава Riot ID и роль станут видны зрителям.</p>
          : <>
            <p className="note">Если вы попадёте в состав, зрители увидят ваш основной Riot ID, роль, ранг и выбранных чемпионов. Другие аккаунты останутся скрыты. Отменить заявку можно до утверждения состава.</p>
            <button type="button" className="cta" disabled={busy} onClick={confirmEntry}>Подтвердить участие в драфте</button>
          </>)}
        <button className="text-link" disabled={busy}>Отменить регистрацию</button>
      </form>
    }
    return <form onSubmit={submit}>
      <p>Своя команда не нужна, капитаны выберут игроков на драфте. Участие бесплатное.</p>
      <button className="cta" disabled={busy}>{busy ? 'Регистрируем…' : 'Зарегистрироваться'}</button>
      {!demo && <p className="note">{shared}</p>}
    </form>
  }
  return <>
    {demo && <p className="demo-note">Демо · Регистрация останется в этом браузере. Организаторы её не получат.</p>}
    {notice && <p role="status">{notice}</p>}
    {content()}
    {error && <p role="alert">{error}</p>}
  </>
}

setupMotion()
playArt()
createRoot(root).render(<Registration/>)
