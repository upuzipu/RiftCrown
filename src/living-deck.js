// The living deck: it lies on the table, gathers from flying cards and shuffles. It draws the deck and never changes the order of the players.
import './living-deck.css'
import { ranks } from './player-draft.js'

export const size = 16
const step = 2.2
// The time between two cards that leave one pack.
export const cardStep = 115
// How far the floor and the deck on it are turned, the same angle as --lean in player-draft.css.
export const lean = 56

const edges = ranks.map(rank => rank.color)

export class LivingDeck {
  constructor(root, { playerCount = 128, round = 1, onStateChange } = {}) {
    if (!(root instanceof HTMLElement)) throw new TypeError('LivingDeck: root must be an HTMLElement.')
    this.root = root
    this.onStateChange = onStateChange
    this.round = this.validRound(round)
    this.animations = new Set()
    this.abort = new AbortController()
    this.motion = matchMedia('(prefers-reduced-motion: reduce)')
    this.finePointer = matchMedia('(hover: hover) and (pointer: fine)')
    this.destroyed = false
    this.running = null
    this.returned = Promise.resolve()
    this.activeKey = null
    this.completedKeys = new Set()
    this.interactionEnabled = true
    this.pointerFrame = 0
    this.phase = 'idle'
    root.classList.add('ld-root')
    root.setAttribute('role', 'group')
    root.innerHTML = '<div class="ld-anchor" aria-hidden="true"><div class="ld-camera"><div class="ld-shadow"></div><div class="ld-pile"></div><div class="ld-impact"></div></div></div><div class="ld-empty" aria-hidden="true">В колоде пока нет игроков</div>'
    this.stack = root.querySelector('.ld-pile')
    this.anchor = root.querySelector('.ld-anchor')
    this.trigger = document.createElement('button')
    this.trigger.type = 'button'; this.trigger.className = 'ld-trigger'
    this.trigger.setAttribute('aria-haspopup', 'dialog')
    this.trigger.innerHTML = '<span class="ld-trigger-hint">Смотреть игроков <span aria-hidden="true">↗</span></span>'
    root.append(this.trigger)
    this.cards = Array.from({ length: size }, (_, index) => {
      const card = document.createElement('div')
      card.className = 'ld-card'
      card.innerHTML = '<div class="ld-life"><div class="ld-surface"></div><div class="ld-front"></div></div>'
      card.style.transform = this.rest(index)
      card.style.setProperty('--ld-index', index)
      card.style.setProperty('--edge', index === size - 1 ? 'var(--paper)' : edges[index % edges.length])
      // Only the upper cards fan out under the pointer.
      card.style.setProperty('--ld-peek', Math.max(0, index - size + 6))
      this.stack.append(card)
      return card
    })
    this.fronts = this.cards.map(card => card.querySelector('.ld-front'))
    this.backs = this.cards.map(card => card.querySelector('.ld-surface'))
    this.setPlayerCount(playerCount)
    const options = { signal: this.abort.signal }
    this.trigger.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') this.hover(true); }, options)
    this.trigger.addEventListener('pointerleave', () => { this.hover(false); this.root.classList.remove('is-pressed'); }, options)
    this.trigger.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return
      if (!root.classList.contains('is-hovered')) this.hover(true)
      if (this.motion.matches || !root.classList.contains('is-hovered')) return
      cancelAnimationFrame(this.pointerFrame)
      const { clientX, clientY } = event
      this.pointerFrame = requestAnimationFrame(() => {
        const box = this.trigger.getBoundingClientRect()
        root.style.setProperty('--ld-tilt-x', `${(.5 - (clientY - box.top) / box.height) * 7}deg`)
        root.style.setProperty('--ld-tilt-y', `${((clientX - box.left) / box.width - .5) * 8}deg`)
      })
    }, options)
    this.trigger.addEventListener('focus', () => { if (this.trigger.matches(':focus-visible')) this.hover(true); }, options)
    this.trigger.addEventListener('blur', () => this.hover(false), options)
    this.trigger.addEventListener('pointerdown', () => { if (!this.trigger.disabled) root.classList.add('is-pressed'); }, options)
    ;['pointerup', 'pointercancel'].forEach(type => this.trigger.addEventListener(type, () => root.classList.remove('is-pressed'), options))
    this.trigger.addEventListener('click', () => { this.root.classList.remove('is-pressed'); this.open(); }, options)
    this.inView = true
    this.observer = new IntersectionObserver(entries => {
      this.inView = entries[0].isIntersecting; this.updateVisibility()
    })
    this.observer.observe(root)
    document.addEventListener('visibilitychange', () => this.updateVisibility(), options)
    this.motion.addEventListener('change', () => {
      if (this.motion.matches) this.animations.forEach(animation => animation.finish())
    }, options)
    this.updateVisibility()
    this.emit('idle')
  }
  validRound(value) {
    if (!Number.isInteger(value) || value < 1) throw new RangeError('round must be a positive integer.')
    return value
  }
  setPlayerCount(count) {
    if (!Number.isInteger(count) || count < 0) throw new RangeError('playerCount must be a non-negative integer.')
    this.playerCount = count
    this.cards.forEach((card, index) => { card.hidden = index >= Math.max(1, Math.ceil(count / 2)) || !count; })
    this.root.dataset.empty = String(count === 0)
    this.label()
    this.syncTrigger()
  }
  label() {
    this.root.setAttribute('aria-label', `Колода игроков: ${this.playerCount}. Круг ${this.round}.`)
    this.trigger.setAttribute('aria-label', `Посмотреть игроков в колоде. В пуле: ${this.playerCount}.`)
  }
  syncTrigger() {
    this.trigger.disabled = this.destroyed || !this.interactionEnabled || this.playerCount === 0 || !!this.running || this.root.classList.contains('is-scattered')
    if (!this.trigger.disabled && (this.trigger.matches(':focus-visible') || (this.finePointer.matches && this.trigger.matches(':hover')))) this.hover(true)
  }
  setInteractionEnabled(enabled) {
    this.interactionEnabled = Boolean(enabled)
    if (!enabled) this.hover(false)
    this.syncTrigger()
  }
  hover(active) {
    cancelAnimationFrame(this.pointerFrame)
    const allowed = active && !this.destroyed && !this.running && this.interactionEnabled && this.playerCount > 0 && !this.root.classList.contains('is-scattered')
    this.root.classList.toggle('is-hovered', Boolean(allowed))
    if (!allowed) { this.root.style.removeProperty('--ld-tilt-x'); this.root.style.removeProperty('--ld-tilt-y'); }
  }
  // The list opens at once, the deck itself only moves under the pointer.
  open() {
    if (!this.trigger.disabled) this.root.dispatchEvent(new CustomEvent('deck:opened', { bubbles: true }))
  }
  updateVisibility() {
    this.root.classList.toggle('is-suspended', document.hidden || !this.inView)
    if (document.hidden) this.animations.forEach(animation => animation.finish())
  }
  roll(index) { return Math.sin(index * 7) * 1.6; }
  rest(index) { return `translate3d(${Math.sin(index * 5) * 1.5}px,${Math.cos(index * 3) * 1.5}px,${index * step}px) rotate(${this.roll(index)}deg)`; }
  // A place in front of the table: the card faces the viewer and shows its poster. x and y are counted on the screen from the deck.
  inPack(pack) {
    const table = this.root.getBoundingClientRect()
    const box = pack.getBoundingClientRect()
    return {
      x: box.left + box.width / 2 - table.left - this.anchor.offsetLeft - this.anchor.clientWidth / 2,
      y: box.top + box.height / 2 - table.top - this.anchor.offsetTop - this.anchor.clientHeight / 2 + pack.offsetHeight * .04,
      z: 0, roll: Number(pack.dataset.roll), large: pack.offsetWidth * .84 / this.anchor.clientWidth, height: pack.offsetHeight,
    }
  }
  pose({ x, y, z, roll, large }, flat = 0, flip = 180) {
    return `rotateX(${-lean * (1 - flat)}deg) translate3d(${x}px,${y}px,${z}px) rotateZ(${roll}deg) rotateY(${flip}deg) scale(${large})`
  }
  // Before the draft the cards are in the packs and the table is empty.
  hide() {
    this.root.classList.add('is-scattered')
    this.syncTrigger()
  }
  settle() {
    this.root.classList.remove('is-scattered')
    this.animations.forEach(animation => animation.finish())
    this.cards.forEach((card, index) => { card.style.transform = this.rest(index); })
    this.syncTrigger()
  }
  // A card hangs right above the deck, parallel to the floor, and falls straight down on it.
  // Away from the middle of the screen the perspective pulls high things aside, x takes that back.
  drop(last, offset) {
    const high = this.anchor.clientHeight * .8
    const middle = this.root.clientWidth / 2 - this.anchor.offsetLeft - this.anchor.clientWidth / 2
    const x = middle * high * Math.cos(lean * Math.PI / 180) / parseFloat(getComputedStyle(this.anchor).perspective)
    return [
      { transform: this.pose({ ...last, x, z: last.z + high, roll: -5, large: 1.24 }, 1, 0), offset, easing: 'cubic-bezier(.7,0,1,.6)' },
      { transform: this.pose(last, 1, 0) },
    ]
  }
  bump() {
    this.animate(this.stack, [{ transform: 'none' }, { transform: 'translate3d(0,0,-7px)', offset: .35 }, { transform: 'none' }], { duration: 170, easing: 'ease-out' })
  }
  // The cards of the last hand: each lifts off its place, turns over above the deck and drops on it.
  takeBack(nodes, onLand) {
    if (this.destroyed || this.motion.matches || document.hidden) return Promise.resolve()
    const table = this.root.getBoundingClientRect()
    const top = this.cards.filter(card => !card.hidden).length * step
    const width = this.anchor.clientWidth
    const flights = nodes.map((node, index) => {
      const box = node.getBoundingClientRect()
      const down = node.dataset.down !== undefined
      const from = {
        x: box.left + box.width / 2 - table.left - this.anchor.offsetLeft - width / 2,
        y: box.top + box.height / 2 - table.top - this.anchor.offsetTop - this.anchor.clientHeight / 2,
        z: 0, roll: 0, large: node.offsetWidth / width,
      }
      const card = this.cards[0].cloneNode(true)
      card.hidden = false
      card.classList.add('is-flying')
      if (!down) card.querySelector('.ld-front').replaceChildren(node.querySelector('.poster:not(.back)').cloneNode(true))
      card.style.setProperty('--edge', 'var(--paper)')
      card.style.setProperty('--ld-peek', 0)
      return { card, from, flip: down ? 0 : 180, last: { x: 0, y: 0, z: top + index * .4, roll: this.roll(index), large: 1 } }
    })
    this.hover(false)
    this.returned = Promise.all(flights.map(async ({ card, from, flip, last }, index) => {
      this.stack.append(card)
      await this.animate(card, [
        { transform: this.pose(from, 0, flip), easing: 'cubic-bezier(.3,0,.4,1)' },
        { transform: this.pose({ ...from, y: from.y - this.anchor.clientHeight * from.large * .16, large: from.large * 1.05 }, 0, flip), offset: .24, easing: 'cubic-bezier(.45,0,.2,1)' },
        ...this.drop(last, .78),
      ], { duration: 820, delay: index * 85 }, true)
      if (this.destroyed) return
      onLand?.(index)
      this.bump()
    })).then(() => { flights.forEach(({ card }) => card.remove()) })
    return this.returned
  }
  // The cards rise out of the torn packs one by one, fly over the table, turn over and drop on the deck.
  async gather(packs, onLand) {
    if (this.motion.matches || document.hidden || !packs.length) return this.settle()
    this.hide()
    const flights = packs.flatMap(({ node, cards, delay }) => Array.from({ length: cards }, (_, index) => ({ from: { ...this.inPack(node), z: -index }, delay: delay + index * cardStep })))
    this.cards.forEach((card, index) => { card.style.transform = this.pose(flights[index].from) })
    this.root.classList.add('is-gathering')
    await Promise.all(this.cards.map(async (card, index) => {
      const { from, delay } = flights[index]
      const last = { x: 0, y: 0, z: index * step, roll: 0, large: 1 }
      const risen = { ...from, y: from.y - from.height * .8, roll: from.roll + (index % 3 - 1) * 5 }
      await this.animate(card, [
        { transform: this.pose(from), easing: 'cubic-bezier(.3,0,.3,1)' },
        { transform: this.pose(risen), offset: .36, easing: 'cubic-bezier(.45,0,.2,1)' },
        ...this.drop(last, .84),
      ], { duration: 1000, delay }, true)
      if (this.destroyed || !this.root.classList.contains('is-gathering')) return
      card.style.transform = this.rest(index)
      onLand?.(index)
      this.bump()
    }))
    if (this.destroyed) return
    this.root.classList.remove('is-gathering')
    this.settle()
    await this.pulse()
  }
  emit(phase) {
    if (this.destroyed) return
    this.phase = phase
    this.root.dataset.phase = phase
    const detail = { phase, round: this.round, playerCount: this.playerCount }
    this.root.dispatchEvent(new CustomEvent('deck:state', { bubbles: true, detail }))
    this.onStateChange?.(detail)
  }
  async animate(element, frames, options, commit = false) {
    if (this.destroyed) return
    const final = frames[frames.length - 1]
    if (this.motion.matches || document.hidden) {
      if (commit && final.transform) element.style.transform = final.transform
      return
    }
    const animation = element.animate(frames, { ...options, fill: 'both' })
    this.animations.add(animation)
    try { await animation.finished; } catch { /* destroy() cancels animations. */ }
    if (!this.destroyed && commit && final.transform) element.style.transform = final.transform
    animation.cancel()
    this.animations.delete(animation)
  }
  reshuffle({ round = this.round, roundKey, force = false } = {}) {
    if (this.destroyed) return Promise.resolve({ status: 'destroyed' })
    this.validRound(round)
    const key = String(roundKey ?? `round:${round}`)
    if (this.running) return this.activeKey === key ? this.running : Promise.resolve({ status: 'busy', activeKey: this.activeKey })
    if (!force && this.completedKeys.has(key)) return Promise.resolve({ status: 'duplicate', round })
    if (this.playerCount === 0) return Promise.resolve({ status: 'empty', round })
    this.activeKey = key
    this.hover(false)
    this.round = round; this.label()
    // Defer start one microtask so same-frame calls share the in-flight promise.
    this.running = Promise.resolve().then(() => this.run()).then(() => {
      if (this.destroyed) return { status: 'destroyed' }
      this.completedKeys.add(key)
      if (this.completedKeys.size > 64) this.completedKeys.delete(this.completedKeys.values().next().value)
      const detail = { status: 'complete', round, roundKey: key }
      this.root.dispatchEvent(new CustomEvent('deck:reshuffled', { bubbles: true, detail }))
      return detail
    }).finally(() => {
      this.running = null; this.activeKey = null
      this.syncTrigger()
      this.root.classList.remove('is-running'); this.root.setAttribute('aria-busy', 'false')
      if (!this.destroyed) this.emit('idle')
    })
    this.syncTrigger()
    return this.running
  }
  async run() {
    if (this.destroyed) return
    this.root.classList.add('is-running'); this.root.setAttribute('aria-busy', 'true')
    if (this.motion.matches || document.hidden) return
    // The cards slide over the table and rise a little above it.
    const width = this.anchor.clientWidth
    const middle = (size - 1) / 2
    const spread = Math.max(16, Math.min(width * 1.15, (this.root.clientWidth - width * 1.65) / 2 - 25))
    const side = i => i % 2 === 0 ? -1 : 1
    const lift = i => `translate3d(0px,0px,${20 + i * 5}px) rotate(${(i - middle) * .7}deg)`
    const split = i => `translate3d(${side(i) * (spread + i % 5 * 2)}px,${i % 5 * 5}px,${14 + i * 3}px) rotate(${side(i) * (14 + i % 5 * 1.4)}deg)`
    const fan = i => `translate3d(${(i - middle) * 5}px,${Math.abs(i - middle) * 2}px,${16 + i * 3}px) rotate(${(i - middle) * 2.4}deg)`
    this.emit('lift')
    await Promise.all(this.cards.map((card, i) => this.animate(card, [{ transform: this.rest(i) }, { transform: lift(i) }], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' }, true)))
    if (this.destroyed) return
    this.emit('split')
    await Promise.all(this.cards.map((card, i) => this.animate(card, [{ transform: lift(i) }, { transform: split(i) }], { duration: 430, delay: (i % 5) * 14, easing: 'cubic-bezier(.2,.8,.2,1)' }, true)))
    if (this.destroyed) return
    this.emit('shuffle')
    await Promise.all(this.cards.map((card, i) => {
      const crossing = `translate3d(${-side(i) * spread * .42}px,0px,${46 + i * 4}px) rotate(${-side(i) * 9}deg)`
      return this.animate(card, [{ transform: split(i) }, { transform: crossing, offset: .62 }, { transform: fan(i) }], { duration: 630, delay: i * 24, easing: 'cubic-bezier(.35,0,.2,1)' }, true)
    }))
    if (this.destroyed) return
    this.emit('settle')
    await Promise.all(this.cards.map((card, i) => this.animate(card, [
      { transform: fan(i) },
      { transform: this.rest(i) }
    ], { duration: 390, delay: i * 9, easing: 'cubic-bezier(.22,.8,.3,1)' }, true)))
    if (!this.destroyed) await this.pulse()
  }
  async pulse() {
    if (this.motion.matches || document.hidden || this.destroyed) return
    await this.animate(this.root.querySelector('.ld-impact'), [{ opacity: 0, transform: 'scale(1)' }, { opacity: .8, transform: 'scale(1.05)', offset: .15 }, { opacity: 0, transform: 'scale(1.7)' }], { duration: 620, easing: 'ease-out' })
  }
  destroy() {
    this.destroyed = true
    cancelAnimationFrame(this.pointerFrame)
    this.abort.abort(); this.observer.disconnect()
    this.animations.forEach(animation => animation.cancel()); this.animations.clear()
    this.root.classList.add('is-suspended'); this.root.classList.remove('is-running')
    this.root.setAttribute('aria-busy', 'false')
    this.syncTrigger()
  }
}
