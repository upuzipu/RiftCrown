import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createApi } from '../server/api.js'

const folder = await mkdtemp(join(tmpdir(), 'rift-draft-'))
const options = { file: join(folder, 'draft.sqlite'), draftKey: 'test-organizer-key', clock: () => now }
let now = 1000000
let api = createApi(options)
const server = createServer((req, res) => api.handle(req, res))
try {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const origin = 'http://127.0.0.1:' + server.address().port
  const rooms = '/api/draft/rooms'
  const pool = Array.from({ length: 60 }, (_, i) => 'Champion ' + (i + 1))
  const setup = {
    tournament: 'Rift Crown', match: 'Полуфинал', teams: ['Rift', 'North'],
    bestOf: 3, mode: 'fearless', blue: 0, seconds: 30, timeout: 'pause', pool,
  }
  async function call(path, secret, data, status = 200, site = origin) {
    const response = await fetch(origin + path, {
      method: data ? 'POST' : 'GET',
      headers: { Origin: site, ...(secret ? { Authorization: 'Bearer ' + secret } : {}) },
      body: data ? JSON.stringify(data) : undefined,
    })
    const json = await response.json()
    assert.equal(response.status, status, JSON.stringify(json))
    return { json, response }
  }
  await call(rooms, null, setup, 403)
  await call(rooms, options.draftKey, { ...setup, pool: pool.slice(0, 20) }, 400)
  for (const mode of ['classic', 'fearless']) {
    const { json: { room, links } } = await call(rooms, options.draftKey, { ...setup, mode }, 201)
    const privatePath = rooms + '/' + room
    const publicPath = '/api/public/matches/' + room
    let state = (await call(privatePath, links.judge)).json
    const act = async (role, data, status = 200) => {
      const result = await call(privatePath, links[role], { revision: state.revision, ...data }, status)
      if (status === 200) state = result.json
    }
    await act('viewer', { action: 'start', blue: 0 }, 403)
    await act('judge', { action: 'start', blue: 0 })
    assert.deepEqual(state.order.map((step) => step.team), [0,1,0,1,0,1,0,1,1,0,0,1,1,0,1,0,1,0,0,1])
    await act('team1', { action: 'lock', champion: pool[0] }, 403)
    await act('team0', { action: 'lock', champion: pool[0] })
    await act('team0', { action: 'lock', champion: pool[1], revision: state.revision - 1 }, 409)
    await act('team1', { action: 'lock', champion: pool[0] }, 409)
    await act('judge', { action: 'pause' })
    await act('judge', { action: 'undo' })
    await act('judge', { action: 'resume' })
    assert.deepEqual(state.moves, [])
    assert(state.events.some((event) => event.type === 'undo'))
    now += 30000
    state = (await call(privatePath, links.judge)).json
    assert.equal(state.phase, 'paused')
    await act('judge', { action: 'resume' })
    const deadline = state.deadline
    api.close()
    api = createApi(options)
    state = (await call(privatePath, links.team0)).json
    assert.equal(state.deadline, deadline)
    assert.equal(state.role, 'team0')
    for (const champion of pool.slice(0, 20)) await act('team' + state.turn.team, { action: 'lock', champion })
    await act('judge', { action: 'result', winner: 0 })
    assert.deepEqual(state.score, [1, 0])
    await act('judge', { action: 'start', blue: 1 })
    assert.equal(state.turn.team, 1)
    assert.equal(state.available.includes(pool[6]), mode === 'classic')
    if (mode === 'fearless') await act('team1', { action: 'lock', champion: pool[6] }, 409)
    else await act('team1', { action: 'lock', champion: pool[6] })
    while (state.turn) await act('team' + state.turn.team, { action: 'lock', champion: state.available[0] })
    await act('judge', { action: 'result', winner: 0 })
    const { json: publicState, response } = await call(publicPath, null, null, 200, 'https://viewer.example')
    assert.equal(response.headers.get('access-control-allow-origin'), '*')
    assert.equal(publicState.phase, 'ended')
    assert.equal(publicState.map, 2)
    assert.equal(publicState.games.length, 2)
    assert.deepEqual(publicState.events, state.events)
    assert(!['role', 'roles', 'available', 'pool', 'links'].some((field) => Object.hasOwn(publicState, field)))
    assert(!Object.values(links).some((secret) => JSON.stringify(publicState).includes(secret)))
  }
  const { json: { room, links } } = await call(rooms, options.draftKey, { ...setup, timeout: 'auto' }, 201)
  await call(rooms + '/' + room, links.judge, { revision: 0, action: 'start', blue: 0 })
  now += 61000
  const { json: automatic } = await call('/api/public/matches/' + room)
  assert.deepEqual(automatic.moves.map((move) => move.champion), pool.slice(0, 2))
  assert.equal(automatic.deadline - now, 29000)
  console.log('Draft permissions, turns, timeout, correction, persistent restart, series and public feed passed.')
} finally {
  await new Promise((resolve) => server.close(resolve))
  api.close()
  await rm(folder, { recursive: true })
}
