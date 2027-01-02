import { champions } from './matches.js'

// The demo and live rosters play by the same rules.
export const roles = ['Верх', 'Лес', 'Центр', 'Низ', 'Поддержка']
export const rounds = 4
export const turnTime = 30000
// The deck is shuffled at the start of every round. This time is not taken from the captain.
export const shuffleTime = 4600
// Before the first round the packs are torn open and the deck is built.
export const openTime = 4300
const handSize = 5
const botDelay = 2900

export function random(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0
    let mixed = Math.imul(seed ^ seed >>> 15, 1 | seed)
    mixed = mixed + Math.imul(mixed ^ mixed >>> 7, 61 | mixed) ^ mixed
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296
  }
}
export function shuffle(list, next) {
  const result = [...list]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export const pools = [
  ['Орн', 'Камилла', 'Гарен', 'Дариус', 'Джакс', 'Фиора', 'Гнар', 'Сион'],
  ['Ли Син', 'Вай', 'Вьего', 'Диана', 'Элиза', 'Нидали', 'Экко', 'Грейвз'],
  ['Ари', 'Орианна', 'Виктор', 'Азир', 'Акали', 'Леблан', 'Сильас', 'Люкс'],
  ['Джинкс', 'Кейтлин', 'Эзреаль', 'Кай’Са', 'Эш', 'Джин', 'Люциан', 'Тристана'],
  ['Треш', 'Лулу', 'Леона', 'Наутилус', 'Пайк', 'Ракан', 'Моргана', 'Нами'],
]
export const champion = name => ({ name, id: champions[name] })

export const colors = ['#ff8a65', '#83d7cf', '#f0eee9', '#c49b86', '#ffbe98', '#f55d80', '#999afb']
export const captains = ['Вега', 'Орион', 'Гром', 'Полночь', 'Горн', 'Волна', 'Плющ', 'Риф'].map((name, id) => ({ id, name, role: id % roles.length, color: colors[id % colors.length],
    // No two captains share a portrait.
    champion: champion(pools[id % roles.length][(Math.floor(id / roles.length) + 2) % 8]) }))

// The first rank is the highest. `count` is how many players of the demo have it. The colours are calm: next to each other they don't shout.
// `rarity` sets how much is going on on the card.
export const ranks = [
  { id: 'challenger', name: 'Претендент', short: 'C', rarity: 'forbidden', color: '#ead7a4', count: 2 },
  { id: 'grandmaster', name: 'Грандмастер', short: 'GM', rarity: 'legendary', color: '#ab4249', count: 2 },
  { id: 'master', name: 'Мастер', short: 'M', rarity: 'epic', color: '#947db4', count: 2 },
  { id: 'diamond', name: 'Алмаз', short: 'D', rarity: 'rare', color: '#7c93c0', count: 4 },
  { id: 'emerald', name: 'Изумруд', short: 'E', rarity: 'uncommon', color: '#62a182', count: 4 },
  { id: 'platinum', name: 'Платина', short: 'P', rarity: 'uncommon', color: '#69a9ac', count: 5 },
  { id: 'gold', name: 'Золото', short: 'G', rarity: 'uncommon', color: '#c6a560', count: 4 },
  { id: 'silver', name: 'Серебро', short: 'S', rarity: 'common', color: '#cbd5df', count: 4 },
  { id: 'bronze', name: 'Бронза', short: 'B', rarity: 'common', color: '#bd7046', count: 3 },
  { id: 'iron', name: 'Железо', short: 'I', rarity: 'common', color: '#777b83', count: 2 },
]
const divisions = ['I', 'II', 'III', 'IV']
// Every role has exactly as many players as there are teams without it, so a captain never runs out of choice.
export const players = (() => {
  // This number deals a grandmaster and a challenger to the first captain.
  const next = random(84)
  const names = shuffle(['Тихий', 'Быстрый', 'Ночной', 'Старый', 'Рыжий', 'Седой', 'Хитрый', 'Лунный', 'Дикий', 'Гордый', 'Злой', 'Медный', 'Сонный',
    'Вольный', 'Острый', 'Белый'].flatMap(first => ['Лис', 'Волк', 'Ворон', 'Кот', 'Енот', 'Барсук', 'Филин', 'Лось'].map(last => first + ' ' + last)), next)
  const tiers = shuffle(ranks.flatMap((rank, index) => Array(rank.count).fill(index)), next)
  // Players of one role have different favourite champions.
  const favourites = pools.map(pool => shuffle(pool, next))
  return roles.flatMap((_, role) => captains.filter(item => item.role !== role).map(() => role)).map((role, id) => {
    const tier = tiers[id]
    // The three highest ranks have no divisions.
    const division = tier > 2 ? Math.floor(next() * divisions.length) : 0
    const favourite = favourites[role].pop()
    return {
      id, role, name: names[id], riotId: names[id] + '#DEMO', tier: ranks[tier],
      rank: ranks[tier].name + (tier > 2 ? ' ' + divisions[division] : ''), color: ranks[tier].color,
      // The usual short form of a rank, such as M or D2.
      short: ranks[tier].short + (tier > 2 ? division + 1 : ''), strength: tier * divisions.length + division,
      champions: [favourite, ...shuffle(pools[role].filter(item => item !== favourite), next).slice(0, 2)].map(champion),
    }
  })
})()

// The averages of the season and the accounts that the player has linked to the tournament. A stronger player has a better KDA.
const account = riotId => ({ riotId, url: 'https://op.gg/lol/summoners/ru/' + encodeURIComponent(riotId.replace('#', '-')) })
export function details(player) {
  if (player.registered) return { accounts: [account(player.riotId)] }
  const next = random(9000 + player.id)
  const support = player.role === 4
  const kills = (support ? 1.4 : 5.2) + next() * 3
  const deaths = 3.4 + player.strength / 9 + next()
  const assists = (support ? 9.5 : 5) + next() * 4
  return {
    games: 60 + Math.floor(next() * 240), wins: Math.round(57 - player.strength / 2.5 + next() * 4),
    kills, deaths, assists, kda: (kills + assists) / deaths,
    accounts: [player.riotId, ...player.id % 3 ? [] : [player.name + ' 2#DEMO']].map(account),
  }
}

export function draftRules(captains, players) {
  const total = captains.length * rounds
  // A snake: every second round goes backwards.
  function captainAt(turn) {
    if (turn >= total) return undefined
    const place = turn % captains.length
    return captains[Math.floor(turn / captains.length) % 2 ? captains.length - 1 - place : place]
  }

  // `ends` is the deadline of a running turn, `left` keeps the rest of it on pause. `bots` choose for the
  // captains that this browser tab does not play. `ready` keeps the captains who agreed to start.
  const initialState = (seed = 1) => ({ seed, ready: [], picks: [], redealt: false, ends: null, left: turnTime, bots: true })

  function team(picks, captain) {
    const lineup = roles.map(() => null)
    picks.forEach((id, turn) => { if (captainAt(turn) === captain) lineup[players[id].role] = players[id] })
    return lineup
  }
  const takenBy = (picks, id) => captainAt(picks.includes(id) ? picks.indexOf(id) : total)
  const missing = (picks, captain) => team(picks, captain).flatMap((player, role) => player || role === captain.role ? [] : [role])

  function deal(state, pool, salt) {
    const cards = shuffle(pool, random(Math.imul(state.seed, 7919) + state.picks.length * 2 + salt))
    // One card for every missing role comes first, chance adds the rest.
    const first = cards.filter((card, index) => cards.findIndex(item => item.role === card.role) === index)
    return shuffle([...first, ...cards.filter(card => !first.includes(card))].slice(0, handSize), random(state.seed + state.picks.length))
  }
  // The hand follows from the state, so every viewer sees the same cards after a reload too.
  function hand(state) {
    const captain = captainAt(state.picks.length)
    if (!captain) return []
    const wanted = missing(state.picks, captain)
    const taken = new Set(state.picks)
    const pool = players.filter(player => wanted.includes(player.role) && !taken.has(player.id))
    const cards = deal(state, pool, 0)
    if (!state.redealt) return cards
    const fresh = pool.filter(player => !cards.includes(player))
    return deal(state, fresh, 1)
  }
  const canRedeal = state => !state.redealt && hand({ ...state, redealt: true }).length > 0
  const running = state => state.ends !== null
  const finished = state => state.picks.length >= total
  const timeLeft = (state, now) => running(state) ? Math.max(0, Math.min(turnTime, state.ends - now)) : state.left

  const opensRound = turn => turn % captains.length === 0
  const pauseBefore = turn => opensRound(turn) ? turn ? shuffleTime : openTime : 0
  const shuffling = (state, now) => running(state) && state.ends - now > turnTime

  const mayAct = (state, viewer, turn) => running(state) && state.picks.length === turn && captainAt(turn)?.id === viewer
  function take(state, player, now) {
    const next = { ...state, picks: [...state.picks, player.id], redealt: false, left: turnTime }
    return { ...next, ends: finished(next) || !running(state) ? null : now + turnTime + pauseBefore(next.picks.length) }
  }
  // `turn` is the turn the captain saw: a late answer from another tab changes nothing.
  function pick(state, viewer, turn, id, now) {
    const player = mayAct(state, viewer, turn) && !shuffling(state, now) && timeLeft(state, now) > 0 && hand(state).find(item => item.id === id)
    return player ? take(state, player, now) : state
  }
  const redeal = (state, viewer, turn) => mayAct(state, viewer, turn) && canRedeal(state) ? { ...state, redealt: true } : state
  // The draft waits for every captain. Later a pause needs no new agreement.
  const allReady = state => state.picks.length > 0 || state.ready.length === captains.length
  const setReady = (state, viewer, on) => running(state) || state.picks.length || !captains[viewer] || state.ready.includes(viewer) === on ? state
    : { ...state, ready: on ? [...state.ready, viewer] : state.ready.filter(id => id !== viewer) }
  // The demo agrees for the rivals one by one.
  function readyNext(state, viewer) {
    const rival = state.bots && captains.find(item => item.id !== viewer && !state.ready.includes(item.id))
    return rival ? setReady(state, rival.id, true) : state
  }
  // Without the demo every rival agrees in their own tab.
  const setBots = (state, viewer, bots) => ({ ...state, bots, ready: bots || state.picks.length ? state.ready : state.ready.filter(id => id === viewer) })
  const start = (state, now) => running(state) || finished(state) || !allReady(state) ? state
    : { ...state, ends: now + state.left + (state.left === turnTime ? pauseBefore(state.picks.length) : 0) }
  const pause = (state, now) => running(state) ? { ...state, ends: null, left: timeLeft(state, now) } : state

  const strongest = state => hand(state).reduce((best, item) => item.strength < best.strength ? item : best)
  // The strongest card goes to a captain who is out of time, and to the ones played by the demo.
  function step(state, viewer, now) {
    if (!running(state)) return state
    const left = timeLeft(state, now)
    const bot = state.bots && captainAt(state.picks.length).id !== viewer && left <= turnTime - botDelay
    return bot || !left ? take(state, strongest(state), now) : state
  }
  // Plays the turns before the next one of this captain, or all of them for a spectator.
  function skipTo(state, viewer, now) {
    let next = state
    while (!finished(next) && captainAt(next.picks.length).id !== viewer) next = take(next, strongest(next), now)
    return next
  }

  // Unknown or damaged browser data falls back to a new draft.
  function restore(value) {
    const state = initialState()
    if (!value || !Number.isInteger(value.seed) || !Array.isArray(value.picks) || value.picks.length > total) return state
    const taken = new Set()
    for (const [turn, id] of value.picks.entries()) {
      if (!players[id] || taken.has(id) || !missing(value.picks.slice(0, turn), captainAt(turn)).includes(players[id].role)) return state
      taken.add(id)
    }
    const over = finished(value)
    return {
      seed: value.seed, picks: value.picks,
      ready: Array.isArray(value.ready) ? captains.map(item => item.id).filter(id => value.ready.includes(id)) : [], redealt: value.redealt === true && !over, bots: value.bots !== false,
      ends: Number.isFinite(value.ends) && !over ? value.ends : null,
      left: Number.isFinite(value.left) ? Math.max(0, Math.min(turnTime, value.left)) : turnTime,
    }
  }


  return { captains, players, total, captainAt, initialState, team, takenBy, hand, canRedeal, running, finished, timeLeft, shuffling, pick, redeal, allReady, setReady, readyNext, setBots, start, pause, step, skipTo, restore }
}

export const demoDraft = draftRules(captains, players)
export const { captainAt, initialState, team, takenBy, hand, canRedeal, running, finished, timeLeft, shuffling, pick, redeal, allReady, setReady, readyNext, setBots, start, pause, step, skipTo, restore } = demoDraft
