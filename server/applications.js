import { randomUUID } from 'node:crypto'
import { riotKey } from '../src/riot-id.js'
import { tournaments, readRequest } from '../src/applications.js'

export function createApplications(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS registrations (
      id TEXT PRIMARY KEY, tournament TEXT NOT NULL, owner TEXT NOT NULL,
      riot_id TEXT NOT NULL, riot_key TEXT NOT NULL, role TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(tournament,owner), UNIQUE(tournament,riot_key)
    );
    CREATE TABLE IF NOT EXISTS tournament_requests (
      id TEXT PRIMARY KEY, customer TEXT NOT NULL, email TEXT NOT NULL,
      game TEXT NOT NULL, dates TEXT NOT NULL, details TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `)
  const find = db.prepare('SELECT id,riot_id AS riotId,role FROM registrations WHERE tournament=? AND owner=?')
  const insert = db.prepare('INSERT INTO registrations(id,tournament,owner,riot_id,riot_key,role) VALUES(?,?,?,?,?,?) ON CONFLICT DO NOTHING')
  const withdraw = db.prepare('DELETE FROM registrations WHERE tournament=? AND owner=? AND id=?')
  const receipt = db.prepare('SELECT customer,email,game,dates,details FROM tournament_requests WHERE id=?')
  const save = db.prepare('INSERT INTO tournament_requests(id,customer,email,game,dates,details) VALUES(?,?,?,?,?,?)')
  const limits = new Map()
  return {
    registration: (slug, owner) => find.get(slug, owner) ?? null,
    register(slug, owner, profile, input, method, send) {
      if (method === 'DELETE') {
        if (typeof input.id !== 'string' || !withdraw.run(slug, owner, input.id).changes)
          return send(409, {error: 'Заявка изменилась. Обновите страницу.'})
        return send(200, {registration: null})
      }
      const { riotId, role } = input
      if (!profile.riotIds.includes(riotId) || !tournaments[slug].roles.includes(role))
        return send(422, {error: 'Выберите Riot ID из своего профиля и роль.'})
      const id = randomUUID()
      if (!insert.run(id, slug, owner, riotId, riotKey(riotId), role).changes)
        return send(409, {error: 'На этот профиль или Riot ID уже есть заявка. Проверьте данные.'})
      return send(201, {registration: {id, riotId, role}})
    },
    request(input, address, send) {
      const { values, error } = readRequest(input)
      if (error) return send(422, {error})
      const { id } = input
      if (typeof id !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id))
        return send(422, {error: 'Не удалось создать номер заявки. Обновите страницу.'})
      // A retry after a lost response must not create another request.
      const existing = receipt.get(id)
      if (existing) {
        if (Object.keys(values).some(key => existing[key] !== values[key]))
          return send(409, {error: 'Предыдущая заявка уже принята. Для новой обновите страницу.'})
        return send(200, {id})
      }
      const now = Date.now()
      for (const [key, limit] of limits) if (limit.until <= now) limits.delete(key)
      const limit = limits.get(address) ?? {count: 0, until: now + 60000}
      if (limit.count >= 5) return send(429, {error: 'Слишком много заявок. Повторите через минуту.'})
      limits.set(address, {...limit, count: limit.count + 1})
      save.run(id, values.customer, values.email, values.game, values.dates, values.details)
      return send(201, {id})
    },
  }
}
