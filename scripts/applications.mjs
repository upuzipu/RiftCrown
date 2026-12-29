import { DatabaseSync } from 'node:sqlite'
import { defaultFile } from '../server/api.js'

const db = new DatabaseSync(defaultFile(), {readOnly: true})
try {
  const registrations = db.prepare('SELECT tournament,owner,riot_id,role,created_at FROM registrations ORDER BY created_at DESC').all()
  // Keep requests collected before the switch to email available to the operator.
  const archive = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='tournament_requests'").get()
  const requests = archive ? db.prepare('SELECT * FROM tournament_requests ORDER BY created_at DESC').all() : []
  console.log(JSON.stringify({ registrations, requests }, null, 2))
} finally {
  db.close()
}
