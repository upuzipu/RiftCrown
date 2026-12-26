import { labels, validate, rosterFields } from './roster.js'

const el = (selector) => document.querySelector(selector)
const key = 'rift-crown-2027'
const local = () => {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    return !validate(data, { readLegacy: true }) ? rosterFields(data) : null
  } catch {
    return null
  }
}

export function initAccount(openModal) {
  const form = el('#entry form'),
    entry = el('#entry')
  const profile = el('.profile-page')
  const status = el('#login-note')
  let user = null,
    team = local()
  const me = fetch('/api/me', { cache: 'no-store' })
    .then(async (response) => {
      if (!response.ok) throw Error()
      const data = await response.json()
      user = data.user
      if (user) team = data.team
      if (profile) {
        const result = new URLSearchParams(location.search).get('login')
        const messages = {
          expired: 'Ссылка для входа устарела. Попробуйте ещё раз.',
          cancelled: 'Вход отменён.',
          failed: 'Discord не ответил. Попробуйте ещё раз.',
          setup: 'Вход через Discord пока не настроен.',
        }
        if (!data.configured) {
          status.textContent = 'Вход через Discord пока не настроен. Можно собрать команду в этом браузере.'
          const login = el('.discord-button')
          login.removeAttribute('href')
          login.setAttribute('aria-disabled', 'true')
        } else if (result && Object.hasOwn(messages, result)) status.textContent = messages[result]
        if (result) history.replaceState(null, '', '/account')
        if (user) {
          el('#visitor').hidden = true
          el('#member').hidden = false
          el('#member h2').textContent = user.name
          el('#member p').textContent = '@' + user.username
          el('#logout').onclick = async () => {
            try {
              if (!(await fetch('/api/logout', { method: 'POST' })).ok) throw Error()
              location.replace('/account')
            } catch {
              status.textContent = 'Не удалось выйти. Попробуйте ещё раз.'
            }
          }
        }
      }
    })
    .catch(() => {
      if (profile) {
        status.textContent = 'Сервер аккаунтов недоступен. Состав сохранится только в браузере.'
        el('.discord-button').hidden = true
      }
    })
    .then(render)
  function render() {
    el('#entry .hint').textContent =
      'Черновик состава сохранится ' +
      (user ? 'в аккаунте.' : 'только в этом браузере.') +
      ' Организаторы его не получат. Команда не зарегистрирована.'
    if (!profile) return
    el('#team-name').textContent = team?.team || ''
    const list = el('#players')
    list.replaceChildren()
    if (team)
      labels.forEach((role, i) => {
        if (!team['id' + i]) return
        const li = document.createElement('li')
        const title = document.createElement('span')
        title.textContent = role.split(' (')[0]
        li.append(title, team['id' + i])
        list.append(li)
      })
    el('#draft-note').textContent = team
      ? draftStatus()
      : 'Для Rift Crown нужны капитан и ещё четыре игрока. Можно добавить одного запасного.'
    el('[data-editor] span').textContent = team ? 'Изменить состав' : 'Собрать команду'
    el('#restore').hidden = !(user && !team && local())
  }
  el('.roster').innerHTML = labels
    .map(
      (name, i) =>
        `<label>${name}<input name="id${i}" placeholder="Имя#RU1" maxlength="22" ${i < 5 ? 'required' : ''}></label>`,
    )
    .join('')
  function draftStatus() {
    return 'Черновик сохранён ' + (user ? 'в аккаунте.' : 'в этом браузере.') +
      ' Организаторы состав не получили. Команда не зарегистрирована.'
  }
  function confirmation(saved) {
    form.hidden = saved
    el('.success').hidden = !saved
    el('.success h3').textContent = team?.team || ''
    el('.success p').textContent = draftStatus()
  }
  for (const button of document.querySelectorAll('[data-register],#restore'))
    button.onclick = async () => {
      await me
      const data = button.id === 'restore' ? local() : team
      for (const field of form.querySelectorAll('input')) field.value = data?.[field.name] || ''
      el('.error').textContent = ''
      confirmation(!!team && !button.hasAttribute('data-editor'))
      openModal(entry)
    }
  el('#edit').onclick = () => confirmation(false)
  form.onsubmit = async (e) => {
    e.preventDefault()
    const data = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]))
    const error = el('.error')
    error.textContent = validate(data)
    if (error.textContent) return
    const save = form.querySelector('button')
    save.disabled = true
    try {
      if (user) {
        const result = await fetch('/api/team', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, owner: user.id }),
        })
        const message = await result.json()
        if (!result.ok) {
          error.textContent = message.error
          return
        }
        team = message.team
      } else {
        localStorage.setItem(key, JSON.stringify(data))
        team = data
      }
      render()
      confirmation(true)
    } catch {
      error.textContent = user
        ? 'Не удалось сохранить состав. Проверьте соединение.'
        : 'В браузере отключено локальное хранилище.'
    } finally {
      save.disabled = false
    }
  }
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload()
  })
}
