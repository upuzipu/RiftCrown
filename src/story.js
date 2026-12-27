import { motionOff, setupMotion, subscribeMotion } from './motion.js'
import { currentTheme } from './theme.js'
import { themes, mix } from './themes.js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { animateArt } from './flight.js'

gsap.registerPlugin(ScrollTrigger)
export let reduced = motionOff()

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
}

function flight(initial) {
  const controller = new AbortController()
  const {signal} = controller
  const ornaments = document.querySelector('.orbits')
  const page = document.querySelector('main')
  const space = document.querySelector('#space')
  const header = document.querySelector('header')
  const links = [...header.querySelectorAll('nav a')]
  const briefing = document.querySelector('.briefing')
  const notes = [...briefing.children]
  window.addEventListener('themechange', () => grid(space, innerWidth, innerHeight), {signal})
  const rounds = [...page.querySelectorAll('.rounds li')]
  page.toggleAttribute('data-flat', reduced)
  let top, height, sections, roundStart, view, tilted, type
  const farWidth = 0.32, nearWidth = 0.84
  // Use the same silhouette for the side grid and the two annotation heads.
  const edgeAt = u => .5 * (1 - farWidth - (nearWidth - farWidth) * u) + .0115 * Math.sin(Math.PI * u)
  const leaders = document.querySelector('.leaders')
  function connect() {
    if (reduced) return
    const label = briefing.querySelector('div:not([hidden]) p')
    if (!label) return
    const w = innerWidth
    const y = briefing.offsetTop + label.offsetHeight
    const drop = Math.min(58, w * .023)
    const end = w * edgeAt((y + drop - top) / height)
    const elbow = end - drop
    const arrow = Math.min(10, w * .005)
    const path = `M${label.offsetLeft},${y} H${elbow} L${end},${y + drop}
      m0,${-arrow} v${arrow} h${-arrow}`
    leaders.firstElementChild.setAttribute('d', path)
    leaders.lastElementChild.setAttribute('d', path)
    leaders.lastElementChild.setAttribute('transform', `translate(${w},0) scale(-1,1)`)
  }
  // Face each label towards the camera. The last column cancels perspective
  // across the label, so both ends of a long heading have the same baseline
  // and vertical stems. The surrounding surface retains its full perspective.
  function measureType() {
    const selector = `#home .wrap > *, .wrap h2, .wrap .lead, .rounds b, .rounds h3, .rounds p,
      #calendar-link, .days > *, #events > div, .pot, .payouts > div,
      summary, details p, .prize-copy .cta, .join-copy .cta, .questions .rules-link`
    const center = page.offsetWidth / 2
    const labels = [...page.querySelectorAll(selector)].map(node => {
      let x = node.offsetWidth / 2 - center
      let y = node.offsetHeight / 2
      for (let parent = node; parent && parent !== page; parent = parent.offsetParent) {
        x += parent.offsetLeft
        y += parent.offsetTop
      }
      return {node, x, y, limit: node.tagName === 'H1' ? 1.10 : 1.34}
    })
    // Promote the moving rows only. Otherwise each matrix change repaints
    // a large part of the 3D sheet, including every layer of text shadow.
    for (const {node} of labels) node.style.willChange = 'transform'
    return labels
  }

  function liftText(scroll) {
    const t = camera.progress
    const slope = (1 - farWidth / nearWidth) / view
    for (const {node, x, y, limit} of type) {
      const offset = y - scroll - top
      if (offset < -view * .3 || offset > view * 1.3) continue
      if (!t) {
        node.style.removeProperty('transform')
        continue
      }
      const depth = 1 - slope * offset
      const stretch = Math.min(limit, 1.04 * nearWidth * view / height * depth)
      const k = slope * stretch / depth * t
      node.style.transform = `matrix3d(1,0,0,0,${-x*k},${1+(stretch-1)*t},0,${k},0,0,1,0,0,0,0,1)`
    }
  }
  const camera = { progress: 0 }
  function project() {
    const t = camera.progress
    liftText(scrollY)
    briefing.style.opacity = leaders.style.opacity = gsap.utils.clamp(0, 1, (t - .97) / .03)
    ornaments.hidden = t === 0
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
      const edge = 100 * t * edgeAt(u)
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
    connect()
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
      if (!gsap.isTweening(camera)) liftText(y)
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
    connect()
    for (const a of links) {
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    }
  }
  measure()
  const trigger = ScrollTrigger.create({ start: 0, end: 'max', onRefresh: measure, onUpdate: () => update(scrollY) })
  if (reduced) return () => {
    controller.abort()
    trigger.kill()
  }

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
  }, {signal})
  function alignHash() {
    const section = sections.find(([id]) => '#' + id === location.hash)
    if (section) lenis.scrollTo(Math.max(0, section[1] - top), { immediate: true })
  }
  window.addEventListener('hashchange', alignHash, {signal})
  if (initial && location.hash) {
    // Native fragment placement runs before the fonts and perspective are ready.
    document.fonts.ready.then(() => requestAnimationFrame(() => { if (!signal.aborted) alignHash() }))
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
    }, {signal})
  }
  const tick = seconds => lenis.raf(seconds * 1000)
  gsap.ticker.add(tick)
  return () => {
    controller.abort()
    gsap.ticker.remove(tick)
    gsap.killTweensOf(camera)
    trigger.kill()
    lenis.destroy()
    for (const {node} of type) {
      node.style.removeProperty('will-change')
      node.style.removeProperty('transform')
    }
    for (const round of rounds) round.style.removeProperty('transform')
    page.removeAttribute('data-tilted')
    page.style.transform = 'none'
    page.style.transformOrigin = ''
    space.style.clipPath = ''
    ornaments.hidden = true
    briefing.style.opacity = leaders.style.opacity = 0
  }
}

export function start() {
  setupMotion()
  const draw = animateArt()
  let lastDraw = 0
  function paint(time) {
    if (document.hidden || time - lastDraw < 1 / 60) return
    lastDraw = time
    draw(time)
  }
  let stop = flight(true)
  if (!reduced) gsap.ticker.add(paint)
  subscribeMotion(() => {
    const y = scrollY
    stop()
    reduced = motionOff()
    gsap.ticker.remove(paint)
    if (reduced) draw(0)
    else gsap.ticker.add(paint)
    stop = flight(false)
    window.scrollTo(0, y)
    ScrollTrigger.refresh()
  })
  document.fonts.ready.then(() => {
    ScrollTrigger.refresh()
    document.body.dataset.ready = 'true'
  })
}
