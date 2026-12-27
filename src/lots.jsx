import { useState } from 'react'
import * as Popover from '@radix-ui/react-popover'
import { Check, Plus } from 'lucide-react'
import { lots, postLot, readiness, shortDay, timeRange } from './scrims.js'
import { update } from './scrims-store.js'
import { ArrowButton } from './beui.jsx'
import './lots.css'

const wide = matchMedia('(min-width: 741px)')

// The captain picks the time when the whole team can play. Each pick is an offer in the scrim list.
export function AddLot({ state, viewer, now }) {
  const [open, setOpen] = useState(false)
  const all = lots(state, now)
  const { missing } = readiness(state, now)
  const posted = all.filter(item => item.posted).length
  const problem = missing.length
    ? 'Календарь не заполнили: ' + missing.map(item => item.riotId.split('#')[0]).join(', ') + '.'
    : all.length ? '' : 'У состава нет общего свободного времени.'
  return <Popover.Root open={open} onOpenChange={setOpen}>
    <Popover.Trigger asChild><ArrowButton active={open}>Добавить лот</ArrowButton></Popover.Trigger>
    <Popover.Portal>
      <Popover.Content className="lots" side={wide.matches ? 'right' : 'bottom'} align="start" sideOffset={14} collisionPadding={12}
        aria-labelledby="lots-title">
        <div className="lots-head">
          <h2 id="lots-title">Когда может вся команда</h2>
          <p>{problem || (posted ? 'В поиске: ' + posted : 'Нажмите на время, чтобы добавить его в поиск.')}</p>
        </div>
        {problem ? <a className="text-link" href={import.meta.env.BASE_URL + 'tournaments/rift-crown/team/'}>Открыть календарь</a>
          : <ul>{all.map(({ slots, posted: on }) => <li key={slots[0]}>
            <button type="button" aria-pressed={on} onClick={() => update(value => postLot(value, viewer, slots, !on, now))}>
              <span>{shortDay(slots[0])}</span><strong>{timeRange(slots)}</strong>{on ? <Check/> : <Plus/>}
            </button>
          </li>)}</ul>}
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>
}
