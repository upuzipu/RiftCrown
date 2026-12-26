// Cross-sections in model space. Canvas projects the outlines from back to front.
// Solid ink between sections hides the reverse faces without lighting or textures.
const { cos, sin, PI } = Math
const tau = PI * 2
const ink = '#0b0b0d'
const vermilion = '#ff5728'
const layouts = [
  [0.728, 0.199],
  [0.249, 0.179],
  [0.801, 0.151],
  [0.735, 0.192],
  [0.254, 0.173],
  [0.73, 0.184],
]

function shape(sides, rounding) {
  const vertices = []
  for (let i = 0; i < sides; i++) {
    const a = (tau * i) / sides
    for (let j = -3; j <= 3; j++) {
      const b = a + (j * PI) / (sides * 3)
      vertices.push([
        (1 - rounding) * cos(a) + rounding * cos(b),
        (1 - rounding) * sin(a) + rounding * sin(b),
      ])
    }
  }
  return vertices
}
const square = shape(4, 0.18)
const pentagon = shape(5, 0.15)
const triangle = shape(3, 0.15)
const shapes = [square, pentagon, square, triangle, square, pentagon]
const count = [180, 95, 120, 144, 90, 150]

export function createFlight(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false })
  const space = document.getElementById('tunnel').getContext('2d', { alpha: false })
  let w, h, unit
  const layers = Array.from({ length: Math.max(...count) }, () => ({
    depth: 0,
    path: new Float32Array(2 * pentagon.length),
  }))
  function resize() {
    w = innerWidth
    h = innerHeight
    unit = Math.min(w, h * 1.56)
    const dpr = Math.min(devicePixelRatio, 2)
    for (const context of [ctx, space]) {
      context.canvas.width = Math.round(w * dpr)
      context.canvas.height = Math.round(h * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.lineJoin = 'round'
    }
  }
  resize()

  function sculpture(index, time, x, r, turn) {
    const sides = shapes[index]
    const n = count[index]
    const pitch = [0.49, 0.56, 0.38, -0.35, 0.29, 0.55][index] + 0.1 * sin(time * 0.45) + turn * 0.31
    const roll = [-0.52, -0.53, 0.9, -0.16, 0.43, 0.14][index] + turn * 0.3 + 0.12 * sin(time * 0.32)
    const cp = cos(pitch),
      sp = sin(pitch),
      cr = cos(roll),
      sr = sin(roll)
    const f = 5.8
    for (let i = 0; i < n; i++) {
      const layer = layers[i]
      const u = i / n
      const a = tau * u
      const phase = a + time * 0.2
      let radius, twist, width, length, height, angle
      // The spiral, opposing sets, clock, crown, hourglass and five-fold finish.
      switch (index) {
        case 0:
          angle = a + time * 0.065
          radius = 0.64 + 0.078 * sin(phase * 3)
          height = 0.245 * sin(3 * phase + 0.3)
          twist = a * 1.5 + time * 0.31
          width = 0.43
          length = 0.47
          break
        case 1:
          angle = u * 1.3 + 0.24 * sin(time * 0.7)
          radius = 0.08 * sin(a * 2)
          height = 0
          twist = 0
          width = length = 0.36 + 0.41 * Math.abs(cos(a + 0.28 * sin(time * 0.65)))
          break
        case 2:
          angle = a + time * 0.106
          radius = 0.7
          height = 0.12 * sin(2 * phase)
          twist = PI / 4 + 0.25 * sin(phase * 4)
          width = 0.35 * (i % 5 ? 0.68 : 1)
          length = 0.19
          break
        case 3:
          angle = a + time * 0.33
          radius = 0.75
          height = 0
          twist = 0
          width = 0.18
          length = 0.54 + 0.46 * Math.pow((1 + cos(8 * a)) / 2, 1.6)
          break
        case 4:
          angle = time * 0.25 + 1.6 * u + 0.3 * sin(time * 0.55 + a)
          radius = height = twist = 0
          width = length = 0.51 + 0.4 * cos(a)
          break
        case 5:
          angle = a + time * 0.1
          radius = 0.62 + 0.12 * cos(5 * a)
          height = 0.18 * cos(5 * a)
          twist = 0.8 * a + time * 0.4
          width = length = 0.39 + 0.06 * sin(phase * 5)
          break
      }
      const c = cos(angle),
        s = sin(angle),
        ct = cos(twist),
        st = sin(twist)
      let depth = 0
      for (let j = 0; j < sides.length; j++) {
        const [p, q] = sides[j]
        const radial = radius + p * width * ct - q * length * st
        const rise = height + p * width * st + q * length * ct
        let X = radial * c,
          Y = radial * s,
          Z = rise
        if (index === 1 || index === 4) {
          X = p * width * c - q * length * s + radius
          Y = (u - 0.5) * 1.76
          Z = p * width * s + q * length * c
        } else if (index === 3) {
          X = (0.74 + p * width - q * 0.18) * c
          Y = q < 0 ? q * length : 0.54 * q
          Z = (0.74 + p * width - q * 0.18) * s
        }
        const py = Y * cp - Z * sp
        const z = Y * sp + Z * cp
        depth += z
        const scale = (r * f) / (f - z)
        layer.path[2 * j] = x + (X * cr - py * sr) * scale
        layer.path[2 * j + 1] = h * (index === 3 ? 0.557 : 0.504) + (py * cr + X * sr) * scale
      }
      layer.depth = depth
    }
    const ordered = layers.slice(0, n).sort((a, b) => a.depth - b.depth)
    ctx.fillStyle = ink
    ctx.strokeStyle = vermilion
    ctx.lineWidth = Math.max(1.2, unit / 948)
    for (const { path } of ordered) {
      ctx.beginPath()
      ctx.moveTo(path[0], path[1])
      for (let k = 2; k < sides.length * 2; k += 2) ctx.lineTo(path[k], path[k + 1])
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      // Nest a second set of facets inside the leading face.
      if (path === ordered.at(-1).path && (index === 1 || index === 4)) {
        let cx = 0,
          cy = 0
        for (let k = 0; k < sides.length * 2; k += 2) {
          cx += path[k] / sides.length
          cy += path[k + 1] / sides.length
        }
        ctx.save()
        ctx.translate(cx, cy)
        ctx.lineWidth *= 0.83
        for (let inset = 0.91; inset > 0.12; inset -= 0.09) {
          ctx.beginPath()
          for (let k = 0; k < sides.length * 2; k += 2) {
            ctx.lineTo((path[k] - cx) * inset, (path[k + 1] - cy) * inset)
          }
          ctx.closePath()
          ctx.stroke()
        }
        ctx.restore()
      }
    }
  }

  function guides(x, r) {
    ctx.strokeStyle = '#77767c'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (const dx of [-1, 1])
      for (const dy of [-1, 1]) {
        const l = Math.round(x + dx * r) + 0.5
        const y = Math.round(h * 0.51 + dy * r * 0.87) + 0.5
        ctx.moveTo(l - 5, y)
        ctx.lineTo(l + 5, y)
        ctx.moveTo(l, y - 5)
        ctx.lineTo(l, y + 5)
      }
    ctx.stroke()
  }

  // Move through concentric gates along the view axis. The near plane sits
  // outside the viewport so a gate disappears only after it has passed us.
  function corridor(t, chapter) {
    space.fillStyle = ink
    space.fillRect(0, 0, w, h)
    space.lineWidth = Math.max(1, w / 1450)
    const profile = [pentagon, square, triangle, square, pentagon][chapter]
    const direction = chapter % 2 ? -1 : 1
    for (let i = 35; i >= 0; i--) {
      const depth = 2.4 + i * 0.12 - t * 5.7
      if (depth < 0.13 || depth > 3.9) continue
      const radius = (unit * 0.38) / depth
      const theta = (i * 0.061 - t * 1.42) * direction
      const c = cos(theta),
        s = sin(theta)
      const x = w * (0.5 + 0.09 * sin(depth * 1.7 + t * 4))
      const y = h * (0.5 + 0.1 * cos(depth * 1.3 + t * 4))
      space.strokeStyle = i % 6 === 0 ? '#f5f4f1' : vermilion
      space.beginPath()
      for (const [px, py] of profile) {
        space.lineTo(x + radius * (px * c - py * s), y + radius * (py * c + px * s))
      }
      space.closePath()
      space.stroke()
    }
  }

  // Match the projected canvas plane to the accessible HTML on top of it.
  function draw(position, time) {
    const index = Math.round(position)
    const offset = position - index
    const [center, size] = layouts[index]
    ctx.globalAlpha = 1
    ctx.fillStyle = ink
    ctx.fillRect(0, 0, w, h)
    guides(w * center, unit * size * 1.065)
    sculpture(index, time, w * center, unit * size, offset)
  }
  function project(t, transform, alpha, chapter) {
    canvas.style.transform = transform
    canvas.style.opacity = alpha
    if (t > 0) corridor(t, chapter)
  }
  return { resize, draw, project }
}
