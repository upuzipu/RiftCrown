// The poster on the face of a player's card. The higher the rank, the more is going on: a dark sheet with coloured letters, a sheet in the colour
// of the rank, cut letters, rows of words behind a grandmaster and a challenger who doesn't fit the card.
import { memo } from 'react'
import RoleIcon from './role-icon.jsx'
import { ranks } from './player-draft.js'
import { mix } from './themes.js'
import { faces } from './champion-faces.js'
import './player-card.css'

const masks = import.meta.glob('./captains/*.webp', { eager: true, query: '?url', import: 'default' })

const ink = '#101013'
// Colour grading: the shadows of the picture are lifted and take a little of the rank, the rest of the colours stay natural.
const channel = (color, at) => parseInt(color.slice(at, at + 2), 16) / 255
export function Grades() {
  return <svg width="0" height="0" className="grades" aria-hidden="true">{ranks.map(({ id, color }) => {
    const ramp = [mix(color, ink, 0.72), mix(color, ink, 0.2), mix(color, '#fff6ea', 0.5), '#fffaf2']
    return <filter key={id} id={'grade-' + id} colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
      <feComponentTransfer result="light">{['R', 'G', 'B'].map(name => { const Part = 'feFunc' + name; return <Part key={name} type="gamma" amplitude="1.12" exponent="0.68" offset="0.02"/> })}</feComponentTransfer>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer result="tint">{[['R', 1], ['G', 3], ['B', 5]].map(([name, at]) => {
        const Part = 'feFunc' + name
        return <Part key={name} type="table" tableValues={ramp.map(tone => channel(tone, at).toFixed(3)).join(' ')}/>
      })}</feComponentTransfer>
      <feComposite in="tint" in2="light" operator="arithmetic" k2="0.24" k3="0.76"/>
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

// How many splinters fly out when a rare card arrives.
export const shows = { epic: 8, legendary: 12, forbidden: 18 }

export default memo(function PlayerCard({ player }) {
  const { tier, short, name, role, rank, champions: [champion = player.champion] } = player
  const show = shows[tier.rarity]
  const top = tier.rarity === 'legendary' || tier.rarity === 'forbidden'
  return <span className="card-face poster" data-rarity={tier.rarity} style={{ '--rank': tier.color, '--grade': `url(#grade-${tier.id})` }}>
    {show && <span className="poster-show" aria-hidden="true"><b/>{Array.from({ length: show }, (_, index) => <i key={index} style={{ '--turn': index / show + 'turn', '--far': 0.8 + index * 7 % 5 / 8, '--big': 1 + index * 3 % 4 / 3 }}/>)}</span>}
    <span className="poster-sheet"><span className="poster-window">
      {top ? <Rows word={tier.name}/> : <Rank short={short}/>}
      <Hero champion={champion}/>
      {!top && <Rank short={short} over/>}
      {tier.rarity === 'epic' && <span className="poster-blade"/>}
    </span></span>
    {tier.rarity === 'forbidden' && <><Hero champion={champion} className="outside"/><span className="poster-sparks">{[0, 1, 2, 3].map(index => <Spark key={index}/>)}</span></>}
    <span className="poster-label">{tier.rarity}</span>
    <span className="poster-foot"><strong>{name}</strong><span className="poster-line">{rank}</span><RoleIcon role={role}/></span>
  </span>
})

// The back of every card and of the deck: a poster of the tournament in the colour of the theme.
export const CardBack = memo(function CardBack() {
  return <span className="poster back" aria-hidden="true"><Rows word="Rift Crown"/>
    <svg className="back-mark" viewBox="0 0 100 100"><path d="M6 27 26 15V59L46 71V94L6 71ZM94 27 74 15V59L54 71V94L94 71ZM32 26 50 5 68 26V54L50 65 32 54Z"/></svg>
    <span className="poster-label">draft</span></span>
})
