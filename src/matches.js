import { finished, home, teamById } from './scrims.js'

// Fictional match results in the shape of the League client score screen.
// A custom game leaves no public record in the Riot API, so real results need another source.
const champions = {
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
const roles = [
  { spells: ['SummonerFlash', 'SummonerTeleport'], cs: 7.4, kill: 3, assist: 0.42, trinket: 3340, items: [3047, 3078, 3065, 3071, 3075, 3026] },
  { spells: ['SummonerFlash', 'SummonerSmite'], cs: 5.6, kill: 3, assist: 0.58, trinket: 3364, items: [3111, 3071, 3026, 3065, 3075, 3156] },
  { spells: ['SummonerFlash', 'SummonerDot'], cs: 7.8, kill: 4, assist: 0.45, trinket: 3340, items: [3020, 3157, 3089, 3135, 3165, 3116] },
  { spells: ['SummonerFlash', 'SummonerHeal'], cs: 8.3, kill: 5, assist: 0.4, trinket: 3363, items: [3006, 3031, 3094, 3036, 3072, 3085] },
  { spells: ['SummonerFlash', 'SummonerExhaust'], cs: 1.1, kill: 1, assist: 0.72, trinket: 3364, items: [3158, 3190, 3109, 3107, 3050, 3222] },
]

function random(seed) {
  let value = [...seed].reduce((hash, char) => Math.imul(hash ^ char.codePointAt(0), 16777619), 2166136261)
  return () => {
    value = value + 0x6D2B79F5 | 0
    let mixed = Math.imul(value ^ value >>> 15, 1 | value)
    mixed = mixed + Math.imul(mixed ^ mixed >>> 7, 61 | mixed) ^ mixed
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296
  }
}

export function match({ id, opponent, date, type }) {
  const next = random(id)
  const win = next() < 0.55
  const seconds = Math.round(1200 + next() * 1100)
  const minutes = seconds / 60
  const sides = [home, teamById(opponent)].map((team, index) => ({
    team, win: index ? !win : win,
    players: team.players.map((player, role) => ({
      id: player.id, name: player.riotId.split('#')[0], role,
      champion: { name: player.champions[Math.floor(next() * 3)][0] }, kills: 0, deaths: 0, assists: 0,
    })),
  }))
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
      player.champion.id = champions[player.champion.name]
      player.cs = Math.round(minutes * role.cs * (0.85 + next() * 0.25))
      player.gold = Math.round(500 + minutes * 150 + player.cs * 20 + player.kills * 300 + player.assists * 90 + (side.win ? 600 : 0))
      player.level = Math.min(18, Math.round(4 + minutes * (player.role === 4 ? 0.3 : 0.4)))
      player.spells = role.spells
      player.trinket = role.trinket
      player.items = role.items.slice(0, Math.min(6, Math.floor(player.gold / 2500)))
    }
    for (const field of ['kills', 'deaths', 'assists', 'gold']) side[field] = side.players.reduce((sum, player) => sum + player[field], 0)
  }
  return { id, type, date, seconds, win, sides }
}

const examples = [
  { id: 'demo-6', opponent: 'signal', date: '2026-12-26', type: 'Скрим' },
  { id: 'demo-5', opponent: 'foxes', date: '2026-12-24', type: 'Скрим' },
  { id: 'demo-4', opponent: 'tide', date: '2026-12-20', type: 'Турнирная игра' },
  { id: 'demo-3', opponent: 'anvil', date: '2026-12-20', type: 'Турнирная игра' },
  { id: 'demo-2', opponent: 'thorn', date: '2026-12-17', type: 'Скрим' },
  { id: 'demo-1', opponent: 'anvil', date: '2026-12-15', type: 'Скрим' },
]
export function history(state, now) {
  const own = finished(state, now).map(({ id, from, to, slots }) =>
    ({ id: id + from, opponent: from === home.id ? to : from, date: slots[0].slice(0, 10), type: 'Скрим', hour: slots[0] }))
  return [...own.sort((a, b) => b.hour.localeCompare(a.hour)), ...examples].map(match)
}
