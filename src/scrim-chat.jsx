import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUp, X } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { messageLimit, nowSlot, sendMessage, shortDay, teamOf, timeRange, markRead, unreadCount, update } from './scrims-store.js'
import { Emblem, EmblemIcon } from './scrims-ui.jsx'
import './scrim-chat.css'

const clock = new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit' })

// Inspired by https://bencho.dev/blocks/eye-tracker. The face in the corner of the site follows the pointer everywhere,
// a face inside a card or a chat only while the pointer is inside that block.
export function Eyes({ everywhere }) {
  const face = useRef(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) return
    const node = face.current
    const area = everywhere ? window : node.closest('.scrim-chat, .offer')
    const rest = () => node.style.removeProperty('--look')
    function look(event) {
      if (event.pointerType !== 'mouse') return
      // The chat opens above the page but still belongs to its card.
      if (!everywhere && event.target.closest('.scrim-chat, .offer') !== area) return rest()
      const box = node.getBoundingClientRect()
      const x = event.clientX - box.left - box.width / 2
      const y = event.clientY - box.top - box.height / 2
      const scale = 6 / Math.max(46, Math.hypot(x, y))
      node.style.setProperty('--look', 'translate(' + x * scale + 'px, ' + y * scale + 'px)')
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) area.addEventListener('pointermove', look)
      else area.removeEventListener('pointermove', look)
    })
    observer.observe(node)
    if (!everywhere) area.addEventListener('pointerleave', rest)
    return () => {
      observer.disconnect()
      area.removeEventListener('pointermove', look)
      area.removeEventListener('pointerleave', rest)
      rest()
    }
  }, [reduce, everywhere])
  return <span aria-hidden="true" className="chat-eyes" ref={face}/>
}

function Message({ message, viewer }) {
  const { author, text, at } = message
  const team = teamOf(author)
  const mine = author === viewer
  const name = team.players.find(player => player.id === author).riotId.split('#')[0]
  return <div className="chat-message" data-mine={mine || undefined} style={{ '--team': team.color }}>
    <div><strong title={team.name}><EmblemIcon team={team}/>{mine ? 'Вы' : name}</strong>
      <time dateTime={new Date(at).toISOString()}>{clock.format(at)}</time>
    </div>
    <p>{text}</p>
  </div>
}

export function ScrimChat({ viewer, team, slots, room, messages }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const unread = unreadCount(viewer, room, messages)
  const label = 'Чат с командой «' + team.name + '»'
  return <>
    <button className="chat-button" type="button" popoverTarget={id} aria-haspopup="dialog"
      aria-label={label + (unread ? ', непрочитанных: ' + unread : '')}>
      <Eyes/>Чат
      {unread > 0 && <b>{unread}</b>}
    </button>
    <div className="scrim-chat" id={id} popover="auto" role="dialog" aria-label={label}
      onToggle={event => setOpen(event.newState === 'open')}>
      {open && <Conversation id={id} viewer={viewer} team={team} slots={slots} room={room} messages={messages}/>}
    </div>
  </>
}

export function CloseChat({ id }) {
  return <button type="button" aria-label="Закрыть чат" popoverTarget={id} popoverTargetAction="hide"><X/></button>
}

export function Conversation({ id, viewer, team, slots, room, messages = [], onBack }) {
  const input = useRef(null)
  const log = useRef(null)
  const draftKey = 'rift-crown:chat-draft:' + viewer + ':' + room
  const [draft, setDraft] = useState(() => {
    try { return sessionStorage.getItem(draftKey) || '' } catch { return '' }
  })
  const latest = messages.at(-1)?.id

  useLayoutEffect(() => {
    input.current.focus({ preventScroll: true })
  }, [])
  useLayoutEffect(() => {
    if (!latest) return
    log.current.scrollTop = log.current.scrollHeight
    function read() {
      if (!document.hidden) markRead(viewer, room, latest)
    }
    read()
    document.addEventListener('visibilitychange', read)
    return () => document.removeEventListener('visibilitychange', read)
  }, [latest, room, viewer])

  function edit(value) {
    setDraft(value)
    try {
      if (value) sessionStorage.setItem(draftKey, value)
      else sessionStorage.removeItem(draftKey)
    } catch { /* Continue typing without storage. */ }
  }

  async function send(event) {
    event.preventDefault()
    if (!draft.trim()) return
    const sent = await update(state => sendMessage(state, viewer, room, draft, nowSlot()), { action: 'message', room, text: draft })
    if (sent === false || input.current?.value !== draft) return
    edit('')
    input.current.focus({ preventScroll: true })
  }

  return <>
    <div className="chat-heading">
      {onBack ? <button className="chat-back" type="button" aria-label="Все чаты скримов" onClick={onBack}><ArrowLeft/></button> : <Eyes/>}
      <div><strong>{team.name}</strong><p>{shortDay(slots[0])} · {timeRange(slots)}</p></div>
      <CloseChat id={id}/>
    </div>
    <div className="chat-log" ref={log} role="log" aria-label="Сообщения">
      {!messages.length && <div className="chat-empty">
        <div><Emblem team={teamOf(viewer)}/><Emblem team={team}/></div>
        <strong>Чат двух команд</strong>
        <p>Договоритесь, кто создаст лобби и за какую сторону сыграете.</p>
      </div>}
      {messages.map(message => <Message key={message.id} message={message} viewer={viewer}/>)}
    </div>
    <form onSubmit={send}>
      <input ref={input} value={draft} onChange={event => edit(event.target.value)} maxLength={messageLimit}
        autoComplete="off" placeholder="Написать сообщение…" aria-label="Сообщение в чат скрима" enterKeyHint="send"/>
      <button type="submit" disabled={!draft.trim()} aria-label="Отправить сообщение"><ArrowUp/></button>
    </form>
  </>
}
