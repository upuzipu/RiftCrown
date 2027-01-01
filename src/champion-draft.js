// Rules of the champion draft. The server and the draft in one browser run the same code.
// `toss` is null until the coin gives the blue side of the first map to a team.
// A team is 0 or 1, in the order of `teams`. `blue` is the team on the blue side, `first` is the team that picks first.
export const modes = { classic: 'Обычный', fearless: 'Fearless', ironman: 'Ironman' }
export const order = ['ban:010101', 'pick:011001', 'ban:1010', 'pick:1001']
  .flatMap((phase) => {
    const [kind, turns] = phase.split(':')
    return [...turns].map((turn) => ({ kind, side: Number(turn) }))
  })
const lineup = () => [0, 1, 2, 3, 4]
// Both teams are ready: everybody sees the same countdown, then the first turn begins.
export const countdown = 5000

export function check(condition, message, status = 400) {
  if (!condition) throw Object.assign(new Error(message), { status })
}
const isTeam = (value) => value === 0 || value === 1

// How many champions a series can take out of the pool.
export const minimumPool = (mode, bestOf) => 20 + { classic: 0, fearless: 10, ironman: 20 }[mode] * (bestOf - 1)

// Fields of the current map. `lanes[team][player]` is the number of the pick that the player gets.
// `plan` keeps the lanes that a team sets before both teams confirm them.
const fresh = () => ({
  ready: [false, false], hover: null, request: null, lanes: [lineup(), lineup()], plan: null, confirmed: [false, false],
})

export function createRoom(input) {
  const { tournament, match, teams, bestOf, mode, seconds, timeout, blue = 0, first = blue, pool, players = null } = input
  check([tournament, match, ...(Array.isArray(teams) ? teams : [])].every(
    (part) => typeof part === 'string' && part.trim() && part.length <= 80,
  ) && teams?.length === 2 && Array.isArray(teams), 'Укажите турнир, матч и две команды.')
  check(teams[0].trim() !== teams[1].trim(), 'Названия команд должны различаться.')
  check([1, 3, 5].includes(bestOf) && Object.hasOwn(modes, mode), 'Выберите режим и формат серии.')
  check(isTeam(blue) && isTeam(first) && Number.isInteger(seconds) && seconds >= 10 && seconds <= 120 &&
    ['pause', 'auto'].includes(timeout), 'Проверьте стороны, таймер и действие по таймеру.')
  check(Array.isArray(pool) && pool.length <= 250 && pool.every(
    (name) => typeof name === 'string' && name.trim() && name.length <= 50,
  ), 'Проверьте список чемпионов.')
  check(players === null || Array.isArray(players) && players.length === 2 && players.every((team) => Array.isArray(team) &&
    team.length === 5 && team.every((name) => typeof name === 'string' && name.trim() && name.length <= 40)), 'Проверьте составы команд.')
  const champions = [...new Map(pool.map((name) => [name.trim().normalize().toLowerCase(), name.trim()])).values()]
  const minimum = minimumPool(mode, bestOf)
  check(champions.length >= minimum, 'Нужно минимум ' + minimum + ' разных чемпионов.')
  return {
    tournament: tournament.trim(), match: match.trim(), teams: teams.map((name) => name.trim()), players,
    bestOf, mode, seconds, timeout, pool: champions, toss: null, blue, first, revision: 0,
    phase: 'waiting', score: [0, 0], games: [], moves: [], events: [], deadline: null, remaining: null, ...fresh(),
  }
}
// Rooms saved before swaps, lanes and the coin existed lack these fields.
export function upgrade(state) {
  const room = { ...fresh(), players: null, first: state.blue, toss: state.phase === 'waiting' ? null : state.blue, ...state }
  if (room.request?.kind === 'swap') room.request = null
  return room
}

const teamStep = ({ kind, side }, first) => ({ kind, team: side === 0 ? first : 1 - first })
export function turn(state) {
  const step = order[state.moves.length]
  return step && teamStep(step, state.first)
}

export function available(state) {
  const used = new Set(state.moves.map((move) => move.champion))
  if (state.mode !== 'classic') {
    for (const game of state.games)
      for (const move of game.moves)
        if (move.kind === 'pick' || state.mode === 'ironman') used.add(move.champion)
  }
  return state.pool.filter((name) => !used.has(name))
}
export const allPicked = state => state.moves.length === order.length && state.moves.every(move => move.kind !== 'pick' || move.champion)

// Picks of a team in the order they were made.
export const picksOf = (moves, team) => moves.filter((move) => move.kind === 'pick' && move.team === team)

function event(state, type, data, now) {
  state.events.push({ sequence: state.events.length + 1, type, map: state.games.length + 1, at: now, ...data })
}

function begin(state, now) {
  Object.assign(state, fresh(), { phase: 'draft', remaining: null, deadline: now + state.seconds * 1000 })
  event(state, 'start', { blue: state.blue, first: state.first }, now)
}

// The phase between maps, or before the first one.
export const idlePhase = (state) => state.games.length ? 'break' : 'waiting'

function lock(state, champion, now, automatic = false) {
  const move = { ...turn(state), champion }
  state.moves.push(move)
  event(state, 'lock', { ...move, automatic }, now)
  state.hover = null
  // The champion somebody asked for is gone.
  if (champion && state.request?.champion === champion) state.request = null
  const next = turn(state)
  state.phase = next ? 'draft' : 'roles'
  state.deadline = next ? now + state.seconds * 1000 : null
  if (!next) state.plan = state.lanes.map((team) => [...team])
}

export function expire(state, now) {
  if (!['countdown', 'draft'].includes(state.phase) || now < state.deadline) return false
  if (state.phase === 'countdown') {
    begin(state, state.deadline)
    if (!expire(state, now)) state.revision++
    return true
  }
  if (state.timeout === 'auto') {
    while (state.phase === 'draft' && now >= state.deadline) {
      lock(state, null, state.deadline, true)
    }
  }
  else {
    state.phase = 'paused'
    state.remaining = state.seconds * 1000
    state.deadline = null
    event(state, 'timeout', {}, now)
  }
  state.revision++
  return true
}

function settle(state, now) {
  if (!state.confirmed.every(Boolean)) return
  Object.assign(state, { lanes: state.plan, plan: null, phase: 'playing' })
  event(state, 'roles', {}, now)
}

const exchange = (list, a, b) => { [list[a], list[b]] = [list[b], list[a]] }
const isPlayer = (value) => Number.isInteger(value) && value >= 0 && value < 5

function ask(state, team, { kind, move, champion }, now) {
  check(kind === 'repick' && ['draft', 'paused', 'roles'].includes(state.phase), 'Сейчас предложить замену нельзя.', 409)
  check(!state.request, 'Сначала дождитесь ответа на прошлое предложение.', 409)
  const target = Number.isInteger(move) && state.moves[move]
  check(target && target.team === team, 'Заменить можно только свой пик или бан.', 403)
  check(available(state).includes(champion), 'Чемпион недоступен.', 409)
  state.request = { kind, team, move, type: target.kind, from: target.champion, champion }
  event(state, 'request', { ...state.request }, now)
}

function answer(state, accept, now) {
  const request = state.request
  if (accept) {
    check(available(state).includes(request.champion), 'Чемпион уже недоступен.', 409)
    state.moves[request.move].champion = request.champion
    if (state.hover === request.champion) state.hover = null
    if (state.phase === 'roles') state.confirmed = [false, false]
  }
  state.request = null
  event(state, accept ? 'accept' : 'decline', request, now)
}

// `role` is judge, team0, team1 or viewer.
export function act(state, role, input, now) {
  const { action, revision, champion = null, winner, blue, first = blue } = input
  check(role !== 'viewer', 'У зрителя нет прав на изменение.', 403)
  const team = { team0: 0, team1: 1 }[role]
  // A hover is only a hint, so it never collides with a decision of someone else.
  if (action === 'hover') {
    check(state.phase === 'draft' && team === turn(state).team, 'Сейчас ход другой команды.', 409)
    check(champion === null || available(state).includes(champion), 'Чемпион недоступен.', 409)
    state.hover = champion
    return
  }
  // Both captains often press these two at the same moment, and neither depends on the other.
  check(['ready', 'confirm'].includes(action) || revision === state.revision, 'Состояние изменилось. Повторите действие.', 409)
  if (action === 'lock') {
    check(state.phase === 'draft', 'Драфт сейчас недоступен.', 409)
    check(team === turn(state).team, 'Сейчас ход другой команды.', 403)
    // A ban may be left empty, a pick may not.
    check(champion === null && turn(state).kind === 'ban' || available(state).includes(champion), 'Чемпион недоступен.', 409)
    lock(state, champion, now)
  } else if (action === 'answer' && state.request) {
    check(role === 'judge' || team !== state.request.team, 'Ответить должен соперник.', 403)
    answer(state, input.accept === true, now)
  } else if (['ready', 'request', 'withdraw', 'lanes', 'confirm'].includes(action) && team !== undefined) {
    if (action === 'ready') {
      check(['waiting', 'break', 'countdown'].includes(state.phase), 'Драфт уже идёт.', 409)
      check(state.toss !== null, 'Сначала подбросьте монету.', 409)
      state.ready[team] = !state.ready[team]
      const all = state.ready.every(Boolean)
      Object.assign(state, { phase: all ? 'countdown' : idlePhase(state), deadline: all ? now + countdown : null })
    } else if (action === 'request') ask(state, team, input, now)
    else if (action === 'withdraw') {
      check(state.request?.team === team, 'Предложения уже нет.', 409)
      event(state, 'withdraw', state.request, now)
      state.request = null
    } else {
      check(state.phase === 'roles', 'Роли сейчас не расставляются.', 409)
      check(allPicked(state), 'Сначала заполните пропущенные пики через репик.', 409)
      check(!state.request, 'Дождитесь ответа на репик.', 409)
      if (action === 'lanes') {
        check(!state.confirmed[team], 'Сначала отмените подтверждение ролей.', 409)
        check(isPlayer(input.a) && isPlayer(input.b), 'Выберите двух игроков.')
        exchange(state.plan[team], input.a, input.b)
      } else {
        state.confirmed[team] = !state.confirmed[team]
        settle(state, now)
      }
    }
  } else {
    check(role === 'judge', 'Действие доступно судье.', 403)
    judge(state, { ...input, winner, blue, first }, now)
  }
}

function judge(state, { action, winner, blue, first, ...input }, now) {
  const idle = ['waiting', 'break'].includes(state.phase)
  if (action === 'configure' && state.phase === 'waiting') {
    const settings = createRoom({ ...state, seconds: input.seconds, timeout: input.timeout, pool: input.pool })
    Object.assign(state, { seconds: settings.seconds, timeout: settings.timeout, pool: settings.pool })
    event(state, 'configure', {}, now)
  } else if (action === 'toss' && state.phase === 'waiting') {
    check(state.toss === null, 'Монету уже подбросили.', 409)
    state.toss = crypto.getRandomValues(new Uint8Array(1))[0] & 1
    Object.assign(state, { blue: state.toss, first: state.toss })
    event(state, 'toss', { blue: state.toss }, now)
  } else if (action === 'sides' && idle) {
    check(state.toss !== null, 'Сначала подбросьте монету.', 409)
    check(isTeam(blue) && isTeam(first), 'Выберите синюю сторону и первый пик.')
    check(state.phase === 'break' || blue === state.toss, 'Стороны первой карты определила монета.', 409)
    Object.assign(state, { blue, first })
    // Both captains have to see the new sides before they are ready.
    state.ready = [false, false]
  } else if (action === 'pause' && state.phase === 'draft') {
    state.remaining = state.deadline - now
    state.deadline = null
    state.phase = 'paused'
    event(state, 'pause', {}, now)
  } else if (action === 'resume' && state.phase === 'paused') {
    state.deadline = now + state.remaining
    state.remaining = null
    state.phase = 'draft'
    event(state, 'resume', {}, now)
  } else if (action === 'undo' && ['paused', 'roles', 'playing'].includes(state.phase) && state.moves.length) {
    event(state, 'undo', { removed: state.moves.pop() }, now)
    Object.assign(state, {
      phase: 'paused', remaining: state.seconds * 1000, deadline: null, hover: null, request: null, plan: null, confirmed: [false, false],
    })
  } else if (action === 'reveal' && state.phase === 'roles') {
    check(allPicked(state) && !state.request, 'Сначала завершите пики и репики.', 409)
    state.confirmed = [true, true]
    settle(state, now)
  } else if (action === 'result' && state.phase === 'playing') {
    check(isTeam(winner), 'Выберите победителя карты.')
    const game = { blue: state.blue, first: state.first, winner, moves: state.moves, lanes: state.lanes }
    if (input.stats !== undefined) {
      const { seconds, kills, gold, damage } = input.stats ?? {}
      check(Number.isSafeInteger(seconds) && seconds > 0 && seconds <= 86400 &&
        [kills, gold, damage].every(pair => Array.isArray(pair) && pair.length === 2 &&
          pair.every(value => Number.isSafeInteger(value) && value >= 0)),
      'Укажите длительность карты в секундах и целые значения убийств, золота и урона обеих команд.')
      game.stats = { seconds, kills, gold, damage }
    }
    event(state, 'result', { winner }, now)
    state.games.push(game)
    state.moves = []
    state.score[winner]++
    const over = state.score[winner] > state.bestOf / 2
    // Teams change sides after every map. The judge can still set them by hand.
    Object.assign(state, fresh(), { phase: over ? 'ended' : 'break' }, over ? {} : { blue: 1 - state.blue, first: 1 - state.blue })
  } else check(false, 'Действие недоступно в текущей фазе.', 409)
}

// What everybody may see. Without a role this is the public feed.
export function view(state, now, role) {
  const shown = { ...state }
  delete shown.pool
  delete shown.plan
  const [blue, red] = [state.blue, 1 - state.blue]
  // A team sees its own lanes at once, the rival's lanes only after both teams confirm.
  const own = { judge: [0, 1], team0: [0], team1: [1] }[role] ?? []
  return {
    ...shown, stage: state.match, blueSide: blue, blue: state.teams[blue], red: state.teams[red],
    blueScore: state.score[blue], redScore: state.score[red],
    lanes: state.lanes.map((team, index) => state.plan && own.includes(index) ? state.plan[index] : team),
    map: state.games.length + (['break', 'ended'].includes(state.phase) ? 0 : 1),
    order: order.map((step) => teamStep(step, state.first)),
    turn: ['draft', 'paused'].includes(state.phase) ? turn(state) : null, serverTime: now,
    ...(role ? { role, pool: state.pool, available: available(state) } : {}),
  }
}
