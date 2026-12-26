import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { createFlight } from './flight.js'

gsap.registerPlugin(ScrollTrigger)
const params = new URLSearchParams(location.search)
export const reduced = params.has('reducedMotion') || matchMedia('(prefers-reduced-motion: reduce)').matches
const still = params.has('screenshot')

function ease(t, from, to) {
  const x = Math.max(0, Math.min(1, (t - from) / (to - from)))
  return x * x * (3 - 2 * x)
}

export function start(route) {
  const sections = [...document.querySelectorAll('main section')]
  const frames = sections.map((s) => s.querySelector('.frame'))
  const links = [...document.querySelectorAll('nav a')]
  const bar = document.querySelector('.flight-bar')
  const next = bar.querySelector('.next')
  const hub = !sections.length
  const flight = createFlight(document.getElementById('flight'))
  const mode = matchMedia('(min-height: 540px)')
  const enabled = () => !reduced && mode.matches && !hub
  let position = hub ? (route === '/account' ? 5 : 3) : 0
  let active = -1
  let initialSection = sections.find((section) => '#' + section.id === location.hash)
  let step = 1
  let lenis, settleTimer, shortcut

  function setChapter(n) {
    active = n
    const last = n === frames.length - 1
    bar.classList.toggle('end', last)
    bar.querySelector('.current').textContent = String(n + 1).padStart(2, '0')
    next.href = '#' + sections[last ? 0 : n + 1].id
    next.querySelector('span').textContent = last ? 'Наверх' : 'Листайте вниз'
    for (const link of links) {
      if (link.hash === '#' + sections[n].id) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
    frames.forEach((frame, i) => {
      frame.inert = enabled() && i !== n
    })
  }

  function project() {
    if (!enabled()) return
    let progress = gsap.utils.clamp(0, frames.length - 1, window.scrollY / step)
    if (Math.abs(progress - Math.round(progress)) * step < 1) progress = Math.round(progress)
    // A direct link uses one continuous passage, even across several chapters.
    if (shortcut) {
      const { from, to } = shortcut
      const t = (progress - from) / (to - from)
      const dir = Math.sign(to - from)
      progress = t < 0.5 ? from + dir * t : to - dir * (1 - t)
    }
    if (progress === position && active !== -1) return
    position = progress
    const n = Math.round(progress)
    if (active !== n) setChapter(n)
    frames.forEach((frame, i) => {
      if (i !== n) {
        if (!frame.hasAttribute('aria-hidden')) frame.setAttribute('aria-hidden', 'true')
        return
      }
      frame.removeAttribute('aria-hidden')
      const d = progress - i
      const retreat = ease(d, 0, 0.51)
      const approach = ease(-d, 0, 0.54)
      const tilt = 68 * retreat + 40 * approach
      const y = -85 * retreat + 26 * approach
      const z = -56 * retreat - 320 * approach ** 2
      const transform = d === 0 ? '' : `perspective(105vw) translate3d(0,${y}vh,${z}vw) rotateX(${tilt}deg)`
      const alpha = 1 - ease(Math.abs(d), 0.32, 0.49)
      document.body.classList.toggle('in-flight', Math.abs(d) > 0.035)
      frame.style.transform = transform
      frame.style.opacity = alpha
      flight.project(
        progress - Math.floor(progress),
        transform,
        alpha,
        shortcut ? Math.min(shortcut.from, shortcut.to) : Math.floor(progress),
      )
    })
    if (still) flight.draw(position, 0)
  }

  function measure() {
    flight.resize()
    if (!hub) {
      document.body.classList.toggle('stage', enabled())
      active = -1
      step = sections.at(-1).offsetTop / (sections.length - 1)
      if (initialSection) {
        initialSection.scrollIntoView()
        initialSection = null
      }
      if (enabled()) project()
      else
        for (const frame of frames) {
          frame.inert = false
          frame.removeAttribute('aria-hidden')
          frame.removeAttribute('style')
        }
    }
    flight.draw(position, 0)
  }

  measure()
  window.addEventListener('resize', measure)
  function interrupt() {
    if (!shortcut) return
    shortcut = null
    lenis.scrollTo(position * step, { immediate: true })
  }
  if (!hub) {
    if (!reduced && !still) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, prevent: (node) => node.tagName === 'DIALOG' })
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add((t) => lenis.raf(t * 1000))
      // After a deliberate wheel gesture, finish the flight even on a short mouse wheel.
      let origin
      lenis.on('virtual-scroll', ({ event, deltaY }) => {
        if (!enabled() || !deltaY || event.ctrlKey || document.querySelector('dialog[open]')) return
        interrupt()
        if (!settleTimer) origin = Math.round(position)
        clearTimeout(settleTimer)
        settleTimer = setTimeout(() => {
          settleTimer = null
          if (!enabled() || document.querySelector('dialog[open]')) return
          const goal = lenis.targetScroll / step
          const direction = Math.sign(goal - origin)
          const index =
            Math.abs(goal - origin) > 0.075 && Math.round(goal) === origin
              ? origin + direction
              : Math.round(goal)
          const target = sections[index].offsetTop
          lenis.scrollTo(target, {
            duration: 0.5 + (0.77 * Math.abs(target - scrollY)) / step,
            easing: gsap.parseEase('power1.inOut'),
          })
        }, 190)
      })
      // Also handle dragging the native scrollbar and keyboard navigation.
      window.addEventListener('scrollend', () => {
        if (!enabled() || settleTimer || lenis.isScrolling || document.querySelector('dialog[open]')) return
        const destination = sections[Math.round(position)].offsetTop
        if (Math.abs(destination - scrollY) > 1) lenis.scrollTo(destination, { duration: 0.56 })
      })
    }
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: project, onRefresh: measure })
    for (const link of document.querySelectorAll('a[href^="#"]')) {
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        clearTimeout(settleTimer)
        settleTimer = null
        const hash = link.hash
        const target = document.querySelector(hash)
        const end = () => {
          shortcut = null
          history.replaceState(null, '', hash)
        }
        if (lenis) {
          interrupt()
          const to = sections.indexOf(target)
          if (enabled() && Number.isInteger(position) && Math.abs(position - to) > 1)
            shortcut = { from: position, to }
          lenis.scrollTo(target, {
            duration: shortcut ? 1.48 : 0.98 + (0.245 * Math.abs(target.offsetTop - scrollY)) / step,
            easing: gsap.parseEase('power1.inOut'),
            onComplete: end,
          })
        } else {
          target.scrollIntoView()
          end()
        }
      })
    }
  }

  if (!still && !reduced) {
    gsap.ticker.add((time) => {
      if (!hub && !enabled()) return
      if (!document.hidden && !document.querySelector('dialog[open]')) flight.draw(position, time)
    })
  }
  document.fonts.ready.then(() => {
    ScrollTrigger.refresh()
    if (still && !hub && params.has('p')) scrollTo(0, Number(params.get('p')) * step * (sections.length - 1))
    document.body.dataset.ready = 'true'
    if (still) document.body.id = 'screenshot-ready'
  })
}
