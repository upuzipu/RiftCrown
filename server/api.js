import { createHash, randomBytes } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { homedir } from 'node:os'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { themes } from '../src/themes.js'
import { riotHistory } from './riot.js'
import { validateAccounts } from '../src/riot-id.js'
import { createApplications } from './applications.js'
import { roles, tournaments } from '../src/applications.js'
import { createDraftApi } from './draft.js'
import { twitchLinks } from './twitch.js'
import { createExtension } from './extension.js'
import { playerDrafts } from './player-draft.js'

const nonce = () => randomBytes(32).toString('base64url')
const digest = (value) => createHash('sha256').update(value).digest('base64url')
const day = 86400
export function defaultFile() {
  const home = join(process.env.LOCALAPPDATA || homedir(), '.rift-crown')
  mkdirSync(home, { recursive: true, mode: 0o700 })
  return join(home, 'profiles.sqlite')
}

// The Discord access token is used once for identify. Only an opaque local
// session cookie is issued to the browser. Profiles live outside Vite's root.
export function createApi({ clientId, twitchClientId, extensionId, extensionSecret, origin, request = fetch, riotKey, riotRequest, file, draftKey, clock } = {}) {
  const db = new DatabaseSync(file || defaultFile())
  const twitch = twitchLinks(db, { clientId, twitchClientId, request, nonce, digest })
  const extension = createExtension(db, extensionId, extensionSecret, clock)
  const draft = createDraftApi(db, draftKey, clock, extension)
  db.exec('CREATE TABLE IF NOT EXISTS player_profiles (owner TEXT PRIMARY KEY, riot_id TEXT NOT NULL)')
  // Upgrade single-tag profiles in place. The original column remains a first-tag alias.
  const columns = db.prepare('PRAGMA table_info(player_profiles)').all()
  for (const [name, type] of Object.entries({
    riot_ids: 'TEXT', avatar: "TEXT NOT NULL DEFAULT 'crown'", version: 'INTEGER NOT NULL DEFAULT 0', role: 'TEXT',
  })) {
    if (!columns.some(column => column.name === name)) db.exec('ALTER TABLE player_profiles ADD COLUMN ' + name + ' ' + type)
  }
  const applications = createApplications(db)
  const players = playerDrafts(db, clock)
  const lookup = db.prepare('SELECT * FROM player_profiles WHERE owner=?')
  function profile(owner) {
    const row = lookup.get(owner)
    const riotIds = row?.riot_ids ? JSON.parse(row.riot_ids) : row?.riot_id ? [row.riot_id] : []
    return { riotId: riotIds[0] ?? null, riotIds, avatar: row?.avatar ?? 'crown', role: row?.role ?? null, version: row?.version ?? 0 }
  }
  const loadHistory = riotHistory(riotKey, riotRequest)
  const states = new Map(),
    sessions = new Map()
  const clean = () => {
    for (const store of [states, sessions])
      for (const [key, item] of store) if (item.expires < Date.now()) store.delete(key)
  }
  const configured = /^\d{16,22}$/.test(clientId)
  async function handle(req, res, next) {
    if (!req.url.startsWith('/api/')) return next()
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    const send = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(body))
    }
    const redirect = (location) => {
      res.writeHead(303, { location })
      res.end()
    }
    try {
      clean()
      const host = req.headers.host
      const root = origin || 'http://' + host
      const url = new URL(req.url, root)
      if (url.pathname === '/api/extension' && extension && new URL(root).host === host && (origin || /^(127\.0\.0\.1|localhost):\d+$/.test(host)))
        return extension.handle(req, res, url, send)
      const publicMatch = req.method === 'GET' && url.pathname.startsWith('/api/public/matches/')
      const callbackRequest = req.method === 'GET' && ['/api/discord/callback', '/api/twitch/callback'].includes(url.pathname)
      if (
        (!origin && !/^(127\.0\.0\.1|localhost):\d+$/.test(host)) ||
        new URL(root).host !== host ||
        (!publicMatch && req.headers.origin && req.headers.origin !== root) ||
        (!publicMatch && req.headers['sec-fetch-site'] === 'cross-site' && !callbackRequest)
      )
        return send(403, { error: 'origin' })
      if (publicMatch) {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
      }
      if (url.pathname.startsWith('/api/draft/') || url.pathname.startsWith('/api/public/matches/'))
        return draft(req, url, root, send)
      const path = req.method + ' ' + url.pathname
      const cookies = Object.fromEntries((req.headers.cookie || '').split(/;\s*/).map((s) => s.split('=')))
      const cookie = (name, value, ttl) =>
        name +
        '=' +
        value +
        '; Path=/api; HttpOnly; SameSite=Lax; Max-Age=' +
        ttl +
        (root.startsWith('https:') ? '; Secure' : '')
      const sid = cookies.rc_session
      const session = sessions.get(sid)
      const callback = root + '/api/discord/callback'
      const [, slug, route] = url.pathname.match(/^\/api\/tournaments\/([^/]+)\/(registration|player-draft|scrims)$/) || []
      if (slug && !Object.hasOwn(tournaments, slug)) return send(404, {error: 'Турнир не найден.'})
      if (slug && route !== 'registration' && req.method === 'GET') {
        const data = players.view(slug, route, session?.user.id, null, url.searchParams.get('roster'))
        return send(200, data.demo && configured ? { waiting: true } : data)
      }
      if (path === 'GET /api/me' || (slug && req.method === 'GET')) {
        const registration = slug && session ? applications.registration(slug, session.user.id) : null
        return send(200, {
          configured,
          user: session?.user || null,
          ...(session && !slug ? { twitch: twitch.forOwner(session.user.id), twitchProvider: twitch.provider } : {}),
          ...(session ? profile(session.user.id) : { riotId: null }),
          ...(slug ? {registration, closed: players.opened(slug), entry: registration && players.entry(slug, session.user.id, registration.id)} : {}),
          canSync: !!session && !!riotKey,
        })
      }
      if (path === 'GET /api/discord/login') {
        if (!configured) return redirect('/account?login=setup')
        const state = nonce(),
          verifier = nonce(),
          browser = nonce()
        const event = url.searchParams.get('register')
        const register = Object.hasOwn(tournaments, event) ? event : null
        states.set(state, { browser, verifier, register, expires: Date.now() + 600000 })
        res.setHeader('Set-Cookie', cookie('rc_login', browser, 600))
        const params = new URLSearchParams({
          response_type: 'code',
          client_id: clientId,
          scope: 'identify',
          redirect_uri: callback,
          state,
          code_challenge_method: 'S256',
          code_challenge: digest(verifier),
        })
        return redirect('https://discord.com/oauth2/authorize?' + params)
      }
      if (callbackRequest && (path === 'GET /api/twitch/callback' || url.searchParams.get('state')?.startsWith('twitch_'))) {
        const result = await twitch.finish(session, url, () => sessions.get(sid) === session && session.expires > Date.now())
        return redirect('/account/?twitch=' + result)
      }
      if (path === 'GET /api/discord/callback') {
        const state = url.searchParams.get('state')
        const pending = states.get(state)
        if (!pending || pending.browser !== cookies.rc_login) return redirect('/account?login=expired')
        states.delete(state)
        res.setHeader('Set-Cookie', cookie('rc_login', '', 0))
        if (url.searchParams.get('error')) return redirect('/account?login=cancelled')
        const code = url.searchParams.get('code')
        if (!code || (url.searchParams.has('iss') && url.searchParams.get('iss') !== 'https://discord.com'))
          return redirect('/account?login=expired')
        const exchange = await request('https://discord.com/api/oauth2/token', {
          method: 'POST',
          body: new URLSearchParams({
            grant_type: 'authorization_code',
            code,
            code_verifier: pending.verifier,
            client_id: clientId,
            redirect_uri: callback,
          }),
          signal: AbortSignal.timeout(9000),
        })
        if (!exchange.ok) return redirect('/account?login=failed')
        const { access_token } = await exchange.json()
        if (!access_token) return redirect('/account?login=failed')
        const profile = await request('https://discord.com/api/v10/users/@me', {
          headers: { authorization: 'Bearer ' + access_token },
          signal: AbortSignal.timeout(9000),
        })
        if (!profile.ok) return redirect('/account?login=failed')
        const { id, username, global_name } = await profile.json()
        if (!id || !username) return redirect('/account?login=failed')
        sessions.delete(sid)
        const key = nonce()
        sessions.set(key, {
          user: { id, username, name: global_name || username },
          expires: Date.now() + day * 1000,
        })
        res.setHeader('Set-Cookie', [cookie('rc_login', '', 0), cookie('rc_session', key, day)])
        if (!pending.register) return redirect('/account')
        // The player pressed the registration button before signing in.
        if (!players.opened(pending.register)) applications.register(pending.register, id)
        return redirect('/tournaments/' + pending.register + '/register/')
      }
      if (req.headers.origin !== root) return send(403, { error: 'origin' })
      if (path === 'POST /api/logout') {
        sessions.delete(sid)
        res.setHeader('Set-Cookie', cookie('rc_session', '', 0))
        return send(200, { ok: true })
      }
      if (path === 'PUT /api/profile' || path === 'POST /api/stats' || path === 'POST /api/twitch' || path === 'DELETE /api/twitch' ||
          (slug && (req.method === 'POST' || route === 'registration' && ['PUT', 'DELETE'].includes(req.method)))) {
        if (!session) return send(401, { error: 'Войдите в аккаунт ещё раз.' })
        if (req.headers['content-type'] !== 'application/json') return send(415, { error: 'format' })
        let body = ''
        req.setEncoding('utf8')
        for await (const chunk of req) {
          body += chunk
          if (body.length > (route === 'scrims' ? 32768 : 4096)) return send(413, { error: 'size' })
        }
        let input
        try {
          input = JSON.parse(body)
        } catch {
          return send(400, { error: 'format' })
        }
        if (sessions.get(sid) !== session || session.expires <= Date.now()) return send(401, { error: 'Сессия истекла.' })
        if (input?.owner !== session.user.id)
          return send(409, { error: 'Аккаунт изменился. Обновите страницу.' })
        const owner = session.user.id
        if (path === 'POST /api/twitch') {
          if (twitch.forOwner(owner)) return send(409, { error: 'Twitch уже привязан.' })
          return send(200, { url: twitch.start(session, root) })
        }
        if (path === 'DELETE /api/twitch') {
          if (!twitch.unlink(owner, input.id)) return send(409, { error: 'Привязка Twitch изменилась.' })
          for (const active of sessions.values()) if (active.user.id === owner) delete active.link
          return send(200, { twitch: null })
        }
        if (slug && route !== 'registration') return send(200, players.view(slug, route, owner, input, url.searchParams.get('roster')))
        if (slug && req.method === 'POST') return send(200, {entry: players.confirm(slug, owner, applications.registration(slug, owner)?.id, profile(owner), input)})
        if (slug && req.method === 'PUT') {
          if (players.opened(slug)) return send(409, {error: 'Список участников уже утверждён.'})
          return send(200, { registration: applications.register(slug, owner) })
        }
        if (slug) return players.withdraw(slug, owner, () => applications.withdraw(slug, owner, input.id))
          ? send(200, { registration: null })
          : send(409, { error: 'Регистрация изменилась. Обновите страницу.' })
        const current = profile(owner)
        const legacy = path === 'PUT /api/profile' && !('riotIds' in input) && 'riotId' in input
        const conflict = () => send(409, { error: 'Профиль обновлён в другой вкладке.' })
        if (!legacy && input.version !== current.version) return conflict()
        if (path === 'POST /api/stats') {
          if (!riotKey) return send(503, { error: 'Загрузка матчей пока недоступна.' })
          if (session.loading) return send(429, { error: 'Загрузка уже запущена в другой вкладке.' })
          const valid = () => sessions.get(sid) === session && session.expires > Date.now() &&
            profile(owner).version === current.version
          session.loading = true
          try {
            const result = await loadHistory(session, current.riotIds, valid)
            if (!valid()) return conflict()
            return send(200, result)
          } finally {
            session.loading = false
          }
        }
        const list = legacy ? [input.riotId, ...current.riotIds.slice(1)] : input.riotIds
        const error = validateAccounts(list)
        if (error) return send(422, {error})
        const riotIds = list.map(id => id.normalize())
        const avatar = legacy ? current.avatar : input.avatar ?? current.avatar
        if (typeof avatar !== 'string' || !Object.hasOwn(themes, avatar)) return send(422, {error: 'Неизвестный аватар.'})
        const role = input.role === undefined ? current.role : input.role
        if (role !== null && !roles.includes(role)) return send(422, {error: 'Неизвестная роль.'})
        const version = current.version + 1
        db.prepare('INSERT OR REPLACE INTO player_profiles(owner,riot_id,riot_ids,avatar,role,version) VALUES(?,?,?,?,?,?)')
          .run(owner, riotIds[0] || '', JSON.stringify(riotIds), avatar, role, version)
        for (const item of sessions.values()) {
          if (item.user.id === owner && item.history)
            for (const id of item.history.keys()) if (!riotIds.includes(id)) item.history.delete(id)
        }
        return send(200, profile(owner))
      }
      return send(404, { error: 'not found' })
    } catch (error) {
      if (error.status >= 400 && error.status < 500 && req.url.startsWith('/api/tournaments/')) return send(error.status, {error: error.message})
      if (req.url.startsWith('/api/discord/')) return redirect('/account?login=failed')
      return send(500, { error: 'Не удалось сохранить данные.' })
    }
  }
  return { handle, close: () => db.close() }
}
