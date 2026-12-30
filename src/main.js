import { icons } from './role-paths.js'
import { tournaments } from './applications.js'
import { localDeadline, localStart } from './local-time.js'
import { days } from './schedule.js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { start, reduced } from './story.js'

const el = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]

if (import.meta.env.MODE === 'pages') {
  el('#join .lead').textContent = 'Попробуйте регистрацию с демопрофилем. Заявка останется в этом браузере.'
  el('[data-section="join"] strong').textContent = 'Демо'
  el('#join .cta span').textContent = 'Демо регистрации'
}

el('.draft-roles').innerHTML = tournaments['rift-crown'].roles.map((name, i) => {
  const [place, map] = icons[i]
  const outline = map ? '<path d="' + map + '" opacity="0.32"/>' : ''
  return '<li><svg viewBox="0 0 34 34" aria-hidden="true">' + outline + '<path d="' + place + '"/></svg>' + name + '</li>'
}).join('')

const buttons = all('.days button')
const startOf = (day, time) => localStart('2027-03-' + (13 + day), time)
el('#roster-deadline').textContent = localDeadline('2027-03-13', '11:45')
function displayDay(index, animate) {
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)))
  el('#brief-date').textContent = buttons[index].querySelector('span').textContent
  el('#brief-times').textContent = days[index].slice(1).map(([time]) => startOf(index, time)).join(' · ')
  el('#events').innerHTML = days[index]
    .map(
      ([time, name, teams, mode]) =>
        `<div><time>${startOf(index, time)}</time><h3>${name}</h3><span>${teams}</span><strong>${mode}</strong></div>`,
    )
    .join('')
  if (animate && !reduced) {
    ScrollTrigger.refresh()
    gsap.from('#events div', { opacity: 0, duration: 0.25, stagger: 0.04 })
  }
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
const calendarUrl = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar' }))
el('#calendar-link').href = calendarUrl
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

start()
