import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motionOff, setupMotion, subscribeMotion } from '../motion.js'
import { days } from '../schedule.js'

const matches = document.querySelector('.matchday ol')
for (const [time, name, teams, format] of days[0]) {
  const match = document.createElement('li')
  match.innerHTML = `<time>${time}</time><div><h3>${name}</h3><p>${teams} · ${format}</p></div>`
  matches.append(match)
}

const pour = document.querySelector('.pour')
const bar = document.querySelector('.topbar')
const draw = document.querySelector('.draw')
const packs = document.querySelector('.collection')
const matchday = document.querySelector('.matchday')
const host = document.querySelector('.host')
gsap.registerPlugin(ScrollTrigger)
setupMotion()

// The first three scenes share one background and an unbroken stream.
function palette() {
  const y = window.scrollY + innerHeight / 2
  const cream = y >= draw.offsetTop && y < draw.offsetTop + draw.offsetHeight
  const head = window.scrollY + bar.offsetHeight / 2
  pour.classList.toggle('light', cream)
  bar.classList.toggle('scrolled', window.scrollY > bar.offsetHeight)
  bar.classList.toggle('light', cream || (head >= packs.offsetTop && head < matchday.offsetTop) || head >= host.offsetTop)
}

let artwork
function animate() {
  artwork?.revert()
  const mobile = window.matchMedia('(max-width: 740px)').matches
  artwork = gsap.context(() => {
    const travel = mobile ? -17 : 3
    const gold = document.querySelector('.gold')
    if (motionOff()) {
      // Keep the crown under the stream on small screens without moving the scene.
      if (mobile) gsap.set('.crown', { width:'48vw' })
      return
    }
    gsap.from('.opening .story-copy', { y:28, autoAlpha:0, duration:.75, ease:'power3.out' })
    gsap.to(gold, { xPercent:travel, ease:'none', scrollTrigger:{
      trigger:draw, start:'bottom 70%', end:'bottom top', scrub:true,
    } })
    gsap.fromTo('.ribbon', {yPercent:-7, rotation:-7}, {
      yPercent:7, rotation:8, ease:'none',
      scrollTrigger:{trigger:draw, start:'top bottom', end:'bottom top', scrub:true},
    })
    gsap.from('.gem', {
      yPercent: i => 100 + i * 95, rotation: i => i % 2 ? 110 : -85, ease:'none',
      scrollTrigger:{trigger:draw, start:'top bottom', end:'bottom top', scrub:true},
    })
    for (const section of document.querySelectorAll('.scene:not(.opening), .collection, .matchday, .host')) {
      gsap.from(section.querySelectorAll('h2, .story-copy p, .choices, .story-copy a, li, .pack'), {
        y:36, opacity:0, stagger:.08, duration:.75, ease:'power3.out',
        scrollTrigger:{trigger:section, start:'top 85%', toggleActions:'play none none reverse'},
      })
    }
    gsap.from('.foil', {
      yPercent:16, rotation: i => (i - 1) * 13, ease:'none',
      scrollTrigger:{trigger:packs, start:'top 90%', end:'center center', scrub:true},
    })
    // Finish measuring before the next anchor navigation starts.
    ScrollTrigger.refresh()
  })
}

animate()
subscribeMotion(animate)
window.matchMedia('(max-width: 740px)').addEventListener('change', animate)
window.addEventListener('scroll', palette, {passive:true})
window.addEventListener('resize', palette)
palette()
