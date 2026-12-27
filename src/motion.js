const key = 'rift-crown:pause-motion'
const system = matchMedia('(prefers-reduced-motion: reduce)')
const forced = new URLSearchParams(location.search).has('reducedMotion')
const listeners = new Set()
let paused = false
try { paused = localStorage.getItem(key) === '1' } catch { /* Per-tab preference. */ }

export const motionOff = () => forced || system.matches || paused

export function subscribeMotion(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function setupMotion() {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'motion-toggle'
  button.setAttribute('role', 'switch')
  button.setAttribute('aria-label', 'Анимации')
  button.innerHTML = '<span>Анимации</span><i aria-hidden="true"></i>'
  document.querySelector('header .tools').prepend(button)

  let previous
  function sync() {
    const off = motionOff()
    button.disabled = system.matches || forced
    button.title = button.disabled ? 'Включено уменьшение движения' :
      off ? 'Включить анимации' : 'Отключить анимации'
    button.setAttribute('aria-checked', String(!off))
    document.documentElement.toggleAttribute('data-static', off)
    if (previous !== undefined && previous !== off) listeners.forEach(fn => fn())
    previous = off
  }
  button.onclick = () => {
    paused = !paused
    try { localStorage.setItem(key, paused ? '1' : '0') } catch { /* Keep it in memory. */ }
    sync()
  }
  system.addEventListener('change', sync)
  window.addEventListener('storage', event => {
    if (event.key === key || !event.key) {
      paused = event.newValue === '1'
      sync()
    }
  })
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      try { paused = localStorage.getItem(key) === '1' } catch { /* Keep the tab preference. */ }
      sync()
    }
  })
  sync()
}
