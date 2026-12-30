import './bell.js'

const nav = document.querySelector('.tournament-nav')
const button = nav.querySelector('.nav-toggle')
const links = nav.querySelector('#tournament-links')

function expand(value) {
  links.hidden = !value
  button.setAttribute('aria-expanded', String(value))
}

button.addEventListener('click', () => expand(links.hidden))
nav.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !links.hidden) {
    expand(false)
    button.focus()
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    expand(true)
    const down = event.key === 'ArrowDown'
    const next = down ? event.target.nextElementSibling : event.target.previousElementSibling
    const wrap = down ? links.firstElementChild : links.lastElementChild
    const target = next?.matches('a') ? next : wrap
    target.focus()
  }
})

function dismiss(event) {
  if (!links.hidden && !nav.contains(event.target)) expand(false)
}
document.addEventListener('pointerdown', dismiss)
document.addEventListener('focusin', dismiss)
window.addEventListener('pageshow', () => expand(false))
