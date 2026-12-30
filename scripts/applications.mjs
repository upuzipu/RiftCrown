import { DatabaseSync } from 'node:sqlite'
import { defaultFile } from '../server/api.js'
import { riotKey } from '../src/riot-id.js'

const db = new DatabaseSync(defaultFile(), {readOnly: true})
try {
  const registrations = db.prepare(`SELECT tournament,tournament_players.owner,nullif(riot_id,'') AS riot_id,role,created_at
    FROM tournament_players LEFT JOIN player_profiles USING(owner) ORDER BY created_at DESC`).all()
  // Tags are not verified, so two players can name the same main account.
  const same = (a, b) => a !== b && a.tournament === b.tournament && a.riot_id && b.riot_id && riotKey(a.riot_id) === riotKey(b.riot_id)
  for (const item of registrations) item.duplicate = registrations.some(other => same(item, other))
  // Keep requests collected before the switch to email available to the operator.
  const archive = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='tournament_requests'").get()
  const requests = archive ? db.prepare('SELECT * FROM tournament_requests ORDER BY created_at DESC').all() : []
  console.log(JSON.stringify({ registrations, requests }, null, 2))
} finally {
  db.close()
}
