import { motionOff, subscribeMotion } from './motion.js'
import { useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import * as Tabs from '@radix-ui/react-tabs'
import { CalendarDays, Clock3, UsersRound, Swords, Trophy } from 'lucide-react'
import { motion } from 'motion/react'
import { days } from './schedule.js'
import './bell.js'
import { animateArt } from './flight.js'
import { Help, setupHub, tilt } from './hub.jsx'

const icons = [UsersRound, Swords, Swords, Trophy]
const dates = ['13 марта', '14 марта']

function Program() {
  const [day, select] = useState('0')
  const reduced = useSyncExternalStore(subscribeMotion, motionOff)
  return <>
    <Tabs.Root value={day} onValueChange={select} className="program">
      <div className="row-head">
        <h2>Программа турнира</h2>
        <span className="timezone"><Clock3/>МСК</span>
        <Tabs.List aria-label="День турнира" className="switcher">
          {dates.map((date, index) =>
            <Tabs.Trigger key={date} value={String(index)}>{date}</Tabs.Trigger>
          )}
        </Tabs.List>
      </div>
      {days.map((events, index) =>
        <Tabs.Content key={index} value={String(index)}>
          <motion.ol className="timeline" initial={reduced ? false : { x: index ? 20 : -20, opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.24, ease: 'easeOut' }}
            drag={reduced ? false : 'x'} dragConstraints={{left: 0, right: 0}} dragElastic={0.12}
            onDragEnd={(_, {offset}) => {
              if (Math.abs(offset.x) > 45) select(offset.x < 0 ? '1' : '0')
            }}>
            {events.map(([time, name, teams, format], i) => {
              const Icon = i === 3 && !index ? Swords : icons[i]
              return <li key={time}>
                <time dateTime={'2027-03-' + (13 + index) + 'T' + time + ':00+03:00'}>{time}</time>
                <h3>{name}</h3>
                <p><Icon/>{teams} · {format}</p>
              </li>
            })}
          </motion.ol>
        </Tabs.Content>
      )}
    </Tabs.Root>
    <Help/>
  </>
}

setupHub()
for (const link of document.querySelectorAll('header nav a')) {
  link.dataset.label = link.textContent
}

const render = animateArt()
tilt(document.querySelector('.event-art'))
let frame, last = 0
function paint(time) {
  if (time - last >= 1000 / 60) {
    render(time / 1000)
    last = time
  }
  frame = requestAnimationFrame(paint)
}
function playback() {
  cancelAnimationFrame(frame)
  if (motionOff()) render(0)
  else if (!document.hidden) frame = requestAnimationFrame(paint)
}
subscribeMotion(playback)
document.addEventListener('visibilitychange', playback)
playback()
createRoot(document.querySelector('#program')).render(<Program/>)
const schedule = document.querySelector('.actions .text-link')
const symbol = document.createElement('span')
schedule.prepend(symbol)
createRoot(symbol).render(<CalendarDays/>)
