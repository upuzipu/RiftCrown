import { useEffect, useRef, useState } from 'react'
import * as Popover from '@radix-ui/react-popover'
import { ArrowLeft, Check, Plus } from 'lucide-react'
import { home, longDay, lots, postLot, readiness, shortDay, timeRange } from './scrims.js'
import { update } from './scrims-store.js'
import { Signature, compact } from './signature.jsx'
import { SlideButton } from './slide.jsx'
import './lots.css'

const wide = matchMedia('(min-width: 741px)')
const name = item => item.riotId.split('#')[0]

// The chosen time becomes an offer only after the captain signs it.
function Request({ slots, onSign, onClose }) {
  const [strokes, setStrokes] = useState([])
  const [typed, setTyped] = useState(false)
  const [signed, setSigned] = useState(false)
  const title = useRef(null)
  useEffect(() => title.current.focus({ preventScroll: true }), [])
  useEffect(() => {
    if (!signed) return
    const timer = setTimeout(onClose, 1100)
    return () => clearTimeout(timer)
  }, [signed])

  return <div className="request">
    <div className="request-head">
      <button type="button" aria-label="Назад к выбору времени" onClick={onClose}><ArrowLeft/></button>
      <h2 id="lots-title" ref={title} tabIndex={-1}>Заявка на скрим</h2>
    </div>
    <dl>
      <div><dt>Команда</dt><dd>{home.name}</dd></div>
      <div><dt>Дата</dt><dd>{longDay(slots[0])}</dd></div>
      <div><dt>Время</dt><dd>{timeRange(slots)} МСК</dd></div>
      <div><dt>Капитан</dt><dd>{name(home.players[0])}</dd></div>
    </dl>
    <Signature name={name(home.players[0])} typed={typed} signed={signed} strokes={strokes} onChange={setStrokes} onType={setTyped}/>
    <button type="button" className="request-sign" disabled={signed || (!typed && !strokes.length)} onClick={async () => {
      if (await onSign(typed ? null : compact(strokes))) setSigned(true)
      else onClose()
    }}>{signed ? 'Лот в поиске' : 'Подписать'}</button>
  </div>
}

// The captain picks the time when the whole team can play. Each pick is an offer in the scrim list.
export function AddLot({ state, viewer, now }) {
  const [open, setOpen] = useState(false)
  const [chosen, setChosen] = useState(null)
  const head = useRef(null)
  const list = useRef(null)
  const back = useRef(null)
  const all = lots(state, now)
  const { missing } = readiness(state, now)
  const posted = all.filter(item => item.posted).length
  const problem = missing.length
    ? 'Календарь не заполнили: ' + missing.map(name).join(', ') + '.'
    : all.length ? '' : 'У состава нет общего свободного времени.'

  // After the request the list opens at the same time again.
  useEffect(() => {
    if (chosen || !back.current) return
    list.current?.querySelector(`[data-slot="${back.current}"]`)?.focus()
    back.current = null
  }, [chosen])

  function show(next) {
    setOpen(next)
    if (!next) return
    setChosen(null)
    // On a phone the panel opens under the button and needs the rest of the screen.
    if (!wide.matches) head.current.scrollIntoView()
  }
  function press(slots, on) {
    if (on) update(value => postLot(value, viewer, slots, false, now))
    else {
      back.current = slots[0]
      setChosen(slots)
    }
  }
  async function sign(strokes) {
    let done
    await update(value => {
      const next = postLot(value, viewer, chosen, true, now, strokes)
      done = next !== value
      return next
    })
    return done
  }

  return <Popover.Root open={open} onOpenChange={show}>
    <Popover.Trigger asChild><SlideButton ref={head} open={open} onSlide={show}>Добавить лот</SlideButton></Popover.Trigger>
    <Popover.Portal>
      <Popover.Content className="lots" side={wide.matches ? 'right' : 'bottom'} align="start" sideOffset={14} collisionPadding={12}
        aria-labelledby="lots-title">
        {chosen ? <Request slots={chosen} onSign={sign} onClose={() => setChosen(null)}/> : <>
          <div className="lots-head">
            <h2 id="lots-title">Когда может вся команда</h2>
            <p>{problem || (posted ? 'В поиске: ' + posted : 'Выберите время и подпишите заявку.')}</p>
          </div>
          {problem ? <a className="text-link" href={import.meta.env.BASE_URL + 'tournaments/rift-crown/team/'}>Открыть календарь</a>
            : <ul ref={list}>{all.map(({ slots, posted: on }) => <li key={slots[0]}>
              <button type="button" data-slot={slots[0]} aria-pressed={on} onClick={() => press(slots, on)}>
                <span>{shortDay(slots[0])}</span><strong>{timeRange(slots)}</strong>{on ? <Check/> : <Plus/>}
              </button>
            </li>)}</ul>}
        </>}
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>
}
