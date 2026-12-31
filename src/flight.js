import { motionOff } from './motion.js'
import { currentTheme } from './theme.js'
import { themes, mix } from './themes.js'

// Coordinates are in the trophy's local space, with the camera looking down the Z axis.
const { sin, cos, PI } = Math
const tau = PI * 2
let metal, ember
function tintScene() {
  const {color} = themes[currentTheme()]
  const tint = n => mix(color, n < 0 ? '#0b0b10' : '#fffdf8', Math.abs(n))
  const pearl = currentTheme() === 'cloud'
  metal = (pearl ? [-.96,-.86,-.72,-.51,-.36,-.22,.96] : [-.96,-.8,-.56,-.19,.25,.68,.96]).map(tint)
  ember = (pearl ? [-.84,-.46,-.2,.9] : [-.52,0,.4,.9]).map(tint)
}
tintScene()

function drawObject(ctx, yaw, roll, pitch) {
  const faces = []
  function project([x, y, z]) {
    const u = x * cos(yaw) + z * sin(yaw)
    const w = z * cos(yaw) - x * sin(yaw)
    const v = y * cos(pitch) + w * sin(pitch)
    const depth = w * cos(pitch) - y * sin(pitch)
    const scale = 1650 / (1650 - depth)
    return [(u * cos(roll) - v * sin(roll)) * scale, (v * cos(roll) + u * sin(roll)) * scale, depth]
  }
  function face(points, color, stroke = metal[5], width = 1) {
    const pts = points.map(project)
    const depth = pts.reduce((sum, p) => sum + p[2], 0) / pts.length
    faces.push({ pts, color, stroke, width, depth })
  }
  function render() {
    ctx.lineJoin = 'round'
    faces.sort((a, b) => a.depth - b.depth)
    for (const { pts, color, stroke, width } of faces) {
      ctx.beginPath()
      for (const p of pts) ctx.lineTo(p[0], p[1])
      ctx.closePath()
      if (color) {
        ctx.fillStyle = color
        ctx.fill()
      }
      ctx.strokeStyle = stroke
      ctx.lineWidth = width
      ctx.stroke()
    }
  }
  return { face, render }
}

function trophy(ctx, time) {
  const yaw = sin(time * 0.54) * 0.24 - 0.05
  const roll = 0.135 + 0.035 * sin(time * 0.67),
    pitch = 0.18 + 0.04 * cos(time * 0.41)
  const { face, render } = drawObject(ctx, yaw, roll, pitch)
  const n = 16
  const rim = (i, radius, height) => [
    radius * sin(((i - 0.5) * tau) / n),
    height,
    radius * cos(((i - 0.5) * tau) / n),
  ]
  // A cut metal surface. Each profile interval has its own reflection and bevel.
  const shine = [1, 2, 4, 6, 0, 3, 5, 1, 3, 6, 2, 1, 5, 3, 6, 0]
  function band(y, r, end, radius, light, cut = false) {
    for (let i = 0; i < n; i++) {
      const col = shine[i]
      const tint = (delta) => metal[Math.max(0, Math.min(6, col + light + delta))]
      const a = rim(i, r, y),
        b = rim(i + 1, r, y),
        c = rim(i + 1, radius, end),
        d = rim(i, radius, end)
      if (cut) {
        face([a, b, d], tint(0), metal[5])
        face([b, c, d], tint(i % 2 ? -2 : 2), metal[5])
      } else face([a, b, c, d], tint(0))
    }
  }
  // Faceted handles with an open centre, swept back from the lip.
  for (const sign of [-1, 1]) {
    const outer = [
      [147, -172],
      [290, -236],
      [248, -94],
      [179, -14],
      [71, 27],
    ]
    const inner = [
      [145, -132],
      [239, -178],
      [211, -108],
      [158, -45],
      [66, 5],
    ]
    const point = ([x, y], z) => [sign * x, y, z]
    for (let i = 1; i < outer.length; i++) {
      const a = outer[i - 1],
        b = outer[i],
        c = inner[i],
        d = inner[i - 1]
      face([point(a, -24), point(b, -24), point(b, 23), point(a, 23)], metal[3])
      face([point(d, -24), point(c, -24), point(c, 23), point(d, 23)], metal[0])
      face([point(a, 23), point(b, 23), point(c, 23)], metal[[0, 5, 4, 0, 5][i]])
      face([point(a, 23), point(c, 23), point(d, 23)], metal[[0, 1, 6, 3, 1][i]])
      face([point(a, 23), point(b, 23)], null, '#fff', 3)
    }
  }
  band(188, 133, 214, 159, 0)
  band(214, 159, 255, 164, -2)
  band(255, 164, 265, 165, 1)
  band(265, 165, 273, 154, -1)
  band(182, 91, 188, 133, 1)
  band(162, 65, 182, 91, -1)
  band(70, 42, 162, 65, 0, true)
  band(56, 68, 72, 43, 1)
  band(43, 67, 56, 68, -1)
  band(-22, 107, 43, 67, -1, true)
  band(-194, 173, -22, 107, -2, true)
  band(-212, 181, -194, 173, 1)
  band(-230, 184, -212, 181, -1)
  band(-236, 179, -230, 184, 2)
  // Inner bowl and raised flutes.
  for (let i = 0; i < n; i++) {
    face([rim(i, 179, -236), rim(i + 1, 179, -236), [0, -198, 0]], metal[i % 2], metal[3])
    face([rim(i, 179, -236), rim(i + 1, 179, -236)], null, metal[6], 3)
    const p = rim(i, 193, -174),
      q = rim(i, 80, 31)
    face([p, rim(i - 0.42, 145, -85), q], metal[2], ember[2])
    face([p, rim(i + 0.42, 145, -85), q], metal[5], metal[6])
  }
  render()
  // The cut stone sits on the front of the bowl.
  const stone = drawObject(ctx, yaw, roll, pitch)
  const mount = [
    [0, -205, 185],
    [65, -118, 166],
    [0, -19, 126],
    [-65, -118, 166],
  ]
  const stonePoints = [
    [0, -184, 195],
    [48, -117, 183],
    [0, -45, 151],
    [-48, -117, 183],
  ]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    stone.face([mount[i], mount[j], stonePoints[j], stonePoints[i]], metal[[6, 2, 5, 1][i]])
    stone.face([stonePoints[i], stonePoints[j], [0, -108, 221]], ember[[2, 0, 1, 3][i]], metal[6])
  }
  stone.render()
}

function gem(ctx, time, size, bright) {
  const { face, render } = drawObject(ctx, time, 0.45 * cos(time), 0.3)
  const belt = (i) => [size * cos((i * tau) / 6), 0, size * sin((i * tau) / 6)]
  const palette = bright ? ember : metal
  for (let i = 0; i < 6; i++) {
    face([belt(i), belt(i + 1), [0, -size * 1.65, 0]], palette[(i + 2) % palette.length])
    face([belt(i), belt(i + 1), [0, size * 1.65, 0]], palette[(i + 1) % palette.length])
  }
  render()
}

function orbit(ctx, radius, angle, front, t) {
  ctx.save()
  ctx.rotate(angle)
  ctx.scale(1, 0.32)
  ctx.beginPath()
  ctx.ellipse(0, 0, radius, radius, 0, front ? 0 : PI, front ? PI : tau)
  ctx.lineWidth = 2
  ctx.strokeStyle = metal[5] + 'ae'
  ctx.stroke()
  const phase = t % tau
  if (phase < PI === front) {
    ctx.translate(cos(phase) * radius, sin(phase) * radius)
    ctx.scale(1, 1 / 0.32)
    ctx.fillStyle = metal[6]
    ctx.beginPath()
    ctx.arc(0, 0, 5, 0, tau)
    ctx.fill()
  }
  ctx.restore()
}

function sculpt(ctx, type, t) {
  if (type === 'rings') {
    for (let i = 0; i < 42; i++) {
      ctx.beginPath()
      ctx.ellipse(0, 0, 255 - i * 2.7, 140 - i * 2, i * 0.044 + t * 0.19, 0, tau)
      ctx.strokeStyle = i % 8 ? themes[currentTheme()].color : metal[5]
      ctx.lineWidth = 1.6
      ctx.stroke()
    }
    gem(ctx, t * 0.6, 50, true)
  } else if (type === 'crystal') {
    for (let i = 0; i < 12; i++) {
      ctx.save()
      ctx.rotate((i * tau) / 12 + t * 0.13)
      ctx.translate(0, 245)
      gem(ctx, i + t * 0.6, 25, false)
      ctx.restore()
    }
    gem(ctx, t * 0.43, 117, true)
  } else trophy(ctx, t)
}

function scene(ctx, type, t) {
  for (let i = 0; i < 68; i++) {
    const x = sin(i * 166) * 348,
      y = sin(i * 777) * 324
    const radius = (i % 7 === 0 ? 6 : 1.55) * (1 + 0.3 * sin(t * 0.9 + i))
    ctx.fillStyle = i % 3 ? metal[5] : '#fff'
    ctx.beginPath()
    ctx.moveTo(x, y - radius * 1.6)
    ctx.lineTo(x + radius * 0.24, y - radius * 0.23)
    ctx.lineTo(x + radius, y)
    ctx.lineTo(x + radius * 0.24, y + radius * 0.23)
    ctx.lineTo(x, y + radius * 1.6)
    ctx.lineTo(x - radius * 0.24, y + radius * 0.23)
    ctx.lineTo(x - radius, y)
    ctx.lineTo(x - radius * 0.24, y - radius * 0.23)
    ctx.fill()
  }
  ctx.translate(0, 8 * sin(t * 0.82))
  ctx.strokeStyle = metal[5] + '85'
  ctx.setLineDash([2, 8])
  ctx.beginPath()
  ctx.arc(0, 0, 304, 0, tau)
  ctx.stroke()
  ctx.setLineDash([])
  for (let i = 0; i < 2; i++) orbit(ctx, 363 - i * 15, i ? 0.39 : -0.49, false, t * 0.47 + i * 3)
  sculpt(ctx, type, t)
  for (let i = 0; i < 2; i++) orbit(ctx, 363 - i * 15, i ? 0.39 : -0.49, true, t * 0.47 + i * 3)
  for (const [x, y, size] of [
    [-255, 147, 21],
    [280, -189, 17],
    [-201, -283, 11],
    [224, 237, 14],
    [295, 52, 9],
  ]) {
    ctx.save()
    ctx.translate(x, y + sin(t + y) * 10)
    gem(ctx, t * 0.64 + x, size, size === 17 || size === 11)
    ctx.restore()
  }
}

export function animateArt() {
  const canvases = [...document.querySelectorAll('.art')]
  const visible = new Set()
  window.addEventListener('themechange', () => {
    tintScene()
    if (motionOff()) for (const canvas of canvases) render(canvas, 0)
  })
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
    },
    { rootMargin: '320px' },
  )
  const size = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      const ratio = target.dataset.art === 'cup' ? 2 : Math.min(devicePixelRatio, 1.5, 1440 / Math.max(1, contentRect.width))
      target.width = Math.round(contentRect.width * ratio)
      target.height = Math.round(contentRect.height * ratio)
      render(target, 0)
    }
  })
  function render(canvas, t) {
    const ctx = canvas.getContext('2d')
    const { width, height } = canvas
    ctx.resetTransform()
    ctx.clearRect(0, 0, width, height)
    if (canvas.dataset.art === 'cup') {
      const unit = Math.min(width, height) / 695
      ctx.translate(width / 2, height * 0.45)
      ctx.scale(unit, unit)
      trophy(ctx, t)
      return
    }
    const scale = Math.min(width / 825, height / 735)
    ctx.translate(width * 0.51, height * 0.5)
    ctx.scale(scale, scale)
    scene(ctx, canvas.dataset.art, t)
  }
  for (const canvas of canvases) {
    size.observe(canvas)
    observer.observe(canvas)
  }
  return (time) => {
    for (const canvas of time ? visible : canvases) render(canvas, time)
  }
}
