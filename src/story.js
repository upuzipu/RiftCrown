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
  const title = page.querySelector('#home h1')
  const space = document.querySelector('#space')
  const header = document.querySelector('header')
  const links = [...header.querySelectorAll('nav a')]
  const briefing = document.querySelector('.briefing')
  window.addEventListener('themechange', () => grid(space, innerWidth, innerHeight), {signal})
  const rounds = [...page.querySelectorAll('.rounds li')]
  page.toggleAttribute('data-flat', reduced)
  for (const note of briefing.children) note.hidden = reduced
  let top, height, width, sections, roundStart, view, tilted, type, art
  const finishPrep = () => document.body.removeAttribute('data-preparing-flight')
  const farWidth = 0.32, nearWidth = 0.84
  // Cache layout coordinates before applying the camera. Each note travels with
  // its own target, even while the next section is entering the frame.
  const callouts = [...briefing.querySelectorAll('p')].map(label => ({
    label,
    right: label.matches(':last-child'),
  }))
  function centerOf(node) {
    let x = (node.offsetWidth - page.offsetWidth) / 2
    let y = node.offsetHeight / 2
    for (let parent = node; parent && parent !== page; parent = parent.offsetParent) {
      x += parent.offsetLeft
      y += parent.offsetTop
    }
    return { x, y }
  }

  function measureCallouts() {
    for (const note of callouts) {
      const { label } = note
      note.y = centerOf(page.querySelector(label.dataset.anchor)).y
      note.width = label.offsetWidth
      note.height = label.offsetHeight
    }
  }

  function trackCallouts(scroll) {
    const { far, slope, rise } = camera
    for (const { label, y, right, width: span, height: h } of callouts) {
      const offset = y - scroll - top
      const depth = 1 - slope * offset
      if (offset <= 0 || depth <= 0) {
        label.style.opacity = 0
        continue
      }
      const dy = rise * offset / depth
      const edge = width * .5 * (1 - far / depth)
      const scale = .61 + .83 * dy / height
      const free = edge - span * scale
      if (free <= 0 || dy > height) {
        label.style.opacity = 0
        continue
      }
      const x = right ? width - edge : free
      label.style.transform = `translate3d(${x}px,${top + dy}px,0) scale(${scale})`
      label.style.opacity = Math.min(1, free / (width * .038), dy / (h * scale))
    }
  }

  function measureType() {
    const selector = `#home .wrap > *, .wrap h2, .wrap .lead, .rounds b, .rounds h3, .rounds p,
      #calendar-link, .days > *, #events > div, .pot, .payouts > div,
      summary, details p, .prize-copy .cta, .join-copy .cta, .questions .rules-link`
    const labels = [...page.querySelectorAll(selector)].map(node => ({
      node, ...centerOf(node),
      display: node.matches('h1, h2:not(.prize-copy h2), .pot'),
      tall: node.matches('#join h2, #faq h2, .pot'),
      size: node.offsetHeight,
      hero: node.tagName === 'H1',
    }))
    // Promote the moving rows only. Otherwise each matrix change repaints
    // a large part of the 3D sheet, including every layer of text shadow.
    for (const {node} of labels) node.style.willChange = 'transform'
    return labels
  }

  function liftText(scroll) {
    const { progress: t, slope, far, rise } = camera
    for (const {node, x, y, display, hero, tall, size} of type) {
      const offset = y - scroll - top
      if (offset < -view * .3 || offset > view * 1.3) continue
      if (!t) {
        node.style.removeProperty('transform')
        continue
      }
      const depth = 1 - slope * offset
      const compensation = far * depth / rise
      // Cancel the floor's skew about the centre of each line. Large headings
      // stand on their own base with a narrower top, like a sign on the page.
      const ratio = display ? 1.24 : 1.04
      const limit = hero ? 1 : tall ? 1.29 : display ? 1.8 : 1.34
      const stretch = 1 + (Math.min(limit, ratio * compensation) - 1) * t
      const width = display ? 1 - t * .105 : 1
      const skew = slope * stretch / depth
      const taper = display ? .18 * t / size : 0
      node.style.transform = `matrix3d(${width},0,0,0,${-x*skew},${stretch},0,${skew-taper},0,0,1,0,0,0,0,1)`
    }
  }
  // Face the camera while keeping each illustration's centre on its section.
  // Cancel the floor's perspective across the canvas, then use one scale for
  // both axes. Leave room at the top corners for the narrowing page edges.
  function projectArt(scroll) {
    const { far, slope, rise, progress } = camera
    const ratio = progress ? far / rise : 1
    for (const { node, x, y, aspect } of art) {
      const depth = 1 - slope * (y - scroll - top)
      if (!progress || depth <= 0) {
        node.style.removeProperty('transform')
        continue
      }
      const scale = 1 / (1 + slope * ratio * aspect * width / 2)
      const stretch = scale * ratio * depth
      const skew = scale * ratio * slope
      node.style.transform = `matrix3d(${scale},0,0,0,${-x * skew},${stretch},0,${skew},0,0,1,0,0,0,0,1)`
    }
  }
  const camera = { progress: 0, slope: 0 }
  function project() {
    const t = camera.progress
    title.style.setProperty('--title-depth', t)
    briefing.style.opacity = t ? gsap.utils.clamp(0, 1, (t - .88) / .12) : ''
    ornaments.hidden = false
    ornaments.toggleAttribute('data-playing', t > 0)
    if (!t) {
      page.style.transform = ''
      liftText(scrollY)
      projectArt(scrollY)
      return
    }
    const far = 1 - t + farWidth * t
    const near = 1 - t + nearWidth * t
    const angle = 68 * t
    const rad = angle * Math.PI / 180
    const depth = near / far
    const focal = height * Math.tan(rad) / (depth - 1)
    // The projected position of a point d pixels down the page is
    // rise * d / (1 - slope * d). Use this same camera for both margins.
    camera.far = far
    camera.rise = (1 - (1 - height / view) * t) / depth
    camera.slope = camera.rise * Math.tan(rad) / focal
    const vertical = camera.rise / Math.cos(rad)
    page.style.transform = `perspective(${focal}px) rotateX(${angle}deg) scale(${far}, ${vertical})`
    liftText(scrollY)
    projectArt(scrollY)
    trackCallouts(scrollY)
  }
  function measure() {
    width = innerWidth
    top = header.offsetHeight
    height = Math.max(300, innerHeight - top)
    view = height - parseFloat(getComputedStyle(page).marginBottom)
    sections = [...page.querySelectorAll('section')].map((section) => [section.id, section.offsetTop])
    if (!reduced) {
      measureCallouts()
      type = measureType()
      art = [...page.querySelectorAll('.art')].map(node => ({
        node, ...centerOf(node),
        // The scene fits an 825 × 735 box inside the full section canvas (flight.js).
        aspect: Math.min(node.offsetHeight / node.offsetWidth, 735 / 825),
      }))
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
        finishPrep()
        tilted = page.toggleAttribute('data-tilted', y > 0)
        gsap.to(camera, {
          progress: Number(tilted),
          duration: 0.62,
          ease: 'power2.inOut',
          overwrite: true,
          onUpdate: project,
        })
      }
      if (!gsap.isTweening(camera) && camera.progress) {
        liftText(y)
        projectArt(y)
        trackCallouts(y)
      }
      const progress = (y + top + view * 0.28 - roundStart) / (view * 0.32)
      rounds.forEach((round, index) => {
        const t = gsap.utils.clamp(0, 1, (progress - index * 0.16) / 0.68)
        round.style.transform = `translateY(${-t * 18}%) scale(${1 - t * 0.26})`
      })
    }
    const id = sections.findLast(([, start]) => start <= y + top + view * 0.38)?.[0]
    if (id === current) return
    current = id
    for (const a of links) {
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    }
  }
  measure()
  // Paint the first perspective, title shadow and translucent callouts before input.
  if (initial && !reduced && !tilted && (!location.hash || location.hash === '#home')) {
    document.body.setAttribute('data-preparing-flight', '')
    requestAnimationFrame(() => requestAnimationFrame(finishPrep))
  }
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
    finishPrep()
    gsap.ticker.remove(tick)
    gsap.killTweensOf(camera)
    trigger.kill()
    lenis.destroy()
    for (const {node} of type) {
      node.style.removeProperty('will-change')
      node.style.removeProperty('transform')
    }
    for (const {node} of art) node.style.removeProperty('transform')
    for (const round of rounds) round.style.removeProperty('transform')
    title.style.removeProperty('--title-depth')
    page.removeAttribute('data-tilted')
    page.style.transform = 'none'
    page.style.transformOrigin = ''
    ornaments.hidden = true
    briefing.style.opacity = 0
  }
}

export function start() {
  setupMotion()
  // Keep the separate T and its kerning in the shadow, without duplicating
  // the title in selection or the accessible name.
  for (const part of document.querySelectorAll('#home h1 span')) {
    part.dataset.shadow = part.firstChild.textContent
  }
  const leader = document.querySelector('#leader').content
  for (const label of document.querySelectorAll('.briefing p')) label.append(leader.cloneNode(true))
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
