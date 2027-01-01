import { useEffect, useState } from 'react'
import './standalone.css'

export function useToken() {
  const [token, update] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => update(null), 12000)
    window.Twitch?.ext?.onAuthorized(auth => {
      clearTimeout(timer)
      update(auth.token)
    })
    return () => clearTimeout(timer)
  }, [])
  return token
}

export const unavailable = 'Twitch не ответил. Обновите страницу канала.'

export async function request(token, method, data, settings = false) {
  const response = await fetch(import.meta.env.CTL_EXTENSION_API + (settings ? '?settings' : ''), {
    method, headers: { Authorization: 'Bearer ' + token, ...(data ? { 'Content-Type': 'application/json' } : {}) },
    credentials: 'omit', body: JSON.stringify(data), signal: AbortSignal.timeout(6000),
  }).catch(() => { throw Error('Нет связи с CTL. Проверьте подключение.') })
  const info = await response.json().catch(() => null)
  if (!response.ok || !info) throw Error(info?.error || 'Сервер панели недоступен.')
  return info
}
