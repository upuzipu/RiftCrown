export const labels = ['Капитан', 'Игрок 2', 'Игрок 3', 'Игрок 4', 'Игрок 5', 'Запасной (необязательно)']

export function validate(data, { readLegacy = false } = {}) {
  if (!data || typeof data.team !== 'string' || data.team.trim().length < 2 || data.team.length > 36)
    return 'Укажите название команды длиной от 2 до 36 символов.'
  const players = new Set()
  for (const [i, label] of labels.entries()) {
    const id = data['id' + i]
    if (i === 5 && (id === undefined || id === '')) continue
    if (typeof id !== 'string' || !/^[^#\p{C}]{3,16}#[\p{L}\d]{3,5}$/u.test(id) || id.trim() !== id)
      return label + ' — укажите Riot ID в формате Имя#RU1.'
    const name = id.split('#')[0]
    if (!readLegacy && name.trim() !== name) return label + ' — уберите пробелы по краям имени перед #.'
    const key = id.normalize().toLowerCase()
    if (players.has(key)) return 'Один и тот же игрок указан дважды.'
    players.add(key)
  }
  return ''
}

export function rosterFields(data) {
  return { team: data.team, ...Object.fromEntries(labels.map((_, i) => ['id' + i, data['id' + i] || ''])) }
}
