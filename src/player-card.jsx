// The poster on the face of a player's card. The higher the rank, the more is going on: a dark sheet with coloured letters, a sheet in the colour
// of the rank, cut letters, rows of words behind a grandmaster and a challenger who doesn't fit the card.
import { Crosshair, HeartPulse, Swords, Trees, WandSparkles } from 'lucide-react'
import { roles, ranks } from './player-draft.js'
import { mix } from './themes.js'
import { faces } from './champion-faces.js'
import './player-card.css'

const masks = import.meta.glob('./captains/*.webp', { eager: true, query: '?url', import: 'default' })

// Roles are the suits of this deck.
const suits = [Swords, Trees, WandSparkles, Crosshair, HeartPulse]
export function Suit({ role }) {
  const Icon = suits[role]
  return <Icon aria-hidden="true"/>
}

const ink = '#101013'
// Colour grading: the light of the picture is mapped to the colours of the rank, from ink through the rank to its pale tint.
// `keep` is the share of the picture's own colours, it grows with the rank.
const channel = (color, at) => parseInt(color.slice(at, at + 2), 16) / 255
export function Grades() {
  return <svg width="0" height="0" className="grades" aria-hidden="true">{ranks.filter(rank => rank.rarity !== 'forbidden').map(({ id, color, keep }) => {
    const ramp = [ink, mix(color, ink, 0.66), mix(color, ink, 0.12), mix(color, '#fff6ea', 0.58), mix(color, '#fff6ea', 0.86)]
    return <filter key={id} id={'grade-' + id} colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer result="graded">{[['R', 1], ['G', 3], ['B', 5]].map(([name, at]) => {
        const Part = 'feFunc' + name
        return <Part key={name} type="table" tableValues={ramp.map(tone => channel(tone, at).toFixed(3)).join(' ')}/>
      })}</feComponentTransfer>
      <feComposite in="graded" in2="SourceGraphic" operator="arithmetic" k2={1 - keep} k3={keep}/>
    </filter>
  })}</svg>
}

// The champion without the background of the picture. The style of the place says where the face stands and how large it is.
export function Hero({ champion, className = '' }) {
  const [x, y, heads] = faces[champion.id]
  return <i className={'hero ' + className} style={{ '--face-x': x, '--face-y': y, '--heads': heads, '--mask': `url(${masks[`./captains/${champion.id}.webp`]})`,
    '--wide': `url(https://ddragon.leagueoflegends.com/cdn/img/champion/centered/${champion.id}_0.jpg)` }}/>
}
const Rank = ({ short, over }) => <b className="poster-rank" data-over={over} data-long={short.length > 1 || undefined} aria-hidden="true">{short}</b>
const Rows = ({ word }) => <span className="poster-rows" aria-hidden="true">{Array.from({ length: 8 }, (_, index) => <i key={index} style={{ '--i': index }}>{(word + ' ').repeat(3)}</i>)}</span>
const Spark = () => <svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-10Q1.200-1.200 10 0 1.200 1.200 0 10-1.200 1.200-10 0-1.200-1.200 0-10Z"/></svg>

export default function PlayerCard({ player }) {
  const { tier, short, name, role, rank, champions: [champion] } = player
  const top = tier.rarity === 'legendary' || tier.rarity === 'forbidden'
  return <span className="card-face poster" data-rarity={tier.rarity} style={{ '--rank': tier.color, '--grade': `url(#grade-${tier.id})` }}>
    {tier.rarity === 'forbidden' && <span className="poster-flash"/>}
    <span className="poster-sheet"><span className="poster-window">
      {top ? <Rows word={tier.name}/> : <Rank short={short}/>}
      <Hero champion={champion}/>
      {!top && <Rank short={short} over/>}
    </span></span>
    {tier.rarity === 'forbidden' && <><Hero champion={champion} className="outside"/><span className="poster-sparks">{[0, 1, 2, 3].map(index => <Spark key={index}/>)}</span></>}
    <span className="poster-label">{tier.rarity}</span>
    <span className="poster-foot"><strong>{name}</strong><Suit role={role}/><span className="poster-line"><span>{rank}</span><span>{roles[role]}</span></span></span>
  </span>
}
