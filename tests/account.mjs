import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import { createApi } from '../server/api.js'
import { validate } from '../src/roster.js'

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
  const team = {
    owner,
    team: 'Team Rift',
    id0: 'Rift#001',
    id1: 'Lake#123',
    id2: 'Edge#123',
    id3: 'Bolt#123',
    id4: 'Fish#123',
    id5: '',
  }
  assert.equal((await call('team', '', 'PUT', team)).status, 401)
  const first = await login()
  assert.equal((await profile(first)).user.id, '101')
  assert.equal((await call('team', first, 'PUT', team, 'https://other.invalid')).status, 403)
  assert.equal((await call('team', first, 'PUT', { ...team, id3: team.id0 })).status, 422)
  assert.equal((await call('team', first, 'PUT', team)).status, 200)
  assert.equal((await profile(first)).team.team, team.team)
  for (const field of ['id1', 'id5']) {
    const invalid = { ...team, [field]: 'Rift #001' }
    assert.match(validate(invalid), /пробелы/)
    assert.equal((await call('team', first, 'PUT', invalid)).status, 422)
    assert.equal((await profile(first)).team[field], team[field])
  }
  const spaced = { ...team, id1: 'Blue Fox#RU1' }
  assert.equal(validate(spaced), '')
  assert.equal((await call('team', first, 'PUT', spaced)).status, 200)
  assert.equal((await profile(first)).team.id1, spaced.id1)
  owner = '102'
  const second = await login()
  assert.equal((await profile(second)).team, null)
  assert.equal((await call('team', second, 'PUT', team)).status, 409)
  await call('logout', first, 'POST')
  assert.equal((await profile(first)).user, null)
  owner = '101'
  assert.equal((await profile(await login())).team.team, team.team)
  console.log('Discord PKCE, account storage, isolation and logout passed with mock provider.')
} finally {
  server.close()
  api.close()
}
