// The living deck: rest, hover, fan and reshuffle. It draws the deck and never changes the order of the players.
import back from './card-back.webp'
import './living-deck.css'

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
    this.activeKey = null
    this.completedKeys = new Set()
    this.expanded = false
    this.inspectRun = null
    this.interactionEnabled = true
    this.pointerFrame = 0
    this.phase = 'idle'
    root.classList.add('ld-root')
    root.setAttribute('role', 'group')
    root.innerHTML = '<div class="ld-floor" aria-hidden="true"></div><div class="ld-ring" aria-hidden="true"></div><div class="ld-shadow" aria-hidden="true"></div><div class="ld-anchor" aria-hidden="true"><div class="ld-camera"><div class="ld-float"></div><div class="ld-impact"></div><div class="ld-sparks"></div></div></div><div class="ld-empty" aria-hidden="true">В колоде пока нет игроков</div>'
    this.stack = root.querySelector('.ld-float')
    this.anchor = root.querySelector('.ld-anchor')
    this.trigger = document.createElement('button')
    this.trigger.type = 'button'; this.trigger.className = 'ld-trigger'
    this.trigger.setAttribute('aria-haspopup', 'dialog')
    this.trigger.setAttribute('aria-expanded', 'false')
    this.trigger.innerHTML = '<span class="ld-trigger-hint">Смотреть игроков <span aria-hidden="true">↗</span></span>'
    root.append(this.trigger)
    this.cards = Array.from({ length: 10 }, (_, index) => {
      const card = document.createElement('div')
      card.className = 'ld-card'
      card.style.zIndex = String(index + 1)
      const life = document.createElement('div'); life.className = 'ld-life'
      const surface = document.createElement('div'); surface.className = 'ld-surface'
      const image = document.createElement('img'); image.src = back; image.alt = ''; image.draggable = false
      surface.append(image); life.append(surface); card.append(life); this.stack.append(card)
      card.style.transform = this.rest(index)
      const depth = 9 - index
      life.style.setProperty('--ld-peek-x', `${depth < 4 ? -depth * 6 : 0}px`)
      life.style.setProperty('--ld-peek-y', `${depth < 4 ? -9 - depth * 2 : 0}px`)
      life.style.setProperty('--ld-peek-r', `${depth < 4 ? -depth * 2.2 : 0}deg`)
      return card
    })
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
    this.cards.forEach((card, index) => { card.hidden = index < 10 - Math.min(10, count); })
    this.root.dataset.empty = String(count === 0)
    this.label()
    this.syncTrigger()
  }
  label() {
    this.root.setAttribute('aria-label', `Колода игроков: ${this.playerCount}. Круг ${this.round}.`)
    this.trigger.setAttribute('aria-label', `Посмотреть игроков в колоде. В пуле: ${this.playerCount}.`)
  }
  syncTrigger() {
    this.trigger.disabled = this.destroyed || !this.interactionEnabled || this.playerCount === 0 || !!this.running || !!this.inspectRun
    this.trigger.setAttribute('aria-expanded', String(this.expanded))
    if (!this.trigger.disabled && !this.expanded && (this.trigger.matches(':focus-visible') || (this.finePointer.matches && this.trigger.matches(':hover')))) this.hover(true)
  }
  setInteractionEnabled(enabled) {
    this.interactionEnabled = Boolean(enabled)
    if (!enabled) this.hover(false)
    this.syncTrigger()
  }
  hover(active) {
    cancelAnimationFrame(this.pointerFrame)
    const allowed = active && !this.destroyed && !this.running && !this.inspectRun && !this.expanded && this.interactionEnabled && this.playerCount > 0
    this.root.classList.toggle('is-hovered', Boolean(allowed))
    if (!allowed) { this.root.style.removeProperty('--ld-tilt-x'); this.root.style.removeProperty('--ld-tilt-y'); }
  }
  fanPose(index) {
    const stride = Math.max(3, Math.min(10, (this.root.clientWidth - this.anchor.clientWidth - 66) / 12))
    return `translate3d(${(index - 4.5) * stride}px,${-14 - Math.sin(index / 9 * Math.PI) * 12}px,0) rotate(${(index - 4.5) * 2.4}deg)`
  }
  open() {
    if (this.destroyed) return Promise.resolve({ status: 'destroyed' })
    if (this.inspectRun) return this.inspectRun
    if (this.expanded) return Promise.resolve({ status: 'open' })
    if (this.running || !this.interactionEnabled || this.playerCount === 0) return Promise.resolve({ status: 'busy' })
    this.hover(false); this.expanded = true
    this.root.classList.add('is-open'); this.emit('opening')
    this.inspectRun = Promise.resolve().then(async () => {
      await Promise.all(this.cards.map((card, index) => this.animate(card, [
        { transform: this.rest(index) }, { transform: this.fanPose(index) }
      ], { duration: 420, delay: (9 - index) * 12, easing: 'cubic-bezier(.16,1,.3,1)' }, true)))
      if (this.destroyed) return { status: 'destroyed' }
      this.emit('open')
      this.root.dispatchEvent(new CustomEvent('deck:opened', { bubbles: true }))
      return { status: 'open' }
    }).finally(() => { this.inspectRun = null; this.syncTrigger(); })
    this.syncTrigger()
    return this.inspectRun
  }
  async close() {
    if (this.inspectRun) await this.inspectRun
    if (this.destroyed) return { status: 'destroyed' }
    if (!this.expanded) return { status: 'closed' }
    this.expanded = false; this.emit('closing')
    this.inspectRun = Promise.resolve().then(async () => {
      await Promise.all(this.cards.map((card, index) => this.animate(card, [
        { transform: card.style.transform }, { transform: this.rest(index) }
      ], { duration: 340, delay: index * 6, easing: 'cubic-bezier(.3,0,.2,1)' }, true)))
      this.root.classList.remove('is-open')
      if (this.destroyed) return { status: 'destroyed' }
      this.emit('idle')
      this.root.dispatchEvent(new CustomEvent('deck:closed', { bubbles: true }))
      return { status: 'closed' }
    }).finally(() => { this.inspectRun = null; this.syncTrigger(); })
    this.syncTrigger()
    return this.inspectRun
  }
  updateVisibility() {
    this.root.classList.toggle('is-suspended', document.hidden || !this.inView)
    if (document.hidden) this.animations.forEach(animation => animation.finish())
  }
  rest(index) { const depth = 9 - index; return `translate3d(${depth * 1.7}px,${depth * 2.2}px,0) rotate(${depth * .24}deg)`; }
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
    if (this.expanded || this.inspectRun) return Promise.resolve({ status: 'busy', reason: 'inspecting' })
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
    const width = this.anchor.clientWidth
    const spread = Math.max(16, Math.min(148, (this.root.clientWidth - width * 1.65) / 2 - 25))
    const side = i => i % 2 === 0 ? -1 : 1
    const lift = i => `translate3d(${(i - 4.5) * 1.2}px,${-26 - i * 1.3}px,0) rotate(${(i - 4.5) * .55}deg)`
    const split = i => `translate3d(${side(i) * (spread + (i % 5) * 2)}px,${-35 + (i % 5) * 5}px,0) rotate(${side(i) * (14 + (i % 5) * 1.4)}deg)`
    const fan = i => `translate3d(${(i - 4.5) * Math.min(5.5, spread / 12)}px,${-29 - Math.sin(i / 9 * Math.PI) * 13}px,0) rotate(${(i - 4.5) * 2}deg)`
    this.emit('lift')
    await Promise.all(this.cards.map((card, i) => this.animate(card, [{ transform: this.rest(i) }, { transform: lift(i) }], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' }, true)))
    if (this.destroyed) return
    this.emit('split')
    await Promise.all(this.cards.map((card, i) => this.animate(card, [{ transform: lift(i) }, { transform: split(i) }], { duration: 430, delay: (i % 5) * 14, easing: 'cubic-bezier(.2,.8,.2,1)' }, true)))
    if (this.destroyed) return
    this.emit('shuffle')
    await Promise.all(this.cards.map((card, i) => {
      const crossing = `translate3d(${-side(i) * spread * .42}px,${-48 - (i % 3) * 6}px,0) rotate(${-side(i) * 9}deg)`
      return this.animate(card, [{ transform: split(i) }, { transform: crossing, offset: .62 }, { transform: fan(i) }], { duration: 630, delay: i * 38, easing: 'cubic-bezier(.35,0,.2,1)' }, true)
    }))
    if (this.destroyed) return
    this.emit('settle')
    await Promise.all(this.cards.map((card, i) => this.animate(card, [
      { transform: fan(i) },
      { transform: `translate3d(${(9 - i) * 1.7}px,${(9 - i) * 2.2 + 7}px,0) rotate(0deg)`, offset: .72 },
      { transform: this.rest(i) }
    ], { duration: 390, delay: (9 - i) * 9, easing: 'cubic-bezier(.22,.8,.3,1)' }, true)))
    if (!this.destroyed) await this.pulse()
  }
  async pulse() {
    if (this.motion.matches || document.hidden || this.destroyed) return
    const ring = this.root.querySelector('.ld-impact')
    const work = [this.animate(ring, [{ opacity: 0, transform: 'scale(1)' }, { opacity: .65, transform: 'scale(1.04)', offset: .15 }, { opacity: 0, transform: 'scale(1.2,1.12)' }], { duration: 430 })]
    const layer = this.root.querySelector('.ld-sparks')
    for (let i = 0; i < 10; i++) {
      const angle = i / 10 * Math.PI * 2
      const spark = document.createElement('span'); spark.className = 'ld-spark'
      spark.style.left = `${50 + Math.cos(angle) * 49}%`; spark.style.top = `${50 + Math.sin(angle) * 48}%`
      layer.append(spark)
      work.push(this.animate(spark, [{ opacity: 0, transform: 'translate(0,0)' }, { opacity: .9, offset: .1 }, { opacity: 0, transform: `translate(${Math.cos(angle) * 25}px,${Math.sin(angle) * 25 - 8}px)` }], { duration: 380 + i % 3 * 30 }).then(() => spark.remove()))
    }
    await Promise.all(work)
  }
  destroy() {
    this.destroyed = true
    cancelAnimationFrame(this.pointerFrame)
    this.abort.abort(); this.observer.disconnect()
    this.animations.forEach(animation => animation.cancel()); this.animations.clear()
    this.root.querySelectorAll('.ld-spark').forEach(element => element.remove())
    this.root.classList.add('is-suspended'); this.root.classList.remove('is-running')
    this.root.setAttribute('aria-busy', 'false')
    this.syncTrigger()
  }
}
