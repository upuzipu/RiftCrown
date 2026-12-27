import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { Check, LoaderCircle, RotateCcw } from 'lucide-react'
import { setupHub, PlayerInfo } from './hub.jsx'
import { drawHelmet } from './helmet.js'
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

const content = createRoot(el('#player-content'))
const demo = import.meta.env.MODE === 'pages' || new URLSearchParams(location.search).has('demo')
let savedId = ''
let timer

setupHub()
drawHelmet(el('#helmet'))

// Arc UI action button states, driven by the native form for keyboard submission.
const icon = document.createElement('span')
save.prepend(icon)
const saveIcon = createRoot(icon)
function saving(state = 'idle') {
  clearTimeout(timer)
  const pending = state === 'pending'
  const done = state === 'success'
  save.disabled = field.readOnly = pending
  save.setAttribute('aria-busy', String(pending))
  saveIcon.render(pending ? createElement(LoaderCircle) : done ? createElement(Check) : null)
  el('#save-label').textContent = pending ? 'Сохраняем' : done ? 'Сохранено' : 'Сохранить'
  if (done) timer = setTimeout(saving, 2400)
}

function syncField(value) {
  const next = value || ''
  if (next === savedId || field.readOnly) return
  const editing = field.value !== savedId && field.value !== next
  savedId = next
  saving()
  if (editing) {
    feedback.textContent = 'Riot ID изменён в другой вкладке. Ваш ввод сохранён в поле.'
    return
  }
  field.value = next
  field.removeAttribute('aria-invalid')
  feedback.textContent = 'Riot ID обновлён в другой вкладке.'
}

const messages = {
  expired: 'Ссылка для входа устарела. Попробуйте ещё раз.',
  cancelled: 'Вход отменён.',
  failed: 'Не удалось войти через Discord. Попробуйте ещё раз.',
  setup: 'Вход через Discord пока не настроен.',
}

function guest(message, configured) {
  logout.hidden = true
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
  savedId = field.value = riotId || ''
  logout.hidden = demo
  member.hidden = false
  form.hidden = false
  field.oninput = () => {
    saving()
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
  const reset = document.createElement('span')
  el('#reset-demo').prepend(reset)
  createRoot(reset).render(createElement(RotateCcw))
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
      savedId = field.value = value
      saving('success')
      feedback.textContent = 'Riot ID сохранён в этом браузере.'
    } catch {
      feedback.textContent = 'Браузер заблокировал сохранение. Проверьте настройки хранилища.'
    }
  })
  window.addEventListener('storage', (event) => {
    if ((event.key === key || event.key === null) && event.storageArea === localStorage) {
      syncField(validRiotId(event.newValue) ? event.newValue : example)
    }
  })
  el('#reset-demo').onclick = () => {
    saving()
    field.value = example
    field.removeAttribute('aria-invalid')
    try {
      localStorage.removeItem(key)
      savedId = example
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
        const before = savedId
        const latest = await profile()
        if (latest.user?.id !== user?.id) return location.reload()
        if (user && !member.hidden && savedId === before) syncField(latest.riotId)
      } catch {
        status.textContent = 'Не удалось проверить сессию. Обновите страницу.'
      }
    })
    if (!user) return guest(configured ? notice : messages.setup, configured)
    status.textContent = notice
    showProfile(user, riotId, async (value) => {
      saving('pending')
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
        savedId = field.value = data.riotId
        saving('success')
        feedback.textContent = 'Riot ID сохранён.'
      } catch {
        feedback.textContent = 'Не удалось сохранить Riot ID. Проверьте соединение.'
      } finally {
        if (save.disabled) saving()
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

if (demo) {
  demoProfile()
  import('./stats.jsx').then(({ Stats }) => content.render(createElement(Stats))).catch(() => {
    el('#player-content').textContent = 'Не удалось загрузить пример статистики. Обновите страницу.'
  })
} else {
  initAccount()
  content.render(createElement(PlayerInfo))
}
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload()
})
