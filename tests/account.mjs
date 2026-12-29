import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createApi } from '../server/api.js'

// Exercise the real redirects, cookie handling and SQLite without external calls.
let owner = '101',
  challenge
async function discord(url, options) {
  if (url.endsWith('/oauth2/token')) {
    assert.equal(options.body.get('code'), 'receipt')
    assert.equal(
      createHash('sha256').update(options.body.get('code_verifier')).digest('base64url'),
      challenge,
    )
    return Response.json({ access_token: 'test_access_token' })
  }
  assert.equal(options.headers.authorization, 'Bearer test_access_token')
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
try {
  const input = { owner, riotId: 'Player One#RU1' }
  const save = (cookie, data) => call('profile', cookie, 'PUT', data)
  assert.equal((await save('', input)).status, 401)
  const first = await login()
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
  const sync = cookie => call('stats', cookie, 'POST', {owner:'101',version:version+1})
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
  const application = {owner, version:version+1, riotId:edited.riotId, role:'Лес'}
  assert.equal((await call(path, '', 'PUT', application)).status,401)
  assert.equal((await call(path, first, 'PUT', {...application, version})).status,409)
  assert.equal((await call(path, first, 'PUT', {...application, riotId:'Other#RU1'})).status,422)
  assert.equal((await call(path, first, 'PUT', {...application, role:'guest'})).status,422)
  assert.equal((await call('tournaments/constructor/registration', first, 'PUT', application)).status,404)
  const registration = await call(path, first, 'PUT', application)
  assert.equal(registration.status,201)
  const { registration: saved } = await registration.json()
  assert.equal(saved.riotId, edited.riotId)
  assert.equal((await call(path, first, 'PUT', {...application, riotId:'West#EUW'})).status,409)
  assert.equal((await (await call(path)).json()).registration,null)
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
  assert.equal((await call(path, second, 'PUT', {...other, version:1, role:'Центр'})).status,409)
  assert.equal((await call(path, second, 'DELETE', {owner, version:1, id:saved.id})).status,409)
  await call('logout', first, 'POST')
  assert.equal((await profile(first)).user, null)
  assert.equal((await profile(first)).riotId, null)
  assert.equal((await save(first, edited)).status, 401)
  owner = '101'
  const requests = 'tournament-requests'
  const brief = {id:crypto.randomUUID(), customer:'Клуб', email:'club@example.org', game:'LoL', dates:'', details:'На 8 команд'}
  const submit = data => call(requests, '', 'POST', data)
  assert.equal((await submit({...brief, email:'bad'})).status,422)
  assert.equal((await submit({...brief, details:' '})).status,422)
  assert.equal((await call(requests, '', 'POST', brief, 'https://other.invalid')).status,403)
  assert.equal((await submit(brief)).status,201)
  assert.equal((await call(requests,second)).status,404)
  api.close()
  api = createApi(options)
  assert.deepEqual(await (await submit(brief)).json(), {id:brief.id})
  assert.equal((await submit({...brief, customer:'Другой'})).status,409)
  for (let i=0; i<6; i++)
    assert.equal((await submit({...brief, id:crypto.randomUUID()})).status, i===5 ? 429 : 201)
  const restored = await login('rift-crown')
  assert.deepEqual((await (await call(path,restored)).json()).registration,saved)
  const cancel = id => call(path, restored, 'DELETE', {...application, id})
  assert.equal((await cancel('stale')).status,409)
  assert.equal((await cancel(saved.id)).status,200)
  assert.equal((await (await call(path,restored)).json()).registration,null)
  assert.equal((await call(path,restored,'PUT',application)).status,201)
  assert.equal((await cancel(saved.id)).status,409)
  assert.equal((await profile(restored)).riotId, edited.riotId)
  assert.deepEqual((await profile(restored)).riotIds, riotIds)
  rateLimit = true
  assert.match((await (await sync(restored)).json()).error, /Лимит/)
  assert.equal((await save(restored,{...change, version:version+1, riotIds:[]})).status,200)
  assert.deepEqual((await profile(restored)).riotIds, [])
  assert.equal((await profile(restored)).riotId,null)
  console.log('Discord PKCE, Riot ID edits, registrations, customer requests, restart, isolation and logout passed with mock provider.')
} finally {
  server.close()
  api.close()
  rmSync(folder, {recursive:true, force:true})
}
