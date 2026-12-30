// Our own rank marks. A higher tier has a sharper stone and more feathers.
import './rank.css'

// Half of the mark in a 96 × 64 box, the other half is its mirror. A stone is a list of [facet, light].
const plate = [['M48 12 32 18v16l16 18Z', 0.62], ['M48 20 39 23.5v9L48 43Z', 1]]
const kite = [['M48 8 34 26h14Z', 1], ['M34 26 48 56V26Z', 0.55]]
const feathers = ['M31 23 11 13l5 13 15 7Z', 'M31 36 17 29.5l5 10 11 5Z', 'M34 47l-9-4.5 5 8 9 4Z']
const tiers = {
  'Железо': { id: 'iron', stone: plate, wings: 0 },
  'Бронза': { id: 'bronze', stone: [['M48 12 32 18v16l16 18Z', 0.45], ['M48 23 32 29v5l16 -5Z', 1], ['M48 34 35.5 38 48 52Z', 0.8]], wings: 0 },
  'Серебро': { id: 'silver', stone: plate, wings: 1 },
  'Золото': { id: 'gold', stone: plate, wings: 2 },
  'Платина': { id: 'platinum', stone: [['M48 8 32 32h16Z', 1], ['M32 32 48 56V32Z', 0.55]], wings: 2 },
  'Изумруд': { id: 'emerald', stone: [['M48 9 40 9 32 19v26l8 10h8v-7h-5l-4 -5V21l4 -5h5Z', 0.5], ['M48 16h-5l-4 5v22l4 5h5Z', 0.95]], wings: 2 },
  'Алмаз': { id: 'diamond', stone: kite, wings: 3 },
  'Мастер': { id: 'master', stone: [...kite, ['M48 1 43.5 6 48 11Z', 0.9]], wings: 3 },
}
const Half = ({ stone, wings }) => <>
  {feathers.slice(0, wings).map((path, index) => <path key={path} d={path} opacity={0.9 - index * 0.2}/>)}
  {stone.map(([path, light]) => <path key={path} d={path} opacity={light}/>)}
</>

export function RankCrest({ rank }) {
  const tier = tiers[rank.split(' ')[0]]
  if (!tier) return null
  return <svg className="crest" data-tier={tier.id} viewBox="0 0 96 64" role="img" aria-label={'Ранг: ' + rank}>
    <Half {...tier}/><g transform="matrix(-1 0 0 1 96 0)" opacity="0.72"><Half {...tier}/></g>
  </svg>
}
