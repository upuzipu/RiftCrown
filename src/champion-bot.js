import { allPicked, available, picksOf, turn } from './champion-draft.js'
import { championOf, lanes } from './champions.js'

// A stand-in for a missing captain in the draft without a server. Any tab may run it: the choice depends only on the state.
const choose = (list, seed) => list[(Math.imul(seed + 7, 2654435761) >>> 0) % list.length]

// Returns the next action of the team, or nothing while it is still thinking.
// `alone` is true when nobody plays for the rival either, so the bots don't wait for a person.
export function botMove(state, team, now, alone) {
  const { phase, request, deadline, seconds, moves, revision } = state
  const acted = state.events.at(-1)?.at ?? 0
  if (request && request.team !== team) return now - acted > 2200 ? { action: 'answer', accept: true } : null
  if (['waiting', 'break'].includes(phase)) {
    if (state.toss === null || state.ready[team]) return null
    return state.ready[1 - team] || alone && now - acted > 7000 ? { action: 'ready' } : null
  }
  if (phase === 'roles') {
    if (!allPicked(state) || request || state.confirmed[team]) return null
    // Sort the picks by lane: the first pick that fits a lane takes it.
    const picks = picksOf(moves, team)
    const plan = state.plan[team]
    for (const [player, [lane]] of lanes.entries()) {
      const fits = (index) => championOf(picks[plan[index]].champion).roles.includes(lane)
      if (fits(player)) continue
      const other = lanes.findIndex((_, index) => index > player && fits(index))
      if (other > 0) return { action: 'lanes', a: player, b: other }
    }
    return now - acted > 2500 ? { action: 'confirm' } : null
  }
  if (phase !== 'draft' || turn(state).team !== team) return null
  const spent = now - (deadline - seconds * 1000)
  if (spent < 900) return null
  const free = available(state)
  if (free.includes(state.hover)) return spent > 2600 ? { action: 'lock', champion: state.hover } : null
  let options = free
  if (turn(state).kind === 'pick') {
    const taken = picksOf(moves, team).filter(move => move.champion).map((move) => championOf(move.champion).roles)
    const open = lanes.map(([lane]) => lane).filter((lane) => !taken.some((roles) => roles.startsWith(lane)))
    const fitting = free.filter((id) => open.some((lane) => championOf(id).roles.startsWith(lane)))
    if (fitting.length) options = fitting
  }
  return { action: 'hover', champion: choose(options, revision * 31 + moves.length + state.games.length * 97) }
}
