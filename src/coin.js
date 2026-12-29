// The coin that chooses the sides of a match: dark steel with a blue mark on one face and a red mark on the other.
import {
  ACESFilmicToneMapping, AdditiveBlending, BufferAttribute, BufferGeometry, Color, ExtrudeGeometry, Group, LatheGeometry, LinearSRGBColorSpace, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, PMREMGenerator, PerspectiveCamera, PlaneGeometry, Points, Quaternion, RingGeometry, Scene, ShaderMaterial, Shape, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { createChrome } from './liquid-chrome.js'
import { motionOff } from './motion.js'

const emblem = [
  [[6, 27], [26, 15], [26, 59], [46, 71], [46, 94], [6, 71]],
  [[94, 27], [74, 15], [74, 59], [54, 71], [54, 94], [94, 71]],
  [[32, 26], [50, 5], [68, 26], [68, 54], [50, 65], [32, 54]],
]
const colors = ['#1c63f0', '#e0263a']
const page = new Color('#0b0b0d')
const turn = Math.PI * 2
const half = 0.08
const ground = -1
const width = 13

// Times in seconds. The coin meets the floor under the angle `lean` and rocks until it lies flat.
const windup = 0.35
const flight = 1.9
const settle = 2.3
const lean = 0.6
const top = 3.5

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const smooth = value => value * value * (3 - 2 * value)
const ease = value => value * value * value * (value * (value * 6 - 15) + 10)
const mix = (from, to, share) => from + (to - from) * share

const across = new Vector3(1, 0, 0)
const upright = new Vector3(0, 1, 0)
const turned = (axis, angle) => new Quaternion().setFromAxisAngle(axis, angle)
const flat = side => turned(across, -Math.PI / 2).multiply(turned(upright, side * Math.PI))
// The height of the middle of a leaning coin that touches the floor.
const height = angle => ground + half * Math.cos(angle) + Math.sin(angle)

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
  const round = (points, material) => {
    const part = new Mesh(new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 160), material)
    part.rotation.x = Math.PI / 2
    return part
  }
  const outline = [[0.9, 0.03]]
  for (let index = 0; index <= 8; index++) outline.push([0.93 - Math.cos(index / 16 * Math.PI) * 0.03, half - 0.03 + Math.sin(index / 16 * Math.PI) * 0.03])
  for (let index = 0; index <= 10; index++) outline.push([0.94 + Math.sin(index / 20 * Math.PI) * 0.06, half - 0.06 + Math.cos(index / 20 * Math.PI) * 0.06])
  coin.add(round([...outline, ...outline.map(([x, y]) => [x, -y]).reverse()], new MeshPhysicalMaterial({ color: '#3a3b44', metalness: 1, roughness: 0.34 })))

  const field = swell(new RingGeometry(0.001, 0.91, 128, 12), 0.34)
  const steel = new MeshPhysicalMaterial({ color: '#26272e', metalness: 1, roughness: 0.42 })
  const mark = swell(new ExtrudeGeometry(emblem.map(points => new Shape(points.map(([x, y]) => new Vector2((x - 50) * 0.0122, (50 - y) * 0.0122)))), {
    depth: 0.028, bevelThickness: 0.014, bevelSize: 0.014, bevelOffset: -0.014, bevelSegments: 5,
  }), 0.5)
  for (const [index, color] of colors.entries()) {
    const face = new Group()
    face.rotation.y = index * Math.PI
    const paint = new MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.55, metalness: 0.3, roughness: 0.3, clearcoat: 1 })
    const dial = new Mesh(field, steel)
    dial.position.z = 0.045
    const sign = new Mesh(mark, paint)
    sign.position.z = 0.035
    face.add(dial, sign, round([[0.835, 0.046], [0.832, 0.054], [0.803, 0.054], [0.8, 0.046]], paint))
    coin.add(face)
  }
  return coin
}

// The metal mirrors a dark studio with soft boxes, the two at the sides have the colour of the theme.
function createLight(renderer, color) {
  const room = new Scene()
  room.background = new Color('#0a0a0f')
  const lamp = (tint, power, wide, tall, x, y, z) => {
    const panel = new Mesh(new PlaneGeometry(wide, tall), new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(power), side: 2 }))
    panel.position.set(x, y, z)
    panel.lookAt(0, 0, 0)
    room.add(panel)
  }
  lamp('#fff6e8', 9, 5, 2.4, -1, 6, 3)
  lamp('#ffffff', 5, 1.1, 6, 4.4, 1.6, 4.5)
  lamp('#ffffff', 2.2, 2.4, 4, -4, 0.5, 6)
  lamp('#fff3df', 4.2, 6, 2, -1.6, 3.6, 6)
  lamp('#ffe9d0', 1.1, 9, 3, 0.6, 0.2, 8)
  lamp(color, 7, 2, 7, -7, 0.5, -1)
  lamp(color, 7, 2, 7, 7, 0.5, -1)
  lamp('#fff0dc', 1.6, 7, 1.6, 0, -5, 4)
  const generator = new PMREMGenerator(renderer)
  const target = generator.fromScene(room, 0.025)
  generator.dispose()
  room.traverse(node => {
    node.geometry?.dispose()
    node.material?.dispose()
  })
  return target
}

// Liquid metal that darkens into the page. It is a little transparent, so the coin has a reflection.
const createFloor = map => {
  const floor = new Mesh(new PlaneGeometry(width, width), new ShaderMaterial({
    transparent: true,
    uniforms: { map: { value: map }, page: { value: page.clone().convertLinearToSRGB() }, spot: { value: new Vector2() }, glow: { value: new Color() }, won: { value: 0 } },
    vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
varying vec2 at;
uniform sampler2D map;
uniform vec3 page, glow;
uniform vec2 spot;
uniform float won;
void main() {
  vec2 p = (at - 0.5) * ${width.toFixed(1)};
  float far = length(p);
  float edge = (far - 1.0) / 0.38;
  vec3 color = texture2D(map, at).rgb * (1.0 - spot.y * (1.0 - smoothstep(spot.x * 0.55, spot.x * 1.35, far)));
  color += glow * won * exp(-edge * edge) * 0.24;
  float fade = smoothstep(1.4, 5.8, length(p));
  gl_FragColor = linearToOutputTexel(vec4(color, mix(0.86, 1.0, fade)));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, page, fade);
}`,
  }))
  floor.rotation.x = -Math.PI / 2
  floor.position.y = ground
  floor.renderOrder = 1
  return floor
}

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
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new Scene()
  scene.background = page
  const camera = new PerspectiveCamera(30, 1, 0.1, 60)
  const chrome = createChrome(innerWidth > 900 ? 1024 : 640)
  const floor = createFloor(chrome.texture)
  const coin = createCoin()
  // The reflection is the same coin upside down under the floor.
  const mirror = coin.clone()
  const below = new Group()
  below.add(mirror)
  below.scale.y = -1
  below.position.y = ground * 2
  const dust = createGrains(80, '#ffffff')
  const sparks = createGrains(56, '#ffffff')
  dust.renderOrder = sparks.renderOrder = 2
  scene.add(coin, below, floor, dust, sparks)

  const motes = Array.from({ length: 80 }, () => ({ x: (Math.random() - 0.5) * 9, y: Math.random() * 5.4, z: Math.random() * 5 - 3.4, size: 0.012 + Math.random() * 0.03, phase: Math.random() * turn, speed: 0.03 + Math.random() * 0.07 }))
  const flying = Array.from({ length: 56 }, () => ({ life: 1, age: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }))

  let light = null
  let mode = 'rest'
  let age = 0
  let clock = 0
  let target = 0
  let turns = 0
  let hit = 9
  let raf = 0
  let last = 0
  let seen = true
  let narrow = 0
  // `close` brings the camera down to the floor, `lift` then takes it up over the coin.
  const pose = { y: 0.1, close: 0, lift: 0, turn: turned(across, -0.12) }
  let from = { ...pose }
  const look = { x: 0, y: 0, goalX: 0, goalY: 0 }

  function burst() {
    hit = 0
    for (const item of flying) {
      const angle = Math.random() * turn
      const speed = 0.8 + Math.random() * 2.6
      Object.assign(item, { age: 0, life: 0.4 + Math.random() * 0.7, x: Math.cos(angle) * 0.7, y: ground + 0.03, z: Math.sin(angle) * 0.7, vx: Math.cos(angle) * speed, vy: 0.8 + Math.random() * 2.2, vz: Math.sin(angle) * speed })
    }
  }

  function move(passed) {
    age += passed
    if (mode === 'rest') {
      // Before the throw the coin shows both of its faces in turn.
      const share = smooth(clamp(age / 0.9))
      pose.y = mix(from.y, 0.1 + Math.sin(clock * 1.5) * 0.04, share)
      pose.close = mix(from.close, 0, share)
      pose.lift = mix(from.lift, 0, share)
      pose.turn = from.turn.clone().slerp(turned(across, -0.12).multiply(turned(upright, age * 0.8)), share)
      return
    }
    if (mode === 'done') return
    const start = from.y - 0.3
    if (age < windup) {
      const share = ease(age / windup)
      pose.y = mix(from.y, start, share)
      pose.turn = from.turn.clone().slerp(turned(across, lean + turns).multiply(flat(target)), share)
      return
    }
    const air = age - windup
    if (air < flight) {
      // Time slows down towards the floor.
      const part = air / flight
      const share = 1.9 * part * (1 - part) ** 2 + part * part * (3 - 2 * part) - 0.45 * part * part * (1 - part)
      const rise = Math.sqrt(top - start)
      const fall = Math.sqrt(top - height(lean))
      const peak = rise / (rise + fall)
      pose.y = top - (share < peak ? (rise * (share / peak - 1)) ** 2 : (fall * (share - peak) / (1 - peak)) ** 2)
      pose.turn = turned(across, lean + turns * (1 - share)).multiply(flat(target))
      pose.close = ease(clamp(air / flight * 2))
      return
    }
    // On the floor the coin rocks around its rim, faster and lower, until it lies flat.
    const time = air - flight
    if (hit > time + 0.1) burst()
    const angle = lean * (1 - clamp(time / settle)) ** 1.5 * (0.8 + 0.2 * Math.cos(time * 9))
    const way = 5 * time + 9 * time * time / settle
    const hop = (begin, length, high) => {
      const share = clamp((time - begin) / length)
      return 4 * high * share * (1 - share)
    }
    pose.y = height(angle) + hop(0, 0.34, 0.42) + hop(0.34, 0.2, 0.12)
    pose.turn = turned(new Vector3(Math.cos(way), 0, Math.sin(way)), angle).multiply(flat(target))
    pose.lift = ease(clamp((time - 0.55) / 1.75))
    if (time >= settle) {
      set('done')
      onLand()
    }
  }

  function set(next) {
    mode = next
    age = 0
    if (next === 'done') Object.assign(pose, { y: height(0), close: 1, lift: 1, turn: flat(target) })
    from = { ...pose }
  }

  const eye = new Vector3()
  const aim = new Vector3()
  const before = new Vector3()
  function draw() {
    look.x += (look.goalX - look.x) * 0.08
    look.y += (look.goalY - look.y) * 0.08
    coin.position.y = mirror.position.y = pose.y
    coin.quaternion.copy(pose.turn)
    mirror.quaternion.copy(pose.turn)
    // The camera follows the coin, waits for it at the floor and ends above it. A narrow stage moves it away.
    const { close, lift } = pose
    const follow = Math.max(0, pose.y - 0.3)
    // Small hops at the floor hardly move the camera.
    const high = Math.max(0, pose.y - height(lean))
    const shake = Math.exp(-hit * 8) * 0.045 * Math.sin(hit * 55)
    const side = -0.455 * (1 - lift)
    const up = mix(0.17, 1.05, lift)
    const far = mix(5.2, 6.4, lift)
    aim.set(0, mix(follow * 0.95 - 0.15, ground + 0.35 * (1 - lift) + high * high / (high + 0.3), close) + shake, 0)
    eye.set(Math.sin(side) * Math.cos(up) * far, ground + 0.25 + Math.sin(up) * far, Math.cos(side) * Math.cos(up) * far)
    eye.lerpVectors(before.set(0, 1.35 + follow * 0.55, 7.6), eye, close)
    eye.x += look.x * 0.7
    eye.y += shake - look.y * 0.35
    eye.sub(aim).multiplyScalar(1 + narrow)
    camera.position.copy(eye).add(aim)
    camera.lookAt(aim)

    const near = clamp(1 - (pose.y - ground) / 4.5)
    const { spot, won, glow } = floor.material.uniforms
    spot.value.set(1.65 - near * 0.6, 0.85 * near * near)
    glow.value.set(colors[target])
    won.value = mode === 'done' ? smooth(clamp(age / 0.9)) : 0
    chrome.uniforms.uTime.value = 9 + clock * 0.16
    chrome.uniforms.uShift.value.set(look.x * 0.3, look.y * -0.24)
    chrome.uniforms.uDrop.value.set(0, 0, hit, hit < 5 ? 2.2 : 0)

    const spots = dust.geometry.attributes
    for (const [index, mote] of motes.entries()) {
      spots.position.setXYZ(index, mote.x + Math.sin(clock * 0.3 + mote.phase) * 0.2, (mote.y + clock * mote.speed) % 5.4 + ground, mote.z)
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
    chrome.render(renderer)
    renderer.render(scene, camera)
  }

  // Everything around the coin has the colour of the theme.
  function paint() {
    const color = getComputedStyle(document.documentElement).getPropertyValue('--swatch').trim()
    // A little of the lighter shade keeps the hue of the button in the dark folds.
    chrome.uniforms.uTint.value.set(color).lerp(new Color().setStyle(color, LinearSRGBColorSpace), 0.22)
    for (const points of [dust, sparks]) points.material.uniforms.color.value.set(color).lerp(new Color('#ffffff'), 0.5)
    light?.dispose()
    light = createLight(renderer, color)
    scene.environment = light.texture
  }
  const repaint = () => {
    paint()
    wake()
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
      if (item.y < ground + 0.03) Object.assign(item, { y: ground + 0.03, vy: -item.vy * 0.45 })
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
    const { clientWidth: wide, clientHeight: tall } = canvas.parentElement
    if (!wide || !tall) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(wide, tall, false)
    camera.aspect = wide / tall
    // On a narrow stage the names stand above the coin, so the picture goes down.
    narrow = clamp(1.15 - camera.aspect, 0, 0.6)
    camera.setViewOffset(wide, tall, 0, narrow * tall * -0.25, wide, tall)
    for (const points of [dust, sparks]) points.material.uniforms.scale.value = tall * Math.min(devicePixelRatio, 2) * 1.86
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
  addEventListener('themechange', repaint)
  paint()
  resize()
  wake()

  return {
    toss(side) {
      target = side
      hit = 9
      set('toss')
      // Four or five turns: the throw starts from the face that the coin shows now, so it doesn't give the result away.
      const direct = turned(across, lean).multiply(flat(side))
      const other = turned(across, lean + Math.PI).multiply(flat(side))
      turns = pose.turn.angleTo(direct) < pose.turn.angleTo(other) ? turn * 5 : turn * 4.5
      wake()
    },
    // The final pose at once.
    show(side) {
      target = side
      hit = 9
      set('done')
      age = 1
      wake()
    },
    rest() {
      set('rest')
      wake()
    },
    lean(x, y) { Object.assign(look, { goalX: x, goalY: y }) },
    wake: visible,
    dispose() {
      cancelAnimationFrame(raf)
      seen = false
      sizes.disconnect()
      watch.disconnect()
      document.removeEventListener('visibilitychange', visible)
      removeEventListener('themechange', repaint)
      scene.traverse(node => {
        node.geometry?.dispose()
        node.material?.dispose()
      })
      chrome.dispose()
      light.dispose()
      renderer.dispose()
    },
  }
}
