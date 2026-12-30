import { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { bookings, chatRoom, shortDay, teamById, teamOf, timeRange } from './scrims.js'
import { unreadCount } from './scrims-store.js'
import { Emblem, useScrims } from './scrims-ui.jsx'
import { CloseChat, Conversation, Eyes } from './scrim-chat.jsx'
import './chat-launcher.css'

const id = 'scrim-inbox'

function Inbox({ rooms, viewer }) {
  const [open, setOpen] = useState(false)
  const [selected, select] = useState(null)
  const list = useRef(null)
  const chat = rooms.find(item => item.room === selected)
  const choosing = open && !chat
  const unread = rooms.reduce((sum, item) => sum + item.unread, 0)
  const label = open ? 'Свернуть чаты скримов' : 'Открыть чаты скримов'

  function toggle(event) {
    const show = event.newState === 'open'
    setOpen(show)
    if (show) select(rooms.length === 1 ? rooms[0].room : null)
  }
  useLayoutEffect(() => {
    if (choosing) list.current.querySelector('button').focus({ preventScroll: true })
  }, [choosing])

  return <>
    <button className="chat-launcher" type="button" aria-haspopup="dialog" popoverTarget={id}
      aria-label={label + (unread ? ', непрочитанных: ' + unread : '')} title={label}>
      {open ? <ChevronDown/> : <Eyes everywhere/>}
      {unread > 0 && <b>{unread > 99 ? '99+' : unread}</b>}
    </button>
    <div id={id} className="scrim-chat" popover="auto" role="dialog" data-lenis-prevent=""
      aria-label={chat ? 'Чат с командой «' + chat.team.name + '»' : 'Чаты скримов'} onToggle={toggle}>
      {open && (chat ? <Conversation key={chat.room} {...chat} viewer={viewer} id={id}
        onBack={rooms.length > 1 ? () => select(null) : undefined}/> : <>
        <div className="chat-heading"><Eyes/><strong>Чаты скримов</strong><CloseChat id={id}/></div>
        <div className="chat-rooms" ref={list}>
          {rooms.map(({ room, team, slots, unread }) =>
            <button type="button" key={room} onClick={() => select(room)}>
              <Emblem team={team}/>
              <span><strong>{team.name}</strong><small>{shortDay(slots[0])} · {timeRange(slots)}</small></span>
              {unread ? <b aria-label={'Непрочитанных: ' + unread}>{unread}</b> : <ChevronRight/>}
            </button>)}
        </div>
      </>)}
    </div>
  </>
}

function Launcher() {
  const { state, viewer, now } = useScrims()
  const own = teamOf(viewer).id
  const rooms = bookings(state, now)
    .filter(item => item.from === own || item.to === own)
    .map(item => {
      const room = chatRoom(item)
      const messages = state.chats[room]
      const team = teamById(item.from === own ? item.to : item.from)
      return { room, messages, team, slots: item.slots, unread: unreadCount(viewer, room, messages) }
    })
    .sort((a, b) => Number(!!b.unread) - Number(!!a.unread) || a.slots[0].localeCompare(b.slots[0]))
  return rooms.length ? <Inbox key={viewer} rooms={rooms} viewer={viewer}/> : null
}

const dock = document.createElement('div')
dock.className = 'chat-dock'
document.body.append(dock)
createRoot(dock).render(<Launcher/>)
