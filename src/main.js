import { initAccount } from './account.js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { start, reduced } from './story.js'

const el = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const route = location.pathname.replace(/\/$/, '')
const hub = route === '/account' || route === '/tournaments'

const days = [
  [
    ['11:00', 'Подтверждение участия', 'Капитаны', '45 минут', 45],
    ['12:00', '1/16 финала', '32 команды', 'BO1', 75],
    ['13:30', '1/8 финала', '16 команд', 'BO1', 75],
    ['15:00', 'Четвертьфиналы', '8 команд', 'BO3', 180],
  ],
  [
    ['11:00', 'Сбор команд', 'Полуфиналисты', '45 минут', 45],
    ['12:00', 'Полуфиналы', '4 команды', 'BO3', 180],
    ['15:30', 'Матч за третье место', '2 команды', 'BO3', 180],
    ['19:00', 'Гранд-финал', '2 команды', 'BO5', 300],
  ],
]
const buttons = all('.days button')
function displayDay(index, animate) {
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)))
  el('#events').innerHTML = days[index]
    .map(
      ([time, name, teams, mode]) =>
        `<div><time>${time}</time><h3>${name}</h3><span>${teams}</span><strong>${mode}</strong></div>`,
    )
    .join('')
  if (animate && !reduced) gsap.from('#events div', { opacity: 0, x: 20, duration: 0.35, stagger: 0.04 })
}
buttons.forEach((btn, i) => (btn.onclick = () => displayDay(i, true)))
displayDay(0)
const events = days.flatMap((list, d) =>
  list.map(([time, name, , , minutes], i) => {
    const hour = String(Number(time.slice(0, 2)) - 3).padStart(2, '0')
    return [
      'BEGIN:VEVENT',
      'UID:riftcrown-' + d + i + '@local',
      'DTSTAMP:20261225T180000Z',
      `DTSTART:202703${13 + d}T${hour}${time.slice(3)}00Z`,
      `DURATION:PT${minutes}M`,
      'SUMMARY:Rift Crown — ' + name,
      'END:VEVENT',
    ].join('\r\n')
  }),
)
const calendar = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//Rift Crown//RU',
  ...events,
  'END:VCALENDAR',
  '',
].join('\r\n')
el('#calendar-link').href = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar' }))

if (hub) {
  const page = route.slice(1)
  document.body.classList.add('hub', page)
  const calendarUrl = el('#calendar-link').href
  el('main').replaceChildren(el('#' + page + '-page').content.cloneNode(true))
  if (el('#download')) el('#download').href = calendarUrl
  document.title = el('h1').textContent + ' · Rift Crown'
  for (const a of all('a[href^="#"]')) a.href = '/' + a.hash
  el('header a[href="' + route + '"]').setAttribute('aria-current', 'page')
}
for (const detail of all('details')) {
  detail.ontoggle = () => {
    if (detail.open) {
      for (const other of all('details')) if (other !== detail) other.open = false
      if (!reduced) gsap.from(detail.querySelector('p'), { opacity: 0, y: -4, duration: 0.35 })
    }
    ScrollTrigger.refresh()
  }
}
function openModal(dialog) {
  dialog.showModal()
  if (!reduced) gsap.fromTo(dialog, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.35 })
}
all('[data-rules]').forEach((button) => (button.onclick = () => openModal(el('#rules-modal'))))
for (const dialog of all('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.onclick = (e) => {
    if (e.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      dialog.close()
  }
}

initAccount(openModal)

start(route)
