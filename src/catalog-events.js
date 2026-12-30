// Announcements only. Registration is configured separately in applications.js.
const events = [
  { id: 'rift-crown', start: '2027-03-13', end: '2027-03-14' },
  {
    id: 'hextech', name: 'Hextech Cup', start: '2027-04-10', end: '2027-04-11',
    format: 'Команды 5 на 5',
    description: '16 готовых команд сыграют на вылет. В финале нужно выиграть две карты.',
  },
  {
    id: 'nexus', name: 'Nexus Open', start: '2027-05-15', end: '2027-05-16',
    format: 'Дуэли 1 на 1',
    description: '32 игрока встретятся в дуэлях на средней линии. Победитель каждой пары пройдёт в следующий раунд.',
  },
  {
    id: 'void', name: 'Void Series', start: '2027-06-12', end: '2027-06-13',
    format: 'Драфт игроков 5 на 5',
    description: 'Восемь капитанов по очереди выберут игроков. После группового этапа четыре команды выйдут в плей-офф.',
  },
]

const moscow = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' })
const range = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export function catalogEvents(now = new Date()) {
  const today = moscow.format(now)
  return events.filter(event => event.end >= today)
    .sort((a, b) => a.start.localeCompare(b.start))
    .map(event => ({
      ...event,
      ongoing: event.start <= today,
      dates: range.formatRange(new Date(event.start), new Date(event.end)),
    }))
}
