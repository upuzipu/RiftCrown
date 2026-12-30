import './bell.css'
import './chat-entry.js'
import './press.js'
import { notesFor } from './scrims.js'
import { current, subscribe } from './scrims-store.js'

// One notification centre for every page. It works without React on the landing page.
const time = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const node = (tag, className, text) => {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (text) element.textContent = text
  return element
}

// Kept apart from the scrims: a tab that shows a toast must not write over another tab's booking.
const seen = {}
function marks(viewer) {
  let saved
  try { saved = JSON.parse(localStorage.getItem('rift-crown:bell:' + viewer)) } catch { /* Storage is disabled. */ }
  const known = seen[viewer] ??= { read: 0, toasted: 0 }
  for (const field of ['read', 'toasted']) if (saved?.[field] > known[field]) known[field] = saved[field]
  return known
}
function mark(viewer, field, id) {
  marks(viewer)[field] = id
  try { localStorage.setItem('rift-crown:bell:' + viewer, JSON.stringify(seen[viewer])) } catch { /* Storage is disabled. */ }
}

const root = document.querySelector('.topbar .bell')
root.innerHTML = `<button type="button" class="bell-button" aria-expanded="false" aria-controls="bell-panel">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0"/></svg><b hidden></b>
</button>
<div id="bell-panel" class="bell-panel" role="region" aria-label="Уведомления" hidden><p class="bell-title">Уведомления <span>Демо</span></p><ul></ul></div>`
const [button, panel] = root.children
const badge = button.querySelector('b')
const list = panel.querySelector('ul')
const toasts = node('div', 'toasts')
toasts.setAttribute('role', 'status')
document.body.append(toasts)

export function toast({ title, text, undo }) {
  const item = node('div', 'toast')
  const copy = node('div')
  copy.append(node('strong', '', title), node('p', '', text))
  item.append(copy)
  const progress = node('span', 'toast-time')
  progress.setAttribute('aria-hidden', 'true')
  const hide = () => {
    timer.cancel()
    item.classList.add('leaving')
    setTimeout(() => item.remove(), 200)
  }
  if (undo) {
    const icon = node('span', 'toast-done')
    icon.setAttribute('aria-hidden', 'true')
    item.prepend(icon)
    const action = node('button', 'undo', 'Отменить')
    action.type = 'button'
    action.onclick = async () => {
      action.disabled = true
      if (await undo()) hide()
      else action.disabled = false
    }
    item.append(action)
  } else {
    const close = node('button', '', '×')
    close.type = 'button'
    close.setAttribute('aria-label', 'Закрыть уведомление')
    close.onclick = hide
    item.append(close)
  }
  item.append(progress)
  toasts.append(item)
  // One clock for both the countdown and dismissal, including pauses.
  const timer = progress.animate({transform: ['scaleX(1)', 'scaleX(0)']}, {duration: 8000, fill: 'forwards'})
  timer.onfinish = hide
  let hovered = false
  item.onpointerenter = event => {
    if (event.pointerType === 'touch') return
    hovered = true
    timer.pause()
  }
  item.onpointerleave = () => {
    hovered = false
    if (!item.contains(document.activeElement) && timer.playState === 'paused') timer.play()
  }
  item.addEventListener('focusin', () => timer.pause())
  item.addEventListener('focusout', event => {
    if (!hovered && !item.contains(event.relatedTarget) && timer.playState === 'paused') timer.play()
  })
}

function render() {
  const { state, viewer } = current()
  const notes = notesFor(state, viewer)
  const latest = notes.at(-1)?.id ?? 0
  const { toasted } = marks(viewer)
  if (latest > toasted && !document.hidden) {
    mark(viewer, 'toasted', latest)
    notes.filter(item => item.id > toasted).slice(-3).forEach(toast)
  }
  if (!panel.hidden && latest > marks(viewer).read) mark(viewer, 'read', latest)
  const unread = notes.filter(item => item.id > marks(viewer).read).length
  badge.hidden = !unread
  badge.textContent = unread > 9 ? '9+' : unread
  button.setAttribute('aria-label', unread ? 'Уведомления, непрочитанных: ' + unread : 'Уведомления')
  list.replaceChildren(...notes.toReversed().map(item => {
    const row = node('li')
    row.append(node('strong', '', item.title), node('p', '', item.text), node('time', '', time.format(item.at)))
    return row
  }))
  if (!notes.length) list.append(node('li', 'bell-empty', 'Уведомлений пока нет.'))
}

function open(value) {
  panel.hidden = !value
  button.setAttribute('aria-expanded', String(value))
  render()
}
button.onclick = () => open(panel.hidden)
function dismiss(event) {
  if (!panel.hidden && !root.contains(event.target)) open(false)
}
document.addEventListener('pointerdown', dismiss)
document.addEventListener('focusin', dismiss)
root.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || panel.hidden) return
  open(false)
  button.focus()
})
document.addEventListener('visibilitychange', render)
subscribe(render)
window.addEventListener('storage', event => {
  if (event.key?.startsWith('rift-crown:bell:')) render()
})
render()
