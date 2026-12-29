export function validRiotId(value) {
  if (typeof value !== 'string') return false
  const [name, tag, extra] = value.split('#')
  return extra === undefined && !!tag && name === name.trim() &&
    /^[\p{L}\p{M}\p{N} ]{3,16}$/u.test(name) && /^[\p{L}\p{N}]{3,5}$/u.test(tag)
}

export const invalidRiotId = 'Введите имя из 3–16 символов и тег из 3–5 букв или цифр. Например, Игрок#RU1.'

export const riotKey = id => id.normalize().replaceAll(' ', '').toLowerCase()

export function validateAccounts(list) {
  if (!Array.isArray(list) || !list.every(validRiotId)) return invalidRiotId
  const keys = list.map(riotKey)
  if (new Set(keys).size !== keys.length) return 'Этот Riot ID уже добавлен.'
}
