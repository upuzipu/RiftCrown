import { useCallback, useEffect, useRef, useState } from 'react'
import { ExternalLink, X } from 'lucide-react'
import { animate, useReducedMotion } from 'motion/react'
import { details, roles } from './player-draft.js'
import PlayerCard from './player-card.jsx'
import FlipCard from './flip-card.jsx'

// Opens at once and gives the focus back to the button that opened it.
export function useModal(dialog) {
  useEffect(() => {
    const from = document.activeElement
    dialog.current.showModal()
    return () => from?.focus({ preventScroll: true })
  }, [dialog])
}

// A right click on a card brings it closer and turns it over: the numbers of the player are on its back.
export function usePlayerInfo() {
  const [shown, show] = useState(null)
  const open = useCallback((event, player) => {
    event.preventDefault()
    show({ player, from: event.currentTarget })
  }, [])
  const hide = useCallback(() => show(null), [])
  return [open, shown && <PlayerInfo key={shown.player.id} from={shown.from} player={shown.player} onClose={hide}/>, hide]
}
// The way from the middle of the window to the place where the card lies.
function wayBack(from, width) {
  const box = from.getBoundingClientRect()
  if (!box.width) return { x: 0, y: 0, scale: 0.6 }
  return { x: box.left + box.width / 2 - innerWidth / 2, y: box.top + box.height / 2 - innerHeight / 2, scale: Math.min(1, from.offsetWidth / width) }
}
function PlayerInfo({ from, player, onClose }) {
  const dialog = useRef(null)
  const flight = useRef(null)
  const [flipped, flip] = useState(false)
  const [leaving, leave] = useState(false)
  const reduce = useReducedMotion()
  useModal(dialog)
  // After useModal: a closed window has no size.
  useEffect(() => {
    // The card itself flies to the front, its place stays empty.
    const card = from.querySelector('.card-face') ? from : null
    if (card) card.style.visibility = 'hidden'
    flip(true)
    const start = wayBack(from, flight.current.offsetWidth)
    const way = reduce ? null : animate(flight.current, { x: [start.x, 0], y: [start.y, 0], scale: [start.scale, 1] }, { duration: 0.65, ease: [0.16, 1, 0.3, 1] })
    return () => {
      way?.stop()
      if (card) card.style.visibility = ''
    }
  }, [from, reduce])
  const close = () => {
    if (leaving) return
    if (reduce) return onClose()
    flip(false)
    leave(true)
    animate(flight.current, wayBack(from, flight.current.offsetWidth), { duration: 0.34, ease: [0.4, 0, 0.3, 1] }).then(onClose)
  }
  return <dialog ref={dialog} className="player-info" aria-label={player.name} data-leaving={leaving || undefined} tabIndex={-1}
    onCancel={event => { event.preventDefault(); close() }} onKeyDown={event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      close()
    }}
    onContextMenu={event => { event.preventDefault(); close() }} onClick={event => { event.stopPropagation(); if (event.target === dialog.current) close() }}>
    <div ref={flight} className="info-card">
      <FlipCard flipped={flipped} onFlipChange={flip} front={<PlayerCard player={player}/>} back={<PlayerStats player={player}/>}/>
      <button type="button" className="close" aria-label="Закрыть" onClick={close}><X/></button>
    </div>
  </dialog>
}
function PlayerStats({ player }) {
  const stats = details(player)
  const number = value => value.toFixed(1).replace('.', ',')
  return <div className="card-stats" data-rarity={player.tier.rarity} style={{ '--rank': player.color }}>
    <h3>{player.name}</h3>
    <p>{roles[player.role]}<span>{player.rank}</span></p>
    {!player.registered && <dl>
      <div><dt>КДА</dt><dd>{number(stats.kda)}</dd><dd>{[stats.kills, stats.deaths, stats.assists].map(number).join(' / ')}</dd></div>
      <div><dt>Победы</dt><dd>{stats.wins}%</dd><dd>{stats.games} игр</dd></div>
    </dl>}
    <h4>Чемпионы</h4>
    {!player.champions.length && <p>Не указаны</p>}
    <ul>{player.champions.map(item => <li key={item.id}><img src={`https://ddragon.leagueoflegends.com/cdn/img/champion/tiles/${item.id}_0.jpg`} alt="" width="56" height="56"/>{item.name}</li>)}</ul>
    <h4>Аккаунты на турнире</h4>
    {stats.accounts.map(item => <a key={item.riotId} href={item.url} target="_blank" rel="noreferrer">{item.riotId}<ExternalLink aria-hidden="true"/></a>)}
  </div>
}
