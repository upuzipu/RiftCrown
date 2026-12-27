import { validRiotId, invalidRiotId } from './riot-id.js'

const el = (selector) => document.querySelector(selector)
const status = el('#login-note')
const visitor = el('#visitor')
const member = el('#member')
const form = el('#riot-profile')
const field = el('#riot-id')
const feedback = el('#save-note')
const save = form.querySelector('button')
const logout = el('#logout')
const login = el('.discord-button')

const messages = {
  expired: 'Ссылка для входа устарела. Попробуйте ещё раз.',
  cancelled: 'Вход отменён.',
  failed: 'Не удалось войти через Discord. Попробуйте ещё раз.',
  setup: 'Вход через Discord пока не настроен.',
}

function guest(message, configured) {
  member.hidden = true
  form.hidden = true
  field.value = ''
  visitor.hidden = false
  login.hidden = !configured
  if (configured) login.href = '/api/discord/login'
  status.textContent = message
}

async function profile() {
  const response = await fetch('/api/me', { cache: 'no-store' })
  if (!response.ok) throw Error()
  return response.json()
}

async function initAccount() {
  const result = new URLSearchParams(location.search).get('login')
  if (result) history.replaceState(null, '', location.pathname)
  const notice = Object.hasOwn(messages, result) ? messages[result] : ''
  try {
    const { user, configured, riotId } = await profile()
    document.addEventListener('visibilitychange', async () => {
      if (document.hidden) return
      try {
        const latest = await profile()
        if (latest.user?.id !== user?.id) location.reload()
      } catch {
        status.textContent = 'Не удалось проверить сессию. Обновите страницу.'
      }
    })
    if (!user) return guest(configured ? notice : messages.setup, configured)
    status.textContent = notice
    el('#display-name').textContent = user.name
    el('#username').textContent = '@' + user.username
    field.value = riotId || ''
    member.hidden = false
    form.hidden = false
    field.oninput = () => {
      field.removeAttribute('aria-invalid')
      feedback.textContent = ''
    }
    form.onsubmit = async (event) => {
      event.preventDefault()
      const value = field.value.trim().normalize()
      if (!validRiotId(value)) {
        field.setAttribute('aria-invalid', 'true')
        feedback.textContent = invalidRiotId
        field.focus()
        return
      }
      save.disabled = field.readOnly = true
      feedback.textContent = 'Сохраняем…'
      try {
        const response = await fetch('/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ owner: user.id, riotId: value }),
        })
        if (response.status === 401) return guest('Сессия истекла. Войдите снова.', true)
        if (response.status === 409) return location.reload()
        const data = await response.json()
        if (!response.ok) {
          feedback.textContent = data.error || 'Не удалось сохранить Riot ID.'
          return
        }
        field.value = data.riotId
        feedback.textContent = 'Riot ID сохранён.'
      } catch {
        feedback.textContent = 'Не удалось сохранить Riot ID. Проверьте соединение.'
      } finally {
        save.disabled = field.readOnly = false
      }
    }
    logout.onclick = async () => {
      logout.disabled = true
      try {
        if (!(await fetch('/api/logout', { method: 'POST' })).ok) throw Error()
        location.reload()
      } catch {
        logout.disabled = false
        status.textContent = 'Не удалось выйти. Попробуйте ещё раз.'
      }
    }
  } catch {
    guest('Сервер профилей недоступен. Обновите страницу позже.', false)
  }
}

if (import.meta.env.MODE === 'pages') {
  el('#visitor p').textContent = 'В серверной версии профиль связан с Discord. В нём можно указать один Riot ID для всех турниров.'
  guest('Демоверсия на GitHub Pages. Вход и сохранение профиля недоступны.', false)
} else {
  initAccount()
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) location.reload()
  })
}
