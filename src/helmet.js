import { motionOff, subscribeMotion } from './motion.js'
import { Euler, Vector3 } from 'three'
import { themes, mix } from './themes.js'

// Mirror the spatial armour across the ridge. Back plates are painted first.
function sculpt(id) {
  const {color} = themes[id]
  const black = '#110f15'
  const shine = mix(color, '#ffffff', .86)
  const plates = []
  for (const side of [-1, 1]) {
    const part = (paint, ...points) => plates.push({
      paint, points: points.map(([x, y, z]) => new Vector3(x * side, y, z)),
    })
    const steel = mix(color, black, side < 0 ? .68 : .83)
    const light = id === 'cloud' ? (side < 0 ? '#aaa9b4' : '#85818c') : mix(color, '#fff8e4', side < 0 ? .69 : .26)
    const gold = id === 'cloud' ? (side < 0 ? '#5d5a66' : '#dad7d0') : mix(color, side < 0 ? '#ffecd0' : black, .29)
    const top = [0,-78,0], temple = [53,-43,3], ear = [59,5,0], jaw = [37,59,15], end = [0,87,27]
    const brow = [0,-22,64], bridge = [0,14,70], cheek = [39,14,40], chin = [0,69,55]
    const wing = [75,-42,16], eye = [43,-8,44], guard = [54,44,7]
    // Faceted spear with an off-centre ridge and a bevel.
    function blade(a, b, tip, ridge) {
      part(black, a, tip, b)
      part(gold, b, tip, ridge)
      part(light, a, ridge, tip)
      part(steel, a, b, ridge)
    }
    if (id === 'crown') {
      const horn = [130,-89,-29], tip = [104,-16,-11]
      part(black, temple, horn, tip, [65,22,-18], ear, jaw, end, top)
      part(light, [40,-19,0], horn, [98,-38,0])
      part(steel, [40,-19,0], [98,-38,0], [60,-4,12])
      part(black, [58,8,2], [131,-25,-31], [93,16,-14], [41,47,-12])
      part(gold, [51,24,7], [131,-25,-31], [92,5,1])
      part(black, ear, [106,10,-16], [78,41,-26], jaw)
      part(light, [50,46,9], [106,10,-16], [68,38,-11])
    } else if (id === 'aqua') {
      // Swept gill fins and a split trident.
      for (let i = 3; i >= 0; i--) {
        blade([37,-42+i*19,3],[46,-9+i*19,0],[114+i*10,-98+i*46,-39],[74,-40+i*26,-7])
      }
      blade([16,-58,17],[46,-32,6],[54,-104,-5],[35,-62,21])
      wing[1] = -24
    } else if (id === 'cloud') {
      // Layered feathers and a floating, broken halo.
      for (let i = 0; i < 5; i++) {
        blade([36,-47+18*i,2],[36,-11+18*i,3],[148-13*i,-51+34*i,-30],[90-8*i,-18+22*i,-3])
      }
      part(black, [0,-100,0],[62,-89,-20],[91,-60,-20],[57,-81,-17],[0,-89,0])
      part(steel,[0,-89,0],[57,-81,-17],[91,-60,-20],[47,-72,-19],[0,-85,0])
      wing[0] = 62
      eye[1] = 1
    } else if (id === 'mocha') {
      // Thick, upward curled horns.
      const knuckle = [110,-9,-10], tip = [114,-97,-18], root = [44,-42,5]
      part(black, root,[76,-14,-8],[97,-35,-6],tip,[137,-34,-32],knuckle,[89,20,1],ear)
      blade([97,-35,-6],knuckle,tip,[123,-45,-9])
      blade(root,[85,19,3],knuckle,[82,-5,10])
      part(steel,root,ear,[85,19,3])
      blade([54,-2,0],jaw,[89,58,-25],[61,34,10])
      wing[1] = -53
      guard[0] = 69
      end[1] = 77
    } else if (id === 'peach') {
      const tip = [102,-93,-12]
      part(black, [18,-52,0],tip,[78,15,0],jaw)
      part(light,[18,-52,0],tip,[59,-59,13],ear)
      part(gold,tip,[78,15,0],ear,[83,-60,12])
      blade(ear,[34,43,9],[113,5,-20],[73,22,10])
      blade([57,25,5],jaw,[89,49,-16],[62,38,5])
      wing[0] = 64
      eye[1] = -17
      chin[1] = 58
    } else if (id === 'magenta') {
      for (const [x,y,a,b] of [[45,-106,20,-45],[94,-82,42,-30],[144,-29,52,2],[124,41,49,26],[63,92,37,43]]) {
        blade([a,b-28,3],[a,b+21,0],[x,y,-28],[(a+x)/2,(b+y)/2,16])
      }
      wing[0] = 92
      wing[1] = -30
      eye[1] = -15
    } else {
      // A broken orbital ring, temple crystals, narrow visor.
      for (let i = 0; i < 8; i++) {
        const point = (n,r) => [r*Math.sin(n*.38), 3-r*Math.cos(n*.38),-30]
        part(i%2 ? light : steel, point(i,106), point(i+.94,106),point(i+.94,95),point(i,95))
      }
      for (const y of [-51,0,51]) {
        const x = y ? 102 : 128
        blade([x-14,y,0],[x+14,y,0],[x,y-28,7],[x,y+28,7])
      }
      guard[1] = 59
      wing[1] = -15
      eye[1] = 3
    }
    part(black, top, temple, ear, jaw, end, [0,0,50])
    part(steel, top, [30,-61,24], brow)
    part(light, top, [37,-67,6], [30,-61,24])
    part(black, [30,-61,24], temple, brow)
    part(gold, [30,-61,24], [37,-67,6], temple)
    part(steel, [30,-61,24], [45,-36,27], [13,-24,52])
    part(black, brow, [56,-28,27], ear, cheek, bridge)
    part(light, brow, wing, [44,-19,44], [0,0,74])
    part(gold, [0,0,74], [44,-19,44], [35,-7,50], bridge)
    part(color, [8,12,65], eye, [32,10,49], [13,17,60])
    part(shine, [11,12,66], [39,-5,46], [29,6,54])
    part(light, eye, wing, [54,7,28], cheek)
    part(steel, cheek, [54,7,28], guard, jaw)
    part(black, cheek, jaw, end, chin)
    part(gold, [54,7,28], [63,44,15], jaw)
    part(light, jaw, [63,44,15], end)
    part(steel, cheek, chin, [0,21,74])
    part(black, [0,21,74], [28,25,53], chin)
    part(gold, [0,21,74], [47,5,42], [29,25,53])
    part(light, [0,21,74], [9,-5,69], bridge, [0,40,78])
    part(gold, [0,40,78], chin, [6,51,66])
    if (id === 'aqua' || id === 'crown') {
      part(steel, [0,-96,35], [15,-47,56], [0,-6,77])
      part(light, [0,-96,35], [4,-46,70], [0,-6,77])
      part(color, [0,-60,71], [6,-42,72], [0,-26,76])
    } else if (id === 'peach') {
      part(light,[0,20,76],[19,44,62],[0,59,68])
      part(black,[0,42,78],[10,43,69],[0,49,78])
      part(color,[0,-51,62],[11,-39,64],[0,-16,75])
    } else if (id === 'mocha') {
      blade([0,-75,29],[30,-55,31],[0,8,78],[16,-26,64])
      part(light,cheek,[30,49,57],[0,63,61],[0,38,77])
      part(black,[0,39,78],[18,40,67],[10,47,70],[0,52,72])
    } else {
      const peak = id === 'peri' ? -79 : -56
      blade([0,5,78],[37,-42,44],[0,peak,51],[15,-37,72])
      part(black,[0,peak,51],[15,-37,72],[0,-10,78])
      part(color,[0,peak+14,63],[8,-37,77],[0,-18,80])
      if (id === 'peri') part(shine,[0,-46,80],[4,-36,80],[0,-27,80])
      if (id === 'magenta') blade([28,24,55],cheek,[24,83,27],[39,46,48])
    }
  }
  return {plates, stroke: mix(color, '#ffffff', .69)}
}

const models = new Map()
const turn = new Euler()
const rotated = new Vector3()

function paintModel(canvas, id, t = 0) {
  if (!models.has(id)) models.set(id, sculpt(id))
  const model = models.get(id)
  const ctx = canvas.getContext('2d')
  const {width, height} = canvas
  if (!width || !height) return
  const scale = Math.min(width / 310, height / 226)
  ctx.setTransform(scale, 0, 0, scale, width / 2, height / 2 + scale * 4 * Math.sin(t))
  ctx.clearRect(-width / scale, -height / scale, 2 * width / scale, 2 * height / scale)
  turn.set(0.04 * Math.sin(t), -0.125 * Math.sin(t * 0.68), 0.016 * Math.sin(t))
  for (const {paint, points} of model.plates) {
    ctx.beginPath()
    for (const point of points) {
      const {x, y, z} = rotated.copy(point).applyEuler(turn)
      const projection = 650 / (650 - z)
      ctx.lineTo(x * projection, y * projection)
    }
    ctx.closePath()
    ctx.fillStyle = paint
    ctx.fill()
    ctx.strokeStyle = model.stroke
    ctx.lineWidth = width < 200 ? 1 : .48
    ctx.stroke()
  }
}

export function drawHelmet(canvas) {
  let id, frame, last = 0, visible = false
  const render = time => paintModel(canvas, id || 'crown', time)
  function tick(time) {
    if (time - last >= 1000 / 40) {
      render(time / 1000)
      last = time
    }
    frame = requestAnimationFrame(tick)
  }
  function sync() {
    cancelAnimationFrame(frame)
    if (motionOff()) {
      canvas.getAnimations().forEach(animation => animation.cancel())
      render(0)
    }
    else if (visible && !document.hidden) frame = requestAnimationFrame(tick)
  }
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(canvas.clientWidth * ratio)
    canvas.height = Math.round(canvas.clientHeight * ratio)
    render(0)
  }).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(canvas)
  subscribeMotion(sync)
  document.addEventListener('visibilitychange', sync)

  return key => {
    if (key === id) return
    canvas.getAnimations().forEach(animation => animation.cancel())
    if (id && !motionOff()) canvas.animate([
      {opacity: .18, transform: 'perspective(520px) rotateY(-46deg) scale(.8)'},
      {opacity: 1, transform: 'perspective(520px) rotateY(0deg) scale(1)'},
    ], {duration: 340, easing: 'cubic-bezier(.16,.76,.32,1)'})
    id = key
    render(0)
  }
}

export function preview(canvas, id) {
  canvas.width = 160
  canvas.height = 120
  paintModel(canvas, id)
}
