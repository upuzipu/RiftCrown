// The coin that chooses the sides of a match: blue enamel on one face, red on the other.
import {
  ACESFilmicToneMapping, AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry,
  ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  PMREMGenerator, PerspectiveCamera, PlaneGeometry, Points, RingGeometry, Scene, ShaderMaterial, Shape, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { motionOff } from './motion.js'

const emblem = [
  [[6, 27], [26, 15], [26, 59], [46, 71], [46, 94], [6, 71]],
  [[94, 27], [74, 15], [74, 59], [54, 71], [54, 94], [94, 71]],
  [[32, 26], [50, 5], [68, 26], [68, 54], [50, 65], [32, 54]],
]
const faces = [
  { enamel: '#1163e8', text: 'СИНЯЯ СТОРОНА' },
  { enamel: '#d81f33', text: 'КРАСНАЯ СТОРОНА' },
]
const metal = '#f6cf8e'
const turn = Math.PI * 2
const field = 0.7
const inner = 0.87

// Times in seconds, the spin in radians per second.
const windup = 0.3
const flight = 1.25
const spin = 15
const settle = 2.4

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const smooth = value => value * value * (3 - 2 * value)

function drawing(size, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d'), size)
  const texture = new CanvasTexture(canvas)
  texture.anisotropy = 8
  return texture
}

// Fine waves run from the middle to the edge, as under the enamel of a watch dial.
const waves = () => drawing(1024, (context, size) => {
  const image = context.createImageData(size, size)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (x + 0.5) / size * 2 - 1
    const dy = (y + 0.5) / size * 2 - 1
    const far = Math.hypot(dx, dy)
    const wave = Math.sin(Math.atan2(dy, dx) * 48 + Math.sin(far * 22) * 1.4) * clamp(far * 2.4)
    image.data.set([128 + wave * 90, 128 + wave * 90, 128 + wave * 90, 255], (y * size + x) * 4)
  }
  context.putImageData(image, 0, 0)
})

// The letters go around the ring.
const lettering = (text, ground, ink) => drawing(1024, (context, size) => {
  context.fillStyle = ground
  context.fillRect(0, 0, size, size)
  context.translate(size / 2, size / 2)
  context.fillStyle = ink
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.font = '750 50px "Manrope Variable", Arial, sans-serif'
  const radius = size / 2 * (field + inner) / 2 / inner
  for (const [line, middle] of [[text, 0], ['RIFT CROWN', Math.PI]]) {
    const step = 0.125
    for (const [index, letter] of [...line].entries()) {
      context.save()
      // The lower line is read from left to right too.
      const angle = (index - (line.length - 1) / 2) * step
      context.rotate(middle ? Math.PI - angle : angle)
      context.translate(0, -radius)
      if (middle) context.rotate(Math.PI)
      context.fillText(letter, 0, 0)
      context.restore()
    }
  }
  for (const angle of [-Math.PI / 2, Math.PI / 2]) {
    context.save()
    context.rotate(angle)
    context.translate(0, -radius)
    context.rotate(Math.PI / 4)
    context.fillRect(-11, -11, 22, 22)
    context.restore()
  }
})

// A flat face has one colour from edge to edge. Leaning its normals outwards lets the light run over it, as on a struck coin.
function swell(shape, amount) {
  const { position, normal } = shape.attributes
  const lean = new Vector3()
  for (let index = 0; index < position.count; index++) {
    if (normal.getZ(index) < 0.9) continue
    lean.set(position.getX(index) * amount, position.getY(index) * amount, 1).normalize()
    normal.setXYZ(index, lean.x, lean.y, lean.z)
  }
  return shape
}

function createCoin() {
  const coin = new Group()
  const gold = new MeshStandardMaterial({ color: metal, metalness: 1, roughness: 0.24 })
  const half = 0.085
  // The rim: a flat raised ring with soft edges that falls to the field on both sides.
  const profile = [[inner, 0.045], [inner + 0.012, 0.075], [inner + 0.03, half], [0.965, half], [0.985, 0.074], [0.99, 0.055]]
  const outline = [...profile, ...profile.map(([x, y]) => [x, -y]).reverse()].map(([x, y]) => new Vector2(x, y))
  const rim = new Mesh(new LatheGeometry(outline, 160), gold)
  rim.rotation.x = Math.PI / 2
  coin.add(rim)

  const count = 132
  const ridges = new InstancedMesh(new CylinderGeometry(0.0165, 0.0165, 0.118, 8), gold, count)
  const place = new Matrix4()
  for (let index = 0; index < count; index++) {
    const angle = index / count * turn
    ridges.setMatrixAt(index, place.makeRotationX(Math.PI / 2).setPosition(Math.cos(angle) * 0.99, Math.sin(angle) * 0.99, 0))
  }
  coin.add(ridges)

  const mark = swell(new ExtrudeGeometry(emblem.map(points => new Shape(points.map(([x, y]) => new Vector2((x - 50) * 0.0112, (50 - y) * 0.0112)))), {
    depth: 0.03, bevelThickness: 0.016, bevelSize: 0.014, bevelOffset: -0.014, bevelSegments: 4,
  }), 0.5)
  const relief = waves()
  for (const [index, { enamel, text }] of faces.entries()) {
    const face = new Group()
    face.rotation.y = index * Math.PI
    const dial = new Mesh(swell(new RingGeometry(0.001, field, 128, 12), 0.34), new MeshPhysicalMaterial({
      color: enamel, metalness: 0.5, roughness: 0.34, bumpMap: relief, bumpScale: 0.7, clearcoat: 1, clearcoatRoughness: 0.06,
    }))
    dial.position.z = 0.047
    const map = lettering(text, '#ffffff', '#5a3d1c')
    map.colorSpace = SRGBColorSpace
    const ring = new Mesh(swell(new RingGeometry(field, inner + 0.004, 128, 1), 0.22), new MeshStandardMaterial({
      color: metal, metalness: 1, roughness: 0.36, map,
    }))
    ring.position.z = 0.05
    // Two thin beads keep the enamel and the letters apart.
    const beads = [field, inner - 0.006].map(radius => {
      const bead = new Mesh(new LatheGeometry(Array.from({ length: 9 }, (_, part) => new Vector2(radius + Math.cos(part / 8 * Math.PI) * -0.009, Math.sin(part / 8 * Math.PI) * 0.014)), 128), gold)
      bead.rotation.x = Math.PI / 2
      bead.position.z = 0.049
      return bead
    })
    const sign = new Mesh(mark, gold)
    sign.position.z = 0.052
    face.add(dial, ring, sign, ...beads)
    coin.add(face)
  }
  return coin
}

// Soft boxes around the coin. The metal has nothing to shine with unless it has something to reflect.
function createLight(renderer) {
  const room = new Scene()
  room.background = new Color('#0a0a0f')
  const lamp = (color, power, width, height, x, y, z) => {
    const panel = new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: 2 }))
    panel.position.set(x, y, z)
    panel.lookAt(0, 0, 0)
    room.add(panel)
  }
  lamp('#fff6e8', 9, 5, 2.4, -1, 6, 3)
  lamp('#ffffff', 5, 1.1, 6, 4.4, 1.6, 4.5)
  lamp('#ffffff', 2.2, 2.4, 4, -4, 0.5, 6)
  // The faces look at the camera, so they mirror what is behind it: a bright window above a dim wall.
  lamp('#fff3df', 4.2, 6, 2, -1.6, 3.6, 6)
  lamp('#ffdcae', 1.1, 9, 3, 0.6, 0.2, 8)
  lamp('#4f97ff', 11, 2, 7, -7, 0.5, -1)
  lamp('#ff4b57', 11, 2, 7, 7, 0.5, -1)
  lamp('#fff0dc', 1.6, 7, 1.6, 0, -5, 4)
  const generator = new PMREMGenerator(renderer)
  const target = generator.fromScene(room, 0.025)
  generator.dispose()
  return target
}

const screen = 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }'
// Two curtains of light meet behind the coin, blue on the left and red on the right.
const backdrop = `
varying vec2 at;
uniform float time, ratio, horizon;
uniform vec2 power;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(float x) { float i = floor(x), f = fract(x); return mix(hash(vec2(i, 1.0)), hash(vec2(i + 1.0, 1.0)), f * f * (3.0 - 2.0 * f)); }
float folds(float x) {
  float soft = noise(x * 5.0 + time * 0.09) * 0.6 + noise(x * 13.0 - time * 0.13) * 0.3 + noise(x * 31.0 + time * 0.17) * 0.1;
  return smoothstep(0.18, 0.95, soft);
}
void main() {
  vec2 p = vec2((at.x - 0.5) * ratio, at.y);
  float up = at.y - horizon;
  vec3 blue = vec3(0.10, 0.38, 1.0), red = vec3(1.0, 0.13, 0.2);
  float middle = smoothstep(-0.34, 0.34, p.x + sin(p.y * 3.0 + time * 0.2) * 0.03);
  vec3 tint = mix(blue * power.x, red * power.y, middle);
  float bend = p.x / (1.0 + max(up, 0.0) * 0.55);
  float curtain = folds(bend + sin(up * 2.6 + time * 0.12) * 0.05);
  float rise = exp(-max(up, 0.0) * 2.5) * smoothstep(-0.002, 0.006, up);
  vec3 color = tint * curtain * rise * 0.72;
  color += tint * exp(-dot(p - vec2(0.0, horizon + 0.26), p - vec2(0.0, horizon + 0.26)) * 5.0) * 0.16;
  // The polished floor gives the light back, weaker and longer.
  float down = max(-up, 0.0);
  color += tint * folds(bend * (1.0 - down * 0.5)) * exp(-down * 6.5) * step(up, 0.0) * 0.75;
  color += (tint * 0.6 + 0.12) * exp(-abs(up) * 190.0) * 0.5;
  color *= mix(1.0, 0.5, smoothstep(0.35, 0.9, abs(p.x) / ratio * 2.0));
  color += vec3(0.043, 0.043, 0.051) + (hash(gl_FragCoord.xy) - 0.5) / 160.0;
  gl_FragColor = vec4(color, 1.0);
}`

const grains = `
attribute float size, glow;
varying float light;
uniform float scale;
void main() {
  light = glow;
  vec4 seen = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = size * scale / -seen.z;
  gl_Position = projectionMatrix * seen;
}`
const grain = `
varying float light;
uniform vec3 color;
void main() { gl_FragColor = vec4(color, light * pow(max(0.0, 1.0 - length(gl_PointCoord - 0.5) * 2.0), 1.8)); }`

function createGrains(count, color) {
  const shape = new BufferGeometry()
  for (const [name, width] of [['position', 3], ['size', 1], ['glow', 1]]) shape.setAttribute(name, new BufferAttribute(new Float32Array(count * width), width))
  const points = new Points(shape, new ShaderMaterial({
    vertexShader: grains, fragmentShader: grain, uniforms: { scale: { value: 1 }, color: { value: new Color(color) } }, transparent: true, depthWrite: false, blending: AdditiveBlending,
  }))
  points.frustumCulled = false
  return points
}

// Draws into `canvas` until `dispose`. `onLand` runs when a tossed coin has stopped: on blue for 0, on red for 1.
export function createScene(canvas, onLand) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.autoClear = false
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 40)
  const light = createLight(renderer)
  scene.environment = light.texture

  const uniforms = { time: { value: 0 }, ratio: { value: 1 }, horizon: { value: 0.3 }, power: { value: new Vector2(0.75, 0.75) } }
  const back = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: screen, fragmentShader: backdrop, uniforms, depthTest: false, depthWrite: false }))
  back.frustumCulled = false
  back.renderOrder = -1
  const coin = createCoin()
  // The floor is a mirror: the same coin upside down, under a dark veil.
  const mirror = coin.clone()
  const below = new Group()
  below.add(mirror)
  below.scale.y = -1
  below.position.y = -2
  const veil = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    vertexShader: screen, uniforms, transparent: true, depthTest: false, depthWrite: false,
    fragmentShader: 'varying vec2 at; uniform float horizon; void main() { float down = horizon - at.y; gl_FragColor = vec4(0.043, 0.043, 0.051, smoothstep(0.0, 0.03, down) * 0.42 + smoothstep(0.03, 0.34, down) * 0.44); }',
  }))
  veil.frustumCulled = false
  const shadow = new Mesh(new CircleGeometry(1, 48), new ShaderMaterial({
    vertexShader: 'varying vec2 at; void main() { at = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 at; uniform float power; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, power * pow(max(0.0, 1.0 - length(at)), 1.5)); }',
    uniforms: { power: { value: 0.7 } }, transparent: true, depthWrite: false,
  }))
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = -0.998
  const wave = new Mesh(new RingGeometry(0.9, 1, 96), new MeshBasicMaterial({ color: '#ffdfae', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }))
  wave.rotation.x = -Math.PI / 2
  wave.position.y = -0.995
  const dust = createGrains(80, '#ffe9cb')
  const sparks = createGrains(56, '#ffc774')
  // The room with the reflection is drawn first, so its veil never covers the coin itself.
  const room = new Scene()
  room.environment = light.texture
  room.add(back, below, veil)
  scene.add(shadow, wave, coin, dust, sparks)

  const motes = Array.from({ length: 80 }, () => ({ x: (Math.random() - 0.5) * 9, y: Math.random() * 4.4 - 1, z: Math.random() * 5 - 3.4, size: 0.012 + Math.random() * 0.03, phase: Math.random() * turn, speed: 0.03 + Math.random() * 0.07 }))
  const flying = Array.from({ length: 56 }, () => ({ life: 1, age: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }))

  let mode = 'rest'
  let age = 0
  let clock = 0
  let target = null
  let stop = null
  let hit = 9
  let raf = 0
  let last = 0
  let seen = true
  let start = 0
  let far = 7
  let sight = -0.2
  const pose = { x: 0, y: 0.14, yaw: -0.5, flip: 0.12, roll: -0.1 }
  let from = { ...pose }
  const lean = { x: 0, y: 0, goalX: 0, goalY: 0 }

  function burst() {
    hit = 0
    for (const item of flying) {
      const angle = Math.random() * turn
      const speed = 0.8 + Math.random() * 2.6
      Object.assign(item, { age: 0, life: 0.4 + Math.random() * 0.7, x: 0, y: -0.97, z: 0, vx: Math.cos(angle) * speed, vy: 0.8 + Math.random() * 2.6, vz: Math.sin(angle) * speed })
    }
  }

  function move(passed) {
    age += passed
    if (mode === 'rest' || mode === 'done') {
      const breath = mode === 'rest' ? smooth(clamp(age / 0.9)) : smooth(clamp(age / 1.2))
      // Before the throw the coin shows both of its faces in turn, after it only the chosen one.
      const goal = mode === 'rest' ? { y: 0.14 + Math.sin(clock * 1.5) * 0.045, yaw: start + age * 0.75, flip: 0.1, roll: -0.08 } :
        { y: 0.12 + Math.sin(clock * 1.5) * 0.035, yaw: target * Math.PI + Math.sin(age * 0.9) * 0.2, flip: 0.02, roll: 0 }
      pose.y = from.y + (goal.y - from.y) * breath
      pose.yaw = mode === 'rest' ? goal.yaw : from.yaw + (goal.yaw - from.yaw) * breath
      pose.flip = from.flip + (goal.flip - from.flip) * breath
      pose.roll = from.roll + (goal.roll - from.roll) * breath
      pose.x = 0
      return
    }
    if (age < windup) {
      const share = smooth(age / windup)
      pose.y = from.y - share * (from.y + 0.02)
      pose.flip = from.flip - share * 0.32
      pose.yaw = from.yaw
      pose.roll = from.roll * (1 - share)
      return
    }
    const air = age - windup
    if (air < flight) {
      const share = air / flight
      pose.y = 10.4 * share * (1 - share)
      pose.x = Math.sin(share * Math.PI) * 0.14
      pose.flip = from.flip - 0.32 + (turn * 5 - from.flip + 0.32) * (share * 0.86 + 0.14 * smooth(share))
      pose.yaw = from.yaw + spin * flight / 2 * share * share
      pose.roll = Math.sin(share * Math.PI) * 0.34
      return
    }
    // On the floor the coin spins on its edge and slows down to the chosen face.
    const ground = air - flight
    if (!stop) {
      burst()
      const now = from.yaw + spin * flight / 2
      const wanted = target * Math.PI
      // Slowing down along a cubic curve takes a third of the way of an even spin.
      const path = spin * settle / 3
      const end = wanted + Math.ceil((now + path - wanted) / turn) * turn
      stop = { end, path: end - now, time: 3 * (end - now) / spin }
    }
    const left = clamp(1 - ground / stop.time)
    pose.yaw = stop.end - stop.path * left ** 3
    const calm = Math.exp(-ground * 2.6)
    pose.y = Math.abs(Math.sin(ground * 8.2)) * 0.42 * Math.exp(-ground * 4.2)
    pose.roll = Math.sin(ground * 11) * 0.2 * calm + Math.sin(ground * 17) * 0.028 * left
    pose.flip = Math.cos(ground * 9) * 0.16 * calm * Math.min(1, ground * 6)
    pose.x = 0
    if (!left) {
      set('done')
      onLand()
    }
  }

  function set(next) {
    mode = next
    age = 0
    from = { ...pose, yaw: next === 'done' ? target * Math.PI : pose.yaw % turn }
    start = from.yaw
  }

  function draw() {
    const tilt = mode === 'toss' ? 0 : 1
    lean.x += (lean.goalX * tilt - lean.x) * 0.1
    lean.y += (lean.goalY * tilt - lean.y) * 0.1
    coin.position.set(pose.x, pose.y, 0)
    coin.rotation.set(pose.flip + lean.y * 0.3, pose.yaw + lean.x * 0.42, pose.roll, 'ZXY')
    mirror.position.copy(coin.position)
    mirror.rotation.copy(coin.rotation)
    // The camera follows a part of the flight, and the floor goes down with it.
    const follow = Math.max(0, pose.y - 0.2) * 0.5
    const shake = Math.exp(-hit * 7) * 0.035 * Math.sin(hit * 60)
    camera.position.set(0, 0.55 + follow * 0.7, far)
    camera.lookAt(0, sight + follow + shake, 0)
    camera.updateMatrixWorld()
    const near = 1 / (1 + pose.y * 0.8)
    shadow.scale.set(0.35 + 0.75 * near, 0.32 + 0.12 * near, 1)
    shadow.material.uniforms.power.value = 0.9 * near
    wave.scale.setScalar(0.4 + hit * 4.6)
    wave.material.opacity = 0.55 * clamp(1 - hit / 0.75) ** 2
    const flash = Math.exp(-hit * 3) * 0.55
    // The colour of the chosen face takes the whole stage.
    const won = mode === 'done' ? smooth(clamp(age / 1.1)) : 0
    const own = 0.75 + flash
    uniforms.power.value.set(own + won * (target === 0 ? 0.55 : -0.42), own + won * (target === 1 ? 0.55 : -0.42))
    uniforms.time.value = clock
    // Where the floor meets the wall on the screen.
    const pitch = Math.atan2(camera.position.y - sight - follow - shake, far)
    const depth = Math.atan2(camera.position.y + 1, far + 3.2) - pitch
    uniforms.horizon.value = 0.5 - Math.tan(depth) / Math.tan(camera.fov * Math.PI / 360) / 2

    const spots = dust.geometry.attributes
    for (const [index, mote] of motes.entries()) {
      const y = (mote.y + 1 + clock * mote.speed) % 4.4 - 1
      spots.position.setXYZ(index, mote.x + Math.sin(clock * 0.3 + mote.phase) * 0.2, y, mote.z)
      spots.size.setX(index, mote.size)
      spots.glow.setX(index, 0.55 * (0.5 + 0.5 * Math.sin(clock * 1.1 + mote.phase)))
    }
    const bits = sparks.geometry.attributes
    for (const [index, item] of flying.entries()) {
      bits.position.setXYZ(index, item.x, item.y, item.z)
      bits.size.setX(index, 0.055)
      bits.glow.setX(index, clamp(1 - item.age / item.life))
    }
    for (const attribute of [...Object.values(spots), ...Object.values(bits)]) attribute.needsUpdate = true
    renderer.clear()
    renderer.render(room, camera)
    renderer.clearDepth()
    renderer.render(scene, camera)
  }

  function frame(now) {
    raf = 0
    if (!seen || document.hidden) return
    const passed = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    clock += passed
    hit += passed
    move(passed)
    for (const item of flying) {
      if (item.age >= item.life) continue
      item.age += passed
      item.vy -= 7 * passed
      item.x += item.vx * passed
      item.y += item.vy * passed
      item.z += item.vz * passed
      if (item.y < -0.97) Object.assign(item, { y: -0.97, vy: -item.vy * 0.45 })
    }
    draw()
    wake()
  }
  function wake() {
    if (motionOff()) draw()
    else if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame)
  }
  const visible = () => {
    last = 0
    wake()
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas.parentElement
    if (!width || !height) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    // A narrow stage moves the camera away and up, so the coin leaves room for the names above it.
    const narrow = clamp(1.15 - camera.aspect, 0, 0.6)
    far = 7.4 + narrow * 6
    sight = narrow * 1.9 - 0.2
    uniforms.ratio.value = camera.aspect
    for (const points of [dust, sparks]) points.material.uniforms.scale.value = height * Math.min(devicePixelRatio, 2) * 1.86
    draw()
  }
  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas.parentElement)
  const watch = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting
    if (seen) visible()
  })
  watch.observe(canvas)
  document.addEventListener('visibilitychange', visible)
  resize()
  wake()

  return {
    toss(half) {
      target = half
      stop = null
      hit = 9
      set('toss')
      wake()
    },
    // The final pose at once.
    show(half) {
      target = half
      Object.assign(pose, { x: 0, y: 0.12, yaw: half * Math.PI, flip: 0.02, roll: 0 })
      set('done')
      age = 1.2
      wake()
    },
    rest() {
      target = null
      set('rest')
      wake()
    },
    lean(x, y) { Object.assign(lean, { goalX: x, goalY: y }) },
    wake: visible,
    dispose() {
      cancelAnimationFrame(raf)
      seen = false
      sizes.disconnect()
      watch.disconnect()
      document.removeEventListener('visibilitychange', visible)
      for (const part of [room, scene]) part.traverse(node => {
        node.geometry?.dispose()
        node.material?.map?.dispose()
        node.material?.bumpMap?.dispose()
        node.material?.dispose()
      })
      light.dispose()
      renderer.dispose()
    },
  }
}
