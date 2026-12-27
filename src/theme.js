import { themeKey, themes } from './themes.js'

const root = document.documentElement
export const currentTheme = () => Object.hasOwn(themes, root.dataset.theme) ? root.dataset.theme : 'crown'

function apply(id) {
  const key = Object.hasOwn(themes, id) ? id : 'crown'
  if (currentTheme() === key) return
  const {color, accent} = themes[key]
  root.dataset.theme = key
  root.style.setProperty('--swatch', accent || color)
  window.dispatchEvent(new Event('themechange'))
}

export function chooseTheme(id) {
  apply(id)
  try {
    localStorage.setItem(themeKey, id)
  } catch {
    // The current page still works in browsers that block local storage.
  }
}

window.addEventListener('storage', event => {
  if (event.key === themeKey || !event.key) apply(event.newValue)
})
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    try { apply(localStorage.getItem(themeKey)) } catch { /* Storage is disabled. */ }
  }
})
