// The site keeps every time in Moscow hours and shows it in the time zone of the visitor.
const clock = new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const iso = new Intl.DateTimeFormat('sv-SE')
const long = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long' })
const short = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short' })

// 'YYYY-MM-DD' and 'HH:MM' in Moscow become a moment.
export const moment = (day, time) => new Date(day + 'T' + time + ':00+03:00')
export const localClock = value => clock.format(value)
export const localDate = value => iso.format(value)
export const localDeadline = (day, time) => long.format(moment(day, time)) + ', ' + localClock(moment(day, time))
// A late match can fall on another day of the visitor, then the date goes with the time.
export function localStart(day, time) {
  const start = moment(day, time)
  return localClock(start) + (localDate(start) === day ? '' : ', ' + short.format(start).replace('.', ''))
}
