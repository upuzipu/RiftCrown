// The deck from the inside: a shelf of cards for every role, the strongest first. A taken card is grey under the ribbon of its captain.
import { useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { rules } from './player-draft-store.js'
import { roles } from './player-draft.js'
import PlayerCard from './player-card.jsx'
import { useModal, usePlayerInfo } from './player-info.jsx'
import RoleIcon from './role-icon.jsx'
import './deck-window.css'


export default function DeckWindow({ picks, onClose }) {
  const { players, takenBy } = rules
  const sorted = [...players].sort((a, b) => a.strength - b.strength)
  const dialog = useRef(null)
  const [query, search] = useState('')
  const [chosen, choose] = useState(-1)
  const [info, infoBox] = usePlayerInfo()
  useModal(dialog)
  const text = query.trim().toLocaleLowerCase('ru')
  const shelves = roles.map((name, role) => ({ name, role, cards: sorted.filter(item => item.role === role && item.name.toLocaleLowerCase('ru').includes(text)) }))
    .filter(shelf => shelf.cards.length && (chosen < 0 || shelf.role === chosen))
  return <dialog ref={dialog} className="deck-dialog" aria-labelledby="deck-title" onClose={onClose}
    onKeyDown={event => {
      // A filled search field would keep the key for itself.
      if (event.key !== 'Escape') return
      event.preventDefault()
      onClose()
    }}
    onClick={event => event.target === dialog.current && onClose()}>
    <div className="deck-window">
      <div className="deck-head">
        <h2 id="deck-title">Колода игроков</h2>
        <p>Свободно {players.length - picks.length} из {players.length}</p>
        <div className="role-tabs" role="group" aria-label="Роль">
          <button type="button" aria-pressed={chosen < 0} onClick={() => choose(-1)}>Все</button>
          {roles.map((name, role) => <button key={name} type="button" title={name} aria-label={name} aria-pressed={chosen === role} onClick={() => choose(role)}><RoleIcon role={role}/></button>)}
        </div>
        <label><Search aria-hidden="true"/><input type="search" aria-label="Найти игрока" placeholder="Найти игрока" autoComplete="off" value={query} onChange={event => search(event.target.value)}/></label>
        <button type="button" className="close" aria-label="Закрыть" onClick={onClose}><X/></button>
      </div>
      <div className="shelves" tabIndex={-1}>{shelves.map(({ name, role, cards }) => <div key={name} className="shelf" role="group" aria-label={name}>
        <h3><RoleIcon role={role}/>{name}<small>{cards.filter(item => !picks.includes(item.id)).length} свободно</small></h3>
        <ul>{cards.map(player => {
          const captain = takenBy(picks, player.id)
          return <li key={player.id}><button type="button" data-taken={!!captain || undefined} onClick={event => info(event, player)} onContextMenu={event => info(event, player)}
            aria-label={`${player.name}, ${name}, ${player.rank}${captain ? '. Капитан ' + captain.name : ''}`}>
            <PlayerCard player={player}/>{captain && <span className="ribbon" style={{ '--team': captain.color }}>{captain.name}</span>}
          </button></li>
        })}</ul>
      </div>)}</div>
      {!shelves.length && <p className="deck-empty">Никого не нашли. Попробуйте другое имя или роль.</p>}
    </div>
    {infoBox}
  </dialog>
}
