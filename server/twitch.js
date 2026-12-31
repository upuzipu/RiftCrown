// Verify identity once. The database never receives provider tokens or unrelated connections.
export function twitchLinks(db, { clientId, twitchClientId, request, nonce, digest }) {
  db.exec('CREATE TABLE IF NOT EXISTS twitch_links (owner TEXT PRIMARY KEY, id TEXT UNIQUE NOT NULL, name TEXT NOT NULL)')
  const get = db.prepare('SELECT id,name FROM twitch_links WHERE owner=?')
  const add = db.prepare('INSERT INTO twitch_links(owner,id,name) VALUES(?,?,?) ON CONFLICT DO NOTHING')
  const remove = db.prepare('DELETE FROM twitch_links WHERE owner=? AND id=?')
  const direct = !!twitchClientId
  const provider = direct ? 'twitch' : 'discord'
  const app = twitchClientId || clientId
  const callback = '/api/' + provider + '/callback'
  const oauth = direct ? 'https://id.twitch.tv/oauth2' : 'https://discord.com/api/oauth2'

  function start(session, root) {
    const verifier = nonce()
    const state = 'twitch_' + nonce()
    session.link = { state, verifier, expires: Date.now() + 600000 }
    const params = new URLSearchParams({
      client_id: app, response_type: 'code', redirect_uri: root + callback,
      scope: direct ? 'openid' : 'identify connections', state,
      code_challenge_method: 'S256', code_challenge: digest(verifier),
    })
    if (direct) params.set('force_verify', 'true')
    return (direct ? oauth : 'https://discord.com/oauth2') + '/authorize?' + params
  }

  async function identity(token, owner) {
    const read = async url => {
      const response = await request(url, {
        headers: { authorization: (direct ? 'OAuth ' : 'Bearer ') + token },
        signal: AbortSignal.timeout(9000),
      })
      if (!response.ok) throw Error('Identity check failed')
      return response.json()
    }
    if (direct) {
      const user = await read(oauth + '/validate')
      if (user.client_id !== app) throw Error('Unexpected Twitch client')
      return { id: user.user_id, name: user.login }
    }
    const user = await read('https://discord.com/api/v10/users/@me')
    if (user.id !== owner) throw Error('Discord account changed')
    const connections = await read('https://discord.com/api/v10/users/@me/connections')
    return connections.find(item => item.type === 'twitch' && item.verified === true && !item.revoked)
  }

  async function finish(session, url, current) {
    const pending = session?.link
    const params = url.searchParams
    if (!pending?.state || pending.state !== params.get('state') || url.pathname !== callback) return 'expired'
    // Consume the URL now but let unlink or a newer request cancel the exchange in flight.
    pending.state = null
    try {
      if (pending.expires <= Date.now()) return 'expired'
      if (params.has('error')) return 'cancelled'
      const code = params.get('code')
      if (!code || (params.has('iss') && params.get('iss') !== new URL(oauth).origin)) return 'failed'
      const exchange = await request(oauth + '/token', {
        method: 'POST', signal: AbortSignal.timeout(9000),
        body: new URLSearchParams({
          client_id: app, grant_type: 'authorization_code', code, code_verifier: pending.verifier,
          redirect_uri: url.origin + callback,
        }),
      })
      if (!exchange.ok) return 'failed'
      const { access_token } = await exchange.json()
      if (!access_token) return 'failed'
      const owner = session.user.id
      const account = await identity(access_token, owner)
      if (!current() || session.link !== pending || pending.expires <= Date.now()) return 'expired'
      if (!account) return 'missing'
      const { id, name } = account
      if (!/^\d{1,24}$/.test(id) || typeof name !== 'string' || !name.trim() || name.length > 100) return 'failed'
      return add.run(owner, id, name).changes ? 'linked' : 'taken'
    } catch {
      return 'failed'
    } finally {
      if (session.link === pending) delete session.link
    }
  }

  return {
    provider, start, finish,
    forOwner: owner => get.get(owner) ?? null,
    unlink: (owner, id) => typeof id === 'string' && remove.run(owner, id).changes === 1,
  }
}
