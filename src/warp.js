// A flight to warp speed for the last seconds before a draft. Every star is a quad that the graphics card
// pulls into a line, so the processor only counts a few numbers per frame.
const clamp = (value) => Math.min(1, Math.max(0, value))
const smooth = (value) => value * value * (3 - 2 * value)
const mix = (from, to, share) => from + (to - from) * share

const starsVertex = `#version 300 es
layout(location = 0) in vec4 star;
uniform vec2 size;
uniform float way, stretch, zoom, ratio, white;
uniform vec3 blue, red;
out vec4 light;
out float across;
void main() {
  float z = fract(star.z - way);
  float side = float(gl_VertexID & 1) * 2.0 - 1.0;
  bool tail = gl_VertexID > 1;
  vec2 place = star.xy * zoom * size.y * 0.5 / (z + 0.02 + (tail ? stretch : 0.0));
  vec2 way2 = normalize(star.xy);
  float wide = (0.8 + 1.8 * star.w * (1.0 - z)) * ratio * (tail ? 0.5 : 1.0);
  // A star that stands still is still a dot.
  place += vec2(-way2.y, way2.x) * side * wide + way2 * (tail ? -wide : wide);
  vec3 color = mix(star.x < 0.0 ? blue : red, vec3(1.0), max(star.w, white));
  light = vec4(color, smoothstep(1.0, 0.75, z) * (tail ? 0.12 : 1.0));
  across = side;
  gl_Position = vec4(place / size * 2.0, 0.0, 1.0);
}`
// Alpha stays at zero, so the light is added to the page behind the canvas.
const starsFragment = `#version 300 es
precision highp float;
in vec4 light;
in float across;
out vec4 color;
void main() { color = vec4(light.rgb * light.a * (1.0 - smoothstep(0.35, 1.0, abs(across))), 0.0); }`

const tunnelVertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`
const tunnelFragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float way, jump, flash;
uniform vec3 blue, red;
out vec4 color;
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
void main() {
  vec2 p = (gl_FragCoord.xy * 2.0 - size) / min(size.x, size.y);
  float far = max(length(p), 1e-3);
  // Long rays around the middle, they run outwards with the ship.
  vec3 at = vec3(p / far * 9.0, log(far) * 0.7 - way * 1.6);
  float rays = pow(noise(at) * 0.6 + noise(at * vec3(3.0, 3.0, 1.0) + 7.0) * 0.4, 3.0);
  vec3 tint = mix(mix(blue, red, smoothstep(-0.9, 0.9, p.x)), vec3(1.0), 0.3 + 0.5 * exp(-far * 2.0));
  float glow = rays * smoothstep(0.05, 0.7, far) * 1.5 + exp(-far * far * 7.0) * 0.55;
  color = vec4(tint * glow * jump + mix(tint, vec3(1.0), 0.5) * flash * exp(-far * 0.9), 0.0);
}`

function program(gl, vertex, fragment) {
  const result = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(result, shader)
  }
  gl.linkProgram(result)
  if (!gl.getProgramParameter(result, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(result))
  const places = new Map()
  // Sets uniforms by name, a missing one is skipped by WebGL.
  return (values) => {
    gl.useProgram(result)
    for (const [name, value] of Object.entries(values)) {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(result, name))
      if (Array.isArray(value)) gl[`uniform${value.length}fv`](places.get(name), value)
      else gl.uniform1f(places.get(name), value)
    }
  }
}

const number = (color) => [1, 3, 5].map((at) => parseInt(color.trim().slice(at, at + 2), 16) / 255)
const count = 1100
// The ship leaves in the last moments: the view narrows as if it takes a breath, then opens wide.
const charge = 1.25

// Draws into `canvas` until the returned function runs. `left()` is the time to the start in milliseconds.
export function fly(canvas, left) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'high-performance' })
  // Without WebGL the countdown has a plain background.
  if (!gl) return () => {}
  const style = getComputedStyle(canvas)
  const [blue, red] = ['--blue', '--red'].map((name) => number(style.getPropertyValue(name)))
  const drawStars = program(gl, starsVertex, starsFragment)
  const drawTunnel = program(gl, tunnelVertex, tunnelFragment)
  const stars = new Float32Array(count * 4)
  for (let index = 0; index < count; index++) {
    // The middle stays free, a star there would fly into the eye.
    const angle = Math.random() * Math.PI * 2
    const far = 0.12 + Math.sqrt(Math.random()) * 1.9
    stars.set([Math.cos(angle) * far, Math.sin(angle) * far, Math.random(), Math.random() < 0.55 ? 1 : 0.25], index * 4)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, stars, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0)
  gl.vertexAttribDivisor(0, 1)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)

  const sizes = new ResizeObserver(([{ contentRect: { width, height } }]) => {
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2.2e6 / (width * height || 1)))
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    gl.viewport(0, 0, canvas.width, canvas.height)
  })
  sizes.observe(canvas)

  let raf = 0
  let last = 0
  let way = 0
  function frame(now) {
    raf = requestAnimationFrame(frame)
    const passed = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    const time = left() / 1000
    const power = clamp(1 - time / charge)
    const after = Math.max(0, -time)
    const cruise = smooth(clamp(1 - (time - charge) / 3.75))
    const speed = 0.03 + cruise * 0.2 + power ** 5 * 2.2
    way += speed * passed
    // The angle of view: a breath in, then the jump, then the tunnel.
    const breath = mix(62, 40, smooth(clamp(power / 0.62)))
    const view = mix(mix(breath, 138, clamp((power - 0.62) / 0.38) ** 3), 96, smooth(clamp(after / 0.7)))
    const size = [canvas.width, canvas.height]
    const common = { size, way, blue, red }
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (power > 0.3) {
      drawTunnel({ ...common, jump: clamp((power - 0.3) / 0.7) ** 3, flash: power ** 14 * 0.75 * Math.exp(-after * 4) })
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    drawStars({
      ...common, stretch: 0.002 + speed * 0.03 + power ** 3 * 0.5, zoom: 0.62 / Math.tan(view * Math.PI / 360) * 0.6, ratio: canvas.width / (canvas.clientWidth || 1), white: power * 0.6,
    })
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.round(count * Math.min(1, canvas.width / canvas.height + 0.1)))
  }
  raf = requestAnimationFrame(frame)
  return () => {
    cancelAnimationFrame(raf)
    sizes.disconnect()
    // Closing the context by hand can freeze the page, a tiny canvas holds next to nothing until it is collected.
    canvas.width = canvas.height = 1
  }
}
