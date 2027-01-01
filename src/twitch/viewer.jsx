import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Panel } from './panel.jsx'
import { request, unavailable, useToken } from './connection.js'

function Viewer() {
  const token = useToken()
  const [data, show] = useState()
  const [error, notify] = useState('')
  const [pending, busy] = useState(false)
  const send = useRef()
  useEffect(() => {
    if (!token) return
    let ticket = 0, timer
    async function refresh(ballot) {
      clearTimeout(timer)
      const current = ++ticket
      busy(!!ballot)
      try {
        const response = await request(token, ballot ? 'POST' : 'GET', ballot)
        if (current !== ticket) return
        if (response.poll) response.poll.deadline += Date.now() - response.now
        show(response)
        notify('')
      } catch (reason) {
        if (current === ticket) notify(reason.message)
      } finally {
        if (current === ticket) {
          busy(false)
          timer = setTimeout(refresh, 2000)
        }
      }
    }
    send.current = refresh
    refresh()
    return () => { ticket++; clearTimeout(timer) }
  }, [token])
  return <Panel data={data} error={token === null ? unavailable : error} pending={pending} submit={ballot => send.current(ballot)}/>
}

createRoot(document.getElementById('root')).render(<Viewer/>)
