import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { Check, Plus, LoaderCircle, RotateCcw } from 'lucide-react'
import { setupHub, PlayerInfo, RiotCards, RolePicker } from './hub.jsx'
import { themes } from './themes.js'
import { chooseTheme } from './theme.js'
import { drawHelmet, preview } from './helmet.js'
import { key, legacy, example, read } from './demo-profile.js'
import { validateAccounts } from './riot-id.js'
import { toast } from './bell.js'

const el = (selector) => document.querySelector(selector)
const status = el('#login-note')
const visitor = el('#visitor')
const member = el('#member')
const form = el('#riot-profile')
const field = el('#riot-id')
const feedback = el('#save-note')
const save = form.querySelector('[type=submit]')
const logout = el('#logout')
const login = el('.discord-button')

const content = createRoot(el('#player-content'))
const matches = createRoot(el('#history'))
const demo = import.meta.env.MODE === 'pages' || new URLSearchParams(location.search).has('demo')
const twitchButton = el('#twitch-action')
const twitchNote = el('#twitch-note')
const twitchName = el('#twitch-name')
const demoTwitchKey = 'rift-crown:demo-twitch'
let twitch

function showTwitch(account, provider, notice = '') {
  twitch = account ?? null
  twitchName.hidden = !twitch
  twitchName.textContent = twitch?.name ?? ''
  twitchButton.textContent = twitch ? 'Отвязать Twitch' : demo ? 'Привязать в демо' : 'Привязать Twitch'
  if (demo) {
    twitchNote.textContent = 'Это пример в вашем браузере. Вход в Twitch не требуется.'
  } else if (twitch) {
    twitchNote.textContent = 'Аккаунт подтверждён. Отвязка удалит его только из профиля CTL.'
  } else {
    twitchNote.textContent = notice || (provider === 'twitch'
      ? 'Вы перейдёте в Twitch, чтобы подтвердить свой аккаунт.'
      : 'Discord запросит доступ к списку подключений. CTL сохранит только имя и ID подтверждённого аккаунта Twitch.')
  }
}
let savedId = ''
let timer

setupHub()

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

const messages = {
  expired: 'Ссылка для входа устарела. Попробуйте ещё раз.',
  cancelled: 'Вход отменён.',
  failed: 'Не удалось войти через Discord. Попробуйте ещё раз.',
  setup: 'Вход через Discord пока не настроен.',
}

const cards = createRoot(el('#accounts'))
const rolePicker = createRoot(el('#roles'))
const add = el('#add-id')
const avatars = el('#avatars')
const switchModel = drawHelmet(el('#helmet'))
let state, saveProfile, syncStats
let editing = 0, pending = false, drawNumber = 0
const idsOf = profile => profile.riotIds ?? (profile.riotId ? [profile.riotId] : [])

function guest(message, configured) {
  state = null
  drawNumber++
  cards.render(null)
  rolePicker.render(null)
  matches.render(null)
  document.querySelectorAll('.toast:has(.undo)').forEach(item => item.remove())
  logout.hidden = member.hidden = form.hidden = el('#sync').hidden = true
  field.value = feedback.textContent = el('#sync-note').textContent = ''
  el('#display-name').textContent = el('#username').textContent = ''
  twitch = null
  twitchName.textContent = twitchNote.textContent = ''
  twitchButton.onclick = null
  visitor.hidden = false
  login.hidden = !configured
  if (configured) login.href = '/api/discord/login'
  status.textContent = message
  content.render(createElement(PlayerInfo))
}

async function stats(history) {
  const number = ++drawNumber
  if (!state?.riotIds.length || (!demo && !history)) {
    if (!demo) matches.render(null)
    content.render(createElement(PlayerInfo))
    return
  }
  try {
    const [{ Stats }, { History }] = await Promise.all([import('./stats.jsx'), import('./history.jsx')])
    if (number !== drawNumber) return
    content.render(createElement(Stats, {accounts: state.riotIds, history, demo}))
    if (!demo) matches.render(createElement(History))
  } catch {
    if (number === drawNumber) status.textContent = 'Не удалось загрузить статистику. Обновите страницу.'
  }
}

function wear(id) {
  if (avatars.querySelector('[aria-pressed="true"]')?.value === id) return
  chooseTheme(id)
  switchModel(id)
  for (const button of avatars.children) button.setAttribute('aria-pressed', String(button.value === id))
}

function edit(index, keepInput = false) {
  editing = index
  savedId = state.riotIds[index] || ''
  if (!keepInput) {
    field.value = savedId
    feedback.textContent = ''
    field.removeAttribute('aria-invalid')
    saving()
  }
  form.querySelector('label').textContent = savedId ? 'Riot ID' : 'Новый Riot ID'
  drawCards()
}

function drawCards() {
  add.setAttribute('aria-expanded', String(!form.hidden))
  cards.render(createElement(RiotCards, { ids: state.riotIds, editing, select, promote, unlink }))
}

function chooseRole(role) {
  if (state && state.role !== role) commit({...state, role}, editing, '', true)
}

function closeEditor() {
  form.hidden = true
  drawCards()
  add.focus({preventScroll: true})
}

function update(next, index = 0, preserve = false) {
  const ids = idsOf(next)
  const changed = !state || JSON.stringify(ids) !== JSON.stringify(state.riotIds)
  state = {riotIds: ids, avatar: next.avatar || 'crown', role: next.role ?? null, version: next.version || 0}
  rolePicker.render(createElement(RolePicker, {role: state.role, choose: chooseRole}))
  wear(state.avatar)
  if (changed) {
    el('#sync').hidden = demo || !ids.length
    el('#sync-stats').hidden = !syncStats
    el('#sync-note').textContent = syncStats
      ? 'Загрузить статистику всех аккаунтов за 28 недель из Riot.'
      : 'Загрузка матчей из Riot пока не настроена.'
    stats()
  }
  if (!changed && preserve && index === editing) return
  edit(index, preserve)
}

function select(index, openForm = false) {
  if (pending) return
  if (!form.hidden && editing === index) return field.focus()
  if (editing !== index && field.value !== savedId && !confirm('Отменить несохранённые изменения Riot ID?')) return
  if (openForm) form.hidden = false
  edit(index)
  if (!form.hidden) field.focus()
}

function syncProfile(next) {
  if (!state || pending) return
  const ids = idsOf(next)
  const changed = JSON.stringify(ids) !== JSON.stringify(state.riotIds)
  const dirty = field.value !== savedId
  const slot = ids.indexOf(savedId)
  // Never apply a draft to a different tag if the edited one was removed.
  const index = slot >= 0 ? slot : dirty || !savedId ? ids.length : 0
  if (savedId && slot < 0 && !dirty) form.hidden = true
  update(next, index, dirty)
  if (changed) feedback.textContent = dirty
    ? 'Riot ID изменён в другой вкладке. Ваш ввод сохранён в поле.'
    : 'Riot ID обновлён в другой вкладке.'
}

async function commit(next, index, message, avatarOnly = false, preserve = avatarOnly) {
  if (pending) return
  pending = true
  if (!avatarOnly) saving('pending')
  if (avatarOnly) wear(next.avatar)
  feedback.textContent = ''
  try {
    const result = await saveProfile(next)
    if (!state) return
    update(result, index, preserve)
    if (!avatarOnly) saving(preserve ? 'idle' : 'success')
    feedback.textContent = message
    return true
  } catch (error) {
    if (state) wear(state.avatar)
    if (error.latest) {
      pending = false
      syncProfile(error.latest)
    }
    feedback.textContent = error.message
  } finally {
    pending = false
    if (save.disabled) saving()
  }
}

function changeCards(riotIds, preferred) {
  const dirty = field.value !== savedId
  const slot = riotIds.indexOf(savedId)
  const index = dirty ? (slot < 0 ? riotIds.length : slot) : preferred
  return commit({...state, riotIds}, index, '', false, dirty)
}

// The first account is the main one.
function promote(id) {
  if (!state || pending) return
  const ids = [id, ...state.riotIds.filter(tag => tag !== id)]
  return changeCards(ids, savedId ? ids.indexOf(savedId) : ids.length)
}

async function unlink(id) {
  if (!state || pending) return
  const index = state.riotIds.indexOf(id)
  if (index < 0) return
  const ids = state.riotIds.filter(tag => tag !== id)
  const selected = id === savedId ? Math.max(0, Math.min(index, ids.length - 1)) : ids.indexOf(savedId)
  const close = id === savedId && field.value === savedId && !form.hidden
  if (!await changeCards(ids, selected < 0 ? ids.length : selected)) return
  if (close) closeEditor()
  toast({title: 'Аккаунт отвязан', text: id, undo: async () => {
    if (!state || pending) return false
    const next = [...state.riotIds]
    const slot = Math.min(index, next.length)
    next.splice(slot, 0, id)
    if (validateAccounts(next)) {
      feedback.textContent = 'Этот Riot ID уже добавлен.'
      return true
    }
    const restored = await changeCards(next, form.hidden ? slot : editing + Number(slot <= editing))
    if (restored) add.focus({preventScroll: true})
    return restored
  }})
}

function showProfile(user, data) {
  el('#display-name').textContent = user.name
  el('#username').textContent = '@' + user.username
  logout.hidden = demo
  member.hidden = false
  for (const [id, theme] of Object.entries(themes)) {
    const button = document.createElement('button')
    button.value = id
    button.title = [theme.title, theme.name, theme.year].filter(Boolean).join(' · ')
    button.setAttribute('aria-label', button.title)
    button.style.setProperty('--chip', theme.accent || theme.color)
    const canvas = document.createElement('canvas')
    preview(canvas, id)
    button.append(canvas)
    button.onclick = () => {
      if (state.avatar !== id) commit({...state, avatar: id}, editing, '', true)
    }
    avatars.append(button)
  }
  update(data)
  const plus = document.createElement('span')
  add.prepend(plus)
  createRoot(plus).render(createElement(Plus))
  add.onclick = () => select(state.riotIds.length, true)
  el('#cancel-id').onclick = () => {
    if (pending) return
    edit(0)
    closeEditor()
  }
  form.onkeydown = event => {
    if (event.key === 'Escape') el('#cancel-id').click()
  }
  field.oninput = () => {
    saving()
    field.removeAttribute('aria-invalid')
    feedback.textContent = ''
  }
  form.onsubmit = async (event) => {
    event.preventDefault()
    const riotIds = [...state.riotIds]
    riotIds[editing] = field.value.trim().normalize()
    const error = validateAccounts(riotIds)
    if (error) {
      field.setAttribute('aria-invalid', 'true')
      feedback.textContent = error
      field.focus()
      return
    }
    if (await commit({...state, riotIds}, editing, demo ? 'Riot ID сохранён в этом браузере.' : 'Riot ID сохранён.')) closeEditor()
  }
}

function demoProfile() {
  function demoTwitch() {
    try {
      showTwitch(localStorage.getItem(demoTwitchKey) === '1' ? { name: 'vega_demo' } : null)
    } catch {
      twitchNote.textContent = 'Браузер заблокировал хранилище. Разрешите его в настройках сайта.'
    }
  }
  demoTwitch()
  twitchButton.onclick = () => {
    try {
      if (twitch) localStorage.removeItem(demoTwitchKey)
      else localStorage.setItem(demoTwitchKey, '1')
      demoTwitch()
    } catch {
      twitchNote.textContent = 'Не удалось сохранить пример. Проверьте настройки хранилища.'
    }
  }
  if (import.meta.env.MODE !== 'pages') el('#register').href += '?demo'
  el('#register').textContent = 'Rift Crown · Демо регистрации'
  status.textContent = ''
  el('.identity .label').textContent = 'Демопрофиль'
  el('#id-hint').textContent = 'Звёздочкой отмечен основной аккаунт. В демо роль и теги доступны всем, кто пользуется этим браузером. Матчи вымышлены.'
  const reset = document.createElement('span')
  el('#reset-demo').prepend(reset)
  createRoot(reset).render(createElement(RotateCcw))
  el('#demo-tools').hidden = false
  el('#demo-tools a').hidden = import.meta.env.MODE === 'pages'
  saveProfile = data => {
    const result = {...data, version: state.version + 1}
    try {
      localStorage.setItem(key, JSON.stringify(result))
      localStorage.removeItem(legacy)
      return result
    } catch {
      throw Error('Браузер заблокировал сохранение. Проверьте настройки хранилища.')
    }
  }
  showProfile({ name: 'Вега', username: 'vega.demo' }, read())
  import('./history.jsx').then(({ DemoHistory }) => matches.render(createElement(DemoHistory)))
    .catch(() => { status.textContent = 'Не удалось загрузить историю игр. Обновите страницу.' })
  window.addEventListener('storage', event => {
    if (event.key === key || !event.key) syncProfile(read())
    if (event.key === demoTwitchKey || !event.key) demoTwitch()
  })
  el('#reset-demo').onclick = async () => {
    if (await commit(example, 0, 'Демопрофиль восстановлен.')) {
      localStorage.removeItem(demoTwitchKey)
      demoTwitch()
    }
  }
}

async function profile() {
  const response = await fetch('/api/me', { cache: 'no-store' })
  if (!response.ok) throw Error()
  return response.json()
}

async function initAccount() {
  const query = new URLSearchParams(location.search)
  const result = query.get('login')
  const link = query.get('twitch')
  if (result || link) history.replaceState(null, '', location.pathname)
  const notice = Object.hasOwn(messages, result) ? messages[result] : ''
  try {
    const data = await profile()
    const { user, configured } = data
    const channel = 'BroadcastChannel' in window ? new BroadcastChannel('rift-crown:session') : null
    if (channel) {
      channel.onmessage = () => refresh()
      if (user) channel.postMessage('refresh')
    }
    let check = 0
    async function refresh() {
      if (pending) return
      const ticket = ++check
      const before = state
      try {
        const latest = await profile()
        if (ticket !== check || state !== before) return
        if (latest.user?.id !== user?.id) return location.reload()
        if (user && (latest.twitch?.id !== twitch?.id || latest.twitch?.name !== twitch?.name)) showTwitch(latest.twitch, latest.twitchProvider)
        if (user && state && (latest.version !== state.version || latest.version === undefined)) syncProfile(latest)
      } catch {
        status.textContent = 'Не удалось проверить сессию. Обновите страницу.'
      }
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refresh()
    })
    if (!user) return guest(configured ? notice : messages.setup, configured)
    status.textContent = notice
    async function request(url, method, body) {
      let response
      try {
        response = await fetch(url, {
          method, headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ owner: user.id, ...body }),
        })
      } catch {
        throw Error('Проверьте соединение и попробуйте ещё раз.')
      }
      if (response.status === 401) {
        guest('Сессия истекла. Войдите снова.', true)
        throw Error('Сессия истекла.')
      }
      const result = await response.json()
      if (response.status === 409) {
        const latest = await profile()
        if (latest.user?.id !== user.id) return location.reload()
        throw Object.assign(Error('Профиль обновлён в другой вкладке. Проверьте изменения.'), {latest})
      }
      if (!response.ok) throw Error(result.error || 'Запрос не выполнен.')
      return result
    }
    saveProfile = async next => {
      const updated = await request('/api/profile', 'PUT', {...next, riotId: next.riotIds[0] ?? null})
      channel?.postMessage('refresh')
      return updated
    }
    if (data.canSync) {
      syncStats = async () => {
        const button = el('#sync-stats')
        const note = el('#sync-note')
        const {version} = state
        button.disabled = true
        note.textContent = 'Загружаем историю матчей…'
        try {
          while (state?.version === version) {
            const history = await request('/api/stats', 'POST', {version})
            if (state?.version !== version || !history) break
            await stats(history)
            note.textContent = [
              history.error || (history.more ? 'Загружаем матчи…' : 'Матчи всех аккаунтов за 28 недель, UTC.'),
              history.missing.length ? 'Не найдены ' + history.missing.join(', ') : '',
              history.skipped ? 'Часть игр недоступна.' : '',
            ].filter(Boolean).join(' ')
            if (!history.more || history.error) break
            await new Promise(resolve => setTimeout(resolve, 1200))
          }
        } catch (error) {
          if (error.latest) syncProfile(error.latest)
          if (state?.version === version) note.textContent = error.message
        } finally {
          if (state && state.version !== version) note.textContent = 'Профиль обновлён. Загрузите матчи ещё раз.'
          button.disabled = false
          button.textContent = 'Обновить матчи'
        }
      }
      el('#sync-stats').onclick = syncStats
    }
    showProfile(user, data)
    const notices = {
      cancelled: 'Привязка отменена.',
      expired: 'Ссылка устарела. Запустите привязку ещё раз из этого профиля.',
      failed: 'Не удалось подтвердить Twitch. Проверьте аккаунт и попробуйте ещё раз.',
      missing: 'Откройте настройки Discord, добавьте Twitch в разделе «Подключения» и повторите привязку.',
      taken: 'Этот Twitch уже привязан к профилю. Сначала отвяжите его в прежнем профиле.',
    }
    showTwitch(data.twitch, data.twitchProvider, Object.hasOwn(notices, link) ? notices[link] : '')
    if (link) twitchButton.focus()
    twitchButton.onclick = async () => {
      if (!twitch && (pending || (!form.hidden && field.value !== savedId))) {
        twitchNote.textContent = 'Сохраните изменения профиля или отмените ввод перед переходом.'
        return
      }
      twitchButton.disabled = true
      try {
        if (twitch) {
          await request('/api/twitch', 'DELETE', { id: twitch.id })
          showTwitch(null, data.twitchProvider)
          channel?.postMessage('refresh')
        } else {
          const { url } = await request('/api/twitch', 'POST', {})
          location.assign(url)
        }
      } catch (error) {
        if (error.latest) showTwitch(error.latest.twitch, error.latest.twitchProvider)
        twitchNote.textContent = error.message
      } finally {
        twitchButton.disabled = false
      }
    }
    logout.onclick = async () => {
      logout.disabled = true
      try {
        await request('/api/logout', 'POST', {})
        channel?.postMessage('refresh')
        chooseTheme('crown')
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

if (demo) demoProfile()
else initAccount()
window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload()
})
