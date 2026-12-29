import { DatabaseSync } from 'node:sqlite'
import { defaultFile } from '../server/api.js'

const db = new DatabaseSync(defaultFile(), {readOnly: true})
try {
  const registrations = db.prepare('SELECT tournament,owner,riot_id,role,created_at FROM registrations ORDER BY created_at DESC').all()
  const requests = db.prepare('SELECT * FROM tournament_requests ORDER BY created_at DESC').all()
  console.log(JSON.stringify({ registrations, requests }, null, 2))
} finally {
  db.close()
}
