import { captain, finished, home, teamById, teams } from './scrims.js'

// Fictional match results.
// A custom game leaves no public record in the Riot API, so real results need another source.
export const champions = {
  'Орн': 'Ornn', 'Камилла': 'Camille', 'Гнар': 'Gnar', 'Вай': 'Vi', 'Седжуани': 'Sejuani', 'Ли Син': 'LeeSin', 'Ари': 'Ahri',
  'Орианна': 'Orianna', 'Сильас': 'Sylas', 'Джинкс': 'Jinx', 'Кай’Са': 'Kaisa', 'Эзреаль': 'Ezreal', 'Треш': 'Thresh',
  'Наутилус': 'Nautilus', 'Лулу': 'Lulu', 'Джакс': 'Jax', 'Фиора': 'Fiora', 'К’Санте': 'KSante', 'Нидали': 'Nidalee', 'Элиза': 'Elise',
  'Гвен': 'Gwen', 'Азир': 'Azir', 'Виктор': 'Viktor', 'Эш': 'Ashe', 'Джин': 'Jhin', 'Варус': 'Varus', 'Ракан': 'Rakan', 'Рэлл': 'Rell',
  'Браум': 'Braum', 'Сион': 'Sion', 'Мальфит': 'Malphite', 'Зак': 'Zac', 'Амуму': 'Amumu', 'Галио': 'Galio', 'Анивия': 'Anivia',
  'Дрейвен': 'Draven', 'Тристана': 'Tristana', 'Сивир': 'Sivir', 'Леона': 'Leona', 'Алистар': 'Alistar', 'Рамбл': 'Rumble',
  'Кеннен': 'Kennen', 'Вьего': 'Viego', 'Грейвз': 'Graves', 'Акали': 'Akali', 'Леблан': 'Leblanc', 'Зери': 'Zeri', 'Нами': 'Nami',
  'Карма': 'Karma', 'Иллаой': 'Illaoi', 'Дариус': 'Darius', 'Гарен': 'Garen', 'Зайра': 'Zyra', 'Фиддлстикс': 'Fiddlesticks',
  'Лиллия': 'Lillia', 'Моргана': 'Morgana', 'Вейгар': 'Veigar', 'Люкс': 'Lux', 'Кейтлин': 'Caitlyn', 'Мисс Фортуна': 'MissFortune',
  'Сона': 'Sona', 'Жанна': 'Janna', 'Гангпланк': 'Gangplank', 'Диана': 'Diana', 'Экко': 'Ekko', 'Физз': 'Fizz', 'Талия': 'Taliyah',
  'Твистед Фэйт': 'TwistedFate', 'Афелий': 'Aphelios', 'Люциан': 'Lucian', 'Пайк': 'Pyke',
}
// Per role: minions a minute, weight of kills, chance of an assist, weight of damage, vision score a minute.
const roles = [
  { cs: 7.4, kill: 3, assist: 0.42, damage: 22, vision: 0.8 },
  { cs: 5.6, kill: 3, assist: 0.58, damage: 17, vision: 1 },
  { cs: 7.8, kill: 4, assist: 0.45, damage: 26, vision: 0.8 },
  { cs: 8.3, kill: 5, assist: 0.4, damage: 28, vision: 0.7 },
  { cs: 1.1, kill: 1, assist: 0.72, damage: 7, vision: 2 },
]
const support = 4

// Points grow evenly from zero and stop at the maximum.
export const points = [
  { name: 'KDA', max: 30, limit: 5, full: '5', of: player => player.kda },
  { name: 'Участие в убийствах', max: 25, limit: 0.75, full: '75%', of: player => player.participation },
  { name: 'Фарм', max: 20, limit: 9, full: '9 CS/мин', of: player => player.csPerMinute, skip: support },
  { name: 'Доля урона', max: 15, limit: 0.32, full: '32%', of: player => player.share },
  { name: 'Обзор', max: 10, limit: 1, full: '1 в минуту', of: player => player.visionPerMinute, supportLimit: 2 },
]
export function rate(player) {
  const counted = points.filter(item => item.skip !== player.role).map(({ name, max, limit, supportLimit, of }) => ({
    name, max, value: Math.round(max * Math.min(1, of(player) / (player.role === support && supportLimit || limit))),
  }))
  const sum = field => counted.reduce((total, item) => total + item[field], 0)
  return { points: counted, score: Math.round(sum('value') / sum('max') * 100) }
}

function random(seed) {
  let value = [...seed].reduce((hash, char) => Math.imul(hash ^ char.codePointAt(0), 16777619), 2166136261)
  return () => {
    value = value + 0x6D2B79F5 | 0
    let mixed = Math.imul(value ^ value >>> 15, 1 | value)
    mixed = mixed + Math.imul(mixed ^ mixed >>> 7, 61 | mixed) ^ mixed
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296
  }
}

// Item order for the fictional end-of-game builds, Data Dragon 15.1.1.
function demoItems({ champion, role, gold }) {
  const tank = ['Ornn', 'Malphite', 'Sion', 'KSante', 'Amumu', 'Zac', 'Sejuani', 'Galio'].includes(champion.id)
  let items
  if (role === support) {
    items = ['Lulu', 'Sona', 'Janna', 'Karma', 'Nami'].includes(champion.id)
      ? [3870, 3158, 6617, 3504, 3107, 3222] : [3869, 3047, 3190, 3109, 3050, 3075]
  } else if (tank) items = [3068, 3047, 3075, 3065, 2502, 3083]
  else if (role === 3) items = [6672, 3006, 3031, 3094, 3036, 3072]
  else if (role === 2 || ['Gwen', 'Elise', 'Nidalee', 'Rumble', 'Kennen', 'Zyra', 'Diana', 'Lillia', 'Ekko', 'Fiddlesticks'].includes(champion.id)) {
    items = [6653, 3020, 4645, 3089, 3135, 3157]
  } else items = [3078, 3111, 3053, 6333, 3074, 3026]
  const costs = role === support ? [400, 1600, 3800, 6100, 8400, 11000] : [3400, 4700, 7900, 11500, 14800, 18200]
  return [...items.map((item, i) => gold >= costs[i] ? item : 0), [3340, 3364, 3363, 3363, 3364][role]]
}

// The numbers of ten players for a finished game.
function fill(sides, minutes, next) {
  // Every kill gives one death to the other side, so the totals always agree.
  for (const [index, side] of sides.entries()) {
    const total = Math.round(minutes * (side.win ? 0.95 : 0.6) + next() * 6)
    const weights = side.players.flatMap(player => Array(roles[player.role].kill).fill(player))
    for (let i = 0; i < total; i++) {
      const killer = weights[Math.floor(next() * weights.length)]
      killer.kills++
      sides[1 - index].players[Math.floor(next() * 5)].deaths++
      for (const player of side.players) if (player !== killer && next() < roles[player.role].assist) player.assists++
    }
  }
  for (const side of sides) {
    for (const player of side.players) {
      const role = roles[player.role]
      player.cs = Math.round(minutes * role.cs * (0.85 + next() * 0.25))
      player.vision = Math.round(minutes * role.vision * (0.7 + next() * 0.6))
      player.damage = Math.round(minutes * 30 * (role.damage * (0.7 + next() * 0.4) + player.kills * 1.5))
      player.gold = Math.round(500 + minutes * 131 + player.cs * 19 + player.kills * 300 + player.assists * 110 +
        (side.win ? 1200 : 500) + (player.role === support ? 1000 : 0))
      player.level = Math.min(18, 5 + Math.floor(minutes / 2.7) + [2, 1, 2, 0, -1][player.role])
      player.items = demoItems(player)
    }
    side.towers = side.win ? 7 + Math.floor(next() * 5) : Math.floor(next() * 6)
    side.dragons = side.win ? Math.min(4, Math.floor(minutes / 8)) : Math.floor(next() * 2)
    side.barons = minutes > 26 && side.win ? 1 : 0
  }
}

export function match({ id, opponent, date, time, type }) {
  const solo = type === 'Одиночная игра'
  const next = random(id)
  const win = next() < 0.55
  const seconds = Math.round(1200 + next() * 1100)
  const minutes = seconds / 60
  const offset = solo ? Math.floor(next() * teams.length) : 0
  const picked = new Set()
  const sides = [home, teamById(opponent)].map((team, index) => ({
    team: {
      id: team.id,
      name: solo ? (index ? 'Синяя' : 'Красная') : team.name,
      color: index ? 'blue' : 'red',
    },
    win: index ? !win : win,
    players: team.players.map((member, role) => {
      const player = solo && role ? teams[(role + index + offset) % teams.length].players[role] : member
      const available = player.champions.filter(([name]) => !picked.has(name))
      const [name] = available[Math.floor(next() * available.length)]
      picked.add(name)
      return {
        id: player.id, name: player.riotId.split('#')[0], role, self: player.id === captain,
        champion: { name, id: champions[name] }, kills: 0, deaths: 0, assists: 0,
      }
    }),
  }))
  fill(sides, minutes, next)
  return scoreboard({ id, type, date, time, seconds, sides })
}

export function scoreboard(game) {
  const sides = game.sides.map(side => ({...side, players: side.players.map(player => ({...player}))}))
  const minutes = game.seconds / 60
  for (const side of sides) {
    for (const key of ['kills', 'deaths', 'gold', 'damage']) {
      side[key] = side.players.reduce((sum, player) => sum + player[key], 0)
    }
    for (const player of side.players) {
      player.share = player.damage / Math.max(1, side.damage)
      player.kda = (player.kills + player.assists) / Math.max(1, player.deaths)
      player.participation = (player.kills + player.assists) / Math.max(1, side.kills)
      player.csPerMinute = player.cs / minutes
      player.visionPerMinute = player.vision / minutes
      Object.assign(player, rate(player))
    }
  }
  const ranking = sides.flatMap(side => side.players).sort((a, b) => b.score - a.score)
  for (const player of ranking) player.place = ranking.findIndex(item => item.score === player.score) + 1
  const me = sides[0].players.find(player => player.self)
  return { ...game, sides, win: sides[0].win, me }
}

// One game of a tournament match. The blue team comes first, `winner` is its index.
export function tournamentGame({ id, teams: lineups, winner }) {
  const next = random(id)
  const seconds = Math.round(1380 + next() * 960)
  const picked = new Set()
  const choose = list => {
    const free = list.filter(item => !picked.has(item.id))
    const champion = free[Math.floor(next() * free.length)]
    picked.add(champion.id)
    return champion
  }
  const sides = lineups.map((team, index) => ({
    team: { id: team.id, name: team.name, color: index ? 'red' : 'blue' }, win: index === winner,
    players: team.players.map((player, role) => ({
      id: player.id, name: player.name, role, champion: choose(player.champions), kills: 0, deaths: 0, assists: 0,
    })),
  }))
  const all = Object.entries(champions).map(([name, id]) => ({ name, id }))
  for (const side of sides) side.bans = Array.from({ length: 5 }, () => choose(all))
  fill(sides, seconds / 60, next)
  return scoreboard({ id, seconds, sides })
}

const examples = [
  ['signal', '2026-12-26', '21:50', 'Скрим'],
  ['anvil', '2026-12-25', '19:30', 'Одиночная игра'],
  ['foxes', '2026-12-24', '20:05', 'Скрим'],
  ['thorn', '2026-12-22', '20:40', 'Одиночная игра'],
  ['tide', '2026-12-20', '18:40', 'Турнирная игра'],
  ['anvil', '2026-12-20', '16:15', 'Турнирная игра'],
  ['thorn', '2026-12-17', '21:20', 'Скрим'],
  ['anvil', '2026-12-15', '20:30', 'Скрим'],
  ['tide', '2026-12-14', '19:45', 'Одиночная игра'],
  ['foxes', '2026-12-13', '19:10', 'Турнирная игра'],
  ['signal', '2026-12-11', '22:05', 'Скрим'],
  ['foxes', '2026-12-09', '20:10', 'Одиночная игра'],
  ['thorn', '2026-12-08', '20:45', 'Скрим'],
  ['tide', '2026-12-06', '17:30', 'Турнирная игра'],
].map(([opponent, date, time, type]) => ({
  id: 'demo-' + date + (type === 'Одиночная игра' ? '' : opponent), opponent, date, time, type,
}))
export function history(state, now) {
  const own = finished(state, now).map(({ id, from, to, slots }) => ({
    id: id + from, opponent: from === home.id ? to : from, date: slots[0].slice(0, 10), time: slots[0].slice(11) + ':00', type: 'Скрим', hour: slots[0],
  }))
  return [...own.sort((a, b) => b.hour.localeCompare(a.hour)), ...examples].map(match)
}
