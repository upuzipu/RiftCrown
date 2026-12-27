import { motionOff, subscribeMotion } from './motion.js'
// Bar chart parts ported from Evil Charts (MIT) to plain JSX and CSS, see THIRD_PARTY.txt.
// https://evilcharts.com/docs/recharts/bar-chart
import { useId, useState, useSyncExternalStore } from 'react'
import { Bar, BarChart, CartesianGrid, Rectangle, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { motion } from 'motion/react'

const duration = 500
const stagger = 50

// Recharts mounts bars again on hover, so growth counts from the first render and plays once.
function ScoreBar({ x, y, width, height, index, fill, dim, started, still }) {
  if (!height) return null
  const elapsed = Date.now() - started - index * stagger
  const bar = <Rectangle x={x} y={y} width={width} height={height} radius={[4, 4, 0, 0]} fill={fill} opacity={dim ? 0.3 : 1}/>
  if (still || elapsed >= duration) return bar
  return <motion.g initial={{ scaleY: Math.max(0, elapsed / duration) }} animate={{ scaleY: 1 }} style={{ originY: 1 }}
    transition={{ duration: (duration - Math.max(0, elapsed)) / 1000, delay: Math.max(0, -elapsed) / 1000, ease: [0, 0.7, 0.5, 1] }}>{bar}</motion.g>
}

function Tip({ active, payload }) {
  const game = active && payload?.[0]?.payload
  if (!game) return null
  return <div className="chart-tip"><strong>{game.champion}</strong><span><i data-win={game.isWin}/>{game.isWin ? 'Победа' : 'Поражение'}<b>{game.score}</b></span><span>{game.when}</span></div>
}

// The oldest game is on the left. Wins are solid and losses are hatched, so colour is not the only sign.
export function ScoreChart({ games }) {
  const id = useId().replaceAll(':', '')
  const still = useSyncExternalStore(subscribeMotion, motionOff)
  const [started] = useState(() => Date.now())
  const [hovered, hover] = useState(null)
  const average = Math.round(games.reduce((sum, game) => sum + game.score, 0) / games.length)
  const data = games.map((game, index) => ({ ...game, index, [game.isWin ? 'win' : 'loss']: game.score })).toReversed()
    .map((game, index) => ({ ...game, index }))
  const shape = fill => props => <ScoreBar {...props} fill={fill} started={started} still={still} dim={hovered !== null && hovered !== props.index}/>
  return <figure className="score-chart">
    <figcaption><h3>Оценка по играм</h3><p>В среднем {average} из 100</p>
      <span><i data-win="true"/>Победа</span><span><i data-win="false"/>Поражение</span></figcaption>
    <div className="chart-area">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap="28%" accessibilityLayer
          onMouseMove={state => hover(state.isTooltipActive ? Number(state.activeTooltipIndex) : null)} onMouseLeave={() => hover(null)}>
          <defs>
            <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
              <rect width="5" height="5" fill="var(--swatch)" fillOpacity="0.22"/><rect width="1.5" height="5" fill="var(--swatch)"/>
            </pattern>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 3"/>
          <XAxis dataKey="index" tickFormatter={index => data[index]?.day} tickLine={false} axisLine={false} minTickGap={12}/>
          <YAxis domain={[0, 100]} ticks={[0, 50, 100]} width={34} tickLine={false} axisLine={false}/>
          <Tooltip cursor={false} content={<Tip/>} animationDuration={still ? 0 : 200}/>
          <Bar dataKey="win" name="Победа" stackId="score" isAnimationActive={false} shape={shape('var(--swatch)')}/>
          <Bar dataKey="loss" name="Поражение" stackId="score" isAnimationActive={false} shape={shape(`url(#${id})`)}/>
        </BarChart>
      </ResponsiveContainer>
    </div>
  </figure>
}
