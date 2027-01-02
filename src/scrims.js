import { localClock, localDate, moment } from './local-time.js'

// Demo scrims. Teams, players and opponents' hours are fictional until the
// player draft exists. Slots are Moscow hours, 'YYYY-MM-DDTHH', so they sort as text.
export const tournamentStart = '2027-03-13'
export const hours = Array.from({ length: 14 }, (_, i) => i + 10)
export const bookingLimit = 3

const player = (role, riotId, rank, ...champions) => ({ role, riotId, rank, champions })

export const teams = [
  { id: 'north', name: 'Северный ветер', emblem: 'Wind', color: '#83d7cf', players: [
    player('Верх', 'Вега#RU1', 'Изумруд II', ['Орн', 41], ['Камилла', 33], ['Гнар', 18]),
    player('Лес', 'Тихий Лес#RU1', 'Алмаз IV', ['Вай', 52], ['Седжуани', 27], ['Ли Син', 24]),
    player('Центр', 'Орион#MID', 'Алмаз II', ['Ари', 61], ['Орианна', 38], ['Сильас', 22]),
    player('Низ', 'Полдень#ADC', 'Изумруд I', ['Джинкс', 47], ['Кай’Са', 35], ['Эзреаль', 29]),
    player('Поддержка', 'Маяк#SUP', 'Платина I', ['Треш', 44], ['Наутилус', 31], ['Лулу', 16]),
  ], free: {} },
  { id: 'foxes', name: 'Ночные лисы', emblem: 'PawPrint', color: '#ffbe98', players: [
    player('Верх', 'Рыжий#FOX', 'Алмаз III', ['Джакс', 58], ['Фиора', 26], ['К’Санте', 21]),
    player('Лес', 'Нора#FOX', 'Изумруд I', ['Нидали', 37], ['Элиза', 30], ['Гвен', 12]),
    player('Центр', 'Полночь#FOX', 'Мастер', ['Азир', 72], ['Ари', 40], ['Виктор', 25]),
    player('Низ', 'След#FOX', 'Алмаз IV', ['Эш', 33], ['Джин', 28], ['Варус', 20]),
    player('Поддержка', 'Хвост#FOX', 'Изумруд III', ['Ракан', 49], ['Рэлл', 23], ['Браум', 14]),
  ], free: { 1: [19, 20, 21], 5: [20, 21, 22], 6: [17] } },
  { id: 'anvil', name: 'Наковальня', emblem: 'Hammer', color: '#c49b86', players: [
    player('Верх', 'Горн#OVK', 'Платина I', ['Орн', 80], ['Сион', 34], ['Мальфит', 19]),
    player('Лес', 'Искра#OVK', 'Изумруд IV', ['Зак', 42], ['Амуму', 29], ['Вай', 17]),
    player('Центр', 'Клещи#OVK', 'Изумруд II', ['Галио', 39], ['Орианна', 28], ['Анивия', 26]),
    player('Низ', 'Молот#OVK', 'Изумруд III', ['Дрейвен', 45], ['Тристана', 32], ['Сивир', 15]),
    player('Поддержка', 'Щит#OVK', null, ['Леона', 21], ['Браум', 13], ['Алистар', 9]),
  ], free: { 2: [19, 20], 4: [18, 19, 20], 0: [15, 16, 17] } },
  { id: 'signal', name: 'Чистый сигнал', emblem: 'RadioTower', color: '#999afb', players: [
    player('Верх', 'Волна#SIG', 'Алмаз I', ['Гнар', 36], ['Рамбл', 31], ['Кеннен', 27]),
    player('Лес', 'Частота#SIG', 'Алмаз II', ['Ли Син', 63], ['Вьего', 34], ['Грейвз', 20]),
    player('Центр', 'Антенна#SIG', 'Алмаз II', ['Сильас', 48], ['Акали', 41], ['Леблан', 23]),
    player('Низ', 'Помеха#SIG', 'Мастер', ['Кай’Са', 66], ['Эзреаль', 51], ['Зери', 18]),
    player('Поддержка', 'Эхо#SIG', 'Алмаз III', ['Лулу', 43], ['Нами', 37], ['Карма', 19]),
  ], free: { 3: [19, 20, 21], 5: [20, 21, 22] } },
  { id: 'thorn', name: 'Шипы', emblem: 'Flower2', color: '#f55d80', players: [
    player('Верх', 'Плющ#THR', 'Изумруд III', ['Иллаой', 38], ['Дариус', 36], ['Гарен', 14]),
    player('Лес', 'Роза#THR', 'Изумруд II', ['Зайра', 44], ['Фиддлстикс', 25], ['Лиллия', 22]),
    player('Центр', 'Терновник#THR', 'Платина II', ['Моргана', 31], ['Вейгар', 30], ['Люкс', 27]),
    player('Низ', 'Колючка#THR', 'Изумруд IV', ['Кейтлин', 50], ['Мисс Фортуна', 29], ['Эш', 24]),
    player('Поддержка', 'Стебель#THR', 'Изумруд I', ['Нами', 35], ['Сона', 26], ['Жанна', 20]),
  ], free: { 2: [19, 20], 5: [19, 20, 21] } },
  { id: 'tide', name: 'Прилив', emblem: 'Waves', color: '#7bc6da', players: [
    player('Верх', 'Риф#SEA', 'Алмаз IV', ['Гангпланк', 77], ['Камилла', 22], ['Орн', 16]),
    player('Лес', 'Шторм#SEA', 'Алмаз III', ['Диана', 45], ['Вьего', 33], ['Экко', 21]),
    player('Центр', 'Отлив#SEA', 'Изумруд I', ['Физз', 54], ['Талия', 28], ['Твистед Фэйт', 17]),
    player('Низ', 'Якорь#SEA', 'Алмаз IV', ['Афелий', 40], ['Джинкс', 37], ['Люциан', 26]),
    player('Поддержка', 'Штиль#SEA', 'Изумруд II', ['Пайк', 48], ['Наутилус', 39], ['Треш', 23]),
  ], free: { 1: [20, 21, 22], 2: [19, 20, 21], 6: [17] } },
].map(team => ({ ...team, players: team.players.map((item, index) => ({ ...item, id: team.id + index })) }))

export const home = teams[0]
const habits = [
  { 1: [19, 20, 21], 2: [19, 20, 21], 3: [18, 19, 20, 21], 4: [18, 19, 20], 5: [19, 20, 21], 6: [15, 16, 17], 0: [15, 16, 17] },
  { 1: [18, 19, 20, 21], 2: [19, 20, 21], 3: [18, 19, 20, 21], 4: [19, 20], 5: [18, 19, 20, 21], 6: [14, 15, 16, 17, 18], 0: [15, 16, 17, 18] },
  { 1: [19, 20, 21, 22], 2: [18, 19, 20, 21], 3: [18, 19, 20, 21], 4: [18, 19, 20], 5: [19, 20, 21, 22], 6: [14, 15, 16, 17], 0: [14, 15, 16, 17] },
  { 1: [18, 19, 20, 21], 2: [19, 20, 21, 22], 3: [19, 20, 21, 22], 4: [19, 20, 21], 5: [18, 19, 20, 21], 6: [15, 16, 17, 18], 0: [15, 16, 17, 18] },
  { 1: [19, 20, 21], 2: [19, 20, 21], 3: [18, 19, 20, 21], 4: [19, 20], 5: [19, 20, 21], 6: [14, 15, 16, 17, 18], 0: [15, 16, 17] },
]
// Demo teams that have already agreed to play each other every week.
const agreed = [
  { from: 'foxes', to: 'signal', day: 5, hours: [20, 21, 22] },
  { from: 'anvil', to: 'thorn', day: 2, hours: [19, 20] },
  { from: 'tide', to: 'foxes', day: 6, hours: [17] },
]

export const nowSlot = (date = Date.now()) => new Date(date + 3 * 3600000).toISOString().slice(0, 13)
export const slot = (day, hour) => day + 'T' + String(hour).padStart(2, '0')
export const addDays = (day, count) => new Date(Date.parse(day) + count * 86400000).toISOString().slice(0, 10)
export const weekday = day => new Date(day).getUTCDay()
const slotTime = item => moment(item.slice(0, 10), item.slice(11) + ':00')
// A slot is shown in the time zone of the visitor, a bare 'YYYY-MM-DD' stays the same day everywhere.
const format = options => {
  const local = new Intl.DateTimeFormat('ru', options)
  const plain = new Intl.DateTimeFormat('ru', { ...options, timeZone: 'UTC' })
  return item => item.length > 10 ? local.format(slotTime(item)) : plain.format(new Date(item))
}
export const longDay = format({ weekday: 'long', day: 'numeric', month: 'long' })
export const shortDay = format({ weekday: 'short', day: 'numeric', month: 'long' })
export const slotClock = item => localClock(slotTime(item))
export const timeRange = slots => slotClock(slots[0]) + '–' + localClock(slotTime(slots.at(-1)).getTime() + 3600000)
// The calendar asks for the day of every hour on each render.
const slotDays = new Map()
export function slotDay(item) {
  if (!slotDays.has(item)) slotDays.set(item, localDate(slotTime(item)))
  return slotDays.get(item)
}
// All playing hours that fall on one day of the visitor.
export const daySlots = day => [-1, 0, 1].flatMap(shift => hours.map(hour => slot(addDays(day, shift), hour))).filter(item => slotDay(item) === day)

function weekly(pattern, now) {
  const result = []
  for (let day = now.slice(0, 10); day < tournamentStart; day = addDays(day, 1))
    for (const hour of pattern[weekday(day)] || []) result.push(slot(day, hour))
  return result.filter(item => item > now)
}

// Bookings keep the accepting team in `from` and the offering team in `to`.
// `lots` are the hours our captain offers to other teams.
export const initialState = () => ({ lots: [], hours: {}, bookings: [], notes: [], chats: {} })

const validSlots = list => Array.isArray(list) && list.every(item => /^\d{4}-\d\d-\d\dT\d\d$/.test(item))
// Unknown or damaged browser data falls back to the example.
export function restore(value) {
  const state = initialState()
  if (!value || typeof value !== 'object') return state
  // Older lots are plain lists of slots or carry a signature.
  if (Array.isArray(value.lots))
    state.lots = value.lots.map(item => Array.isArray(item) ? { slots: item } : item)
      .filter(item => validSlots(item?.slots) && item.slots.length)
      .map(({ slots }) => ({ slots }))
  for (const { id } of home.players) if (validSlots(value.hours?.[id])) state.hours[id] = value.hours[id]
  if (Array.isArray(value.bookings))
    state.bookings = value.bookings.filter(item => item && item.from !== item.to && teamById(item.from) && teamById(item.to) &&
      typeof item.id === 'string' && validSlots(item.slots) && item.slots.length)
      .map(({ sign: _, ...item }) => item)
  if (Array.isArray(value.notes))
    state.notes = value.notes.filter(item => item && Number.isInteger(item.id) && Number.isFinite(item.at) && Array.isArray(item.teams) &&
      typeof item.title === 'string' && typeof item.text === 'string' &&
      // Older notes have a Moscow time inside the text.
      (item.slots ? validSlots(item.slots) && item.slots.length : !item.text.endsWith(' МСК.')))
  for (const [room, messages] of Object.entries(value.chats ?? {})) {
    if (!room.startsWith('scrim:') || !Array.isArray(messages)) continue
    state.chats[room] = messages.slice(-chatLimit).filter(message =>
      viewers.includes(message?.author) && Number.isSafeInteger(message.id) && Number.isSafeInteger(message.at) && Math.abs(message.at) <= 8.64e15 &&
      typeof message.text === 'string' && message.text.trim() && message.text.length <= messageLimit)
  }
  return state
}

// Consecutive hours of one day become one range.
export function ranges(slots) {
  const result = []
  for (const item of [...slots].sort()) {
    const last = result.at(-1)?.at(-1)
    if (last && last.slice(0, 10) === item.slice(0, 10) && Number(last.slice(11)) + 1 === Number(item.slice(11)))
      result.at(-1).push(item)
    else result.push([item])
  }
  return result
}

// Offer IDs can be reused after cancellation. Demo fixtures also repeat every week.
export const chatRoom = item => ['scrim', item.id, item.from, item.to, item.slots[0], item.acceptedAt ?? 0].join(':')
export const messageLimit = 500
const chatLimit = 100

export function createScrims(teams, home, live = false) {
  const captain = home.players[0].id
  const teamById = id => teams.find(team => team.id === id)

  const isCaptain = viewer => teams.some(team => team.players[0].id === viewer)
  const teamOf = viewer => teams.find(team => team.players.some(item => item.id === viewer))
  // The demo can be viewed as our whole roster and as the other captains.
  const viewers = live ? teams.flatMap(team => team.players.map(p => p.id)) : [...home.players, ...teams.slice(1).map(team => team.players[0])].map(item => item.id)

  const memberHours = (state, id, now) =>
    (state.hours[id] ?? (live ? [] : weekly(habits[home.players.findIndex(item => item.id === id)], now))).filter(item => item > now && item < tournamentStart)

  function commonHours(state, now, except) {
    if (live && home.players.length < 5) return []
    const [first, ...rest] = home.players.filter(({ id }) => id !== except).map(({ id }) => memberHours(state, id, now))
    return first.filter(item => rest.every(list => list.includes(item))).sort()
  }

  // A scrim stays visible until its last hour ends. Later it belongs to the match history.
  function bookings(state, now) {
    if (live) return state.bookings.filter(item => item.slots.at(-1) >= now)
    const demo = agreed.flatMap(({ from, to, day, hours: time }) => weekly({ [day]: [time[0]] }, now)
      .map(first => ({ id: to + first, from, to, slots: time.map(hour => slot(first.slice(0, 10), hour)), demo: true })))
    if (now < tournamentStart) demo.push({ id: 'live', from: 'thorn', to: 'tide', slots: [now], demo: true })
    return [...state.bookings.filter(item => item.slots.at(-1) >= now), ...demo]
  }
  const finished = (state, now) =>
    state.bookings.filter(item => item.slots.at(-1) < now && [item.from, item.to].includes(home.id))

  const teamHours = (state, id, now) => id === home.id ? commonHours(state, now) : live ? [] : weekly(teamById(id).free, now)
  const busyHours = (list, id) => new Set(list.filter(item => [item.from, item.to].includes(id)).flatMap(item => item.slots))
  function freeHours(state, id, now) {
    const busy = busyHours(bookings(state, now), id)
    return teamHours(state, id, now).filter(item => !busy.has(item))
  }

  // Every offer on the page asks for it, so the last answer is kept.
  let ready = {}
  function readiness(state, now) {
    if (ready.state !== state || ready.now !== now) ready = {
      state, now, missing: home.players.filter(({ id }) => !memberHours(state, id, now).length), common: commonHours(state, now),
    }
    return ready
  }

  // Offers stay while the whole team is free at that time.
  function postedLots(state, now) {
    const open = freeHours(state, home.id, now)
    return state.lots.filter(({ slots, team }) => (!live || team === home.id) && slots.every(item => open.includes(item)))
  }
  // Times when the whole team can play. The posted ones are already in the scrim list.
  function lots(state, now) {
    const posted = postedLots(state, now)
    const rest = freeHours(state, home.id, now).filter(item => !posted.some(({ slots }) => slots.includes(item)))
    return [...posted.map(({ slots }) => ({ slots, posted: true })), ...ranges(rest).map(slots => ({ slots, posted: false }))]
      .sort((a, b) => a.slots[0].localeCompare(b.slots[0]))
  }
  function postLot(state, viewer, slots, on, now) {
    if (viewer !== captain) return state
    const others = state.lots.filter(item => (live && item.team !== home.id) || !item.slots.some(value => slots.includes(value)))
    const open = freeHours(state, home.id, now)
    if (on && !slots.every(item => open.includes(item))) return state
    return { ...state, lots: on ? [...others, live ? { slots, team: home.id } : { slots }] : others }
  }

  // Own scrims are pinned first, then own and other free offers, then running and booked ones.
  function listing(state, viewer, now) {
    const own = teamOf(viewer).id
    const mine = freeHours(state, own, now)
    const all = bookings(state, now)
    const booked = all.map(item => ({
      ...item, team: item.to, opponent: item.from, status: item.slots[0] <= now ? 'live' : 'busy',
      current: [item.from, item.to].includes(own),
    }))
    const free = teams.flatMap(team => {
      const busy = busyHours(all, team.id)
      // An accepted offer is taken as a whole, also when the scrim is shorter.
      const open = team.id === home.id ? postedLots(state, now)
        : live ? state.lots.filter(item => item.team === team.id && item.slots[0] > now && !item.slots.some(slot => busy.has(slot)))
        : ranges(teamHours(state, team.id, now)).filter(slots => !slots.some(item => busy.has(item))).map(slots => ({ slots }))
      return open.map(({ slots }) => ({
        id: live ? team.id + ":" + slots[0] : team.id + slots[0], team: team.id, slots, status: 'free', own: team.id === own,
        shared: team.id === own ? [] : ranges(slots.filter(item => mine.includes(item))).sort((a, b) => b.length - a.length)[0] || [],
      }))
    })
    const order = item => item.current ? 0 : item.own ? 1 : ['free', 'live', 'busy'].indexOf(item.status) + 2
    return [...booked, ...free].sort((a, b) => order(a) - order(b) || a.slots[0].localeCompare(b.slots[0]))
  }

  function toggleHours(state, id, slots, on, now) {
    const locked = busyHours(state.bookings, home.id)
    const next = new Set(memberHours(state, id, now))
    for (const item of slots) {
      if (item <= now || item >= tournamentStart || locked.has(item)) continue
      if (on) next.add(item)
      else next.delete(item)
    }
    return { ...state, hours: { ...state.hours, [id]: [...next].sort() } }
  }

  function notify(state, notes, at) {
    // Ids grow with time, so a reset example never reuses one that was already read.
    const last = Math.max(state.notes.at(-1)?.id ?? 0, at)
    return { ...state, notes: [...state.notes, ...notes.map((item, index) => ({ ...item, id: last + index + 1, at }))].slice(live ? -600 : -60) }
  }
  // The time is added when a note is shown, because the teams may live in different time zones.
  const notesFor = (state, viewer) => state.notes
    .filter(item => item.teams.includes(teamOf(viewer).id) && (!item.captain || isCaptain(viewer)))
    .map(item => item.slots ? { ...item, text: item.text + ', ' + shortDay(item.slots[0]) + ', ' + timeRange(item.slots) } : item)
  const describe = ({ from, to, slots }) => ({ text: teamById(to).name + ' — ' + teamById(from).name, slots })

  // Why the viewer cannot accept this offer. Empty when they can.
  function refusal(state, viewer, offer, now) {
    const own = teamOf(viewer).id
    if (!isCaptain(viewer)) return 'Принимает капитан'
    if (live && home.players.length < 5) return 'Ждём полный состав'
    if (own === home.id && readiness(state, now).missing.length) return 'Заполните календарь'
    if (!offer.shared?.length) return 'Нет общего времени'
    if (state.bookings.filter(item => item.from === own && item.slots.at(-1) >= now).length >= bookingLimit) return 'Уже три скрима'
    return ''
  }

  function accept(state, viewer, id, now, at = Date.now()) {
    const offer = listing(state, viewer, now).find(item => item.id === id && item.status === 'free' && !item.own)
    if (!offer) return { state, error: 'Этот оффер уже занят.' }
    const error = refusal(state, viewer, offer, now)
    if (error) return { state, error }
    const from = teamOf(viewer).id
    const booking = { id, from, to: offer.team, slots: offer.shared, acceptedAt: at }
    return { state: notify({ ...state, bookings: [...state.bookings, booking] }, [
      { teams: [offer.team], captain: true, title: 'Противник найден', text: 'Команда «' + teamById(from).name + '» приняла ваш оффер.' },
      { teams: [from, offer.team], title: 'Скрим состоится', ...describe(booking) },
    ], at) }
  }

  const canCancel = (viewer, item, now) => isCaptain(viewer) && !item.demo && item.slots[0] > now &&
    [item.from, item.to].includes(teamOf(viewer).id)
  function cancel(state, viewer, id, now, at = Date.now()) {
    const booking = state.bookings.find(item => item.id === id && item.slots.at(-1) >= now)
    if (!booking || !canCancel(viewer, booking, now)) return state
    const chats = { ...state.chats }
    delete chats[chatRoom(booking)]
    return notify({ ...state, bookings: state.bookings.filter(item => item !== booking), chats },
      [{ teams: [booking.from, booking.to], title: 'Скрим отменён', ...describe(booking) }], at)
  }

  function sendMessage(state, viewer, room, body, now, at = Date.now()) {
    const text = body.trim()
    if (!text || text.length > messageLimit || !viewers.includes(viewer)) return state
    const active = bookings(state, now)
    const booking = active.find(item => chatRoom(item) === room)
    if (!booking || ![booking.from, booking.to].includes(teamOf(viewer).id)) return state
    const messages = state.chats[room] ?? []
    const id = Math.max(at, (messages.at(-1)?.id ?? 0) + 1)
    const rooms = new Set(active.map(chatRoom))
    const chats = Object.fromEntries(Object.entries(state.chats).filter(([key]) => rooms.has(key)))
    chats[room] = [...messages, { id, author: viewer, text, at }].slice(-chatLimit)
    return { ...state, chats }
  }

  return { teams, home, captain, teamById, isCaptain, teamOf, viewers, memberHours, commonHours, bookings, finished, freeHours, readiness, lots, postLot, listing, toggleHours, notesFor, refusal, accept, canCancel, cancel, sendMessage }
}

export const demoScrims = createScrims(teams, home)
export const { captain, teamById, isCaptain, teamOf, viewers, memberHours, commonHours, bookings, finished, freeHours, readiness, lots, postLot, listing, toggleHours, notesFor, refusal, accept, canCancel, cancel, sendMessage } = demoScrims

const divisions = ['IV', 'III', 'II', 'I']
const tiers = ['Железо', 'Бронза', 'Серебро', 'Золото', 'Платина', 'Изумруд', 'Алмаз']
const ladder = [...tiers.flatMap(tier => divisions.map(division => tier + ' ' + division)), 'Мастер']
// Players without a rank do not lower the team average.
export function averageRank(team) {
  const known = team.players.map(item => ladder.indexOf(item.rank)).filter(item => item >= 0)
  return known.length ? ladder[Math.round(known.reduce((sum, item) => sum + item, 0) / known.length)] : 'Без ранга'
}

export const multisearch = team =>
  'https://op.gg/ru/lol/multisearch/ru?summoners=' + encodeURIComponent(team.players.map(item => item.riotId).join(','))
