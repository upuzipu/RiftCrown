// Press feedback for every button of the site. One listener on the document, so new buttons get it by themselves.
// data-press="off" on an element or around it leaves out things that move on their own.
import { motionOff } from './motion.js'
import './press.css'

const buttons = 'button, a[href], summary, [role="button"], label:has(> [type="radio"])'
const own = '[data-press="off"], .slide, .check-button, .player-card, .ld-trigger'
const kinds = [
  ['close', '.close, [aria-label^="Закрыть"]'],
  ['bell', '.bell-button'],
  ['shake', '.riot-unlink, [aria-label^="Снять"]'],
  ['send', '[aria-label^="Отправить"]'],
  ['back', '.chat-back, [aria-label^="Предыдущ"], [aria-label^="Назад"]'],
  ['next', '[aria-label^="Следующ"]'],
  ['turn', '[data-kind="swap"], [data-kind="repick"], .round'],
  ['flash', '[data-kind="camera"]'],
  ['hop', '[role="tab"], [role="switch"], [aria-pressed], label'],
  ['rewind', ':has(> .lucide-rotate-ccw, > .lucide-undo-2)'],
  ['shuffle', ':has(> .lucide-shuffle)'],
  ['main', '.cta, .go, .primary, .specular-button, .discord-button, .request-sign, [type="submit"]'],
  ['slide', '.text-link, .inline-action, .topbar a, summary'],
]
const soft = 'cubic-bezier(0.22, 1, 0.36, 1)'
const swing = 'ease-in-out'
const clear = 'rgb(0 0 0 / 0%)'

// The wave is a background, so the markup of React stays untouched.
for (const [name, syntax, initialValue] of [['--press-size', '<length>', '0px'], ['--press-ink', '<percentage>', '0%']])
  try { CSS.registerProperty({ name, syntax, inherits: false, initialValue }) } catch { /* Registered already, or the wave shows without growing. */ }

function wave(node, box, style, point) {
  if (style.backgroundImage !== 'none') return
  const bare = style.backgroundColor === clear || style.backgroundColor === 'rgba(0, 0, 0, 0)'
  const small = Math.min(box.width, box.height)
  // Without a background or a border the wave would show the square edges of the button.
  const framed = !bare || parseFloat(style.borderTopWidth) > 0
  if (!framed && box.width > small * 1.5) return
  const x = framed && point ? point.clientX - box.left : box.width / 2
  const y = framed && point ? point.clientY - box.top : box.height / 2
  const size = framed ? Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y)) : small / 2
  const backgroundImage = `radial-gradient(circle at ${x}px ${y}px, color-mix(in srgb, currentcolor var(--press-ink), transparent) var(--press-size), transparent calc(var(--press-size) + 1px))`
  node.animate([
    { backgroundImage, '--press-size': '0px', '--press-ink': '34%' },
    { backgroundImage, '--press-size': size + 'px', '--press-ink': '0%' },
  ], { duration: Math.min(700, 380 + size), easing: soft })
}

function sparks(box) {
  const burst = document.createElement('div')
  burst.className = 'press-sparks'
  burst.setAttribute('aria-hidden', 'true')
  burst.style.left = box.left + box.width / 2 + 'px'
  burst.style.top = box.top + box.height / 2 + 'px'
  document.body.append(burst)
  // The top layer keeps the sparks above an open dialog.
  if (burst.showPopover) {
    burst.popover = 'manual'
    burst.showPopover()
  }
  const count = 12
  const flights = Array.from({ length: count }, (_, index) => {
    const spark = burst.appendChild(document.createElement('i'))
    const angle = (index + Math.random() * 0.6) / count * 2 * Math.PI
    const x = Math.cos(angle) * box.width / 2
    const y = Math.sin(angle) * box.height / 2
    const far = 18 + Math.random() * 20
    return spark.animate([
      { translate: `${x}px ${y}px`, rotate: angle + 'rad', scale: 1, opacity: 1 },
      { translate: `${x + Math.cos(angle) * far}px ${y + Math.sin(angle) * far}px`, rotate: angle + 'rad', scale: '0.2', opacity: 0 },
    ], { duration: 420 + Math.random() * 200, easing: soft, fill: 'both' }).finished
  })
  Promise.allSettled(flights).then(() => burst.remove())
}

// A wide button stretches by the same few pixels as a small one.
function jelly(node, box, power = 1, duration = 460) {
  const x = Math.min(0.08, 14 / box.width) * power
  const y = Math.min(0.12, 7 / box.height) * power
  node.animate({ scale: ['1', `${1 + x} ${1 - y}`, `${1 - x * 0.6} ${1 + y * 0.7}`, `${1 + x * 0.25} ${1 - y * 0.25}`, '1'] }, { duration, easing: swing })
}
const spin = (node, turn) => node.animate({ rotate: ['0deg', turn] }, { duration: 620, easing: soft })
const push = (node, x, y = 0) => node.animate({ translate: ['0 0', `${x}px ${y}px`, `${-x * 0.35}px ${-y * 0.35}px`, '0 0'] }, { duration: 420, easing: swing })

const effects = {
  main(node, box) {
    jelly(node, box, 1.2, 520)
    node.animate({ boxShadow: ['0 0 0 0 color-mix(in srgb, var(--swatch) 70%, transparent)', '0 0 0 14px transparent'] }, { duration: 560, easing: soft })
    sparks(box)
  },
  jelly(node, box, icon) {
    jelly(node, box)
    icon?.animate({ scale: ['1', '0.7', '1.25', '1'] }, { duration: 420, easing: swing })
  },
  slide(node, box, icon) {
    push(node, 5)
    icon?.animate({ rotate: ['0deg', '-14deg', '8deg', '0deg'] }, { duration: 460, easing: swing })
  },
  hop(node) {
    node.animate({ translate: ['0 0', '0 -5px', '0 0', '0 -1px', '0 0'], scale: ['1', '0.97 1.04', '1.03 0.95', '1', '1'] }, { duration: 460, easing: swing })
  },
  shake(node) {
    node.animate({ translate: ['0', '-4px', '4px', '-3px', '2px', '0'] }, { duration: 360, easing: swing })
  },
  bell(node, box, icon) {
    icon.animate({ rotate: ['0deg', '22deg', '-18deg', '12deg', '-7deg', '3deg', '0deg'], transformOrigin: ['50% 10%', '50% 10%'] }, { duration: 760, easing: swing })
  },
  send(node, box, icon) {
    jelly(node, box)
    // The arrow leaves through the top and comes back from below.
    icon?.animate([
      { translate: '0 0', opacity: 1 },
      { translate: '0 -18px', opacity: 0, offset: 0.4 },
      { translate: '0 16px', opacity: 0, offset: 0.41 },
      { translate: '0 0', opacity: 1 },
    ], { duration: 460, easing: swing })
  },
  back: (node, box, icon) => push(icon ?? node, -7),
  next: (node, box, icon) => push(icon ?? node, 7),
  turn(node, box, icon) {
    jelly(node, box, 0.8)
    spin(icon, '360deg')
  },
  flash(node, box, icon) {
    jelly(node, box, 0.6)
    icon.animate({ filter: ['brightness(1)', 'brightness(4) drop-shadow(0 0 9px #fff)', 'brightness(1)'], scale: ['1', '0.75', '1'] }, { duration: 460, easing: swing })
  },
  rewind(node, box, icon) {
    jelly(node, box, 0.6)
    spin(icon, '-360deg')
  },
  shuffle(node, box, icon) {
    jelly(node, box, 0.6)
    icon.animate({ scale: ['1', '1 -1', '1'] }, { duration: 520, easing: swing })
  },
  // The window closes on the click, so this button plays on the press alone.
  close() {},
}

// A stretched link covers its card with ::after. Moving the link itself would shrink that area under the pointer.
// An empty button laid over a card has nothing to show either, so the card answers for both.
function target(button) {
  const { position } = getComputedStyle(button)
  if (position === 'absolute' && !button.childNodes.length) return button.offsetParent ?? button
  const stretched = position === 'static' && ['::before', '::after'].some(part => {
    const style = getComputedStyle(button, part)
    return style.content !== 'none' && style.position === 'absolute'
  })
  return stretched ? button.offsetParent ?? button : button
}
function find(event) {
  if (motionOff()) return
  const button = event.target.closest?.(buttons)
  if (button && !button.matches(':disabled, [aria-disabled="true"]') && !button.closest(own)) return button
}

let held = []
function release() {
  for (const animation of held) {
    animation.onfinish = () => animation.cancel()
    animation.reverse()
  }
  held = []
}
document.addEventListener('pointerdown', event => {
  release()
  // A finger may be starting to scroll, so touch waits for the click.
  if (event.button || event.pointerType === 'touch') return
  const button = find(event)
  if (!button) return
  const node = target(button)
  const box = node.getBoundingClientRect()
  wave(node, box, getComputedStyle(node), event)
  const hold = { duration: 110, easing: 'ease-out', fill: 'forwards' }
  // The button sinks towards the pointer. That point stays still, so a press on the very edge still ends on the button.
  const transformOrigin = `${event.clientX - box.left}px ${event.clientY - box.top}px`
  const scale = String(Math.max(0.94, 1 - 6 / Math.max(box.width, box.height)))
  held.push(node.animate([{ transformOrigin, scale: '1' }, { transformOrigin, scale }], hold))
  const icon = button.matches(kinds[0][1]) && button.querySelector('svg')
  if (icon) held.push(icon.animate({ rotate: ['0deg', '90deg'] }, { ...hold, duration: 180 }))
}, true)
for (const type of ['pointerup', 'pointercancel', 'dragend']) document.addEventListener(type, release, true)
window.addEventListener('blur', release)

document.addEventListener('click', event => {
  const button = find(event)
  if (!button) return
  const node = target(button)
  const box = node.getBoundingClientRect()
  // A mouse has made its wave on the press. The keyboard has no point, so its wave starts in the middle.
  if (!event.detail || event.pointerType === 'touch') wave(node, box, getComputedStyle(node), event.detail ? event : null)
  const kind = kinds.find(([, selector]) => button.matches(selector))?.[0]
  effects[node === button && kind || 'jelly'](node, box, button.querySelector('svg'))
}, true)
