import { randomUUID } from 'node:crypto'

// A registration only links a player to a tournament. The role and the main account live in the profile.
export function createApplications(db) {
  // The old table stays as it was: an archive that the previous version of the server can still open.
  const table = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?")
  const old = table.get('registrations') && !table.get('tournament_players')
  db.exec('BEGIN IMMEDIATE')
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS tournament_players (
        id TEXT PRIMARY KEY, tournament TEXT NOT NULL, owner TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(tournament,owner)
      );
    `)
    if (old) {
      db.exec('INSERT INTO tournament_players SELECT id,tournament,owner,created_at FROM registrations')
      const profile = db.prepare('SELECT riot_id,riot_ids FROM player_profiles WHERE owner=?')
      const fill = db.prepare('UPDATE player_profiles SET role=coalesce(role,?),riot_id=?,riot_ids=?,version=version+1 WHERE owner=?')
      for (const {owner, riot_id: id, role} of db.prepare('SELECT owner,riot_id,role FROM registrations').all()) {
        const row = profile.get(owner)
        if (!row) continue
        const ids = row.riot_ids ? JSON.parse(row.riot_ids) : row.riot_id ? [row.riot_id] : []
        // An account that has been unlinked since then stays unlinked.
        const next = ids.includes(id) ? [id, ...ids.filter(item => item !== id)] : ids
        fill.run(role, next[0] || '', JSON.stringify(next), owner)
      }
    }
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
  const find = db.prepare('SELECT id FROM tournament_players WHERE tournament=? AND owner=?')
  const insert = db.prepare('INSERT INTO tournament_players(id,tournament,owner) VALUES(?,?,?) ON CONFLICT DO NOTHING')
  const withdraw = db.prepare('DELETE FROM tournament_players WHERE tournament=? AND owner=? AND id=?')
  const registration = (slug, owner) => find.get(slug, owner) ?? null
  return {
    registration,
    register(slug, owner) {
      insert.run(randomUUID(), slug, owner)
      return registration(slug, owner)
    },
    withdraw: (slug, owner, id) => typeof id === 'string' && !!withdraw.run(slug, owner, id).changes,
  }
}
