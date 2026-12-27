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

function showProfile(user, riotId, onSave) {
  el('#display-name').textContent = user.name
  el('#username').textContent = '@' + user.username
  field.value = riotId || ''
  member.hidden = false
  form.hidden = false
  field.oninput = () => {
    field.removeAttribute('aria-invalid')
    feedback.textContent = ''
  }
  form.onsubmit = (event) => {
    event.preventDefault()
    const value = field.value.trim().normalize()
    if (!validRiotId(value)) {
      field.setAttribute('aria-invalid', 'true')
      feedback.textContent = invalidRiotId
      field.focus()
      return
    }
    onSave(value)
  }
}

function demoProfile() {
  const key = 'rift-crown:demo:riot-id'
  const example = 'Вега#RU1'
  let riotId = example
  status.textContent = ''
  el('.identity .label').textContent = 'Демопрофиль'
  el('#id-hint').textContent = 'Демо работает без Discord. Изменения видны только в этом браузере.'
  logout.hidden = true
  el('#demo-tools').hidden = false
  el('#demo-tools a').hidden = import.meta.env.MODE === 'pages'
  try {
    const saved = localStorage.getItem(key)
    if (validRiotId(saved)) riotId = saved
  } catch {
    feedback.textContent = 'Хранилище браузера недоступно. Показан пример.'
  }

  showProfile({ name: 'Вега', username: 'vega.demo' }, riotId, (value) => {
    try {
      localStorage.setItem(key, value)
      field.value = value
      feedback.textContent = 'Riot ID сохранён в этом браузере.'
    } catch {
      feedback.textContent = 'Браузер заблокировал сохранение. Проверьте настройки хранилища.'
    }
  })
  el('#reset-demo').onclick = () => {
    field.value = example
    field.removeAttribute('aria-invalid')
    try {
      localStorage.removeItem(key)
      feedback.textContent = 'Исходный Riot ID восстановлен.'
    } catch {
      feedback.textContent = 'Пример восстановлен только до обновления страницы.'
    }
  }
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
    showProfile(user, riotId, async (value) => {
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
    })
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

if (import.meta.env.MODE === 'pages' || new URLSearchParams(location.search).has('demo')) {
  demoProfile()
} else {
  initAccount()
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) location.reload()
  })
}
