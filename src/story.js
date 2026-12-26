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
  if (canvas.width === w && canvas.height === h) return
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#080911'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#4b2118'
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
    for (let i = 0; i < 4; i++) {
      const x = w * (0.07 + 0.043 * i),
        y = h * (0.22 + 0.17 * i)
      ctx.strokeStyle = '#8d4a2d'
      ctx.beginPath()
      for (let j = 0; j < 7; j++) {
        ctx.ellipse(x, y, 45, 11, (i * 2 - 4) * 0.26 + j * 0.12, 0, Math.PI * 2)
      }
      ctx.stroke()
      ctx.fillStyle = '#ff9a62'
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
  let top, height, sections
  function measure() {
    top = header.offsetHeight
    height = Math.max(300, innerHeight - top)
    sections = [...page.querySelectorAll('section')].map((section) => [section.id, section.offsetTop])
    if (!reduced) grid(space, innerWidth, innerHeight)
  }
  measure()
  let current
  function highlight(y) {
    const id = sections.findLast(([, start]) => start <= y + top + height * 0.3)?.[0]
    if (id === current) return
    current = id
    for (const a of links) {
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    }
  }
  ScrollTrigger.create({ start: 0, end: 'max', onRefresh: measure, onUpdate: () => highlight(scrollY) })
  highlight(scrollY)
  if (reduced) return

  const lenis = new Lenis({ lerp: 0.115, prevent: (node) => node.tagName === 'DIALOG' })
  lenis.on('scroll', ScrollTrigger.update)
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
  let last = scrollY,
    amount = location.hash ? 0 : 0.0015
  function project(y) {
    if (!amount) {
      page.style.transform = ''
      page.style.transformOrigin = ''
      space.style.clipPath = ''
      return
    }
    // Project the whole document from one vanishing point. Pull the pivot
    // towards the top on the first screen, where no earlier content exists.
    const pivot = Math.min(height * 0.5, y * 0.46)
    const angle = amount * 49
    const focal = height * 1.52
    const scale = 1 - amount * 0.32
    page.style.transformOrigin = '50% ' + (y + top + pivot) + 'px'
    page.style.transform = 'perspective(' + focal + 'px) rotateX(' + angle + 'deg) scaleX(' + scale + ')'

    // Keep the grid outside the text margins. A shallow bow in each edge
    // gives the impression of a continuous curved surface as it recedes.
    const slope = Math.tan((angle * Math.PI) / 180) / focal
    const sides = [[], []]
    for (let i = 0; i <= 12; i++) {
      const u = i / 12
      const edge =
        50 * (1 - scale * (1 + (height * u - pivot) * slope)) + amount * 2.9 * Math.sin(Math.PI * u)
      const row = ' ' + (top + height * u) + 'px'
      sides[0].push(edge + '%' + row)
      sides[1].unshift(100 - edge + '%' + row)
    }
    space.style.clipPath =
      'polygon(0 0,100% 0,100% 100%,' + sides[1].join(',') + ',' + sides[0].join(',') + ',0 100%)'
  }

  // Prime the layers with a subpixel tilt. Leave deep links flat for native anchor placement.
  project(last)
  gsap.ticker.add((seconds, delta) => {
    lenis.raf(seconds * 1000)
    const y = scrollY
    const dy = Math.abs(y - last)
    last = y
    if (!dy && !amount) return
    const step = Math.max(1, Math.min(delta, 40))
    const speed = Math.min(1, dy / (step * 0.82))
    const target = document.querySelector('dialog[open]') ? 0 : (dy ? speed : 0.46)
    amount += (target - amount) * (1 - Math.exp(-step / (target > amount ? 110 : 152)))
    if (amount < 0.001 && !dy && document.querySelector('dialog[open]')) amount = 0
    project(y)
  })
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
  if (document.querySelector('main section')) flight()
  document.fonts.ready.then(() => {
    ScrollTrigger.refresh()
    document.body.dataset.ready = 'true'
  })
}
