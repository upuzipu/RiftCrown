import { check } from '../src/champion-draft.js'
import { roles } from '../src/player-draft.js'
import { chatRoom, createScrims, hours, initialState, nowSlot, tournamentStart } from '../src/scrims.js'

const emblems = ['Wind', 'PawPrint', 'Hammer', 'RadioTower', 'Flower2', 'Waves', 'Star', 'Zap']
const includesTeam = (item, id) => item.from === id || item.to === id
const sameSlots = (a, b) => Array.isArray(b) && a.length === b.length && a.every((value, i) => value === b[i])

function teamsFromPicks(rules, state) {
  return rules.captains.map(captain => ({
    id: 'team-' + captain.id, name: 'Команда ' + captain.riotId, color: captain.color,
    emblem: emblems[captain.id % emblems.length],
    players: [captain, ...rules.team(state.picks, captain).filter(Boolean)].map((p, index) => ({
      id: (index ? 'p' : 'c') + p.id, role: roles[p.role], riotId: p.riotId, rank: p.rank,
      champions: p.champions.map(champion => [champion.name]),
    })),
  }))
}

function change(rules, state, viewer, input, now, at) {
  check(input.viewer === viewer, 'Состав изменился. Обновите страницу.', 409)
  const { action, slots, id } = input
  if (action === 'hours') {
    const valid = slot => typeof slot === 'string' && /^\d{4}-\d\d-\d\dT\d\d$/.test(slot) &&
      slot > now && slot < tournamentStart && hours.includes(Number(slot.slice(11))) &&
      Number.isFinite(Date.parse(slot + ':00:00+03:00')) && nowSlot(Date.parse(slot + ':00:00+03:00')) === slot
    check(Array.isArray(input.add) && Array.isArray(input.remove) &&
      [...input.add, ...input.remove].every(valid),
    'Выберите будущие часы до начала турнира.')
    const locked = state.bookings.filter(item => includesTeam(item, rules.home.id)).flatMap(item => item.slots)
    check(!input.remove.some(slot => locked.includes(slot)), 'На это время уже назначен скрим.', 409)
    let next = rules.toggleHours(state, viewer, input.remove, false, now)
    next = rules.toggleHours(next, viewer, input.add, true, now)
    const common = new Set(rules.commonHours(next, now))
    return { ...next, lots: next.lots.filter(lot => lot.team !== rules.home.id || lot.slots.every(slot => common.has(slot))) }
  }
  if (action === 'message') {
    check(typeof input.text === 'string', 'Введите сообщение.')
    const next = rules.sendMessage(state, viewer, input.room, input.text, now, at)
    check(next !== state, 'Не удалось отправить сообщение. Проверьте текст и статус скрима.', 409)
    return next
  }
  check(viewer === rules.captain, 'Действие доступно капитану.', 403)
  if (action === 'lot') {
    check(rules.lots(state, now).some(lot => lot.posted === !input.on && sameSlots(lot.slots, slots)) &&
      typeof input.on === 'boolean', 'Общее время изменилось. Проверьте календарь.', 409)
    return rules.postLot(state, viewer, slots, input.on, now)
  }
  if (action === 'accept') {
    const result = rules.accept(state, viewer, id, now, at)
    check(!result.error, result.error, 409)
    const booking = result.state.bookings.at(-1)
    check(sameSlots(booking.slots, slots), 'Общее время изменилось. Проверьте оффер.', 409)
    return result.state
  }
  if (action === 'cancel') {
    const booking = state.bookings.find(item => item.id === id)
    check(booking && booking.acceptedAt === input.acceptedAt && rules.canCancel(viewer, booking, now),
      'Скрим уже начался или бронь изменилась.', 409)
    return rules.cancel(state, viewer, id, now, at)
  }
  check(false, 'Неизвестное действие.')
}

// Called inside the same write transaction as the draft. A second accept always sees the first booking.
export function scrimView(db, slug, draft, picks, viewer, owner, input, at) {
  const teams = viewer ? teamsFromPicks(draft, picks) : []
  const home = teams.find(team => team.players.some(player => player.id === viewer))
  if (!home) {
    check(!input, 'Вы пока не в команде.', 403)
    return { live: true, viewer: null, signedIn: !!owner }
  }
  const rules = createScrims(teams, home, true)
  const now = nowSlot(at)
  const row = db.prepare('SELECT state FROM team_scrims WHERE tournament=?').get(slug)
  let state = row ? JSON.parse(row.state) : initialState()
  if (input) {
    state = change(rules, state, viewer, input, now, at)
    db.prepare('INSERT OR REPLACE INTO team_scrims VALUES(?,?)').run(slug, JSON.stringify(state))
  }
  const rooms = new Set(rules.bookings(state, now).filter(item => includesTeam(item, home.id)).map(chatRoom))
  return { live: true, viewer, owner, now, teams, state: {
    hours: Object.fromEntries(home.players.map(p => [p.id, rules.memberHours(state, p.id, now)])),
    lots: state.lots.filter(lot => lot.slots[0] > now),
    bookings: state.bookings.filter(item => item.slots.at(-1) >= now || includesTeam(item, home.id)),
    notes: state.notes.filter(item => item.teams.includes(home.id) && (!item.captain || rules.captain === viewer)),
    chats: Object.fromEntries(Object.entries(state.chats).filter(([room]) => rooms.has(room))),
  } }
}
