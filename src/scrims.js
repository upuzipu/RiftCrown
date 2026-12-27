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
  ], free: { 1: [19, 20, 21], 3: [18, 19, 20], 5: [20, 21, 22], 6: [14, 15, 16, 17] } },
  { id: 'anvil', name: 'Наковальня', emblem: 'Hammer', color: '#c49b86', players: [
    player('Верх', 'Горн#OVK', 'Платина I', ['Орн', 80], ['Сион', 34], ['Мальфит', 19]),
    player('Лес', 'Искра#OVK', 'Изумруд IV', ['Зак', 42], ['Амуму', 29], ['Вай', 17]),
    player('Центр', 'Клещи#OVK', 'Изумруд II', ['Галио', 39], ['Орианна', 28], ['Анивия', 26]),
    player('Низ', 'Молот#OVK', 'Изумруд III', ['Дрейвен', 45], ['Тристана', 32], ['Сивир', 15]),
    player('Поддержка', 'Щит#OVK', null, ['Леона', 21], ['Браум', 13], ['Алистар', 9]),
  ], free: { 2: [19, 20, 21, 22], 4: [18, 19, 20], 6: [15, 16, 17], 0: [16, 17, 18] } },
  { id: 'signal', name: 'Чистый сигнал', emblem: 'RadioTower', color: '#999afb', players: [
    player('Верх', 'Волна#SIG', 'Алмаз I', ['Гнар', 36], ['Рамбл', 31], ['Кеннен', 27]),
    player('Лес', 'Частота#SIG', 'Алмаз II', ['Ли Син', 63], ['Вьего', 34], ['Грейвз', 20]),
    player('Центр', 'Антенна#SIG', 'Алмаз II', ['Сильас', 48], ['Акали', 41], ['Леблан', 23]),
    player('Низ', 'Помеха#SIG', 'Мастер', ['Кай’Са', 66], ['Эзреаль', 51], ['Зери', 18]),
    player('Поддержка', 'Эхо#SIG', 'Алмаз III', ['Лулу', 43], ['Нами', 37], ['Карма', 19]),
  ], free: { 1: [18, 19, 20], 3: [20, 21, 22], 5: [18, 19, 20], 0: [14, 15, 16] } },
  { id: 'thorn', name: 'Шипы', emblem: 'Flower2', color: '#f55d80', players: [
    player('Верх', 'Плющ#THR', 'Изумруд III', ['Иллаой', 38], ['Дариус', 36], ['Гарен', 14]),
    player('Лес', 'Роза#THR', 'Изумруд II', ['Зайра', 44], ['Фиддлстикс', 25], ['Лиллия', 22]),
    player('Центр', 'Терновник#THR', 'Платина II', ['Моргана', 31], ['Вейгар', 30], ['Люкс', 27]),
    player('Низ', 'Колючка#THR', 'Изумруд IV', ['Кейтлин', 50], ['Мисс Фортуна', 29], ['Эш', 24]),
    player('Поддержка', 'Стебель#THR', 'Изумруд I', ['Нами', 35], ['Сона', 26], ['Жанна', 20]),
  ], free: { 2: [18, 19, 20], 4: [20, 21, 22], 5: [19, 20, 21], 0: [18, 19, 20] } },
  { id: 'tide', name: 'Прилив', emblem: 'Waves', color: '#7bc6da', players: [
    player('Верх', 'Риф#SEA', 'Алмаз IV', ['Гангпланк', 77], ['Камилла', 22], ['Орн', 16]),
    player('Лес', 'Шторм#SEA', 'Алмаз III', ['Диана', 45], ['Вьего', 33], ['Экко', 21]),
    player('Центр', 'Отлив#SEA', 'Изумруд I', ['Физз', 54], ['Талия', 28], ['Твистед Фэйт', 17]),
    player('Низ', 'Якорь#SEA', 'Алмаз IV', ['Афелий', 40], ['Джинкс', 37], ['Люциан', 26]),
    player('Поддержка', 'Штиль#SEA', 'Изумруд II', ['Пайк', 48], ['Наутилус', 39], ['Треш', 23]),
  ], free: { 1: [20, 21, 22], 3: [18, 19, 20, 21], 6: [17, 18, 19], 0: [15, 16, 17] } },
].map(team => ({ ...team, players: team.players.map((item, index) => ({ ...item, id: team.id + index })) }))

export const home = teams[0]
export const captain = home.players[0].id
export const teamById = id => teams.find(team => team.id === id)

// Four teammates have filled in their week. The captain starts empty.
const habits = [
  {},
  { 1: [18, 19, 20, 21], 2: [19, 20, 21], 3: [18, 19, 20, 21], 4: [19, 20], 5: [18, 19, 20, 21], 6: [14, 15, 16, 17, 18], 0: [15, 16, 17, 18] },
  { 1: [19, 20, 21, 22], 2: [18, 19, 20, 21], 3: [18, 19, 20, 21], 4: [18, 19, 20], 5: [19, 20, 21, 22], 6: [14, 15, 16, 17], 0: [14, 15, 16, 17] },
  { 1: [18, 19, 20, 21], 2: [19, 20, 21, 22], 3: [19, 20, 21, 22], 4: [19, 20, 21], 5: [18, 19, 20, 21], 6: [15, 16, 17, 18], 0: [15, 16, 17, 18] },
  { 1: [19, 20, 21], 2: [19, 20, 21], 3: [18, 19, 20, 21], 4: [19, 20], 5: [19, 20, 21], 6: [14, 15, 16, 17, 18], 0: [15, 16, 17] },
]
// Demo teams that have already agreed to play each other every week.
const agreed = [
  { teams: ['foxes', 'signal'], day: 5, hours: [20] },
  { teams: ['anvil', 'thorn'], day: 2, hours: [19, 20] },
  { teams: ['tide', 'foxes'], day: 6, hours: [17] },
]

export const nowSlot = (date = Date.now()) => new Date(date + 3 * 3600000).toISOString().slice(0, 13)
export const slot = (day, hour) => day + 'T' + String(hour).padStart(2, '0')
export const addDays = (day, count) => new Date(Date.parse(day) + count * 86400000).toISOString().slice(0, 10)
export const weekday = day => new Date(day).getUTCDay()

function weekly(pattern, now) {
  const result = []
  for (let day = now.slice(0, 10); day < tournamentStart; day = addDays(day, 1))
    for (const hour of pattern[weekday(day)] || []) result.push(slot(day, hour))
  return result.filter(item => item > now)
}

export const initialState = () => ({ viewer: captain, searching: false, hours: {}, bookings: [] })

// Unknown or damaged browser data falls back to the example.
export function restore(value) {
  const state = initialState()
  if (!value || typeof value !== 'object') return state
  if (home.players.some(item => item.id === value.viewer)) state.viewer = value.viewer
  state.searching = value.searching === true
  const valid = list => Array.isArray(list) && list.every(item => /^\d{4}-\d\d-\d\dT\d\d$/.test(item))
  for (const { id } of home.players) if (valid(value.hours?.[id])) state.hours[id] = value.hours[id]
  if (Array.isArray(value.bookings))
    state.bookings = value.bookings.filter(item => item && item.team !== home.id && teamById(item.team) && valid(item.slots) && item.slots.length)
      .map(({ team, slots }) => ({ team, slots }))
  return state
}

export const memberHours = (state, id, now) =>
  (state.hours[id] ?? weekly(habits[home.players.findIndex(item => item.id === id)], now)).filter(item => item > now && item < tournamentStart)

export function commonHours(state, now, except) {
  const [first, ...rest] = home.players.filter(({ id }) => id !== except).map(({ id }) => memberHours(state, id, now))
  return first.filter(item => rest.every(list => list.includes(item))).sort()
}

export function bookings(state, now) {
  const demo = []
  for (const { teams: pair, day, hours: time } of agreed)
    for (const first of weekly({ [day]: [time[0]] }, now))
      demo.push({ teams: pair, slots: time.map(hour => slot(first.slice(0, 10), hour)) })
  // Keep a running scrim visible until its last hour ends.
  const own = state.bookings.filter(item => item.slots.at(-1) >= now)
    .map(item => ({ teams: [home.id, item.team], slots: item.slots, own: true }))
  return [...demo, ...own]
}

export function freeHours(state, id, now) {
  const busy = new Set(bookings(state, now).filter(item => item.teams.includes(id)).flatMap(item => item.slots))
  const list = id === home.id ? commonHours(state, now) : weekly(teamById(id).free, now)
  return list.filter(item => !busy.has(item))
}

export function readiness(state, now) {
  const missing = home.players.filter(({ id }) => !memberHours(state, id, now).length)
  const common = commonHours(state, now)
  return { missing, common, ready: !missing.length && common.length > 0 }
}
export const isSearching = (state, now) => state.searching && readiness(state, now).ready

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

export function listing(state, now) {
  const own = isSearching(state, now) ? freeHours(state, home.id, now) : []
  const rows = bookings(state, now).map(item => ({ ...item, booked: true }))
  for (const team of teams) {
    const list = team.id === home.id ? own : freeHours(state, team.id, now)
    for (const slots of ranges(list)) {
      // A team range can meet ours twice. Offer the longest shared run.
      const shared = team.id === home.id ? [] : ranges(slots.filter(item => own.includes(item)))
        .sort((a, b) => b.length - a.length)[0] || []
      rows.push({ teams: [team.id], slots, shared })
    }
  }
  return rows.sort((a, b) => a.slots[0].localeCompare(b.slots[0]) || Number(!!a.booked) - Number(!!b.booked))
}

export function toggleHours(state, slots, on, now) {
  const id = state.viewer
  const locked = new Set(state.bookings.flatMap(item => item.slots))
  const next = new Set(memberHours(state, id, now))
  for (const item of slots) {
    if (item <= now || item >= tournamentStart || locked.has(item)) continue
    if (on) next.add(item)
    else next.delete(item)
  }
  return { ...state, hours: { ...state.hours, [id]: [...next].sort() } }
}

export function setSearching(state, searching, now) {
  if (state.viewer !== captain || (searching && !readiness(state, now).ready)) return state
  return { ...state, searching }
}

export function book(state, team, slots, now) {
  if (state.viewer !== captain) return { state, error: 'Бронировать скримы может только капитан.' }
  if (!isSearching(state, now)) return { state, error: 'Сначала включите поиск на странице команды.' }
  if (state.bookings.filter(item => item.slots.at(-1) >= now).length >= bookingLimit)
    return { state, error: 'У команды уже три предстоящих скрима. Отмените один, чтобы забронировать новый.' }
  const mine = freeHours(state, home.id, now)
  if (team === home.id || !teamById(team)) return { state, error: 'Выберите другую команду.' }
  const theirs = freeHours(state, team, now)
  if (!slots.length || !slots.every(item => mine.includes(item) && theirs.includes(item)))
    return { state, error: 'Это время уже занято. Список обновлён.' }
  return { state: { ...state, bookings: [...state.bookings, { team, slots }] } }
}

export function cancel(state, team, first) {
  if (state.viewer !== captain) return state
  return { ...state, bookings: state.bookings.filter(item => item.team !== team || item.slots[0] !== first) }
}

export const multisearch = team =>
  'https://op.gg/ru/lol/multisearch/ru?summoners=' + encodeURIComponent(team.players.map(item => item.riotId).join(','))
