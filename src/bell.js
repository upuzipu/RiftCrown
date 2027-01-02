import './bell.css'
import './chat-entry.js'
import './press.js'
import { notesFor, current, subscribe } from './scrims-store.js'
import { swipe } from './swipe.js'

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
  const known = seen[viewer] ??= { read: 0, toasted: 0, cleared: 0, gone: [] }
  if (Array.isArray(saved?.gone)) known.gone = [...new Set([...known.gone, ...saved.gone])].slice(-60)
  for (const field of ['read', 'toasted', 'cleared']) if (saved?.[field] > known[field]) known[field] = saved[field]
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
<div id="bell-panel" class="bell-panel" role="region" aria-label="Уведомления" hidden><p class="bell-title">Уведомления <span>Демо</span></p><ul></ul>
  <button type="button" class="bell-clear">Очистить уведомления</button></div>`
const [button, panel] = root.children
const badge = button.querySelector('b')
const list = panel.querySelector('ul')
const clear = panel.querySelector('.bell-clear')
const toasts = node('div', 'toasts')
toasts.setAttribute('role', 'status')
document.body.append(toasts)

const bin = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>'

export function toast({ title, text, undo, onRemove }) {
  const item = node('div', 'toast')
  const surface = node('div', 'toast-surface')
  const copy = node('div')
  copy.append(node('strong', '', title), node('p', '', text))
  const progress = node('span', 'toast-time')
  progress.setAttribute('aria-hidden', 'true')
  const remove = node('button', 'toast-remove')
  remove.type = 'button'
  remove.innerHTML = bin
  remove.setAttribute('aria-label', 'Удалить уведомление')
  // The keyboard and screen readers delete without a swipe.
  const key = node('button', 'toast-key', 'Удалить')
  key.type = 'button'
  key.onclick = () => row.commit()
  surface.append(copy, key, progress)
  if (undo) {
    const icon = node('span', 'toast-done')
    icon.setAttribute('aria-hidden', 'true')
    surface.prepend(icon)
    const action = node('button', 'undo', 'Отменить')
    action.type = 'button'
    action.onclick = async () => {
      action.disabled = true
      if (await undo()) hide()
      else action.disabled = false
    }
    key.before(action)
  }
  item.append(remove, surface)
  toasts.append(item)

  function hide() {
    timer.cancel()
    // The place of the toast closes together with it, so the others slide down.
    item.style.height = item.offsetHeight + 'px'
    item.getBoundingClientRect()
    item.classList.add('leaving')
    setTimeout(() => item.remove(), 260)
  }
  // One clock for both the countdown and dismissal, including pauses.
  const timer = progress.animate({transform: ['scaleX(1)', 'scaleX(0)']}, {duration: undo ? 8000 : 5000, fill: 'forwards'})
  timer.onfinish = hide
  let hovered = false
  const resume = () => {
    if (!hovered && !row.held() && !item.contains(document.activeElement) && timer.playState === 'paused') timer.play()
  }
  const row = swipe(item, surface, remove, {
    onHold: () => timer.pause(), onRest: resume,
    onCommit: () => {
      onRemove?.()
      hide()
    },
  })
  item.onpointerenter = event => {
    if (event.pointerType === 'touch') return
    hovered = true
    timer.pause()
  }
  item.onpointerleave = () => {
    hovered = false
    resume()
  }
  item.addEventListener('focusin', () => timer.pause())
  item.addEventListener('focusout', event => {
    if (!hovered && !row.held() && !item.contains(event.relatedTarget) && timer.playState === 'paused') timer.play()
  })
}

function render() {
  const { state, viewer } = current()
  const { cleared, gone } = marks(viewer)
  panel.querySelector('.bell-title span').hidden = !viewer || !!current().live
  const notes = (viewer ? notesFor(state, viewer) : []).filter(item => item.id > cleared && !gone.includes(item.id))
  const latest = notes.at(-1)?.id ?? 0
  const { toasted } = marks(viewer)
  if (latest > toasted && !document.hidden) {
    mark(viewer, 'toasted', latest)
    notes.filter(item => item.id > toasted).slice(-3).forEach(item => toast({ ...item, onRemove: () => {
      mark(viewer, 'gone', [...marks(viewer).gone, item.id])
      render()
    } }))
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
  clear.hidden = !notes.length
  if (!notes.length) list.append(node('li', 'bell-empty', 'Уведомлений пока нет.'))
}

function open(value) {
  panel.hidden = !value
  button.setAttribute('aria-expanded', String(value))
  render()
}
button.onclick = () => open(panel.hidden)
clear.onclick = async () => {
  const { state, viewer } = current()
  if (!viewer) return
  const last = notesFor(state, viewer).at(-1)?.id
  if (!last) return
  clear.disabled = true
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) await Promise.all([...list.children].map((row, index) =>
    row.animate({ opacity: 0, transform: 'translateX(28px)' }, { duration: 220, delay: Math.min(index, 8) * 35, easing: 'ease-in', fill: 'forwards' }).finished))
  clear.disabled = false
  mark(viewer, 'cleared', last)
  button.focus()
  render()
}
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
