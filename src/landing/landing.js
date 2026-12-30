import { motionOff, setupMotion, subscribeMotion } from '../motion.js'
import { localStart } from '../local-time.js'
import { days } from '../schedule.js'
import { monolith } from './monolith.js'

setupMotion()
monolith(document.querySelector('.monolith'))

const list = document.querySelector('.timeline')
const buttons = document.querySelectorAll('.switcher button')
function showDay(day) {
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === day)))
  list.innerHTML = days[day].map(([time, name, teams, format]) =>
    `<li><time datetime="2027-03-${13 + day}T${time}:00+03:00">${localStart('2027-03-' + (13 + day), time)}</time><h3>${name}</h3><p>${teams} · ${format}</p></li>`
  ).join('')
}
buttons.forEach((button, day) => button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') === 'true') return
  showDay(day)
  if (!motionOff()) list.animate({opacity:[.5,1],translate:[day ? '12px' : '-12px','0']}, {duration:220})
}))
showDay(0)

const reveal = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting) continue
    reveal.unobserve(target)
    target.classList.add('visible')
  }
})
for (const item of document.querySelectorAll('.platform section:not(.opening)')) reveal.observe(item)
subscribeMotion(() => {
  if (motionOff()) list.getAnimations().forEach(animation => animation.cancel())
})
