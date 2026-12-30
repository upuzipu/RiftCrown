// The background of the bracket and of a match: the Aurora shader of React Bits by David Haz,
// https://reactbits.dev/backgrounds/aurora, in the colours of the theme and without React.
// Licence: MIT + Commons Clause, used here as a part of this site, see THIRD_PARTY.txt.
import './aurora.css'
import { motionOff, subscribeMotion } from './motion.js'
import './theme.js'

const vertexShader = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

const fragmentShader = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uStops[3];
uniform vec2 uPointer;
uniform float uReveal;
out vec4 outColor;

const float HEIGHT = 0.4;
const float BLEND = 0.55;
const float GLOW = 0.6;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float smootherstep(float edge0, float edge1, float x) {
  float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

// The stops are OKLab, so the way between two colours has no grey in the middle.
vec3 oklabToSrgb(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  c = clamp(vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ), 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 ramp(float t) {
  float x = clamp(t, 0.0, 1.0) * 2.0;
  int i = int(min(floor(x), 1.0));
  float f = x - float(i);
  return oklabToSrgb(mix(uStops[i], uStops[i + 1], f * f * (3.0 - 2.0 * f)));
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float y = 1.0 - frag.y / uResolution.y;
  float u = frag.x / uResolution.x;
  float X = (frag.x - uResolution.x * 0.5) / uResolution.y;
  float reach = uPointer.y * exp(-pow((X - uPointer.x) / 0.38, 2.0));

  vec3 glow = vec3(0.0);
  float cover = 0.0;
  for (int k = 0; k < 2; k++) {
    float layer = float(k);
    float seed = layer * 13.7;
    float pace = uTime * (1.0 - layer * 0.18);
    float warp = snoise(vec2(X * 0.45 + pace * 0.02 + seed, pace * 0.05 + seed));
    float wave = snoise(vec2(X * 0.75 + warp * 0.35 - pace * 0.03 + seed, pace * 0.07 - seed)) * 0.72
      + snoise(vec2(X * 1.6 + warp * 0.5 + pace * 0.04 - seed, pace * 0.1 + seed * 0.5)) * 0.28;
    float hem = HEIGHT + layer * 0.07 + wave * 0.15;
    hem += reach * 0.08 * (layer < 0.5 ? 1.0 : 0.4);
    hem = mix(-0.25, hem, uReveal);

    float soft = (0.04 + BLEND * 0.16) * (1.0 + layer * 0.9);
    float rise = hem - y;
    float body = pow(smootherstep(-soft - GLOW * 0.14, 0.26 + soft * 0.6, rise), 1.5 + GLOW * 0.6);
    float lobes = 0.86 + 0.14 * snoise(vec2(X * 0.9 - pace * 0.025 + seed, y * 0.3 + pace * 0.04));
    float alpha = body * lobes * (layer < 0.5 ? 1.0 : 0.32);
    alpha = clamp(alpha * (1.0 + reach * 0.25 * smootherstep(0.9, 0.0, abs(y - hem))), 0.0, 1.0);

    vec3 tint = ramp(u + 0.05 * sin(pace * 0.08 + layer * 2.3) + layer * 0.1 + max(rise, 0.0) * 0.05);
    glow = 1.0 - (1.0 - glow) * (1.0 - tint * alpha);
    cover = 1.0 - (1.0 - cover) * (1.0 - alpha);
  }
  float fade = smootherstep(0.0, 0.7, uReveal);
  float dither = (hash(frag) - 0.5) / 255.0;
  outColor = vec4(glow * fade + dither, clamp(cover * fade + dither, 0.0, 1.0));
}`

const linear = value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
function oklab(hex) {
  const [r, g, b] = [1, 3, 5].map(i => linear(parseInt(hex.slice(i, i + 2), 16) / 255))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}
// The accent of the theme stands in the middle, its neighbours on the colour wheel at the sides.
// A light accent is brought down to the others, or the text over it would be hard to read.
function palette() {
  const [light, a, b] = oklab(getComputedStyle(document.documentElement).getPropertyValue('--swatch').trim())
  return [-0.7, 0, 0.35].flatMap(turn => [Math.min(light, 0.7) * (turn ? 0.86 : 1), a * Math.cos(turn) - b * Math.sin(turn), a * Math.sin(turn) + b * Math.cos(turn)])
}

function build(gl) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const place = gl.getAttribLocation(program, 'aPosition')
  gl.enableVertexAttribArray(place)
  gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0)
  return Object.fromEntries(['uResolution', 'uTime', 'uStops', 'uPointer', 'uReveal'].map(name => [name, gl.getUniformLocation(program, name)]))
}

// The light has no sharp edges, so half of the pixels and of the frames look the same and spare the video card.
const density = 0.5
const step = 1000 / 30

export function setupAurora() {
  const canvas = document.createElement('canvas')
  canvas.className = 'aurora'
  canvas.setAttribute('aria-hidden', 'true')
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
  let places = gl && build(gl)
  if (!places) return
  document.body.prepend(canvas)

  let colours = palette()
  let target = colours
  const pointer = { x: 0, inside: false }
  let [time, reveal, at, reach, last, frame] = [6, 0, 0, 0, 0, 0]

  function draw() {
    if (gl.isContextLost()) return
    gl.uniform2f(places.uResolution, canvas.width, canvas.height)
    gl.uniform1f(places.uTime, time)
    gl.uniform3fv(places.uStops, colours)
    gl.uniform2f(places.uPointer, at, reach)
    gl.uniform1f(places.uReveal, 1 - (1 - reveal) ** 3)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  function tick(now) {
    frame = requestAnimationFrame(tick)
    if (now - last < step - 2) return
    const passed = Math.min((now - last) / 1000, 0.05)
    last = now
    time += passed
    reveal = Math.min(1, reveal + passed / 2.4)
    if (pointer.inside) at += ((pointer.x - innerWidth / 2) / innerHeight - at) * (1 - Math.exp(-passed / 0.6))
    reach += (pointer.inside - reach) * (1 - Math.exp(-passed / 1.1))
    colours = colours.map((value, index) => value + (target[index] - value) * (1 - Math.exp(-passed / 0.35)))
    draw()
  }
  // Without motion the page keeps one still picture.
  function wake() {
    cancelAnimationFrame(frame)
    if (document.hidden) return
    if (motionOff()) {
      reveal = 1
      reach = 0
      colours = target
      draw()
    } else frame = requestAnimationFrame(tick)
  }
  function resize() {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * density))
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * density))
    gl.viewport(0, 0, canvas.width, canvas.height)
    draw()
  }

  new ResizeObserver(resize).observe(canvas)
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return
    if (!pointer.inside && reach < 0.05) at = (event.clientX - innerWidth / 2) / innerHeight
    pointer.x = event.clientX
    pointer.inside = true
  }, { passive: true })
  document.documentElement.addEventListener('pointerleave', () => { pointer.inside = false })
  window.addEventListener('themechange', () => {
    target = palette()
    wake()
  })
  document.addEventListener('visibilitychange', wake)
  canvas.addEventListener('webglcontextlost', event => event.preventDefault())
  canvas.addEventListener('webglcontextrestored', () => {
    places = build(gl)
    if (places) resize()
  })
  subscribeMotion(wake)
  wake()
}
