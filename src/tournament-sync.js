// Only a static build, an explicit preview or an unconfigured server can use browser fixtures.
export const preview = import.meta.env.MODE === 'pages' || new URLSearchParams(location.search).has('demo')

export function connect(route, receive, fail, interval) {
  const endpoint = '/api/tournaments/rift-crown/' + route
  let timer, reading, roster, demo = false
  let pending = 0
  let queue = Promise.resolve()

  async function request(command) {
    clearTimeout(timer)
    reading?.abort()
    const controller = new AbortController()
    if (!command) reading = controller
    try {
      const response = await fetch(endpoint + (roster ? '?roster=' + roster : ''), {
        cache: 'no-store', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
        ...(command && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(command) }),
      })
      const data = await response.json()
      if (controller.signal.aborted) return
      if (!response.ok) {
        fail(data.error || 'Не удалось сохранить изменение.', !!command)
        return false
      }
      receive(data)
      roster = data.id
      demo = data.demo
      return true
    } catch {
      if (!controller.signal.aborted) fail('Нет связи с сервером. Повторяем подключение…', !!command)
      return false
    } finally {
      if (!controller.signal.aborted && !demo) timer = setTimeout(refresh, interval)
    }
  }

  function refresh() {
    if (!demo && !pending && !document.hidden) request()
  }
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('pageshow', event => { if (event.persisted) refresh() })
  request()
  return command => {
    pending++
    queue = queue.then(() => request(command)).finally(() => { pending-- })
    return queue
  }
}
