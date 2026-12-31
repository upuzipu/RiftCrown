// The background of the bracket and of a match: the Gradient Waves shader of React Bits by David Haz,
// https://reactbits.dev/c/backgrounds/gradient-waves, in the colours of the theme and without React.
// Licence: MIT + Commons Clause, used here as a part of this site, see THIRD_PARTY.txt.
import './gradient-waves.css'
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
uniform vec2 uLook;
uniform vec3 uWave;
uniform vec3 uSun;
uniform vec3 uRipple;
out vec4 outColor;

const float uWaveScale = 0.6;
const float uWaveRatio = 0.9;
const float uTurbulence = 20.0;
const float uSwell = 35.0;
const float uHeight = 5.5;
const float uTilt = 1.117;
const float uAmplitude = 2.5;
const float uSwellWidth = 8.0;

const float FAR = 4000.0;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 surface(vec2 xy) {
  vec2 freq = vec2(uWaveScale / 7.0, (uWaveScale * uWaveRatio) / 3.0);
  vec4 tc = vec4(uTime / 0.130, uTime / 0.810, uTime / 0.200, uTime / 0.710);
  float a = xy.x + tc.x;
  float swellPhase = (xy.y + a) / 20.0 + tc.y;
  float bend = uSwell * cos(swellPhase) / 20.0;
  float mx = a + uSwell * sin(swellPhase);
  float crossPhase = xy.x / 23.0 + tc.w;
  float my = xy.y - tc.z + uTurbulence * cos(crossPhase);
  float twist = -uTurbulence * sin(crossPhase) / 23.0;
  float cx = cos(mx * freq.x);
  float cy = cos(my * freq.y);
  float amp = uAmplitude;
  float h = (sin(mx * freq.x) + sin(my * freq.y)) * amp + uHeight;
  float dx = amp * (freq.x * cx * (1.0 + bend) + freq.y * cy * twist);
  float dy = amp * (freq.x * cx * bend + freq.y * cy);
  if (uRipple.z > 0.0) {
    vec3 sw = uRipple;
    float u = (xy.x - sw.x) / uSwellWidth;
    float v = (xy.y - sw.y) / (uSwellWidth * 3.5);
    float bump = sw.z * exp(-u * u - v * v);
    h += bump;
    dx += bump * (-2.0 * u / uSwellWidth);
    dy += bump * (-2.0 * v / (uSwellWidth * 3.5));
  }
  return vec3(h, dx, dy);
}

float march(vec3 origin, vec3 dir) {
  float dist = 0.0;
  for (int i = 0; i < 56; i++) {
    float gap = origin.z + dist * dir.z - surface(origin.xy + dist * dir.xy).x;
    if (abs(gap) < 0.002 * dist + 0.01) break;
    dist += 0.86 * gap;
    if (!(abs(dist) < FAR)) return FAR;
  }
  return dist;
}

void main() {
  float c;
  float s;
  float vfov = (3.14159 / 2.3);
  vec3 cam = vec3(0.0, 0.0, 30.0);
  vec2 uv = gl_FragCoord.xy / uResolution - 0.5;
  uv.x *= uResolution.x / uResolution.y;
  uv.y *= -1.0;

  vec3 dir = vec3(0.0, 0.0, -1.0);
  float ulen = length(uv);
  float xrot = vfov * ulen;
  c = cos(xrot);
  s = sin(xrot);
  dir = mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c) * dir;
  vec2 nuv = ulen > 1e-5 ? uv / ulen : vec2(1.0, 0.0);
  dir = mat3(nuv.x, -nuv.y, 0.0, nuv.y, nuv.x, 0.0, 0.0, 0.0, 1.0) * dir;
  c = cos(uTilt + uLook.y);
  s = sin(uTilt + uLook.y);
  dir = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c) * dir;
  c = cos(uLook.x);
  s = sin(uLook.x);
  dir = mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0) * dir;

  if (dir.z >= 0.0) { outColor = vec4(0.0); return; }
  float dist = march(cam, dir);
  vec3 pos = cam + dist * dir;
  vec3 field = surface(pos.xy);
  vec3 view = -dir;

  float crest = clamp((field.x - uHeight) / max(2.0 * uAmplitude, 0.001) * 0.5 + 0.5, 0.0, 1.0);
  vec3 uHorizon = uWave * 0.38;
  vec3 uCrest = mix(uWave, vec3(1.0), 0.56);
  vec3 body = mix(uWave, uCrest, smoothstep(0.45, 1.0, crest) * 0.5);
  vec3 normal = normalize(vec3(-field.yz * 2.5, 1.0));
  float diffuse = clamp(dot(normal, uSun) * 0.5 + 0.5, 0.0, 1.0);
  float lightness = diffuse * diffuse * (3.0 - 2.0 * diffuse);
  float sheen = pow(clamp(dot(normal, normalize(uSun + view)), 0.0, 1.0), 14.0) * 0.18;
  float rim = pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 3.0);

  float haze = 1.0 - exp(-dist / 75.0);
  vec3 lit = mix(uHorizon * 0.18, body, lightness) + uCrest * sheen;
  lit = mix(lit, uHorizon, rim * 0.15);
  vec3 col = mix(lit, uHorizon, smoothstep(0.0, 1.0, haze));
  float grain = (hash(gl_FragCoord.xy) - 0.5) * 0.08;
  float alpha = (1.0 - smoothstep(0.35, 1.0, haze)) * (1.0 + grain);
  outColor = vec4(col * alpha, alpha);
}`

const rayAt = (point, aspect, s, look) => {
  const uvx = (point[0] - 0.5) * aspect
  const uvy = point[1] - 0.5
  const vfov = Math.PI / 2.3 / Math.max(s.zoom, 0.05)
  const length = Math.hypot(uvx, uvy)
  const turn = vfov * length
  let dir = [0, -Math.sin(turn), -Math.cos(turn)]
  const nx = length > 1e-5 ? uvx / length : 1
  const ny = length > 1e-5 ? uvy / length : 0
  dir = [nx * dir[0] + ny * dir[1], -ny * dir[0] + nx * dir[1], dir[2]]
  const pitch = s.tilt + look[1]
  const cp = Math.cos(pitch)
  const sp = Math.sin(pitch)
  dir = [cp * dir[0] - sp * dir[2], dir[1], sp * dir[0] + cp * dir[2]]
  const cy = Math.cos(look[0])
  const sy = Math.sin(look[0])
  dir = [cy * dir[0] - sy * dir[1], sy * dir[0] + cy * dir[1], dir[2]]
  return dir
}

const groundAt = (point, aspect, s, look) => {
  const dir = rayAt(point, aspect, s, look)
  if (dir[2] > -0.02) return null
  const travel = (30 - s.height) / -dir[2]
  return [dir[0] * travel, dir[1] * travel]
}

function palette() {
  const hex = getComputedStyle(document.documentElement).getPropertyValue('--swatch').trim()
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
}

function build(gl) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const place = gl.getAttribLocation(program, 'aPosition')
  gl.enableVertexAttribArray(place)
  gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0)
  return Object.fromEntries(['uResolution', 'uTime', 'uWave', 'uLook', 'uSun', 'uRipple'].map(name => [name, gl.getUniformLocation(program, name)]))
}

// Keep the fragment shader below 280k pixels even on high DPI monitors.
export function setupGradientWaves() {
  const canvas = document.createElement('canvas')
  canvas.className = 'gradient-waves'
  canvas.setAttribute('aria-hidden', 'true')
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'low-power' })
  let u = gl && build(gl)
  if (!u) return
  document.body.prepend(canvas)

  let target = palette()
  let color = target
  let time = 0, last = 0, frame = 0
  let x = 0, y = 0, mouseX = 0, mouseY = 0
  let swell

  function draw() {
    if (!u || gl.isContextLost()) return
    const yaw = 2.094 + x
    const tilt = 0.52 + y * 0.42
    gl.uniform2f(u.uResolution, canvas.width, canvas.height)
    gl.uniform1f(u.uTime, 2 + time * 0.28)
    gl.uniform2f(u.uLook, x * 0.16, y * 0.08)
    gl.uniform3f(u.uSun, Math.cos(tilt) * Math.cos(yaw), Math.cos(tilt) * Math.sin(yaw), Math.sin(tilt))
    gl.uniform3fv(u.uWave, color)
    if (swell && time - swell.at >= 3.2) swell = null
    if (swell) {
      const age = time - swell.at
      const lift = 5 * (1 - Math.exp(-age * 4)) * (1 - age / 3.2) ** 1.6
      gl.uniform3f(u.uRipple, swell.x - age * 12, swell.y, lift)
    } else gl.uniform3f(u.uRipple, 0, 0, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  function tick(now) {
    frame = requestAnimationFrame(tick)
    if (now - last < 1000 / 30 - 2) return
    const passed = Math.min((now - last) / 1000, 0.08)
    last = now
    time += passed
    const ease = 1 - Math.exp(-passed / 0.45)
    x += (mouseX - x) * ease
    y += (mouseY - y) * ease
    color = color.map((v, i) => v + (target[i] - v) * ease)
    draw()
  }
  function wake() {
    cancelAnimationFrame(frame)
    if (document.hidden || !u || gl.isContextLost()) return
    if (motionOff()) {
      x = y = 0
      swell = null
      color = target
      draw()
    } else frame = requestAnimationFrame(tick)
  }
  function resize() {
    const density = Math.min(0.65, Math.sqrt(280000 / (innerWidth * innerHeight)))
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * density))
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * density))
    gl.viewport(0, 0, canvas.width, canvas.height)
    draw()
  }
  new ResizeObserver(resize).observe(canvas)
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return
    mouseX = event.clientX / innerWidth - 0.5
    mouseY = event.clientY / innerHeight - 0.5
  }, { passive: true })
  document.documentElement.addEventListener('pointerleave', () => { mouseX = mouseY = 0 })
  window.addEventListener('pointerdown', event => {
    if (motionOff() || event.button !== 0 || event.target.closest('button,a,input,dialog')) return
    const point = groundAt([event.clientX / innerWidth, event.clientY / innerHeight], innerWidth / innerHeight,
      { zoom: 1, tilt: 1.117, height: 5.5 }, [x * 0.16, y * 0.08])
    if (point) swell = { x: point[0], y: point[1], at: time }
  }, { passive: true })
  window.addEventListener('themechange', () => {
    target = palette()
    wake()
  })
  document.addEventListener('visibilitychange', wake)
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); cancelAnimationFrame(frame) })
  canvas.addEventListener('webglcontextrestored', () => {
    u = build(gl)
    resize()
    wake()
  })
  subscribeMotion(wake)
  wake()
}
