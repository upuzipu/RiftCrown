import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createApi } from '../server/api.js'
import { act, countdown, createRoom, upgrade } from '../src/champion-draft.js'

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
  // The coin is fair, so a test that needs the first team on the blue side opens rooms until it falls that way.
  async function open(settings) {
    for (;;) {
      const { json } = await call(rooms, options.draftKey, settings, 201)
      const { json: state } = await call(rooms + '/' + json.room, json.links.judge, { revision: 0, action: 'toss' })
      if (state.toss === 0) return json
    }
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
    const { room, links } = await open({ ...setup, mode })
    const privatePath = rooms + '/' + room
    const publicPath = '/api/public/matches/' + room
    let state = (await call(privatePath, links.judge)).json
    const act = async (role, data, status = 200) => {
      const result = await call(privatePath, links[role], { revision: state.revision, ...data }, status)
      if (status === 200) state = result.json
    }
    // Both captains are ready: the countdown is the same for everybody, then the first turn has its whole time.
    const begin = async () => {
      await act('team0', { action: 'ready' })
      await act('team1', { action: 'ready' })
      assert.deepEqual([state.phase, state.deadline, state.turn], ['countdown', now + countdown, null])
      now += countdown
      state = (await call(privatePath, links.judge)).json
      assert.deepEqual([state.phase, state.deadline], ['draft', now + 30000])
    }
    await act('viewer', { action: 'ready' }, 403)
    await act('judge', { action: 'ready' }, 409)
    await act('judge', { action: 'start', blue: 0 }, 409)
    await begin()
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
    assert.equal(state.phase, 'roles')
    await act('judge', { action: 'result', winner: 0 }, 409)
    // The rival sees the lanes only after both teams confirm.
    await act('team0', { action: 'lanes', a: 0, b: 4 })
    assert.deepEqual(state.lanes, [[4,1,2,3,0], [0,1,2,3,4]])
    assert.deepEqual((await call(privatePath, links.team1)).json.lanes[0], [0,1,2,3,4])
    assert.deepEqual((await call(publicPath)).json.lanes[0], [0,1,2,3,4])
    await act('team0', { action: 'confirm' })
    await act('team0', { action: 'lanes', a: 0, b: 1 }, 409)
    await act('team1', { action: 'confirm' })
    assert.equal(state.phase, 'playing')
    assert.deepEqual((await call(publicPath)).json.lanes[0], [4,1,2,3,0])
    await act('judge', { action: 'result', winner: 0 })
    assert.deepEqual(state.score, [1, 0])
    assert.equal(state.blue, state.teams[1])
    await act('judge', { action: 'sides', blue: 1 })
    await begin()
    assert.equal(state.turn.team, 1)
    assert.equal(state.available.includes(pool[6]), mode === 'classic')
    if (mode === 'fearless') await act('team1', { action: 'lock', champion: pool[6] }, 409)
    else await act('team1', { action: 'lock', champion: pool[6] })
    while (state.turn) await act('team' + state.turn.team, { action: 'lock', champion: state.available[0] })
    await act('judge', { action: 'reveal' })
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
  {
    // The coin: nothing starts before it, only the judge tosses it, and only once.
    const { json: { room, links } } = await call(rooms, options.draftKey, setup, 201)
    const path = rooms + '/' + room
    await call(path, links.team0, { revision: 0, action: 'ready' }, 409)
    await call(path, links.judge, { revision: 0, action: 'start', blue: 0 }, 409)
    await call(path, links.team0, { revision: 0, action: 'toss' }, 403)
    await call(path, null, { revision: 0, action: 'toss' }, 403)
    assert.equal((await call(path)).json.toss, null)
    const { json: state } = await call(path, links.judge, { revision: 0, action: 'toss' })
    assert([0, 1].includes(state.toss))
    assert.deepEqual([state.blueSide, state.first, state.events.at(-1).type, state.events.at(-1).blue], [state.toss, state.toss, 'toss', state.toss])
    await call(path, links.judge, { revision: 1, action: 'toss' }, 409)
    assert.equal((await call('/api/public/matches/' + room)).json.toss, state.toss)

    const total = 10000
    let blue = 0
    for (let index = 0; index < total; index++) {
      const toss = createRoom(setup)
      act(toss, 'judge', { action: 'toss', revision: 0 }, 0)
      blue += toss.toss
    }
    assert(Math.abs(blue / total - 0.5) < 0.025, 'The coin is not fair: ' + blue)
    // Rooms saved before the coin: a series that runs goes on, a new one gets the toss.
    const old = createRoom(setup)
    delete old.toss
    assert.equal(upgrade(old).toss, null)
    assert.equal(upgrade({ ...old, request: { kind: 'swap' } }).request, null)
    assert.equal(upgrade({ ...old, phase: 'draft', blue: 1 }).toss, 1)
  }
  {
    // Hovers, an empty ban, repicks with the consent of the rival, ironman.
    const { room, links } = await open({ ...setup, mode: 'ironman' })
    const path = rooms + '/' + room
    let state = (await call(path, links.judge)).json
    const act = async (role, data, status = 200) => {
      const { json } = await call(path, links[role], { revision: state.revision, ...data }, status)
      if (status === 200) state = json
    }
    await act('judge', { action: 'sides', blue: 1, first: 1 }, 409)
    await act('judge', { action: 'sides', blue: 0, first: 1 })
    await act('team0', { action: 'ready' })
    assert.equal(state.phase, 'waiting')
    await act('team1', { action: 'ready' })
    await act('team0', { action: 'lock', champion: pool[0] }, 409)
    // A captain who changes their mind stops the countdown.
    await act('team1', { action: 'ready' })
    assert.deepEqual([state.phase, state.deadline, state.ready], ['waiting', null, [true, false]])
    now += countdown * 2
    assert.equal((await call(path)).json.phase, 'waiting')
    await act('team1', { action: 'ready' })
    now += countdown
    state = (await call(path, links.judge)).json
    assert.equal(state.phase, 'draft')
    assert.deepEqual([state.blueSide, state.turn.team], [0, 1])
    await act('team0', { action: 'hover', champion: pool[0] }, 409)
    const { revision } = state
    await act('team1', { action: 'hover', champion: pool[0] })
    assert.deepEqual([state.hover, state.revision], [pool[0], revision])
    await act('team1', { action: 'lock', champion: null })
    for (const champion of pool.slice(1, 6)) await act('team' + state.turn.team, { action: 'lock', champion })
    await act('team1', { action: 'lock', champion: null }, 409)
    await act('team1', { action: 'lock', champion: pool[6] })
    await act('team0', { action: 'request', kind: 'repick', move: 6, champion: pool[7] }, 403)
    await act('team1', { action: 'request', kind: 'repick', move: 6, champion: pool[1] }, 409)
    await act('team1', { action: 'request', kind: 'repick', move: 6, champion: pool[7] })
    await act('team1', { action: 'answer', accept: true }, 403)
    await act('team0', { action: 'answer', accept: false })
    assert.equal(state.moves[6].champion, pool[6])
    await act('team1', { action: 'request', kind: 'repick', move: 6, champion: pool[7] })
    await act('team0', { action: 'answer', accept: true })
    assert.equal(state.moves[6].champion, pool[7])
    assert(state.available.includes(pool[6]))
    await act('team1', { action: 'request', kind: 'swap', a: 1, b: 2 }, 409)
    await act('team1', { action: 'request', kind: 'swap', a: 0, b: 2 }, 409)
    await act('team1', { action: 'lanes', a: 0, b: 2 }, 409)
    assert.deepEqual(state.lanes[1], [0,1,2,3,4])
    // A locked champion cancels the request for it.
    await act('team1', { action: 'request', kind: 'repick', move: 0, champion: pool[8] })
    await act('team0', { action: 'lock', champion: pool[8] })
    assert.equal(state.request, null)
    while (state.turn) await act('team' + state.turn.team, { action: 'lock', champion: state.available[0] })
    await act('judge', { action: 'reveal' })
    await act('judge', { action: 'result', winner: 1 })
    assert.equal(state.blue, state.teams[1])
    assert(!state.available.includes(pool[1]))
    await act('judge', { action: 'sides', blue: 0, first: 1 })
    assert.deepEqual([state.blueSide, state.first], [0, 1])
  }
  const { room, links } = await open({ ...setup, timeout: 'auto' })
  for (const team of ['team0', 'team1']) await call(rooms + '/' + room, links[team], { action: 'ready' })
  now += countdown + 61000
  const { json: automatic } = await call('/api/public/matches/' + room)
  assert.deepEqual(automatic.moves.map((move) => move.champion), [null, null])
  assert.equal(automatic.deadline - now, 29000)
  now += 120000
  const path = rooms + '/' + room
  const first = (await call(path, links.judge)).json
  const key = links['team' + first.turn.team]
  assert.equal(first.turn.kind, 'pick')
  await call(path, key, { action: 'hover', champion: pool[4] })
  now = first.deadline
  await call(path, key, { action: 'lock', champion: pool[4], revision: first.revision }, 409)
  const next = (await call(path, key)).json
  assert.equal(next.moves[6].champion, null)
  assert.equal(next.hover, null)
  assert(next.available.includes(pool[4]))
  now += 13 * 30000
  const roles = (await call(path, key)).json
  assert.equal(roles.phase, 'roles')
  assert(roles.moves.every(move => move.champion === null))
  await call(path, key, { action: 'lanes', a: 0, b: 1, revision: roles.revision }, 409)
  await call(path, key, { action: 'confirm' }, 409)
  await call(path, key, { action: 'request', kind: 'repick', move: 6, champion: pool[4], revision: roles.revision })
  const pending = (await call(path, links.judge)).json
  const fixed = (await call(path, links.judge, { action: 'answer', accept: true, revision: pending.revision })).json
  assert.equal(fixed.moves[6].champion, pool[4])
  console.log('Draft permissions, turns, timeout, correction, persistent restart, series and public feed passed.')
} finally {
  await new Promise((resolve) => server.close(resolve))
  api.close()
  await rm(folder, { recursive: true })
}
