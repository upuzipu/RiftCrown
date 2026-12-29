// The official ranked emblems of League of Legends, see THIRD_PARTY.txt.
import './rank.css'

const images = import.meta.glob('./ranks/*.webp', { eager: true, import: 'default', query: '?url' })
const tiers = { 'Железо': 'iron', 'Бронза': 'bronze', 'Серебро': 'silver', 'Золото': 'gold', 'Платина': 'platinum', 'Изумруд': 'emerald', 'Алмаз': 'diamond', 'Мастер': 'master' }

export function RankCrest({ rank }) {
  const [tier, division] = rank.split(' ')
  const id = tiers[tier]
  if (!id) return null
  return <span className="crest" data-tier={id} role="img" aria-label={'Ранг: ' + rank}>
    <img src={images[`./ranks/${id}.webp`]} alt=""/>
    {division && <b aria-hidden="true">{division}</b>}
  </span>
}
