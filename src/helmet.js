import { motionOff, subscribeMotion } from './motion.js'
import { Euler, Quaternion, Vector3 } from 'three'
import { themes, mix } from './themes.js'

function crown({face: part, ink: black, low: steel, light, mid: gold, hue: color, pearl: shine}) {
  const top = [0,-78,0], temple = [53,-43,3], ear = [59,5,0], jaw = [37,59,15], end = [0,87,27]
  const brow = [0,-22,64], bridge = [0,14,70], cheek = [39,14,40], chin = [0,69,55]
  const wing = [75,-42,16], eye = [43,-8,44], guard = [54,44,7]
  const horn = [130,-89,-29], tip = [104,-16,-11]
  part(black, temple, horn, tip, [65,22,-18], ear, jaw, end, top)
  part(light, [40,-19,0], horn, [98,-38,0])
  part(steel, [40,-19,0], [98,-38,0], [60,-4,12])
  part(black, [58,8,2], [131,-25,-31], [93,16,-14], [41,47,-12])
  part(gold, [51,24,7], [131,-25,-31], [92,5,1])
  part(black, ear, [106,10,-16], [78,41,-26], jaw)
  part(light, [50,46,9], [106,10,-16], [68,38,-11])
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
  part(steel, [0,-96,35], [15,-47,56], [0,-6,77])
  part(light, [0,-96,35], [4,-46,70], [0,-6,77])
  part(color, [0,-60,71], [6,-42,72], [0,-26,76])
}

// Coordinates are local to the right half of each mask. Plates run back to front.
// Bent fins wrap around a wide, dark diving visor.
function tide({face, ink, low, mid, light, pearl, hue}) {
  face(ink, [0,-57,8],[42,-62,0],[83,-37,1],[147,-80,-30],[131,-20,-22],[96,20,-7],[61,35,3],[30,67,22],[0,85,32])
  face(mid, [68,-24,-4],[147,-80,-30],[119,-23,-12],[80,6,9])
  face(light, [68,-24,-4],[147,-80,-30],[98,-34,6])
  face(low, [119,-23,-12],[147,-80,-30],[131,-20,-22],[93,21,-4])
  face(ink, [95,-3,-5],[140,14,-30],[73,45,-8],[40,31,9])
  face(mid, [93,6,2],[140,14,-30],[85,30,-3])
  face(hue, [98,12,4],[119,15,-9],[86,21,-2])
  face(low, [0,-66,10],[34,-48,20],[72,-40,14],[0,0,66])
  face(mid, [0,-66,10],[27,-51,20],[0,-30,65])
  face(pearl,[0,-93,-4],[12,-42,43],[0,-28,68])
  face(hue, [0,-93,-4],[3,-46,50],[0,-28,68])
  face(low,[37,14,48],[80,2,14],[65,38,12],[23,68,31])
  for (let i=0;i<3;i++) {
    const x=36-i*4, y=19+i*12
    face(ink,[x,y,52],[x+38-i*5,y-14,21],[x+22-i*4,y+1,19],[x-3,y+9,47])
    face(hue,[x+1,y+2,53],[x+30-i*4,y-8,20],[x,y+6,52])
  }
  face(mid,[0,-34,63],[58,-48,33],[103,-28,8],[74,12,29],[27,29,53],[0,22,71])
  face(light,[0,-34,63],[58,-48,33],[103,-28,8],[43,-34,49],[0,-21,74])
  face(ink,[0,-21,74],[43,-34,49],[92,-25,19],[68,6,33],[25,23,56],[0,14,72])
  face(low,[31,-17,63],[91,-25,19],[71,-5,39],[50,3,51])
  face(hue,[0,-5,76],[74,-16,39],[57,-4,49],[15,5,74],[0,3,77])
  face(pearl,[12,-4,76],[65,-12,49],[39,-5,61])
  face(ink,[0,10,75],[24,24,57],[29,56,35],[0,84,29])
  face(mid,[0,10,75],[16,34,64],[0,72,48])
  face(light,[0,10,75],[5,30,73],[0,71,48])
  face(low,[15,35,64],[24,44,55],[0,84,29])
}

// Large inset eyes, layered flight feathers and a hooked beak.
function owl({face, ink, low, mid, light, pearl, ring}) {
  for (let i=3;i>=0;i--) {
    const x=137-13*i, y=-67+36*i
    face(ink,[42,y+10,1],[x,y,-25],[x-26,y+38,-19],[37,y+55,4])
    face(i%2 ? light : pearl,[58,y+14,11],[x,y,-25],[x-36,y+27,-4],[54,y+33,6])
    face(mid,[54,y+33,6],[x-36,y+27,-4],[x-26,y+38,-19],[44,y+47,5])
  }
  face(light,[0,-83,9],[50,-54,5],[90,4,0],[38,72,19],[0,89,26])
  face(mid,[0,87,27],[24,36,37],[74,21,17],[54,59,8])
  face(pearl,[0,82,32],[56,44,17],[26,77,12])
  face(low,[0,-82,8],[34,-57,34],[0,-25,61])
  face(ink,[0,-66,42],[12,-47,55],[0,-30,62])
  face(pearl,[0,-60,45],[4,-47,59],[0,-35,60])
  ring(42,1,45,38,28,ink,low)
  ring(42,1,32,31,36,mid,pearl)
  ring(42,1,28,27,42,ink,ink)
  ring(42,1,17,17,52,'#f1ae56','#ffe6ab')
  ring(42,1,10,14,57,ink,ink)
  ring(38,-6,4,4,61,pearl,pearl)
  face(ink,[0,-19,62],[38,-50,37],[112,-91,-20],[76,-27,23],[0,7,69])
  face(pearl,[0,-19,62],[39,-56,37],[112,-91,-20],[53,-44,37],[6,-8,64])
  face(mid,[6,-8,64],[53,-44,37],[112,-91,-20],[72,-40,12])
  face(ink,[0,-8,68],[17,18,57],[0,68,49])
  face('#dda05d',[0,-2,76],[12,18,64],[0,57,64])
  face('#fff3bc',[0,-2,76],[5,16,75],[0,40,70])
}

function tiger({face, ink, mid, light, pearl, hue}) {
  const gold = '#ffae1b'
  const stripe = '#221621'
  const tip = [0,-83,9], temple = [71,-45,15], top = [44,-70,18]
  const eye = [26,-5,63], cheek = [71,13,38], chin = [0,86,40]
  const nose = [0,25,78], bridge = [0,-11,61]

  face(ink,[41,-44,8],[60,-77,7],[90,-92,-2],[108,-80,-7],[108,-55,-2],[87,-30,6])
  face(gold,[54,-40,15],[67,-72,9],[90,-86,4],[101,-75,4],[96,-55,9],[81,-39,19])
  face(stripe,[62,-42,18],[76,-68,14],[97,-75,8],[94,-49,14],[82,-38,22])
  face(pearl,[76,-50,20],[88,-64,15],[85,-44,20])
  face(ink,tip,top,[81,-40,11],[100,-8,2],[90,-6,9],[121,24,-6],[88,22,9],[102,55,1],[67,48,17],[61,70,19],chin)
  face(mid,top,temple,[95,-14,8],[54,-8,37])
  face(gold,tip,top,[75,-32,23],cheek,[48,41,38],[0,42,66])
  face(hue,tip,top,[48,-38,41],bridge)
  face(light,tip,[21,-62,32],bridge)
  face(ink,tip,[11,-73,21],[0,-30,59])
  face(stripe,[0,-53,43],[45,-70,20],[24,-52,36],[0,-42,50])
  face(ink,[0,-36,54],[51,-54,32],[33,-38,44],[0,-30,59])
  face(ink,top,temple,[31,-24,52],[52,-46,36])
  face(gold,[48,-8,43],[77,-24,27],[116,20,-3],[72,11,37])
  face(stripe,[45,7,48],[86,-12,22],[72,4,36])
  face(mid,[63,7,40],[96,49,7],[42,32,55])
  face(pearl,[23,15,62],cheek,[94,47,10],[65,40,26],[59,64,23],[27,59,46])
  face(ink,[46,12,52],[85,14,27],[68,24,36])
  face(ink,[42,26,52],[80,40,24],[57,39,39])
  face(ink,[44,39,50],[60,51,30],[43,54,38])

  face(pearl,bridge,[46,-34,44],[69,-30,28],[33,-2,58],[11,7,69])
  face(ink,[9,-10,65],[68,-28,32],[50,3,50],[25,10,57],[34,30,54],[13,13,67])
  face(hue,eye,[49,-15,49],[42,-2,54],[31,2,61])
  face(ink,[32,-7,61],[39,-10,57],[36,1,62])
  face(gold,bridge,[12,-10,64],[19,12,69],[30,25,65],nose)
  face(light,bridge,[9,15,77],nose)
  face(ink,[0,30,71],[36,37,56],[47,55,41],[30,76,38],chin)
  face(light,[0,53,64],[27,58,51],[18,72,48],[0,75,44])
  face(pearl,[0,53,64],[27,58,51],[0,66,54])
  face(pearl,[0,31,76],[29,21,66],[48,36,51],[39,52,55],[14,55,66],[0,46,74])
  face(light,[29,21,66],[48,36,51],[39,52,55])
  face(ink,[18,33,69],[28,34,65],[20,36,68])
  face(ink,[23,40,66],[33,41,61],[24,43,66])
  face(ink,[0,23,80],[17,25,76],[12,35,78],[0,41,80])
  face('#b4502e',[0,24,81],[14,26,77],[0,33,84])
  face(ink,[0,37,82],[4,45,79],[19,54,68],[0,48,77])
}

function fox({face, ink, low, mid, light, pearl}) {
  face(ink,[11,-29,27],[95,-105,-14],[83,-15,2],[36,21,5])
  face(pearl,[9,-26,24],[95,-105,-14],[60,-43,27],[57,-11,28])
  face(mid,[95,-105,-14],[83,-15,2],[60,-43,27])
  face('#b54d36',[86,-84,3],[74,-26,21],[59,-34,29])
  face(light,[0,-53,36],[44,-42,33],[78,-13,27],[121,-19,-16],[65,29,25],[27,71,41],[0,88,49])
  face(pearl,[0,-53,36],[38,-37,38],[0,24,65])
  face(mid,[0,-53,36],[14,-30,45],[0,-9,59])
  face('#a9372f',[0,-35,53],[6,-24,55],[0,-12,60])
  face(ink,[7,25,65],[43,-6,51],[77,-16,26],[49,11,45],[24,18,59])
  face('#a9372f',[12,12,60],[55,-24,42],[41,-5,51])
  face('#ffde87',[22,13,60],[56,-5,51],[38,11,55])
  face(ink,[33,7,58],[39,1,57],[37,13,57])
  face(mid,[79,-7,31],[121,-19,-16],[65,29,25],[34,47,37])
  face(pearl,[11,31,66],[66,11,40],[104,12,4],[32,55,49])
  face('#b54d36',[35,30,57],[84,18,23],[48,32,49])
  face(low,[24,43,60],[85,40,9],[41,52,43])
  face(pearl,[20,38,61],[37,45,54],[10,75,59],[0,81,58])
  face(light,[0,13,61],[17,32,65],[23,51,70],[0,66,79])
  face(ink,[0,52,82],[14,53,75],[0,64,80])
  face(ink,[0,68,72],[17,64,65],[0,73,71])
}

// Serrated temples, tusks and a split jaw.
function thorn({face, ink, low, mid, hue, light, pearl}) {
  face(ink,[13,-26,20],[31,-78,0],[67,-99,-8],[55,-56,8],[66,-5,13])
  face(hue,[13,-26,20],[31,-78,0],[67,-99,-8],[39,-63,21])
  face(light,[39,-63,21],[67,-99,-8],[55,-56,8],[54,-33,41])
  for (let i=0;i<3;i++) {
    const y = -34 + 31*i, x = 119 - i*8
    face(ink,[40,y,12],[x,y-25+i*9,-11],[65,y+36,9],[31,y+38,12])
    face(mid,[60,y+4,30],[x,y-25+i*9,-11],[79,y+14,18])
    face(hue,[65,y+12,24],[x,y-25+i*9,-11],[60,y+25,24])
  }
  face(low,[0,-65,5],[64,-33,26],[67,13,21],[34,75,37],[0,91,36])
  face(hue,[0,-65,5],[22,-41,45],[0,-3,61])
  face(light,[0,-54,34],[7,-37,53],[0,-25,59])
  face(ink,[0,-8,64],[49,-41,42],[83,-24,24],[40,14,57],[0,24,66])
  face(mid,[0,2,68],[44,-44,34],[85,-38,15],[24,1,63])
  face(light,[0,2,68],[26,-20,61],[85,-38,15],[23,-8,64])
  face('#ff414b',[9,3,69],[56,-13,49],[35,9,62])
  face(pearl,[14,4,70],[47,-6,56],[32,6,63])
  face(mid,[12,21,65],[74,-11,28],[54,25,41],[18,37,62])
  face(light,[28,20,62],[74,-11,28],[53,15,51])
  face(ink,[0,22,68],[64,14,50],[34,63,53],[0,59,68])
  for (let i=0; i<3; i++) {
    const x=i*10
    face(pearl,[x,26-i*2,69],[x+10,25-i*2,69],[x+6,40-i*3,72])
    face(light,[x,54-i*2,69],[x+10,51-i*2,69],[x+4,43-i*3,72])
  }
  face(hue,[0,53,72],[43,45,64],[26,78,52],[0,91,36])
  face(low,[0,56,74],[16,66,66],[0,86,47])
  face(pearl,[29,54,67],[57,8,66],[46,49,64])
  face(light,[46,49,64],[57,8,66],[52,37,55])
  face(mid,[0,-4,69],[15,20,69],[0,29,81])
}

// A single eye suspended in an open, segmented astrolabe.
function oracle({side, face, ink, low, mid, light, hue, pearl, ring}) {
  const orbit=(i,r,z)=>[Math.sin(i*Math.PI/12)*r, -Math.cos(i*Math.PI/12)*r,z]
  for(let i=0;i<12;i++){
    const a=orbit(i,101,-7), b=orbit(i+.91,101,-7), c=orbit(i+.91,81,3), d=orbit(i,81,3)
    face(ink,a,b,c,d)
    face(i%2 ? light : mid,a,b,d)
  }
  face(ink,[0,-68,12],[71,-26,11],[119,-4,1],[55,39,22],[0,86,26])
  face(mid,[0,-68,12],[71,-26,11],[0,-32,37])
  face(light,[0,-68,12],[0,-32,37],[44,-38,32])
  face(low,[0,-32,37],[71,-26,11],[119,-4,1],[51,-11,47])
  face(ink,[0,-35,41],[75,-12,41],[0,42,45])
  face(pearl,[0,-26,52],[58,-6,49],[25,18,53],[0,23,55])
  face(light,[58,-6,49],[43,18,51],[0,23,55])
  if (side > 0) {
    ring(0,-2,26,26,61,ink,low)
    ring(0,-2,19,20,65,'#8fe7ee',hue)
    ring(0,-2,7,18,70,ink,ink)
    ring(-8,-10,3,3,75,pearl,pearl)
  }
  face(mid,[0,33,51],[86,12,21],[29,57,38],[0,86,26])
  face(light,[0,33,51],[29,57,38],[0,47,60])
  face(ink,[0,38,58],[14,52,56],[0,95,24])
  face(hue,[0,48,62],[7,57,56],[0,79,44])
  face(low,[0,-98,6],[14,-70,24],[0,-43,49])
  face(pearl,[0,-89,18],[6,-69,31],[0,-58,44])
  face(ink,[126,-34,-10],[144,-1,-9],[126,32,-1],[112,-2,4])
  face(light,[126,-34,-10],[144,-1,-9],[125,6,15])
  face(mid,[126,32,-1],[112,-2,4],[125,6,15])
}

const designs = {crown, aqua: tide, cloud: owl, mocha: tiger, peach: fox, magenta: thorn, peri: oracle}

function sculpt(id) {
  const {color: hue} = themes[id]
  const ink = '#100f19'
  let plates = []
  for (const side of [-1, 1]) {
    const face = (paint, ...points) => plates.push({
      paint, points: points.map(([x, y, z]) => new Vector3(x * side, y, z)),
    })
    function ring(x,y,rx,ry,z,a,b) {
      const point = i => [x + rx*Math.sin(i*Math.PI/6), y - ry*Math.cos(i*Math.PI/6), z]
      const count = 12
      const center = [x,y,z+3]
      face(a, ...Array.from({length:count}, (_,i) => point(i)))
      if (a !== b) face(b, center, ...Array.from({length:count/2+1}, (_,i) => point(i)))
    }
    const original = id === 'crown'
    const low = mix(hue, ink, side < 0 ? .68 : .83)
    const mid = original ? mix(hue, side < 0 ? '#ffecd0' : ink, .29) : mix(hue, ink, side < 0 ? .33 : .54)
    const light = id === 'cloud' ? (side < 0 ? '#c1bfca' : '#85818c') : mix(hue, '#fff8e4', side < 0 ? .69 : .26)
    designs[id]({side, face, ring, hue, ink, low, mid, light, pearl: mix(hue, '#ffffff', .89)})
  }
  // Draw each pair together so the far cheek cannot cover the nose during a turn.
  if (designs[id] === tiger) {
    const right = plates.splice(plates.length / 2)
    plates = plates.flatMap((left, i) => [left, right[i]])
  }
  return {plates, stroke: mix(hue, '#ffffff', .61)}
}

const models = new Map()
const turn = new Euler()
const rotation = new Quaternion()
const rotated = new Vector3()

function paintModel(canvas, id, t = 0) {
  if (!models.has(id)) models.set(id, sculpt(id))
  const model = models.get(id)
  const ctx = canvas.getContext('2d')
  const {width, height} = canvas
  if (!width || !height) return
  const scale = Math.min(width / 316, height / 234)
  ctx.setTransform(scale, 0, 0, scale, width / 2, height / 2 + scale * 4 * Math.sin(t))
  ctx.clearRect(-width / scale, -height / scale, 2 * width / scale, 2 * height / scale)
  turn.set(0.04 * Math.sin(t), -0.125 * Math.sin(t * 0.68), 0.016 * Math.sin(t))
  rotation.setFromEuler(turn)
  const outline = new Path2D()
  ctx.lineJoin = 'round'
  for (const {paint, points} of model.plates) {
    const path = new Path2D()
    for (const point of points) {
      const {x, y, z} = rotated.copy(point).applyQuaternion(rotation)
      const projection = 650 / (650 - z)
      path.lineTo(x * projection, y * projection)
    }
    path.closePath()
    outline.addPath(path)
    ctx.fillStyle = paint
    ctx.fill(path)
    ctx.strokeStyle = model.stroke
    ctx.lineWidth = width < 200 ? .8 : .46
    ctx.stroke(path)
  }
  // Stroke behind the union, so only the outer edge and open cutouts get a keyline.
  ctx.globalCompositeOperation = 'destination-over'
  ctx.strokeStyle = '#100f19'
  ctx.lineWidth = width < 200 ? 9 : 4
  ctx.stroke(outline)
  ctx.globalCompositeOperation = 'source-over'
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
    } else if (visible && !document.hidden) frame = requestAnimationFrame(tick)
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
