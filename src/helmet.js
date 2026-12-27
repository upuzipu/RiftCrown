import { Euler, Vector3 } from 'three'

// Half of a tournament helm, mirrored across its ridge. Each plate has its own depth.
const plates = []
for (const side of [-1, 1]) {
  const part = (paint, ...points) => plates.push({
    paint, points: points.map(([x, y, z]) => new Vector3(x * side, y, z)),
  })
  const steel = side < 0 ? '#584034' : '#352622'
  const light = side < 0 ? '#ffd6aa' : '#d87844'
  const gold = side < 0 ? '#ffa25b' : '#b24923'
  const black = '#110f12'
  const top = [0,-78,0], temple = [53,-43,3], ear = [59,5,0], jaw = [37,59,15], end = [0,87,27]
  const brow = [0,-22,64], bridge = [0,14,70], cheek = [39,14,40], chin = [0,69,55]
  const horn = [130,-89,-29], blade = [104,-16,-11]
  part(black, temple, horn, blade, [65,22,-18], ear, jaw, end, top)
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
  part(light, brow, [75,-42,16], [44,-19,44], [0,0,74])
  part(gold, [0,0,74], [44,-19,44], [35,-7,50], bridge)
  part('#ff531e', [8,12,65], [43,-8,44], [32,10,49], [13,17,60])
  part('#fff4d2', [11,12,66], [39,-5,46], [29,6,54])
  part(light, [43,-8,44], [75,-42,16], [54,7,28], cheek)
  part(steel, cheek, [54,7,28], [54,44,7], jaw)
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
  part('#ff6128', [0,-60,71], [6,-42,72], [0,-26,76])
}

export function drawHelmet(canvas) {
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const turn = new Euler()
  const rotated = new Vector3()
  let frame, last = 0, visible = false
  function render(t) {
    const {width, height} = canvas
    const scale = Math.min(width / 310, height / 226)
    ctx.setTransform(scale, 0, 0, scale, width / 2, height / 2 + scale * 4 * Math.sin(t))
    ctx.clearRect(-width / scale, -height / scale, 2 * width / scale, 2 * height / scale)
    turn.set(0.04 * Math.sin(t), -0.125 * Math.sin(t * 0.68), 0.016 * Math.sin(t))
    for (const {paint, points} of plates) {
      ctx.beginPath()
      for (const point of points) {
        const {x, y, z} = rotated.copy(point).applyEuler(turn)
        const projection = 650 / (650 - z)
        ctx.lineTo(x * projection, y * projection)
      }
      ctx.closePath()
      ctx.fillStyle = paint
      ctx.fill()
      ctx.strokeStyle = '#ffdcaf'
      ctx.lineWidth = 0.48
      ctx.stroke()
    }
  }
  function tick(time) {
    if (time - last >= 1000 / 40) {
      render(time / 1000)
      last = time
    }
    frame = requestAnimationFrame(tick)
  }
  function sync() {
    cancelAnimationFrame(frame)
    if (reduced.matches) render(0)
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
  reduced.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
}
