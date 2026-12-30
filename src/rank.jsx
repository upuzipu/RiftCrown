// The official ranked emblems of League of Legends, cut to their edges and kept four times larger than on the page, see THIRD_PARTY.txt.
import './rank.css'

const images = import.meta.glob('./ranks/*.webp', { eager: true, import: 'default', query: '?url' })
const tiers = { 'Железо': 'iron', 'Бронза': 'bronze', 'Серебро': 'silver', 'Золото': 'gold', 'Платина': 'platinum', 'Изумруд': 'emerald', 'Алмаз': 'diamond', 'Мастер': 'master' }

export function RankCrest({ rank }) {
  const id = tiers[rank?.split(' ')[0]]
  return id ? <img className="crest" src={images[`./ranks/${id}.webp`]} alt={'Ранг: ' + rank}/> : null
}
