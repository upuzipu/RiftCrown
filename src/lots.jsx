import { useRef, useState } from 'react'
import * as Popover from '@radix-ui/react-popover'
import { Check, Plus } from 'lucide-react'
import { home, lots, postLot, readiness, shortDay, timeRange, update } from './scrims-store.js'
import { SlideButton } from './slide.jsx'
import './lots.css'

const wide = matchMedia('(min-width: 741px)')
const name = item => item.riotId.split('#')[0]

// The captain picks the time when the whole team can play. Each pick is an offer in the scrim list.
export function AddLot({ state, viewer, now }) {
  const [open, setOpen] = useState(false)
  const head = useRef(null)
  const all = lots(state, now)
  const { missing } = readiness(state, now)
  const posted = all.filter(item => item.posted).length
  const problem = home.players.length < 5 ? 'Дождитесь, пока капитан выберет всех игроков.' : missing.length
    ? 'Календарь не заполнили: ' + missing.map(name).join(', ') + '.'
    : all.length ? '' : 'У состава нет общего свободного времени.'

  function show(next) {
    setOpen(next)
    // On a phone the panel opens under the button and needs the rest of the screen.
    if (next && !wide.matches) head.current.scrollIntoView()
  }

  return <Popover.Root open={open} onOpenChange={show}>
    <Popover.Trigger asChild><SlideButton ref={head} open={open} onSlide={show}>Добавить лот</SlideButton></Popover.Trigger>
    <Popover.Portal>
      <Popover.Content className="lots" side={wide.matches ? 'right' : 'bottom'} align="start" sideOffset={14} collisionPadding={12}
        aria-labelledby="lots-title">
          <div className="lots-head">
            <h2 id="lots-title">Когда может вся команда</h2>
            <p>{problem || (posted ? 'В поиске: ' + posted : 'Нажмите на время, чтобы искать скрим.')}</p>
          </div>
          {problem ? <a className="text-link" href={import.meta.env.BASE_URL + 'tournaments/rift-crown/team/'}>Открыть календарь</a>
            : <ul>{all.map(({ slots, posted: on }) => <li key={slots[0]}>
              <button type="button" aria-pressed={on} onClick={() => update(value => postLot(value, viewer, slots, !on, now), { action: 'lot', slots, on: !on })}>
                <span>{shortDay(slots[0])}</span><strong>{timeRange(slots)}</strong>{on ? <Check/> : <Plus/>}
              </button>
            </li>)}</ul>}
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>
}
