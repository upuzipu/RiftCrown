import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Crosshair } from 'lucide-react'
import { Panel } from './panel.jsx'
import { request, unavailable, useConnection } from './connection.js'
import './overlay.css'

function usePlayer() {
  const [visible, setVisible] = useState(false)
  const [highlighted, highlight] = useState(false)
  useEffect(() => {
    const helper = window.Twitch?.ext
    const size = matchMedia('(min-width: 364px) and (min-height: 320px)')
    let enabled = true
    const sync = () => setVisible(enabled && !document.hidden && size.matches)
    helper?.onVisibilityChanged(value => { enabled = value; sync() })
    helper?.onHighlightChanged(highlight)
    document.addEventListener('visibilitychange', sync)
    size.addEventListener('change', sync)
    sync()
    return () => {
      document.removeEventListener('visibilitychange', sync)
      size.removeEventListener('change', sync)
    }
  }, [])
  return { visible, highlighted }
}

function Viewer() {
  const session = useConnection()
  const { visible, highlighted } = usePlayer()
  const [data, show] = useState()
  const [error, notify] = useState('')
  const [pending, busy] = useState(false)
  const [expanded, expand] = useState(false)
  const [tab, changeTab] = useState('path')
  const send = useRef()
  const launcher = useRef()
  const restoreFocus = useRef(false)
  const pollDelay = useEffectEvent(() => expanded ? 2000 : 6000)
  useEffect(() => {
    if (!session || !visible) return
    let ticket = 0, timer, voting = false
    const controller = new AbortController()
    async function refresh(ballot) {
      if (voting) return
      voting = !!ballot
      clearTimeout(timer)
      const current = ++ticket
      busy(!!ballot)
      try {
        const response = await request(session, ballot ? 'POST' : 'GET', ballot, false, controller.signal)
        if (current !== ticket) return
        if (response.poll) response.poll.deadline += Date.now() - response.now
        show(response)
        notify('')
      } catch (reason) {
        if (current === ticket) notify(reason.message)
      } finally {
        if (current === ticket) {
          voting = false
          busy(false)
          if (session.url) timer = setTimeout(refresh, pollDelay())
        }
      }
    }
    send.current = refresh
    refresh()
    return () => { send.current = null; ticket++; clearTimeout(timer); controller.abort() }
  }, [session, visible])

  useEffect(() => {
    if (expanded) send.current?.()
    if (!expanded && restoreFocus.current) {
      launcher.current?.focus()
      restoreFocus.current = false
    }
  }, [expanded])
  const collapse = () => { restoreFocus.current = true; expand(false) }
  const prompt = data?.poll && !data.poll.choice && data.canVote && !error && data.poll.deadline > Date.now()
  if (!visible) return null
  return <div className="ctl-overlay" data-highlight={highlighted || undefined} onKeyDown={event => {
    if (expanded && event.key === 'Escape') { event.preventDefault(); collapse() }
  }}>
    <button className="ctl-launch" ref={launcher} hidden={expanded} aria-label="Открыть оверлей CTL" aria-expanded={expanded}
      onClick={() => expand(true)}>
      <i aria-hidden="true"/><strong>CTL</strong>
      {prompt && <span><Crosshair aria-hidden="true"/>Прогноз</span>}
    </button>
    {expanded && <Panel data={data} error={session === null ? unavailable : error} pending={pending}
      submit={ballot => send.current?.(ballot)} tab={tab} changeTab={changeTab} collapse={collapse}/>}
  </div>
}

createRoot(document.getElementById('root')).render(<Viewer/>)
