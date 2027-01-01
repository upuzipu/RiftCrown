export function previousMap(games, current) {
  const number = current - 1
  const game = games[number - 1]
  if (!game) return
  const score = [0, 0]
  for (let i = 0; i < number; i++) score[games[i].winner]++
  return { game, number, score }
}
