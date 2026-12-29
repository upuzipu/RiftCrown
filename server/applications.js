import { randomUUID } from 'node:crypto'
import { riotKey } from '../src/riot-id.js'
import { tournaments } from '../src/applications.js'

export function createApplications(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS registrations (
      id TEXT PRIMARY KEY, tournament TEXT NOT NULL, owner TEXT NOT NULL,
      riot_id TEXT NOT NULL, riot_key TEXT NOT NULL, role TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(tournament,owner), UNIQUE(tournament,riot_key)
    );
  `)
  const find = db.prepare('SELECT id,riot_id AS riotId,role FROM registrations WHERE tournament=? AND owner=?')
  const insert = db.prepare('INSERT INTO registrations(id,tournament,owner,riot_id,riot_key,role) VALUES(?,?,?,?,?,?) ON CONFLICT DO NOTHING')
  const withdraw = db.prepare('DELETE FROM registrations WHERE tournament=? AND owner=? AND id=?')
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
  }
}
