import { useEffect, useState } from 'react'
import './standalone.css'

export const trial = import.meta.env.CTL_TRIAL

// Private Hosted Test. This bundle never sends Twitch credentials to a server.
export function tryForecast(session, ballot) {
  const data = trial[session.stage]
  const { poll } = data
  const key = 'ctl:trial:' + session.channel + ':' + session.viewer + ':' + poll.round
  let choice
  try {
    choice = localStorage.getItem(key)
    if (ballot && !choice && session.viewer && !poll.closed && poll.choices.includes(ballot.team)) {
      localStorage.setItem(key, ballot.team)
      choice = ballot.team
    }
  } catch {
    if (ballot) throw Error('Браузер запретил сохранение. Разрешите хранилище для теста.')
  }
  return { ...data, canVote: !!session.viewer, poll: { ...poll, choice } }
}

// Never take a URL receiving Twitch JWTs from the broadcaster or query parameters.
function endpoint(helper) {
  const built = import.meta.env.CTL_EXTENSION_API
  if (built) return built
  try {
    const { api } = JSON.parse(helper.configuration.global.content)
    const url = new URL(api)
    if (url.protocol === 'https:' && !url.username && !url.password && url.pathname === '/api/extension' && !url.search && !url.hash)
      return url.href
  } catch { /* The global segment may arrive after authorization. */ }
}

export function useConnection() {
  const [session, connect] = useState()
  useEffect(() => {
    const helper = window.Twitch?.ext
    let auth
    const timer = setTimeout(() => connect(null), 12000)
    function sync() {
      if (!auth) return
      clearTimeout(timer)
      if (trial) {
        const stage = helper.configuration?.broadcaster?.content === 'ended' ? 'ended' : 'open'
        connect({ stage, channel: auth.channelId, viewer: auth.userId?.startsWith('U') ? auth.userId : null })
      } else connect({ token: auth.token, url: endpoint(helper) })
    }
    helper?.onAuthorized(value => { auth = value; sync() })
    helper?.configuration?.onChanged(sync)
    return () => clearTimeout(timer)
  }, [])
  return session
}

export const unavailable = 'Twitch не ответил. Обновите страницу канала.'

export async function request(session, method, data, settings = false, signal) {
  if (trial) return tryForecast(session, data)
  if (!session.url) throw Error('Сервер CTL не настроен для этого расширения.')
  const timeout = AbortSignal.timeout(6000)
  const response = await fetch(session.url + (settings ? '?settings' : ''), {
    method, headers: { Authorization: 'Bearer ' + session.token, ...(data ? { 'Content-Type': 'application/json' } : {}) },
    credentials: 'omit', redirect: 'error', body: JSON.stringify(data), signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  }).catch(() => { throw Error('Нет связи с CTL. Проверьте подключение.') })
  const info = await response.json().catch(() => null)
  if (!response.ok || !info) throw Error(info?.error || 'Сервер CTL недоступен.')
  return info
}
