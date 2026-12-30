// Announcements only. Registration is configured separately in applications.js.
export const events = [
  { id: 'rift-crown', start: '2027-03-13', end: '2027-03-14' },
  {
    id: 'hextech', slug: 'hextech-cup', name: 'Hextech Cup', start: '2027-04-10', end: '2027-04-11',
    format: 'Команды 5 на 5',
    description: '16 команд сыграют на вылет. До финала исход матча решает одна игра. В финале нужны две победы.',
  },
  {
    id: 'nexus', slug: 'nexus-open', name: 'Nexus Open', start: '2027-05-15', end: '2027-05-16',
    format: 'Дуэли 1 на 1',
    description: '32 игрока встретятся на средней линии. Чтобы стать чемпионом, нужно выиграть пять дуэлей подряд.',
  },
  {
    id: 'void', slug: 'void-series', name: 'Void Series', start: '2027-06-12', end: '2027-06-13',
    format: 'Драфт игроков 5 на 5',
    description: 'Восемь капитанов выберут игроков на драфте. Из каждой группы в полуфинал пройдут две лучшие команды.',
  },
]

const moscow = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' })
const range = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export function eventDates(event) {
  return range.formatRange(new Date(event.start), new Date(event.end))
}

export function catalogEvents(now = new Date()) {
  const today = moscow.format(now)
  return events.filter(event => event.end >= today)
    .sort((a, b) => a.start.localeCompare(b.start))
    .map(event => ({
      ...event,
      ongoing: event.start <= today,
      dates: eventDates(event),
    }))
}
