import { createHash, randomBytes } from 'node:crypto'
import { act, check, createRoom, expire, upgrade, view } from '../src/champion-draft.js'

const token = () => randomBytes(24).toString('base64url')
const digest = (value) => createHash('sha256').update(value).digest('hex')
export async function body(req) {
  let text = ''
  req.setEncoding('utf8')
  for await (const chunk of req) {
    text += chunk
    if (text.length > 24000) return null
  }
  try {
    const data = JSON.parse(text)
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null
  } catch {
    return null
  }
}

export function createDraftApi(db, organizerKey, clock = Date.now, extension) {
  db.exec('CREATE TABLE IF NOT EXISTS draft_rooms (id TEXT PRIMARY KEY, state TEXT NOT NULL, roles TEXT NOT NULL)')
  const load = db.prepare('SELECT state, roles FROM draft_rooms WHERE id = ?')
  const insert = db.prepare('INSERT INTO draft_rooms VALUES (?, ?, ?)')
  const save = db.prepare('UPDATE draft_rooms SET state = ? WHERE id = ?')
  return async (req, url, root, send) => {
    try {
      const match = /^\/api\/(draft\/rooms|public\/matches)(?:\/([\w-]{32}))?$/.exec(url.pathname)
      check(match, 'Маршрут не найден.', 404)
      const [, scope, id] = match
      const supplied = /^Bearer ([!-~]{1,256})$/.exec(req.headers.authorization || '')?.[1]
      const key = supplied && digest(supplied)
      const write = req.method === 'POST' && scope === 'draft/rooms'
      check(write || (req.method === 'GET' && id), 'Метод недоступен.', 405)
      const data = write ? await body(req) : null
      if (write) check(req.headers.origin === root && data, 'Некорректный запрос.', 400)
      if (!id) {
        check(organizerKey && key === digest(organizerKey), 'Нужен ключ организатора.', 403)
        const state = createRoom(data)
        const room = token()
        const links = Object.fromEntries(['judge', 'team0', 'team1'].map((role) => [role, token()]))
        const roles = Object.fromEntries(Object.entries(links).map(([role, secret]) => [digest(secret), role]))
        insert.run(room, JSON.stringify(state), JSON.stringify(roles))
        return send(201, { room, links })
      }
      const row = load.get(id)
      check(row, 'Комната не найдена.', 404)
      const state = upgrade(JSON.parse(row.state))
      const role = scope === 'draft/rooms' && key ? JSON.parse(row.roles)[key] || 'viewer' : 'viewer'
      const now = clock()
      if (expire(state, now)) {
        save.run(JSON.stringify(state), id)
        extension?.record(id, state, now)
      }
      if (write) {
        act(state, role, data, now)
        if (data.action !== 'hover') state.revision++
        save.run(JSON.stringify(state), id)
        if (data.action !== 'hover') extension?.record(id, state, now)
      }
      return send(200, { ...view(state, now, scope === 'draft/rooms' ? role : undefined), id })
    } catch (error) {
      return send(error.status || 500, { error: error.status ? error.message : 'Комната временно недоступна.' })
    }
  }
}
