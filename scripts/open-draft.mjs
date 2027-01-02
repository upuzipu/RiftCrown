import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { defaultFile } from '../server/api.js'
import { openPlayerDraft } from '../server/player-draft.js'

const file = process.argv[2]
if (!file) throw Error('Укажите путь к списку участников в JSON.')
const db = new DatabaseSync(defaultFile())
try {
  const roster = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
  openPlayerDraft(db, roster)
  console.log('Драфт открыт. Команд: ' + roster.captains.length + ', игроков в колоде: ' + roster.players.length)
} finally {
  db.close()
}
