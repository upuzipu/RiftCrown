import { minimumPool, modes } from './champion-draft.js'
import { localClock } from './local-time.js'
import { captains, champion, finished, initialState as newDraft, pools, random, restore as restoreDraft, roles, shuffle, skipTo, team as lineup } from './player-draft.js'

// A tournament after the player draft: five formats for 8 or 16 teams. Teams beyond the draft and all results are fictional.
export const formats = {
  single: { name: 'Single Elimination', short: 'Плей-офф', text: 'Одно поражение, и команда вылетает.', stages: ['early', 'semi', 'final'] },
  double: { name: 'Double Elimination', short: 'Две сетки', text: 'После первого поражения команда играет в нижней сетке.', stages: ['upper', 'lower', 'final'] },
  swiss: { name: 'Швейцарка', short: 'Швейцарка', text: 'Соперники с одинаковым счётом, затем плей-офф лучшей половины.', stages: ['swiss', 'decider', 'playoff', 'final'] },
  round: { name: 'Round Robin', short: 'Круговой', text: 'Каждый играет с каждым, чемпиона определяет таблица.', stages: ['all'] },
  groups: { name: 'Группы и плей-офф', short: 'Группы', text: 'Группы по четыре, две лучшие команды выходят в плей-офф.', stages: ['group', 'playoff', 'final'] },
}
export const stageNames = {
  early: 'До полуфинала', semi: 'Полуфиналы и матч за 3-е место', final: 'Финал', upper: 'Верхняя сетка', lower: 'Нижняя сетка',
  swiss: 'Обычные матчи швейцарки', decider: 'Матчи на выход и вылет', playoff: 'Плей-офф', all: 'Все матчи', group: 'Групповой этап',
}
export const sizes = [8, 16]
export const series = [1, 3, 5]
export const turnTimes = [15, 30, 45, 60, 90]

// `picks` are the picks of the finished draft, null shows the example. `played` counts finished matches, null is the middle of the tournament.
export const initialState = () => ({
  format: 'single', size: 8, seed: 1, picks: null, played: null,
  bo: { early: 3, semi: 3, final: 5, upper: 3, lower: 3, swiss: 1, decider: 3, playoff: 3, all: 1, group: 1 },
  // The rules of the champion draft in every match.
  draft: { mode: 'fearless', seconds: 30, banned: [] },
})
// How many champions of `total` the organizer may ban: the longest series still needs enough of them.
export const maxBanned = ({ draft, bo }, total) => total - minimumPool(draft.mode, Math.max(...Object.values(bo)))
export function restore(value) {
  const state = initialState()
  if (!value || typeof value !== 'object') return state
  for (const key of Object.keys(state.bo)) if (series.includes(value.bo?.[key])) state.bo[key] = value.bo[key]
  if (Object.hasOwn(formats, value.format)) state.format = value.format
  if (sizes.includes(value.size)) state.size = value.size
  if (Object.hasOwn(modes, value.draft?.mode ?? '')) state.draft.mode = value.draft.mode
  if (turnTimes.includes(value.draft?.seconds)) state.draft.seconds = value.draft.seconds
  if (Array.isArray(value.draft?.banned)) state.draft.banned = value.draft.banned.filter(id => typeof id === 'string')
  if (Number.isInteger(value.seed)) state.seed = value.seed
  if (Number.isInteger(value.played) && value.played >= 0) state.played = value.played
  // Damaged picks fall back to an empty draft.
  if (Array.isArray(value.picks)) {
    const draft = restoreDraft({ seed: 1, picks: value.picks })
    if (finished(draft)) Object.assign(state, { picks: draft.picks, size: captains.length })
  }
  return state
}
export const create = (state, picks) => restore({ ...state, picks, size: captains.length, seed: state.seed + 1, played: 0 })

// The first eight belong to the captains of the draft, in their order.
const names = [
  ['Северный ветер', 'Wind', '#83d7cf'], ['Созвездие', 'Star', '#f2d06b'], ['Гроза', 'Zap', '#6fa8ff'], ['Ночные лисы', 'PawPrint', '#ffbe98'],
  ['Наковальня', 'Hammer', '#c49b86'], ['Чистый сигнал', 'RadioTower', '#999afb'], ['Шипы', 'Flower2', '#f55d80'], ['Прилив', 'Waves', '#7bc6da'],
  ['Красный песок', 'Hourglass', '#ee7b62'], ['Ледокол', 'Snowflake', '#b5d8f7'], ['Медный лес', 'Trees', '#8fc47a'], ['Тихий омут', 'Fish', '#55b59f'],
  ['Рубеж', 'Shield', '#c9c4bf'], ['Шестой акт', 'Drama', '#d58be8'], ['Вороний крик', 'Bird', '#a3a9bd'], ['Белый шум', 'AudioLines', '#f0eee9'],
]
const captainRanks = ['Алмаз I', 'Алмаз III', 'Изумруд I', 'Мастер']
const guests = ['Янтарь', 'Мираж', 'Компас', 'Пепел', 'Сокол', 'Туман', 'Вереск', 'Кремень', 'Север', 'Факел', 'Ртуть', 'Омут', 'Комета', 'Рысь', 'Гранит', 'Полюс',
  'Ястреб', 'Искатель', 'Бархан', 'Лотос', 'Буран', 'Каскад', 'Оникс', 'Маятник', 'Ковыль', 'Зенит', 'Парус', 'Кедр', 'Шёпот', 'Базальт', 'Стриж', 'Аврора',
  'Феникс', 'Клён', 'Стрелок', 'Прибой', 'Тайга', 'Фрегат', 'Лазурит', 'Сумрак']
const exampleDraft = skipTo(newDraft(), -1, 0).picks

export function teamsOf({ picks, size }) {
  const next = random(16)
  const mains = role => shuffle(pools[role], next).slice(0, 3).map(champion)
  return names.slice(0, size).map(([name, emblem, color], id) => {
    const captain = captains[id]
    const members = captain ? lineup(picks || exampleDraft, captain) : roles.map(() => null)
    const leader = captain ? captain.role : id % roles.length
    return {
      id, name, emblem, color,
      players: members.map((player, role) => {
        if (player) return { id: 'p' + player.id, name: player.name, riotId: player.riotId, role: roles[role], rank: player.rank, champions: player.champions }
        const nick = captain ? captain.name : guests[(id - captains.length) * roles.length + role]
        return { id: 't' + id + role, name: nick, riotId: nick + '#DEMO', role: roles[role], rank: captainRanks[(id + role) % 4], captain: role === leader, champions: mains(role) }
      }),
    }
  })
}

const roundName = count => ({ 1: 'Финал', 2: 'Полуфинал', 4: 'Четвертьфинал' })[count] || '1/' + count + ' финала'
// The strongest seeds meet as late as possible.
const seeding = { 4: [0, 3, 1, 2], 8: [0, 7, 3, 4, 1, 6, 2, 5] }

export function standings(ids, matches) {
  const rows = ids.map(id => ({ id, wins: 0, losses: 0, maps: [0, 0] }))
  for (const match of matches) {
    if (match.winner === undefined) continue
    match.teams.forEach((id, side) => {
      const row = rows.find(item => item.id === id)
      if (!row) return
      row[side === match.winner ? 'wins' : 'losses']++
      row.maps[0] += match.score[side]
      row.maps[1] += match.score[1 - side]
    })
  }
  const beat = (a, b) => matches.some(item => item.winner !== undefined && item.teams[item.winner] === a.id && item.teams.includes(b.id))
  const difference = row => row.maps[0] - row.maps[1]
  return rows.sort((a, b) => b.wins - a.wins || a.losses - b.losses || difference(b) - difference(a) || beat(b, a) - beat(a, b) || ids.indexOf(a.id) - ids.indexOf(b.id))
}

// Pairs teams that have not met yet, the first with the last. Falls back to a rematch if there is no other way.
function pairs(ids, met) {
  if (!ids.length) return []
  const [first, ...rest] = ids
  for (let i = rest.length - 1; i >= 0; i--) {
    if (met(first, rest[i])) continue
    const others = pairs(rest.filter((_, index) => index !== i), met)
    if (others) return [[first, rest[i]], ...others]
  }
  return null
}

function build(state, played) {
  const matches = []
  const order = shuffle(Array.from({ length: state.size }, (_, id) => id), random(state.seed * 31))
  let wave = -1
  // A place in a match is a team, an earlier match or the words for a team that is not known yet.
  const winnerOf = match => ({ match, side: 'winner' })
  const loserOf = match => ({ match, side: 'loser' })
  function add(stage, round, index, title, bo, places) {
    const number = matches.length + 1
    const match = { id: 'm' + number, number, stage, round, index, title, bo: state.bo[bo], wave, teams: [], waiting: [] }
    places.forEach((place, side) => {
      if (typeof place === 'number') match.teams[side] = place
      else if (typeof place === 'string') match.waiting[side] = place
      else {
        const { match: from } = place
        from[place.side === 'winner' ? 'next' : 'drop'] = match.id
        if (from.winner !== undefined) match.teams[side] = from.teams[place.side === 'winner' ? from.winner : 1 - from.winner]
        else match.waiting[side] = (place.side === 'winner' ? 'Победитель №' : 'Проигравший №') + from.number
      }
    })
    match.ready = match.teams[0] !== undefined && match.teams[1] !== undefined
    const next = random(state.seed * 1009 + number * 97)
    match.blue = next() < 0.5 ? 0 : 1
    if (match.ready && number <= played) {
      match.games = []
      match.score = [0, 0]
      while (Math.max(...match.score) * 2 < match.bo) {
        const winner = next() < 0.5 ? 0 : 1
        // The sides change after every game.
        match.games.push({ winner, blue: (match.blue + match.games.length) % 2 })
        match.score[winner]++
      }
      match.winner = match.score[0] > match.score[1] ? 0 : 1
    }
    matches.push(match)
    return match
  }
  const done = list => list.every(match => match.winner !== undefined)

  function playoff(places, early, semi) {
    const rounds = []
    for (let round = 0; places.length > 1; round++) {
      const count = places.length / 2
      wave++
      const semis = rounds.at(-1)
      if (count === 1) add('third', round, 0, 'Матч за 3-е место', semi, semis.map(loserOf))
      const list = Array.from({ length: count }, (_, index) => add(count === 1 ? 'final' : 'main', round, index, roundName(count),
        count === 1 ? 'final' : count === 2 ? semi : early, [places[index * 2], places[index * 2 + 1]]))
      rounds.push(list)
      places = list.map(winnerOf)
    }
    return { kind: 'bracket', title: 'Плей-офф', rounds }
  }
  function double() {
    const upper = []
    const lower = []
    const row = (list, stage, title, places) => {
      list.push(Array.from({ length: places.length / 2 }, (_, index) =>
        add(stage, list.length, index, title, stage, [places[index * 2], places[index * 2 + 1]])))
    }
    const total = Math.log2(state.size)
    for (let round = 0; round < total; round++) {
      wave++
      const count = state.size / 2 ** (round + 1)
      row(upper, 'upper', count === 1 ? 'Финал верхней сетки' : 'Верхняя сетка, раунд ' + (round + 1), round ? upper[round - 1].map(winnerOf) : order)
      const lowerName = last => last ? 'Финал нижней сетки' : 'Нижняя сетка, раунд ' + (lower.length + 1)
      wave++
      const losers = upper[round].map(loserOf)
      if (!round) row(lower, 'lower', lowerName(), losers)
      else {
        // The losers come in the opposite order, so a rematch is as late as possible.
        const rivals = losers.reverse()
        row(lower, 'lower', lowerName(count === 1), lower.at(-1).flatMap((match, index) => [rivals[index], winnerOf(match)]))
        if (count > 1) {
          wave++
          row(lower, 'lower', lowerName(), lower.at(-1).map(winnerOf))
        }
      }
    }
    wave++
    const final = add('final', 0, 0, 'Гранд-финал', 'final', [winnerOf(upper.at(-1)[0]), winnerOf(lower.at(-1)[0])])
    return [{ kind: 'double', title: 'Сетка', upper, lower, final }]
  }
  function swiss() {
    const goal = state.size === 16 ? 3 : 2
    const rounds = []
    const all = []
    let records = [[0, 0, state.size]]
    while (records.length) {
      wave++
      const ready = done(all)
      const table = standings(order, all)
      const met = (a, b) => all.some(match => match.teams.includes(a) && match.teams.includes(b))
      const round = records.map(([wins, losses, count]) => {
        const ids = ready ? table.filter(row => row.wins === wins && row.losses === losses).map(row => row.id) : []
        const list = ready ? pairs(ids, met) || pairs(ids, () => false) : []
        return { wins, losses, list, count }
      }).map(({ wins, losses, list, count }) => ({
        wins, losses,
        matches: Array.from({ length: count / 2 }, (_, index) => add('swiss', rounds.length, index, `Швейцарка, раунд ${rounds.length + 1}`,
          wins === goal - 1 || losses === goal - 1 ? 'decider' : 'swiss', list[index] || [`Команда ${wins}–${losses}`, `Команда ${wins}–${losses}`])),
      }))
      all.push(...round.flatMap(item => item.matches))
      rounds.push(round)
      const next = new Map()
      for (const [wins, losses, count] of records) for (const [w, l] of [[wins + 1, losses], [wins, losses + 1]]) {
        if (w < goal && l < goal) next.set(w + '-' + l, [w, l, (next.get(w + '-' + l)?.[2] || 0) + count / 2])
      }
      records = [...next.values()]
    }
    const table = standings(order, all)
    const through = table.filter(row => row.wins === goal)
    const out = table.filter(row => row.losses === goal)
    const half = state.size / 2
    const places = seeding[half].map(seed => done(all) ? through[seed].id : `${seed + 1}-й посев`)
    return [{ kind: 'swiss', title: 'Швейцарка', rounds, through, out, goal }, playoff(places, 'playoff', 'playoff')]
  }
  // The circle method: the first team stays, the others move round.
  function tours(ids) {
    const rest = ids.slice(1)
    return ids.slice(1).map((_, tour) => {
      const line = [ids[0], ...rest.slice(tour), ...rest.slice(0, tour)]
      return Array.from({ length: ids.length / 2 }, (_, index) => [line[index], line[ids.length - 1 - index]])
    })
  }
  function tables(groups, bo, advance) {
    const plan = groups.map(tours)
    const lists = groups.map(() => [])
    const rounds = plan[0].map((_, tour) => {
      wave++
      return plan.flatMap((item, group) => item[tour].map((pair, index) => {
        const match = add('table', tour, index, (groups.length > 1 ? 'Группа ' + 'ABCD'[group] + ', тур ' : 'Тур ') + (tour + 1), bo, pair)
        lists[group].push(match)
        return match
      }))
    })
    return { kind: 'tables', title: groups.length > 1 ? 'Групповой этап' : 'Таблица', rounds, groups: groups.map((ids, group) => ({
      title: groups.length > 1 ? 'Группа ' + 'ABCD'[group] : 'Таблица', ids, advance, matches: lists[group], done: done(lists[group]), rows: standings(ids, lists[group]),
    })) }
  }
  function groups() {
    const stage = tables(Array.from({ length: state.size / 4 }, (_, group) => order.slice(group * 4, group * 4 + 4)), 'group', 2)
    const place = (group, index) => stage.groups[group].done ? stage.groups[group].rows[index].id : `${index + 1}-е место, ${stage.groups[group].title}`
    // Two teams of one group can meet again only in the final.
    const pattern = state.size === 16 ? [[0, 1], [2, 3], [1, 0], [3, 2]] : [[0, 1], [1, 0]]
    return [stage, playoff(pattern.flatMap(([first, second]) => [place(first, 0), place(second, 1)]), 'playoff', 'playoff')]
  }

  const stages = { single: () => [playoff(order, 'early', 'semi')], double, swiss, round: () => [tables([order], 'all', 1)], groups }[state.format]()
  return { matches, stages }
}

// Matches of one wave are played at the same time, at most four waves a day.
function schedule(matches) {
  const waves = matches.at(-1).wave + 1
  const daily = Math.min(4, Math.ceil(waves / 2))
  for (const match of matches) {
    const start = new Date(Date.UTC(2027, 2, 13 + Math.floor(match.wave / daily), 9, match.wave % daily * 150))
    match.date = start.toISOString()
  }
}

export function tournament(state) {
  const count = build(state, 0).matches.length
  const played = Math.min(count, state.played ?? Math.round(count * 0.6))
  const { matches, stages } = build(state, played)
  schedule(matches)
  const last = matches.at(-1)
  const table = stages[0].groups?.[0]
  const champion = played < count ? undefined : state.format === 'round' ? table.rows[0].id : last.teams[last.winner]
  return { teams: teamsOf(state), matches, stages, count, played, champion, next: matches[played]?.id }
}

export const pathOf = (matches, team) => matches.filter(match => match.teams.includes(team))
export function statusOf({ matches, stages, champion }, team) {
  if (champion === team) return 'Чемпион'
  if (matches.some(match => match.teams.includes(team) && match.winner === undefined)) return 'В игре'
  const last = matches.at(-1)
  if (last.stage === 'final' && last.winner !== undefined && last.teams.includes(team)) return 'Финалист'
  if (matches.some(match => match.stage === 'third' && match.teams[match.winner] === team)) return '3-е место'
  if (stages.length === 1 && stages[0].kind === 'tables') return stages[0].groups[0].rows.findIndex(row => row.id === team) + 1 + '-е место'
  // A team without a match may still wait for the end of a stage.
  const [first] = stages
  if (first.kind === 'tables') {
    const group = first.groups.find(item => item.ids.includes(team))
    if (!group.done || group.rows.findIndex(row => row.id === team) < group.advance && !pathOf(matches, team).some(match => match.stage !== 'table')) return 'В игре'
  }
  if (first.kind === 'swiss' && !first.out.some(row => row.id === team) && !pathOf(matches, team).some(match => match.stage !== 'swiss')) return 'В игре'
  return 'Вылет'
}
const day = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short' })
const longDay = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long' })
export const when = (match, long) => (long ? longDay : day).format(new Date(match.date)).replace('.', '') + ', ' + localClock(new Date(match.date))
