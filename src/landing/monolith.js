import { motionOff, subscribeMotion } from '../motion.js'
import { currentTheme } from '../theme.js'
import { mix, themes } from '../themes.js'

const {sin, cos, PI} = Math
// CTL's three silhouettes in the same 100-unit space as citadel.svg, centred on the origin.
const wing = [[-44,-23],[-24,-35],[-24,9],[-4,21],[-4,44],[-44,21]]
const core = [[0,-45],[18,-24],[18,4],[0,15],[-18,4],[-18,-24]]
const pieces = [wing, core, wing.map(([x,y]) => [-x,y])]

function palette() {
  const theme = themes[currentTheme()]
  const accent = theme.accent || theme.color
  return [accent, mix(accent,'#ffffff',.54), mix(accent,'#080810',.38), mix(accent,'#080810',.76)]
}

function draw(ctx, colors, t, yaw, pitch, spread) {
  const [accent, light, dark, shadow] = colors
  function path(points, stroke, weight, fill) {
    ctx.beginPath()
    for (const [x,y] of points) ctx.lineTo(x,y)
    if (fill) {
      ctx.closePath()
      ctx.fillStyle = fill
      ctx.fill()
    }
    ctx.lineWidth = weight
    ctx.strokeStyle = stroke
    ctx.stroke()
  }
  function track(rx, ry, angle, start, length, color, weight) {
    ctx.beginPath()
    ctx.ellipse(0,0,rx,ry,angle,start,start+length)
    ctx.lineWidth = weight
    ctx.strokeStyle = color
    ctx.stroke()
  }

  // Instrument marks remain in screen space while the three pieces turn.
  ctx.save()
  ctx.setLineDash([.22,1.3])
  track(63,63,0,0,2*PI,'#ffffff59',.18)
  ctx.setLineDash([])
  for (let i=0; i<96; i++) {
    const a = i*PI/48
    const radius = i%8 ? 60.6 : 58.8
    path([[radius*cos(a),radius*sin(a)],[61.5*cos(a),61.5*sin(a)]],i%8 ? '#ffffff38' : '#ffffff92',.16)
  }
  for (let i=0; i<4; i++) {
    ctx.rotate(PI/2)
    path([[49,50],[53,50]],'#ffffff85',.19)
    path([[51,48],[51,52]],'#ffffff85',.19)
    track(63,63,0,t*.08,.17,accent,.46)
  }
  ctx.restore()

  const orbit = -.35 + .05*sin(t*.4)
  function satellites(front) {
    track(75,21,orbit,front ? 0 : PI,PI,'#c7c9d566',.16)
    for (let i=0; i<3; i++) {
      const a = i*2*PI/3 + t*.25
      if ((sin(a)>0) !== front) continue
      ctx.save()
      ctx.rotate(orbit)
      ctx.translate(75*cos(a),21*sin(a))
      ctx.rotate(a*.8)
      const r = i ? 1 : 1.65
      path([[0,-r],[r,0],[0,r],[-r,0]],light,.12,accent)
      ctx.restore()
    }
  }
  satellites(false)
  const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch)
  for (const index of yaw < 0 ? [0,2,1] : [2,0,1]) {
    const side = index-1
    function project([x,y],z) {
      x += side*spread
      y += (side ? .32 : -1)*spread - 1.4 + sin(t*.9 + side*.3)*1.3
      const depth = z*cy-x*sy
      const scale = 275/(275-depth*cp+y*sp)
      return [(x*cy+z*sy)*scale,(y*cp+depth*sp)*scale]
    }
    const contour = pieces[index]
    const layer = z => contour.map(p=>project(p,z))
    const shell = layer(7)
    // Dark machined edges, with an inset strip of the player's colour.
    for (const [back,front,color] of [[-12,-9,'#29292f'],[-9,-7,accent],[-7,5,'#18181d'],[5,7,'#6b6c71']]) {
      const far = layer(back), near = layer(front)
      far.forEach(([x,y],i) => {
        const next = (i+1)%far.length
        const cross = (far[next][0]-x)*(near[i][1]-y)-(far[next][1]-y)*(near[i][0]-x)
        if ((side===1 ? -cross : cross) < 0) return
        path([far[i],far[next],near[next],near[i]],'#b2b5bc',.12,color)
      })
    }
    const face = (indices,color) => path(indices.map(i=>shell[i]),'#fffbef9c',.13,color)
    if (!side) {
      shell.push(project([0,-19],17),project([0,5],16))
      face([0,1,6],light)
      face([0,6,5],accent)
      face([1,2,7,6],accent)
      face([5,6,7,4],dark)
      face([4,7,3],shadow)
      face([7,2,3],dark)
    } else {
      shell.push(project([side*34,-16],13),project([side*34,15],15),project([side*12,28],13))
      face([0,1,6],side<0 ? '#f6f5f2' : '#c9cbd0')
      face([6,1,2],side<0 ? '#616369' : '#9799a1')
      face([0,6,7,5],side<0 ? '#222328' : '#393a42')
      face([6,2,7],side<0 ? '#37383e' : '#17171b')
      face([5,7,4],side<0 ? '#17171c' : '#25262b')
      face([7,2,3,8],side<0 ? light : accent)
      face([7,8,4],side<0 ? accent : dark)
      face([8,3,4],shadow)
    }
  }
  satellites(true)
}

export function monolith(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const scene = canvas.parentElement
  let colors = palette()
  let visible = false, frame, last = 0, time = 0
  let x = 0, y = 0, targetX = 0, targetY = 0
  function paint(now) {
    const still = motionOff()
    const dt = Math.min(50,now-last)
    if (!still && visible && !document.hidden) frame = requestAnimationFrame(paint)
    if (!still && dt < 15) return
    last = now
    time += dt/1000
    x += (targetX-x)*.09
    y += (targetY-y)*.09
    const progress = still ? 0 : Math.min(1,window.scrollY/scene.offsetHeight)
    const t = still ? 0 : time
    const yaw = -.28 + sin(.48*t)*.18 + (still ? 0 : x*.27) + progress*.72
    const pitch = -.15 + (still ? 0 : y*.16) + progress*.26
    ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.save()
    ctx.translate(canvas.width/2, canvas.height/2)
    const scale = Math.min(canvas.width/159,canvas.height/140)
    ctx.scale(scale,scale)
    draw(ctx, colors, t, yaw, pitch, progress*12)
    ctx.restore()
  }
  function restart() {
    cancelAnimationFrame(frame)
    last = 0
    paint(performance.now())
  }
  new ResizeObserver(() => {
    const ratio = Math.min(2,devicePixelRatio)
    canvas.width = Math.round(canvas.clientWidth*ratio)
    canvas.height = Math.round(canvas.clientHeight*ratio)
    restart()
  }).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    restart()
  }).observe(canvas)
  scene.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return
    const rect = scene.getBoundingClientRect()
    targetX = 2*(event.clientX-rect.left)/rect.width - 1
    targetY = 2*(event.clientY-rect.top)/rect.height - 1
  })
  scene.addEventListener('pointerleave', () => { targetX = targetY = 0 })
  window.addEventListener('themechange', () => {
    colors = palette()
    restart()
  })
  document.addEventListener('visibilitychange',restart)
  subscribeMotion(restart)
}
