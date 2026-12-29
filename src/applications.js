export const tournaments = {
  'rift-crown': {roles: ['Верх', 'Лес', 'Центр', 'Низ', 'Поддержка']},
}

export const requestFields = {
  customer: ['Имя или организация', 100],
  email: ['Электронная почта', 254],
  game: ['Игра', 80],
  dates: ['Когда провести', 80],
  details: ['Пожелания к турниру', 1500],
}

export function readRequest(input) {
  const values = {}
  for (const [key, [label, limit]] of Object.entries(requestFields)) {
    const value = input?.[key]
    if (typeof value !== 'string' || value.length > limit || value.includes('\0') ||
        (key !== 'details' && /[\r\n]/.test(value)) || (!value.trim() && key !== 'dates'))
      return {error: 'Проверьте поле «' + label + '».'}
    values[key] = value.trim()
  }
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(values.email))
    return {error: 'Укажите почту для ответа, например name@example.com.'}
  return {values}
}
