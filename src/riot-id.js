export function validRiotId(value) {
  if (typeof value !== 'string') return false
  const [name, tag, extra] = value.split('#')
  return extra === undefined && !!tag && name === name.trim() &&
    /^[\p{L}\p{M}\p{N} ]{3,16}$/u.test(name) && /^[\p{L}\p{N}]{3,5}$/u.test(tag)
}

export const invalidRiotId = 'Введите имя из 3–16 символов и тег из 3–5 букв или цифр. Например, Игрок#RU1.'
