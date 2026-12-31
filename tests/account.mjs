import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createApi } from '../server/api.js'

// Exercise the real redirects, cookie handling and SQLite without external calls.
let owner = '101',
  challenge
let connections = []
let tokenClient = 'ctl-public'
async function discord(url, options) {
  if (url.endsWith('/oauth2/token')) {
    assert.equal(options.body.get('code'), 'receipt')
    assert.equal(
      createHash('sha256').update(options.body.get('code_verifier')).digest('base64url'),
      challenge,
    )
    return Response.json({ access_token: 'test_access_token' })
  }
  if (url === 'https://id.twitch.tv/oauth2/validate') {
    assert.equal(options.headers.authorization, 'OAuth test_access_token')
    return Response.json({ client_id: tokenClient, user_id: '412', login: 'example_channel' })
  }
  assert.equal(options.headers.authorization, 'Bearer test_access_token')
  if (url.endsWith('/@me/connections')) return Response.json(connections)
  assert.equal(url, 'https://discord.com/api/v10/users/@me')
  return Response.json({ id: owner, username: 'captain' + owner, global_name: 'Rift captain' })
}
let calls = 0, rateLimit = false
async function riotRequest(url, options) {
  calls++
  assert.equal(options.headers['X-Riot-Token'], 'test-riot')
  assert(url.startsWith('https://europe.api.riotgames.com/'))
  if (rateLimit) return new Response(null, {status:429, headers:{'Retry-After':'12'}})
  if (url.includes('/accounts/by-riot-id/')) return Response.json({puuid: url.includes('West') ? 'western' : 'east'})
  if (url.includes('/ids?')) {
    if (url.includes('western')) return Response.json(['EUW1_12','EUW1_12'])
    return Response.json(Array.from({length:11}, (_,i) => 'RU_' + i))
  }
  if (/\/(RU_[01]|EUW1_12)$/.test(url)) return Response.json({info:{
    queueId: url.endsWith('RU_1') ? 440 : 420, gameDuration: 1680, gameStartTimestamp: Date.now(),
    teams: [{teamId:200, objectives:{tower:{kills:8}, dragon:{kills:3}, baron:{kills:1}}}],
    participants: Array.from({length:10}, (_,i) => ({
      puuid: i === 0 ? 'east' : i === 5 ? 'western' : 'opponent' + i, teamId: i < 5 ? 200 : 100, win: i < 5,
      teamPosition: ['TOP','JUNGLE','MIDDLE','BOTTOM','UTILITY'][i%5],
      championName: 'Champion' + i, champLevel: 14, kills: 4, deaths: 4, assists: 9,
      totalMinionsKilled: 160, neutralMinionsKilled: 10, totalDamageDealtToChampions: 24000,
      goldEarned: 11000, visionScore: 18, item0: 3078, item6: 3340,
    })),
  }})
  return Response.json({info:{gameStartTimestamp:Date.now(),participants:[
    {puuid:'east',win:true},{puuid:'western',win:false},{puuid:'opponent',win:true},
  ]}})
}
const folder = mkdtempSync(join(tmpdir(), 'ctl-test-'))
const options = { riotKey: 'test-riot', riotRequest, clientId: '123456789012345678', request: discord, file: join(folder, 'test.sqlite') }
let api = createApi(options)
const server = createServer((req, res) => api.handle(req, res))
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = 'http://127.0.0.1:' + server.address().port
const call = (path, cookie = '', method = 'GET', data, origin = base) =>
  fetch(base + '/api/' + path, {
    redirect: 'manual',
    method,
    body: data ? JSON.stringify(data) : undefined,
    headers: { Cookie: cookie, Origin: origin, 'Content-Type': 'application/json' },
  })
const profile = async (cookie) => (await call('me', cookie)).json()
async function login(register = '') {
  const start = await call('discord/login?register=' + register)
  const url = new URL(start.headers.get('location'))
  assert.equal(url.origin, 'https://discord.com')
  assert.equal(url.searchParams.get('scope'), 'identify')
  assert.equal(url.searchParams.get('redirect_uri'), base + '/api/discord/callback')
  challenge = url.searchParams.get('code_challenge')
  const binding = start.headers.get('set-cookie').split(';')[0]
  const path = 'discord/callback?code=receipt&state=' + url.searchParams.get('state')
  assert.equal((await call(path)).headers.get('location'), '/account?login=expired')
  const result = await call(path, binding)
  assert.equal(result.headers.get('location'), register === 'rift-crown' ? '/tournaments/rift-crown/register/' : '/account')
  assert.equal((await call(path, binding)).headers.get('location'), '/account?login=expired')
  const session = result.headers.getSetCookie().find((s) => s.startsWith('rc_session='))
  assert.match(session, /HttpOnly/)
  return session.split(';')[0]
}
async function twitch(cookie, direct = false) {
  const start = await call('twitch', cookie, 'POST', { owner })
  assert.equal(start.status, 200)
  const url = new URL((await start.json()).url)
  assert.equal(url.origin, direct ? 'https://id.twitch.tv' : 'https://discord.com')
  assert.equal(url.searchParams.get('scope'), direct ? 'openid' : 'identify connections')
  const callback = (direct ? 'twitch' : 'discord') + '/callback'
  assert.equal(url.searchParams.get('redirect_uri'), base + '/api/' + callback)
  challenge = url.searchParams.get('code_challenge')
  assert(challenge)
  return callback + '?code=receipt&state=' + url.searchParams.get('state')
}
const finish = async (path, cookie) => (await call(path, cookie)).headers.get('location')
try {
  const input = { owner, riotId: 'Player One#RU1' }
  const save = (cookie, data) => call('profile', cookie, 'PUT', data)
  assert.equal((await save('', input)).status, 401)
  const first = await login()
  assert.equal((await call('twitch', '', 'POST', {owner})).status, 401)
  assert.equal((await call('twitch', first, 'POST', {owner: '102'})).status, 409)
  const cancelLink = await twitch(first)
  assert.equal(await finish(cancelLink + '&error=access_denied', first), '/account/?twitch=cancelled')
  assert.equal(await finish(cancelLink, first), '/account/?twitch=expired')
  connections = [
    { type: 'youtube', id: '108', name: 'other', verified: true },
    { type: 'twitch', id: '411', name: 'fake', verified: false },
    { type: 'twitch', id: '412', name: 'old', verified: true, revoked: true },
  ]
  assert.equal(await finish(await twitch(first), first), '/account/?twitch=missing')
  const secondSession = await login()
  const differentOwner = await twitch(first)
  owner = '102'
  assert.equal(await finish(differentOwner, first), '/account/?twitch=failed')
  owner = '101'
  const stale = await twitch(secondSession)
  const staleChallenge = challenge
  const link = await twitch(first)
  assert.equal(await finish(link, secondSession), '/account/?twitch=expired')
  connections.push({ type: 'twitch', id: '412', name: 'example_channel', verified: true })
  assert.equal(await finish(link, first), '/account/?twitch=linked')
  assert.equal(await finish(link, first), '/account/?twitch=expired')
  const verified = { id: '412', name: 'example_channel' }
  assert.deepEqual((await profile(first)).twitch, verified)
  assert(!JSON.stringify(await profile(first)).includes('test_access_token'))
  assert.equal((await call('twitch', first, 'DELETE', {owner, id: '411'})).status, 409)
  assert.equal((await call('twitch', first, 'DELETE', {owner, id: verified.id})).status, 200)
  challenge = staleChallenge
  assert.equal(await finish(stale, secondSession), '/account/?twitch=expired')
  assert.equal((await profile(first)).twitch, null)
  assert.equal(await finish(await twitch(first), first), '/account/?twitch=linked')
  owner = '102'
  const rival = await login()
  assert.equal((await profile(rival)).twitch, null)
  assert.equal(await finish(await twitch(rival), rival), '/account/?twitch=taken')
  assert.equal((await call('twitch', rival, 'DELETE', {owner: '101', id: '412'})).status, 409)
  owner = '101'
  assert.equal((await profile(first)).user.id, '101')
  assert.equal((await profile(first)).riotId, null)
  assert(!('team' in await profile(first)))
  assert.equal((await call('team', first, 'PUT', input)).status, 404)
  assert.equal((await call('profile', first, 'PUT', input, 'https://other.invalid')).status, 403)
  for (const riotId of [false, 'AB#RU1', 'Игрок #RU1', 'Игрок#RU', ' #RU1', 'Игрок#123456', 'Name#TAG#TAG']) {
    assert.equal((await save(first, { owner, riotId })).status, 422)
  }
  assert.equal((await save(first, input)).status, 200)
  assert.equal((await profile(first)).riotId, input.riotId)
  const edited = { owner, riotId: 'Игрок#123' }
  assert.equal((await save(first, edited)).status, 200)
  const version = (await profile(first)).version
  const riotIds = [edited.riotId, 'West#EUW']
  const change = {owner, version, avatar:'peri', riotIds}
  assert.equal((await save(first, {...change, riotIds:['West#EUW', 'WE st#euw']})).status, 422)
  assert.equal((await save(first, {...change, avatar:'constructor'})).status, 422)
  assert.equal((await save(first, change)).status, 200)
  assert.equal((await save(first, change)).status, 409)
  assert.deepEqual((await profile(first)).riotIds, riotIds)
  assert.equal((await profile(first)).avatar,'peri')
  const sync = (cookie, current = version + 1) => call('stats', cookie, 'POST', {owner:'101',version:current})
  assert.equal((await sync('')).status, 401)
  const batch = await sync(first)
  assert.equal(batch.headers.get('cache-control'),'no-store')
  assert.equal((await batch.json()).more,true)
  const history = await (await sync(first)).json()
  assert.equal(history.more,false)
  assert.deepEqual(history.series.map(rows=>rows.reduce((n,r)=>n+r.games,0)), [11,1])
  assert.deepEqual(history.series.map(rows=>rows.reduce((n,r)=>n+r.wins,0)), [11,0])
  assert.equal(history.solo.length, 2)
  const game = history.solo.find(match => match.id === 'RU_0')
  const west = history.solo.find(match => match.id === 'EUW1_12')
  assert.deepEqual(game.sides.map(side => side.team.name), ['Красная', 'Синяя'])
  assert.deepEqual(west.sides.map(side => side.team.name), ['Синяя', 'Красная'])
  assert.deepEqual(game.sides.map(side => side.team.color), ['red', 'blue'])
  assert.deepEqual(west.sides.map(side => side.team.color), ['blue', 'red'])
  assert(west.sides[0].players.some(player => player.self))
  assert.equal(game.account, edited.riotId)
  assert.equal(game.seconds, 1680)
  assert.deepEqual(game.sides.map(side => side.players.length), [5, 5])
  assert.equal(game.sides[0].towers, 8)
  const me = game.sides[0].players.find(p => p.self)
  assert.equal(me.cs, 170)
  assert.deepEqual(me.items, [3078,0,0,0,0,0,3340])
  assert(!JSON.stringify(history).includes('puuid'))
  assert(!JSON.stringify(history).includes('opponent'))
  const count = calls
  assert.deepEqual((await (await sync(first)).json()).solo, history.solo)
  assert.equal(calls,count)
  const path = 'tournaments/rift-crown/registration'
  const application = {owner}
  assert.equal((await call(path, '', 'PUT', application)).status,401)
  assert.equal((await call(path, first, 'PUT', {owner:'102'})).status,409)
  assert.equal((await call('tournaments/constructor/registration', first, 'PUT', application)).status,404)
  const registration = await call(path, first, 'PUT', application)
  assert.equal(registration.status,200)
  const { registration: saved } = await registration.json()
  assert.deepEqual(Object.keys(saved), ['id'])
  assert.deepEqual((await (await call(path, first, 'PUT', application)).json()).registration, saved)
  assert.equal((await (await call(path)).json()).registration,null)
  // The role is part of the profile and older clients that omit it do not erase it.
  assert.equal((await profile(first)).role, null)
  assert.equal((await save(first, {...change, version:version+1, role:'guest'})).status, 422)
  assert.equal((await save(first, {...change, version:version+1, role:'Лес'})).status, 200)
  assert.equal((await save(first, {...change, version:version+2})).status, 200)
  assert.equal((await (await call(path, first)).json()).role, 'Лес')
  owner = '102'
  const second = await login()
  assert.equal((await profile(second)).riotId, null)
  assert.equal((await save(second, edited)).status, 409)
  assert.equal((await profile(second)).riotId, null)
  assert.equal((await sync(second)).status,409)
  assert.deepEqual((await profile(second)).riotIds,[])
  assert.equal((await profile(second)).avatar,'crown')
  assert.equal((await (await call(path, second)).json()).registration,null)
  assert.equal((await call(path, second, 'DELETE', {...application, id:saved.id})).status,409)
  const other = {owner, riotId:'И ГРОК#123'}
  assert.equal((await save(second, other)).status,200)
  assert.equal((await call(path, second, 'DELETE', {owner, id:saved.id})).status,409)
  await call('logout', first, 'POST')
  assert.equal((await profile(first)).user, null)
  assert.equal((await profile(first)).riotId, null)
  assert.equal((await save(first, edited)).status, 401)
  owner = '101'
  assert.equal((await call('tournament-requests', '', 'POST', {email:'club@example.org'})).status,404)
  assert.equal((await call('tournament-requests',second)).status,404)
  api.close()
  api = createApi({ ...options, twitchClientId: 'ctl-public' })
  const restored = await login('rift-crown')
  assert.deepEqual((await profile(restored)).twitch, verified)
  assert.equal((await call('twitch', restored, 'DELETE', {owner, id: verified.id})).status, 200)
  assert.equal((await profile(restored)).twitch, null)
  tokenClient = 'unrelated-app'
  assert.equal(await finish(await twitch(restored, true), restored), '/account/?twitch=failed')
  assert.equal((await profile(restored)).twitch, null)
  tokenClient = 'ctl-public'
  assert.equal(await finish(await twitch(restored, true), restored), '/account/?twitch=linked')
  assert.deepEqual((await profile(restored)).twitch, verified)
  assert.deepEqual((await (await call(path,restored)).json()).registration,saved)
  const cancel = id => call(path, restored, 'DELETE', {...application, id})
  assert.equal((await cancel('stale')).status,409)
  assert.equal((await cancel(saved.id)).status,200)
  assert.equal((await (await call(path,restored)).json()).registration,null)
  assert.equal((await call(path,restored,'PUT',application)).status,200)
  assert.equal((await cancel(saved.id)).status,409)
  assert.equal((await profile(restored)).riotId, edited.riotId)
  assert.deepEqual((await profile(restored)).riotIds, riotIds)
  rateLimit = true
  assert.match((await (await sync(restored, version + 3)).json()).error, /Лимит/)
  assert.equal((await save(restored,{...change, version:version+3, riotIds:[]})).status,200)
  assert.deepEqual((await profile(restored)).riotIds, [])
  assert.equal((await profile(restored)).riotId,null)
  assert.equal((await cancel((await (await call(path,restored)).json()).registration.id)).status,200)
  // Pressing the button before signing in registers a player with an empty profile.
  owner = '103'
  const newcomer = await (await call(path, await login('rift-crown'))).json()
  assert(newcomer.registration.id)
  assert.deepEqual(newcomer.riotIds, [])
  api.close()

  // Applications from the version with a role and Riot ID in the form move to the profile.
  const file = join(folder, 'old.sqlite')
  let db = new DatabaseSync(file)
  db.exec(`
    CREATE TABLE player_profiles (owner TEXT PRIMARY KEY, riot_id TEXT NOT NULL, riot_ids TEXT,
      avatar TEXT NOT NULL DEFAULT 'crown', version INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE registrations (id TEXT PRIMARY KEY, tournament TEXT NOT NULL, owner TEXT NOT NULL,
      riot_id TEXT NOT NULL, riot_key TEXT NOT NULL, role TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(tournament,owner), UNIQUE(tournament,riot_key));
    INSERT INTO player_profiles VALUES ('101','One#RU1','["One#RU1","Two#RU1"]','peri',4), ('102','Three#RU1','["Three#RU1"]','crown',1);
    INSERT INTO registrations VALUES ('a','rift-crown','101','Two#RU1','two#ru1','Центр','2026-12-01'),
      ('b','rift-crown','102','Gone#RU1','gone#ru1','Верх','2026-12-02');
  `)
  db.close()
  createApi({...options, file}).close()
  api = createApi({...options, file})
  db = new DatabaseSync(file, {readOnly:true})
  assert.deepEqual(db.prepare('SELECT id,owner,created_at FROM tournament_players ORDER BY id').all().map(row => Object.values(row)),
    [['a','101','2026-12-01'], ['b','102','2026-12-02']])
  assert.deepEqual(db.prepare('SELECT riot_id,riot_ids,role,version FROM player_profiles ORDER BY owner').all().map(row => Object.values(row)),
    [['Two#RU1','["Two#RU1","One#RU1"]','Центр',5], ['Three#RU1','["Three#RU1"]','Верх',2]])
  assert.equal(db.prepare('SELECT count(riot_id) AS n FROM registrations').get().n, 2)
  db.close()
  console.log('Discord PKCE, Riot ID edits, registrations, disabled order endpoint, restart, isolation and logout passed with mock provider.')
} finally {
  server.close()
  api.close()
  rmSync(folder, {recursive:true, force:true})
}
