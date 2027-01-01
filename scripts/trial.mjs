// Only the explicitly selected Hosted Test bundle contains fixtures.
import { initialState, tournament } from '../src/tournament.js'
import { tournamentGame } from '../src/matches.js'
import { previousMap } from '../src/twitch/previous-map.js'

function sample(played) {
  const state = { ...initialState(), played }
  const event = tournament(state)
  const name = id => event.teams[id].name
  const games = event.matches.filter(match => match.ready)
  const last = games.findLast(match => match.games)
  const { game: { winner, blue }, score, number } = previousMap(last.games, last.games.length)
  const { seconds, sides } = tournamentGame({
    id: [state.seed, last.id, last.teams, number - 1].join('-'),
    teams: [blue, 1 - blue].map(side => event.teams[last.teams[side]]), winner: winner === blue ? 0 : 1,
  })
  if (blue) sides.reverse()
  const stats = { seconds }
  for (const key of ['kills', 'damage', 'gold']) stats[key] = sides.map(side => side[key])
  const matches = games.map(match => ({
    title: match.title, teams: match.teams.map(name), date: match.date, score: match.score || [0, 0],
    phase: match.games ? 'ended' : 'waiting', focus: match === last,
  }))
  const lastMap = {
    title: last.title, teams: last.teams.map(name), score, number, stats, winner,
    picks: sides.map(side => side.players.map(player => player.champion.id)),
    bans: sides.map(side => side.bans.map(ban => ban.id)),
  }
  const choices = event.teams.filter(team => !games.some(match =>
    match.games && match.teams[1 - match.winner] === team.id)).map(team => team.name)
  return {
    trial: true, tournament: 'Rift Crown', matches, lastMap,
    poll: { round: 'trial-2027', choices, closed: event.champion !== undefined, winner: event.champion === undefined ? null : name(event.champion), results: [] },
  }
}

export const samples = { open: sample(null), ended: sample(8) }
