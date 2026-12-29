import { themes } from './themes.js'
import { validRiotId, validateAccounts } from './riot-id.js'

export const key = 'rift-crown:demo:profile'
export const legacy = 'rift-crown:demo:riot-id'
export const example = {riotIds: ['Вега#RU1', 'Vega Mid#EUW', 'Лира#RU2'], avatar: 'crown'}
export function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (data && !validateAccounts(data.riotIds) && Object.hasOwn(themes, data.avatar)) return data
    const first = localStorage.getItem(legacy)
    if (validRiotId(first)) return {...example, riotIds: [first]}
  } catch { /* Missing or blocked storage leaves the examples untouched. */ }
  return example
}
