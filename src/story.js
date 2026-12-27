import { currentTheme } from './theme.js'
import { themes, mix } from './themes.js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { animateArt } from './flight.js'

gsap.registerPlugin(ScrollTrigger)
const params = new URLSearchParams(location.search)
export const reduced = params.has('reducedMotion') || matchMedia('(prefers-reduced-motion: reduce)').matches

// A fixed reference grid is exposed along both sides of the moving document.
function grid(canvas, w, h) {
  const id = currentTheme()
  if (canvas.width === w && canvas.height === h && canvas.dataset.theme === id) return
  canvas.dataset.theme = id
  const tone = themes[id].color
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#0b0b0d'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = mix('#0b0b0d', tone, 0.26)
  ctx.lineWidth = 0.8
  ctx.beginPath()
  for (let i = -42; i <= 42; i++) {
    ctx.moveTo(w * 0.5 + w * i * 0.012, 0)
    ctx.lineTo(w * 0.5 + w * i * 0.047, h)
  }
  for (let i = 0; i < 34; i++) {
    const y = h * (0.011 * i + 0.00061 * i * i)
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
  }
  ctx.stroke()
  for (const side of [1, -1]) {
    ctx.save()
    if (side < 0) {
      ctx.translate(w, 0)
      ctx.scale(-1, 1)
    }
    for (let i = 0; i < 2; i++) {
      const x = w * (0.092 - 0.033 * i),
        y = h * (0.47 + 0.18 * i)
      ctx.strokeStyle = mix('#0b0b0d', tone, 0.68)
      ctx.beginPath()
      for (let j = 0; j < 7; j++) {
        ctx.ellipse(x, y, 45, 11, (i * 2 - 4) * 0.26 + j * 0.12, 0, Math.PI * 2)
      }
      ctx.stroke()
      ctx.fillStyle = mix(tone, '#ffffff', 0.4)
      ctx.fillRect(x - 5, y - 0.5, 10, 1)
      ctx.fillRect(x - 0.5, y - 5, 1, 10)
    }
    ctx.restore()
  }
}

function flight() {
  const page = document.querySelector('main')
  const space = document.querySelector('#space')
  const header = document.querySelector('header')
  const links = [...header.querySelectorAll('nav a')]
  const briefing = document.querySelector('.briefing')
  const notes = [...briefing.children]
  window.addEventListener('themechange', () => grid(space, innerWidth, innerHeight))
  const rounds = [...page.querySelectorAll('.rounds li')]
  page.toggleAttribute('data-flat', reduced)
  let top, height, sections, roundStart, view, tilted, type
  const farWidth = 0.32, nearWidth = 0.84
  // Measure on resize/content changes only. The inverse local projection keeps stems
  // upright without flattening the actual section, its edges or the artwork.
  function measureType() {
    const selector = `#home .wrap > *, .wrap h2, .wrap .lead, .rounds h3, .rounds p,
      #calendar-link, .days > *, #events > div > *, .pot, .payouts > div > *,
      summary, details p, .prize-copy .cta, .join-copy .cta, .questions .rules-link`
    return [...page.querySelectorAll(selector)].map(node => {
      let x = node.offsetWidth / 2 - page.offsetWidth / 2
      let y = node.offsetHeight / 2
      for (let parent = node; parent && parent !== page; parent = parent.offsetParent) {
        x += parent.offsetLeft
        y += parent.offsetTop
      }
      // The label in a full-width FAQ summary sits at its leading edge.
      if (node.tagName === 'SUMMARY') x -= node.offsetWidth * .28
      return {node, x, y}
    })
  }
  function liftText(scroll) {
    const slope = (1 - farWidth / nearWidth) / view
    for (const {node, x, y} of type) {
      const offset = y - scroll - top
      if (offset < -view * .3 || offset > view * 1.3) continue
      if (!camera.progress) {
        node.style.removeProperty('transform')
        continue
      }
      const depth = 1 - slope * offset
      const stretch = gsap.utils.clamp(.74, node.tagName === 'H1' ? 1.13 : 1.34, 1.1 * nearWidth * view / height * depth)
      const shear = gsap.utils.clamp(-.38, .38, -x * slope * stretch / depth)
      node.style.transform = `matrix(1, 0, ${shear * camera.progress}, ${1 + (stretch - 1) * camera.progress}, 0, 0)`
    }
  }
  const camera = { progress: 0 }
  function project() {
    const t = camera.progress
    liftText(scrollY)
    briefing.style.opacity = gsap.utils.clamp(0, 1, (t - 0.72) / 0.28)
    if (!t) {
      page.style.transform = 'none'
      space.style.clipPath = ''
      return
    }
    // Both edges recede. Interpolate the projected widths so the foreground never zooms in.
    const far = 1 - t + farWidth * t
    const near = 1 - t + nearWidth * t
    const angle = 68 * t
    const rad = angle * Math.PI / 180
    const depth = near / far
    const focal = height * Math.tan(rad) / (depth - 1)
    const vertical = (1 - (1 - height / view) * t) / (depth * Math.cos(rad))
    page.style.transform = `perspective(${focal}px) rotateX(${angle}deg) scale(${far}, ${vertical})`
    const left = [], right = []
    for (let i = 0; i <= 24; i++) {
      const u = i / 24
      const edge = 50 * (1 - far - (near - far) * u) + 1.15 * t * Math.sin(Math.PI * u)
      const row = ' ' + (top + height * u) + 'px'
      left.push(edge + '%' + row)
      right.unshift(100 - edge + '%' + row)
    }
    space.style.clipPath = 'polygon(0 0,100% 0,100% 100%,' + right.join(',') + ',' + left.join(',') + ',0 100%)'
  }
  function measure() {
    top = header.offsetHeight
    height = Math.max(300, innerHeight - top)
    view = height - parseFloat(getComputedStyle(page).marginBottom)
    sections = [...page.querySelectorAll('section')].map((section) => [section.id, section.offsetTop])
    if (!reduced) {
      type = measureType()
      grid(space, innerWidth, innerHeight)
      if (tilted === undefined) {
        tilted = page.toggleAttribute('data-tilted', scrollY > 0)
        camera.progress = Number(tilted)
      }
      project()
      roundStart = document.querySelector('.rounds').offsetTop + document.getElementById('about').offsetTop
    }
    update(scrollY)
  }
  let current
  function update(y) {
    if (!reduced) {
      page.style.transformOrigin = '50% ' + (y + top) + 'px'
      // Even a one-pixel scroll holds the full tilt until the page returns to zero.
      if (tilted !== (y > 0)) {
        tilted = page.toggleAttribute('data-tilted', y > 0)
        gsap.to(camera, {
          progress: Number(tilted),
          duration: 0.62,
          ease: 'power2.inOut',
          overwrite: true,
          onUpdate: project,
        })
      }
      liftText(y)
      const progress = (y + top + view * 0.28 - roundStart) / (view * 0.32)
      rounds.forEach((round, index) => {
        const t = gsap.utils.clamp(0, 1, (progress - index * 0.16) / 0.68)
        round.style.transform = `translateY(${-t * 18}%) scale(${1 - t * 0.26})`
      })
    }
    const id = sections.findLast(([, start]) => start <= y + top + view * 0.38)?.[0]
    if (id === current) return
    current = id
    for (const note of notes) note.hidden = reduced || note.dataset.section !== id
    for (const a of links) {
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    }
  }
  measure()
  ScrollTrigger.create({ start: 0, end: 'max', onRefresh: measure, onUpdate: () => update(scrollY) })
  if (reduced) return

  const lenis = new Lenis({ lerp: 0.115, prevent: (node) => node.tagName === 'DIALOG' })
  lenis.on('scroll', ScrollTrigger.update)
  // Browser focus scrolling uses the projected bounds, which can be far off screen.
  page.addEventListener('focusin', ({ target }) => {
    if (!target.matches(':focus-visible') || target.matches('section')) return
    let start = 0
    for (let node = target; node && node !== page; node = node.offsetParent) start += node.offsetTop
    const position = start - scrollY - top
    if (position < 12 || position + target.offsetHeight > view - 12) {
      lenis.scrollTo(start - top - view * 0.45, { immediate: true })
    }
  })
  function alignHash() {
    const section = sections.find(([id]) => '#' + id === location.hash)
    if (section) lenis.scrollTo(Math.max(0, section[1] - top), { immediate: true })
  }
  window.addEventListener('hashchange', alignHash)
  if (location.hash) {
    // Native fragment placement runs before the fonts and perspective are ready.
    document.fonts.ready.then(() => requestAnimationFrame(alignHash))
  }
  for (const link of document.querySelectorAll('a[href^="#"]')) {
    link.addEventListener('click', (event) => {
      const target = document.getElementById(link.hash.slice(1))
      if (!target || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      // Use layout coordinates even while the paper is transformed.
      lenis.resize()
      const y = Math.max(0, target.offsetTop - top)
      if (location.hash !== link.hash) history.pushState(null, '', link.hash)
      lenis.scrollTo(y, {
        duration: Math.min(1.65, 0.45 + Math.abs(scrollY - y) / 3300),
        easing: gsap.parseEase('power2.inOut'),
        onComplete: () => {
          if (document.activeElement === link && link.matches(':focus-visible')) {
            target.tabIndex = -1
            target.focus({ preventScroll: true })
          }
        },
      })
    })
  }
  gsap.ticker.add((seconds) => lenis.raf(seconds * 1000))
}

export function start() {
  const draw = animateArt(reduced)
  if (!reduced) {
    // Limit canvas redraws on high refresh displays, independent of scrolling.
    let lastDraw = 0
    gsap.ticker.add((time) => {
      if (document.hidden || time - lastDraw < 1 / 80) return
      lastDraw = time
      draw(time)
    })
  }
  flight()
  document.fonts.ready.then(() => {
    ScrollTrigger.refresh()
    document.body.dataset.ready = 'true'
  })
}
