// Match data stays in the owner's session. Each request advances up to 12 Riot calls.
const day = 86400000
const endpoint = '/lol/match/v5/matches/'
const recentLimit = 20
const positions = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY']

// Only ranked Solo/Duo. Custom games need a separate tournament result source.
// Never expose raw Riot participants, account identifiers or tournament codes.
function soloResult(info, owner) {
  const { queueId, participants, gameDuration: seconds, gameStartTimestamp: started } = info
  if (queueId !== 420 || !Number.isFinite(seconds) || seconds <= 0 || participants.length !== 10) return
  if (participants.some(p => ![100, 200].includes(p.teamId) || !p.championName ||
    ![p.kills, p.deaths, p.assists, p.totalMinionsKilled, p.neutralMinionsKilled, p.visionScore,
      p.totalDamageDealtToChampions, p.goldEarned, p.champLevel].every(Number.isFinite))) return
  const sides = [owner.teamId, 300 - owner.teamId].map((teamId, index) => {
    const objectives = info.teams?.find(team => team.teamId === teamId)?.objectives
    const players = participants.filter(p => p.teamId === teamId).map(p => ({
      role: positions.indexOf(p.teamPosition), self: p === owner,
      champion: {id: p.championName, name: p.championName}, level: p.champLevel,
      kills: p.kills, deaths: p.deaths, assists: p.assists, vision: p.visionScore,
      cs: p.totalMinionsKilled + p.neutralMinionsKilled, damage: p.totalDamageDealtToChampions, gold: p.goldEarned,
      items: Array.from({length: 7}, (_, slot) => Number(p['item' + slot]) || 0),
    })).sort((a, b) => a.role - b.role)
    return {
      team: teamId === 100 ? {name: 'Синяя', color: 'blue'} : {name: 'Красная', color: 'red'},
      win: index ? !owner.win : owner.win, players,
      towers: objectives?.tower?.kills, dragons: objectives?.dragon?.kills, barons: objectives?.baron?.kills,
    }
  })
  if (sides.every(side => side.players.length === 5)) return {started, seconds, sides}
}

export function riotHistory(key, request = fetch) {
  let resumeAt = 0
  async function get(path) {
    if (Date.now() < resumeAt) throw new Error('throttled')
    const response = await request('https://europe.api.riotgames.com' + path, {
      headers: { 'X-Riot-Token': key }, redirect: 'error', signal: AbortSignal.timeout(8000),
    })
    if (response.status === 429) {
      resumeAt = Date.now() + Math.max(1, Number(response.headers.get('Retry-After')) || 120) * 1000
      throw new Error('throttled')
    }
    if (response.status === 404) return null
    if (!response.ok) throw new Error('riot')
    return response.json()
  }

  async function advance(a, start) {
    if (!a.end) {
      const path = a.id.split('#').map(encodeURIComponent).join('/')
      const data = await get('/riot/account/v1/accounts/by-riot-id/' + path)
      if (a.puuid !== data?.puuid) a.matches.clear()
      a.puuid = data?.puuid
      a.skipped = false
      if (a.puuid) {
        a.end = Math.floor(Date.now() / 1000)
        a.offset = 0
        a.more = true
        a.pending = []
      }
    } else if (!a.pending.length) {
      const query = new URLSearchParams({startTime: start / 1000, endTime: a.end, start: a.offset, count: 100})
      const list = await get(endpoint + 'by-puuid/' + encodeURIComponent(a.puuid) + '/ids?' + query)
      if (!Array.isArray(list)) throw new Error('riot')
      a.offset += list.length
      a.pending = [...new Set(list)].filter(id => !a.matches.has(id)).reverse()
      a.more = list.length === 100
    } else {
      const id = a.pending.at(-1)
      const data = await get(endpoint + encodeURIComponent(id))
      const player = data?.info?.participants?.find(p => p.puuid === a.puuid)
      const date = data?.info?.gameStartTimestamp
      if (player && typeof player.win === 'boolean' && Number.isFinite(date)) {
        a.matches.set(id, {date: Math.floor(date / day) * day, win: player.win, solo: soloResult(data.info, player)})
      } else {
        a.skipped = true
      }
      a.pending.pop()
    }
    if (!a.puuid || (!a.pending.length && !a.more)) {
      a.end = null
      a.refreshed = Date.now()
    }
  }

  return async function load(session, ids, valid) {
    const start = (Math.floor(Date.now() / day) - 195) * day
    const cache = session.history ??= new Map()
    const accounts = ids.map(id => {
      if (!cache.has(id)) cache.set(id, {id, matches: new Map(), refreshed: 0})
      return cache.get(id)
    })
    // Fair round robin, including when there are more IDs than the batch size.
    const queue = accounts.filter(a => a.end || Date.now() - a.refreshed >= 300000)
      .sort((a,b) => (a.last || 0) - (b.last || 0))
    let error = ''
    try {
      for (let i = 0; i < 12 && queue.length; i++) {
        if (!valid()) return
        const a = queue[0]
        await advance(a, start)
        a.last = performance.now()
        queue.shift()
        if (a.end) queue.push(a)
      }
    } catch (e) {
      error = e.message === 'throttled'
        ? 'Лимит Riot API. Повторите через ' + Math.ceil((resumeAt - Date.now()) / 1000) + ' с.'
        : 'Не удалось загрузить все матчи из Riot. Попробуйте ещё раз.'
    }
    const recent = []
    const series = accounts.map(a => {
      const days = new Map()
      const own = []
      for (const [id, match] of a.matches) {
        if (match.date < start) {
          a.matches.delete(id)
          continue
        }
        if (!days.has(match.date)) days.set(match.date, {date: match.date, games: 0, wins: 0})
        const row = days.get(match.date)
        row.games++
        row.wins += Number(match.win)
        if (match.solo) own.push({id, account: a.id, ...match.solo})
      }
      // Keep each account's latest games available if another tag is unlinked.
      own.sort((a, b) => b.started - a.started)
      for (const {id} of own.splice(recentLimit)) delete a.matches.get(id).solo
      recent.push(...own)
      return [...days.values()]
    })
    const missing = accounts.filter(a => !a.puuid && a.refreshed).map(a => a.id)
    const solo = recent.sort((a, b) => b.started - a.started).slice(0, recentLimit)
    return {start, series, solo, more: !!queue.length, error, missing, skipped: accounts.some(a => a.skipped)}
  }
}
