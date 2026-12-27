import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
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
const api = createApi({ clientId: '123456789012345678', request: discord, file: ':memory:' })
const server = createServer(api.handle)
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
async function login() {
  const start = await call('discord/login')
  const url = new URL(start.headers.get('location'))
  assert.equal(url.origin, 'https://discord.com')
  assert.equal(url.searchParams.get('scope'), 'identify')
  assert.equal(url.searchParams.get('redirect_uri'), base + '/api/discord/callback')
  challenge = url.searchParams.get('code_challenge')
  const binding = start.headers.get('set-cookie').split(';')[0]
  const path = 'discord/callback?code=receipt&state=' + url.searchParams.get('state')
  assert.equal((await call(path)).headers.get('location'), '/account?login=expired')
  const result = await call(path, binding)
  assert.equal(result.headers.get('location'), '/account')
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
  owner = '102'
  const second = await login()
  assert.equal((await profile(second)).riotId, null)
  assert.equal((await save(second, edited)).status, 409)
  assert.equal((await profile(second)).riotId, null)
  await call('logout', first, 'POST')
  assert.equal((await profile(first)).user, null)
  assert.equal((await profile(first)).riotId, null)
  assert.equal((await save(first, edited)).status, 401)
  owner = '101'
  assert.equal((await profile(await login())).riotId, edited.riotId)
  console.log('Discord PKCE, Riot ID edits, isolation and logout passed with mock provider.')
} finally {
  server.close()
  api.close()
}
