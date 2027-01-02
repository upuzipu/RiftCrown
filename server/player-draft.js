import { randomInt, randomUUID } from 'node:crypto'
import { check } from '../src/champion-draft.js'
import { champion, colors, draftRules, initialState, pools, ranks, roles, rounds } from '../src/player-draft.js'
import { riotKey, validRiotId } from '../src/riot-id.js'
import { tournaments } from '../src/applications.js'
import { scrimView } from './scrims.js'

function transaction(db, work, reading = false) {
  db.exec(reading ? 'BEGIN' : 'BEGIN IMMEDIATE')
  try {
    const value = work()
    db.exec('COMMIT')
    return value
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

// Only the operator with access to the server database can publish the roster.
export function openPlayerDraft(db, { tournament, captains, players }) {
  check(Object.hasOwn(tournaments, tournament), 'Неизвестный турнир.')
  check(Array.isArray(captains) && captains.length >= 2 && captains.length <= 32, 'Нужно от 2 до 32 капитанов.')
  check(Array.isArray(players) && players.length === captains.length * rounds, 'На каждого капитана нужно четыре игрока.')
  return transaction(db, () => {
    check(!db.prepare('SELECT 1 FROM player_drafts WHERE tournament=?').get(tournament), 'Драфт уже создан.')
    const entry = db.prepare(`SELECT t.owner, p.riot_id, p.role FROM tournament_players t
      JOIN player_profiles p USING(owner) JOIN draft_consent c ON c.registration=t.id
      AND c.riot_id=p.riot_id AND c.role=p.role WHERE t.tournament=? AND t.id=?`)
    const insert = db.prepare('INSERT INTO draft_seats(tournament,owner,seat) VALUES(?,?,?)')
    const accounts = new Set()
    const counts = roles.map(() => 0)
    function add(item, id, captain) {
      const row = entry.get(tournament, item?.id ?? '')
      check(row && validRiotId(row.riot_id), 'Проверьте заявку и согласие на участие в драфте. Номер в списке: ' + (id + 1))
      const key = riotKey(row.riot_id)
      check(!accounts.has(key), 'В составе повторяется Riot ID.')
      accounts.add(key)
      const role = roles.indexOf(row.role)
      check(role >= 0, 'Укажите роль в профиле.')
      counts[role]++
      const names = item.champions ?? []
      check(Array.isArray(names) && names.length <= 3 && new Set(names).size === names.length &&
        names.every(name => pools.some(pool => pool.includes(name))), 'Укажите до трёх чемпионов из списка для карточек.')
      const rank = item.rank || 'Без ранга'
      check(typeof rank === 'string', 'Проверьте ранг игрока.')
      const [title, level] = rank.split(' ')
      const tier = ranks.find(t => t.name === title)
      const division = ['I', 'II', 'III', 'IV'].indexOf(level)
      const apex = tier && ranks.indexOf(tier) < 3
      check(rank === 'Без ранга' || tier && (apex ? rank === title : division >= 0 && rank === title + ' ' + level), 'Проверьте ранг игрока.')
      const champions = names.map(champion)
      const portrait = champions[0] || champion(pools[role][id % pools[role].length])
      insert.run(tournament, row.owner, (captain ? 'c' : 'p') + id)
      return {
        id, role, registered: true, name: row.riot_id, riotId: row.riot_id, rank, champions, champion: portrait,
        color: captain ? colors[id % colors.length] : tier?.color || '#cbd5df',
        tier: tier || { id: 'silver', rarity: 'common', color: '#cbd5df' },
        short: tier ? tier.short + (apex ? '' : division + 1) : '—',
        strength: tier ? ranks.indexOf(tier) * 4 + Math.max(0, division) : ranks.length * 4,
      }
    }
    const roster = { captains: captains.map((item, id) => add(item, id, true)), players: players.map((item, id) => add(item, id, false)) }
    check(counts.every(n => n === captains.length), 'На каждую роль нужно по одному участнику на команду, включая капитанов.')
    const state = { ...initialState(randomInt(1, 0x7fffffff)), bots: false }
    db.prepare('INSERT INTO player_drafts(tournament,id,roster,state) VALUES(?,?,?,?)')
      .run(tournament, randomUUID(), JSON.stringify(roster), JSON.stringify(state))
    return counts
  })
}

export function playerDrafts(db, clock = Date.now) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS draft_consent(registration TEXT PRIMARY KEY REFERENCES tournament_players(id) ON DELETE CASCADE, riot_id TEXT NOT NULL, role TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS draft_seats(tournament TEXT, owner TEXT, seat TEXT, PRIMARY KEY(tournament,owner), UNIQUE(tournament,seat));
    CREATE TABLE IF NOT EXISTS player_drafts(tournament TEXT PRIMARY KEY, id TEXT UNIQUE, roster TEXT NOT NULL, state TEXT NOT NULL, revision INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS team_scrims(tournament TEXT PRIMARY KEY, state TEXT NOT NULL);
  `)
  const opened = db.prepare('SELECT 1 FROM player_drafts WHERE tournament=?')
  const find = db.prepare('SELECT id,state,revision FROM player_drafts WHERE tournament=?')
  const seat = db.prepare('SELECT seat FROM draft_seats WHERE tournament=? AND owner=?')
  const consent = db.prepare('SELECT riot_id AS riotId, role FROM draft_consent WHERE registration=?')
  const save = db.prepare('UPDATE player_drafts SET state=?,revision=? WHERE tournament=?')
  const rosters = new Map()
  function room(slug, id) {
    if (!rosters.has(id)) {
      const roster = JSON.parse(db.prepare('SELECT roster FROM player_drafts WHERE tournament=?').get(slug).roster)
      rosters.set(id, { roster, rules: draftRules(roster.captains, roster.players) })
    }
    return rosters.get(id)
  }
  function advance(slug, row, now) {
    const { rules } = room(slug, row.id)
    const state = JSON.parse(row.state)
    let next = state
    // Deadlines continue while all browsers are disconnected.
    while (next.ends !== null && next.ends <= now) next = rules.step(next, -1, next.ends)
    if (next !== state) save.run(JSON.stringify(next), ++row.revision, slug)
    return next
  }
  function view(slug, route, owner, input, known) {
    const now = clock()
    const row = find.get(slug)
    if (!row) {
      check(!input, 'Драфт ещё не открыт.', 409)
      return { demo: true }
    }
    const { roster, rules } = room(slug, row.id)
    const member = owner && seat.get(slug, owner)?.seat
    const viewer = member?.startsWith('c') ? Number(member.slice(1)) : -1
    let state = advance(slug, row, now)
    if (route === 'scrims') return scrimView(db, slug, rules, state, member, owner, input, now)
    if (input) {
      check(viewer >= 0, 'Выбор доступен только капитанам.', 403)
      check(input.action === 'ready' || input.revision === row.revision, 'Ход изменился. Проверьте раздачу.', 409)
      const turn = state.picks.length
      let next
      if (input.action === 'ready' && typeof input.ready === 'boolean') next = rules.setReady(state, viewer, input.ready)
      if (input.action === 'start') next = rules.start(state, now)
      if (input.action === 'pick' && Number.isInteger(input.player)) next = rules.pick(state, viewer, turn, input.player, now)
      if (input.action === 'redeal' && !rules.shuffling(state, now)) next = rules.redeal(state, viewer, turn)
      check(next && next !== state, 'Действие недоступно. Проверьте ход и карты.', 409)
      state = next
      save.run(JSON.stringify(state), ++row.revision, slug)
    }
    // Never send the seed for future deals. Only this hand is public.
    const { picks, ready, redealt, ends, left } = state
    const cards = ends === null ? [] : rules.hand(state).map(player => player.id)
    return { id: row.id, revision: row.revision, viewer, owner: owner ?? null, member: !!member,
      roster: known === row.id ? undefined : roster, now,
      state: { picks, ready, redealt, ends, left, cards, canRedeal: ends !== null && rules.canRedeal(state) } }
  }
  return {
    opened: slug => !!opened.get(slug),
    entry(slug, owner, id) {
      const info = consent.get(id)
      return info && { ...info, locked: !!seat.get(slug, owner) }
    },
    confirm(slug, owner, id, profile, input) {
      return transaction(db, () => {
        check(!find.get(slug), 'Список участников уже утверждён.', 409)
        check(id && input.id === id && profile.riotId && profile.role && input.riotId === profile.riotId &&
          input.role === profile.role, 'Заявка или профиль изменились. Обновите страницу.', 409)
        db.prepare('INSERT OR REPLACE INTO draft_consent VALUES(?,?,?)').run(id, profile.riotId, profile.role)
        return this.entry(slug, owner, id)
      })
    },
    withdraw(slug, owner, remove) {
      return transaction(db, () => {
        check(!seat.get(slug, owner), 'Состав драфта зафиксирован. Обратитесь к организатору.', 409)
        return remove()
      })
    },
    view(slug, route, owner, input, known) {
      return transaction(db, () => view(slug, route, owner, input, known), !input)
    },
  }
}
