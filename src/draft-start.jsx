// Before the draft: the captains agree to start, three packs of cards lie in the middle. The packs are torn when the draft starts.
import { useEffect } from 'react'
import { Check } from 'lucide-react'
import { readyNext, roles, setReady, start } from './player-draft.js'
import { current, rules, update } from './player-draft-store.js'
import { cardStep, size } from './living-deck.js'
import { Hero } from './player-card.jsx'
import './draft-start.css'

export function Lobby({ state, viewer }) {
  useEffect(() => {
    if (readyNext(state, viewer) === state) return
    const timer = setTimeout(() => update(value => readyNext(value, viewer)), 420)
    return () => clearTimeout(timer)
  }, [state, viewer])
  return <ol className="lobby" data-many={rules.captains.length > 8 || undefined} aria-label="Готовность капитанов">{rules.captains.map(captain => {
    const ready = state.ready.includes(captain.id)
    return <li key={captain.id} data-ready={ready || undefined} data-mine={captain.id === viewer || undefined} style={{ '--team': captain.color }}
      aria-label={`${captain.name}, ${roles[captain.role]}: ${ready ? 'готов' : 'не готов'}`}>
      <span className="lobby-sheet" aria-hidden="true"><Hero champion={captain.champion}/></span>
      <b>{captain.id === viewer ? 'Вы' : captain.name}</b>
      <span className="lobby-state">{ready ? <><Check aria-hidden="true"/>Готов</> : 'Ждём'}</span>
    </li>
  })}</ol>
}

export function StartActions({ state, viewer }) {
  const ready = state.ready.includes(viewer)
  const { captains, allReady } = rules
  const all = allReady(state)
  return <div className="start-actions">
    {all && (!current().remote || captains[viewer]) ? <button type="button" className="hex-button" data-lit onClick={() => update(value => start(value, Date.now()), { action: 'start' })}><span>Начать драфт</span></button>
      : captains[viewer] ? <button type="button" className="hex-button" aria-pressed={ready} onClick={() => update(value => setReady(value, viewer, !ready), { action: 'ready', ready: !ready })}><span>{ready ? <><Check aria-hidden="true"/>Вы готовы</> : 'Я готов'}</span></button>
        : null}
    <p role="status">{all ? 'Все капитаны готовы' : `Готовы ${state.ready.length} из ${captains.length}`}</p>
  </div>
}

// `delay` is when the first card leaves the pack, `cards` is how many of the flying cards it holds.
const packs = [
  { id: 'left', champion: 'Jinx', roll: -13, cards: 5 },
  { id: 'right', champion: 'Ahri', roll: 13, cards: 5 },
  { id: 'middle', champion: 'Viego', roll: 0, cards: size - 10 },
]
const order = ['middle', 'left', 'right']
let before = 0
for (const id of order) {
  const pack = packs.find(item => item.id === id)
  pack.delay = 520 + before * cardStep
  before += pack.cards
}
export const packNodes = root => order.map(id => ({ ...packs.find(item => item.id === id), node: root.querySelector(`[data-pack="${id}"]`) })).filter(item => item.node)

// The torn edge and the notches of the seam, in shares of the pack.
const teeth = 26
const zigzag = (y, deep, back) => {
  const points = Array.from({ length: teeth * 2 + 1 }, (_, index) => `${index / teeth * 50}% ${y + (index % 2 ? deep : 0)}%`)
  return (back ? points.reverse() : points).join(',')
}
const rip = Array.from({ length: 15 }, (_, index) => `${index / 14 * 100}% ${13.5 + [0, 1.6, .5, 2.2, 1.1, 2.7, 1.4, .2, 1.9, .8, 2.4, 1, 2.1, .4, 1.5][index]}%`)
const topShape = `polygon(${zigzag(0, 1.1)},${[...rip].reverse().join(',')})`
const bodyShape = `polygon(${rip.join(',')},${zigzag(100, -1.1, true)})`

const Art = ({ champion }) => <span className="pack-art">
  <span className="pack-rays"/><Hero champion={{ id: champion }}/><span className="pack-fade"/>
  <span className="pack-frame"/>
  <span className="pack-logo"><b>Rift</b><b>Crown</b></span>
  <span className="pack-title"><b>Драфт</b><i>{rules.players.length} карт</i></span>
  <span className="pack-foil"/>
</span>
export function Packs({ opening }) {
  return <div className="packs" data-opening={opening || undefined} aria-hidden="true">{packs.map(pack => <div key={pack.id} className="pack" data-pack={pack.id} data-roll={pack.roll}
    style={{ '--roll': pack.roll + 'deg', '--tear': pack.delay - 420 + 'ms', '--empty': pack.delay + pack.cards * cardStep + 260 + 'ms' }}>
    <span className="pack-flash"/>
    <span className="pack-body" style={{ clipPath: bodyShape }}><Art champion={pack.champion}/></span>
    <span className="pack-top"><span style={{ clipPath: topShape }}><Art champion={pack.champion}/></span></span>
    <span className="pack-bits">{Array.from({ length: 12 }, (_, index) => <i key={index} style={{ '--turn': (index - 5.5) * 13 + 'deg', '--far': 0.7 + index * 7 % 5 / 6 }}/>)}</span>
  </div>)}</div>
}
