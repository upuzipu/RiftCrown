import { memo, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeft, ArrowLeftRight, ArrowRight, Ban, Bot, Box, Camera, Check, CircleDollarSign, Crosshair, Flag, HeartPulse, Link2, Lock, Minus, Pause, Play, Plus, Radio, RefreshCw, RotateCcw, Search,
  Swords, Trees, Undo2, Volume2, VolumeX, WandSparkles, X,
} from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import './chat-entry.js'
import { motionOff, setupMotion, subscribeMotion } from './motion.js'
import { allPicked, idlePhase, modes, order, picksOf } from './champion-draft.js'
import { championOf, champions, icon, lanes, poster } from './champions.js'
import { demoTeams, localRoom, params, serverRoom } from './champion-room.js'
import { current as tournamentState } from './tournament-store.js'
import { Countdown } from './countdown.jsx'
import { slowFrames } from './frame-rate.js'
import { drawDraft } from './champion-picture.js'
import { Podium } from './podium.jsx'
import { SideToss } from './side-toss.jsx'
import { EmblemIcon } from './scrims-ui.jsx'
import { play, setSound, soundOn } from './sounds.js'

const laneIcons = [Swords, Trees, WandSparkles, Crosshair, HeartPulse]
const Lane = ({ index }) => { const Icon = laneIcons[index]; return <Icon aria-hidden="true"/> }
const sideNames = ['Синяя сторона', 'Красная сторона']
const sideKeys = ['blue', 'red']
const kinds = { ban: 'бан', pick: 'пик' }
const ease = [0.16, 1, 0.3, 1]
const pages = import.meta.env.MODE === 'pages'
const match = import.meta.env.BASE_URL + 'tournaments/rift-crown/' + (params.get('id') ? 'match/?id=' + encodeURIComponent(params.get('id')) : '')

function useSaved(key, first) {
  const [value, set] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rift-crown:draft-' + key)) ?? first } catch { return first }
  })
  return [value, (next) => {
    set(next)
    try { localStorage.setItem('rift-crown:draft-' + key, JSON.stringify(next)) } catch { /* Storage is disabled. */ }
  }]
}

function Face({ id }) {
  const [failed, fail] = useState(false)
  const champion = championOf(id)
  if (failed || !champion.key) return <span className="face">{champion.name.slice(0, 2)}</span>
  return <img className="face" src={icon(id)} alt="" loading="lazy" decoding="async" draggable="false" onError={() => fail(true)}/>
}

function Emblem({ name }) {
  const team = demoTeams.find((item) => item.name === name)
  return <span className="crest" style={{ '--team': team?.color ?? 'var(--ink)' }} aria-hidden="true">{team ? <EmblemIcon team={team}/> : name.slice(0, 1)}</span>
}

// Icon buttons say their name on hover, on focus and to a screen reader.
function Tool({ label, Icon, kind, ...props }) {
  return <button type="button" className="tool" aria-label={label} data-kind={kind} {...props}><Icon aria-hidden="true"/><span className="tip" aria-hidden="true">{label}</span></button>
}

function Clock({ room, state }) {
  const [now, setNow] = useState(room.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(room.now()), 200)
    return () => clearInterval(timer)
  }, [room])
  const left = Math.max(0, state.deadline === null ? state.remaining ?? state.seconds * 1000 : state.deadline - now)
  const seconds = Math.ceil(left / 1000)
  return <div className="clock" data-late={state.phase === 'draft' && seconds <= 5 || undefined}>
    <time role="timer" aria-label={'Осталось секунд: ' + seconds}><b key={seconds}>{seconds}</b></time>
    <i style={{ '--left': Math.min(1, left / state.seconds / 1000) }}/>
  </div>
}

// One of 170, so it draws itself again only when something about it changes. The grid takes the clicks.
const Champion = memo(function Champion({ item, off, reason, chosen, hovered, first }) {
  const note = !off ? '' : reason === 'ban' ? ', забанен' : reason === 'pick' ? ', выбран' : reason ? ', сыгран на карте ' + reason.slice(1) : ', запрещён'
  return <button type="button" className="champion" data-id={item.id} aria-label={item.name + note} aria-pressed={chosen} aria-disabled={off || undefined}
    data-hover={hovered || undefined} data-gone={off ? reason ?? 'off' : undefined} tabIndex={first ? 0 : -1}>
    <span className="tile"><Face id={item.id}/>{off && <em>{reason?.startsWith('К') ? reason : <Ban aria-hidden="true"/>}</em>}</span><span className="name">{item.name}</span>
  </button>
})

// Search, lanes and every champion of the pool. Nothing else lives in the middle of the page.
function Board({ state, locked, chosen, choose, confirm, mine, banning, title, onCancel }) {
  const [query, setQuery] = useState('')
  const [lane, setLane] = useState('')
  const [size, setSize] = useSaved('icons', 60)
  const [place, setPlace] = useState(0)
  const grid = useRef(null)
  const search = useRef(null)
  const free = useMemo(() => new Set(state.available), [state.available])
  const taken = useMemo(() => {
    const result = new Map()
    state.games.forEach((game, index) => game.moves.forEach((move) => { if (!free.has(move.champion)) result.set(move.champion, 'К' + (index + 1)) }))
    state.moves.forEach((move) => result.set(move.champion, move.kind))
    return result
  }, [state.games, state.moves, free])
  const all = useMemo(() => {
    const known = new Set(champions.map((item) => item.id))
    return [...champions, ...state.pool.filter((id) => !known.has(id)).map(championOf)]
  }, [state.pool])
  const text = query.trim().toLowerCase().replace(/[^a-zа-яё0-9 ]/g, '').replaceAll('ё', 'е')
  const list = all.filter((item) => (!lane || item.roles.includes(lane)) && item.search.replaceAll('ё', 'е').includes(text))
  // Names that begin with the typed letters go first.
  if (text) list.sort((a, b) => b.search.replaceAll('ё', 'е').startsWith(text) - a.search.replaceAll('ё', 'е').startsWith(text))
  const first = list.find((item) => free.has(item.id))
  const focused = Math.min(place, list.length - 1)

  // The search has done its work once the champion is locked.
  useEffect(() => setQuery(''), [locked])
  // Letters typed anywhere go to the search.
  useEffect(() => {
    const type = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1 || !/\p{L}/u.test(event.key)) return
      if (event.target.closest('input, select, textarea, dialog')) return
      search.current.focus()
    }
    document.addEventListener('keydown', type)
    return () => document.removeEventListener('keydown', type)
  }, [])
  function enter(event) {
    if (event.key === 'Escape') setQuery('')
    if (event.key !== 'Enter' || !first) return
    event.preventDefault()
    if (chosen === first.id) confirm()
    else choose(first.id)
  }
  function walk(event) {
    const tiles = [...grid.current.querySelectorAll('button')]
    const columns = tiles.findIndex((tile) => tile.offsetTop > tiles[0].offsetTop)
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: columns < 0 ? 0 : -columns, ArrowDown: columns < 0 ? 0 : columns }[event.key]
    if (step === undefined) return
    event.preventDefault()
    const next = Math.max(0, Math.min(tiles.length - 1, tiles.indexOf(event.target) + step))
    setPlace(next)
    tiles[next].focus()
  }
  return <div className="board" data-mine={mine || undefined} data-banning={banning || undefined}>
    <div className="filters">
      <label className="search"><Search aria-hidden="true"/><input ref={search} type="search" placeholder="Найти чемпиона" aria-label="Найти чемпиона" value={query} autoComplete="off" spellCheck="false"
        onChange={(event) => setQuery(event.target.value)} onKeyDown={enter}/>
      {text && first && <kbd>Enter: {chosen === first.id ? 'подтвердить' : first.name}</kbd>}</label>
      {title ? <p className="board-title">{title}<button type="button" className="plain" onClick={onCancel}><X aria-hidden="true"/>Отмена</button></p> :
        <div className="lanes" role="group" aria-label="Фильтр по роли">
          {[['', 'Все'], ...lanes].map(([key, name], index) => <button type="button" key={key} aria-pressed={lane === key} onClick={() => setLane(key)}>
            {lane === key && <motion.i layoutId="lane" transition={{ type: 'spring', stiffness: 420, damping: 36 }}/>}
            {index > 0 && <Lane index={index - 1}/>}<span>{name}</span></button>)}
        </div>}
      <div className="zoom" role="group" aria-label="Размер иконок">
        <Tool label="Мельче" Icon={Minus} disabled={size <= 44} onClick={() => setSize(size - 8)}/>
        <Tool label="Крупнее" Icon={Plus} disabled={size >= 100} onClick={() => setSize(size + 8)}/>
      </div>
    </div>
    <div className="champions" ref={grid} style={{ '--tile': size + 'px' }} onKeyDown={walk} role="group" aria-label="Чемпионы"
      onFocus={(event) => { const id = pointed(event); if (id) setPlace(list.findIndex((item) => item.id === id)) }}
      onClick={(event) => { const id = pointed(event); if (free.has(id)) choose(chosen === id ? null : id) }}>
      {list.map((item, index) => <Champion key={item.id} item={item} off={!free.has(item.id)} reason={taken.get(item.id)} chosen={chosen === item.id} hovered={state.hover === item.id} first={index === focused}/>)}
      {!list.length && <p className="nothing">Никого не нашлось. Проверьте имя или снимите фильтр.</p>}
    </div>
  </div>
}

// Before a map: sides, first pick and readiness.
function Lobby({ room, state, rules, starting, onFly, children }) {
  const sides = (blue, first) => room.send({ action: 'sides', blue, first })
  const fresh = state.phase === 'waiting'
  const flag = (team) => <button type="button" className="chip" aria-pressed={state.first === team} disabled={!rules} onClick={() => sides(state.blueSide, team)}><Flag aria-hidden="true"/>Первый пик</button>
  const readiness = (team) => <span className="readiness">{state.ready[team] && <Check aria-hidden="true"/>}{state.ready[team] ? 'Готовы' : 'Ждём готовности'}</span>
  return <div className="lobby" data-coin={fresh || undefined}>
    {fresh && <SideToss hidden={starting} teams={state.teams} result={state.toss} onFly={onFly} onToss={rules && state.toss === null ? () => room.send({ action: 'toss' }) : undefined}
      corner={(team) => <div className="corner-line" data-ready={state.ready[team] || undefined}>{flag(team)}{readiness(team)}</div>}/>}
    {children && <div className="action">{children}</div>}
    {!fresh && <div className="versus">
      {[state.blueSide, 1 - state.blueSide].map((team, side) => <div key={side} className="corner" data-side={sideKeys[side]} data-ready={state.ready[team] || undefined}>
        <p>{sideNames[side]}</p>
        <h2><Emblem name={state.teams[team]}/>{state.teams[team]}</h2>
        <div>
          {flag(team)}
          {readiness(team)}
        </div>
      </div>)}
      {rules && <button type="button" className="round" aria-label="Поменять стороны" onClick={() => sides(1 - state.blueSide, state.first)}><ArrowLeftRight aria-hidden="true"/></button>}
    </div>}
  </div>
}

// Two lineups lane against lane.
function Lineups({ game, state, heading, children }) {
  const row = (team, player) => {
    const pick = picksOf(game.moves, team)[game.lanes[team][player]]
    return pick?.champion && championOf(pick.champion)
  }
  const teams = [game.blue, 1 - game.blue]
  const hidden = (team) => state.phase === 'roles' && !game.done && state.role !== 'judge' && state.role !== 'team' + team
  return <div className="lineups"><h2>{heading}</h2>{children}
    <ul>{lanes.map(([key, name], player) => <motion.li key={key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: player * 0.06, duration: 0.5, ease }}>
      {teams.map((team, side) => {
        const champion = !hidden(team) && row(team, player)
        return <div key={team} data-side={sideKeys[side]}>{champion ? <><Face id={champion.id}/><p><strong>{champion.name}</strong><span>{state.players?.[team][player]}</span></p></> : <p><span>{hidden(team) ? 'Роль пока скрыта' : 'Без пика'}</span></p>}</div>
      })}
      <span className="lane-mark"><Lane index={player}/><span>{name}</span></span>
    </motion.li>)}</ul>
  </div>
}

function Slot({ game, team, number, side, state, live, mine, swap, exchange, repick }) {
  const picks = picksOf(game.moves, team)
  const player = game.lanes[team].indexOf(number)
  const pick = picks[number]
  const turn = !game.done && state.turn
  const active = turn && turn.kind === 'pick' && turn.team === team && picks.length === number
  const shown = pick?.champion ?? (active ? state.hover : null)
  const champion = shown && championOf(shown)
  const code = (side ? 'R' : 'B') + (number + 1)
  const name = state.players?.[team][player] ?? lanes[player][1]
  const canEdit = mine && !game.done && !state.request && ['draft', 'paused', 'roles'].includes(state.phase)
  const canAssign = canEdit && state.phase === 'roles' && allPicked(state) && !state.confirmed[team]
  const label = champion?.name ?? (pick ? 'Без пика' : active ? 'Выбирает' : lanes[player][1])
  return <li className="slot" style={{ order: player }} data-active={active || undefined} data-locked={!!pick?.champion || undefined} data-swap={canAssign && swap === player || undefined}>
    <p className="slot-head"><span>{code}</span><Lane index={player}/></p>
    <Podium champion={champion} live={live.includes(pick)} empty={pick ? <Minus/> : <Lane index={player}/>}>
      <strong title={label}>{label}</strong>
      {canAssign ? <button className="assign" type="button" aria-pressed={swap === player} aria-label={name + ', ' + label + ', ' + lanes[player][1]}
        onClick={() => exchange(player)}><span className="player" title={name}>{name}</span><ArrowLeftRight aria-hidden="true"/></button>
        : <span className="player" title={name}>{name}</span>}
      {canEdit && pick && swap === null && <div className="slot-actions">
        <Tool label={champion ? 'Репик' : 'Заполнить пик'} aria-label={champion ? 'Репик: ' + label : 'Заполнить пик: ' + name}
          Icon={champion ? RefreshCw : Plus} kind="repick" onClick={() => repick(game.moves.indexOf(pick))}/>
      </div>}
    </Podium>
  </li>
}

function FinalDraft({ game, state, sides }) {
  return <div className="final-draft">
    <p className="phase" role="status">Драфт завершён</p>
    {sides.map((team, side) => {
      const picks = picksOf(game.moves, team)
      return <div key={team} data-side={sideKeys[side]} role="group" aria-label={state.teams[team]}>
        <h2><Emblem name={state.teams[team]}/>{state.teams[team]}</h2>
        <ol>{lanes.map(([key, lane], player) => {
          const id = picks[game.lanes[team][player]]?.champion
          const champion = id && championOf(id)
          const name = state.players?.[team][player] ?? lane
          return <li key={key}>
            <div className="portrait">
              <Lane index={player}/>
              {champion?.key && <img src={poster(id)} alt="" onError={event => { event.currentTarget.hidden = true }}/>}
            </div>
            <strong title={champion?.name}>{champion?.name ?? 'Без пика'}</strong>
            <span title={name}><Lane index={player}/><span>{name}</span></span>
          </li>
        })}</ol>
        <Bans game={game} team={team} side={side} state={state}/>
      </div>
    })}
  </div>
}

function Bans({ game, team, side, state, mine, repick }) {
  const bans = game.moves.filter((move) => move.kind === 'ban' && move.team === team)
  const active = !game.done && state.turn?.kind === 'ban' && state.turn.team === team
  const can = mine && !game.done && !state.request && ['draft', 'paused', 'roles'].includes(state.phase)
  return <div className="bans" data-side={sideKeys[side]}><p>Баны</p><ul aria-label={'Баны: ' + state.teams[team]}>{lanes.map((_, index) => {
    const ban = bans[index]
    const now = active && index === bans.length
    const id = ban ? ban.champion : now ? state.hover : null
    const face = id ? <Face id={id}/> : ban ? <Minus aria-hidden="true"/> : <Ban aria-hidden="true"/>
    const label = ban ? ban.champion ? championOf(ban.champion).name : 'Без бана' : 'Пусто'
    return <li key={index} data-now={now || undefined} data-done={!!ban || undefined}>
      {ban && can ? <button type="button" aria-label={'Репик бана: ' + label} onClick={() => repick(game.moves.indexOf(ban))}>{face}<RefreshCw className="again" aria-hidden="true"/></button> : <span title={label}>{face}<span className="sr">{label}</span></span>}
    </li>
  })}</ul></div>
}

function Request({ room, state, mine }) {
  const request = state.request
  const champion = (id) => id ? <span className="who"><Face id={id}/>{championOf(id).name}</span> : <span className="who">пустое место</span>
  const rival = mine.includes(1 - request.team)
  return <motion.div className="request" role="alert" aria-label="Предложение репика"
    data-side={sideKeys[request.team === state.blueSide ? 0 : 1]}
    initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 14, scale: 0.98 }} transition={{ duration: 0.45, ease }}>
    <p><strong>{state.teams[request.team]}</strong> предлагает репик {kinds[request.type]}а</p>
    <div>{champion(request.from)}<ArrowRight aria-hidden="true"/>{champion(request.champion)}</div>
    {rival || state.role === 'judge' ? <div className="answers">
      <button type="button" className="yes" onClick={() => room.send({ action: 'answer', accept: true })}><Check aria-hidden="true"/>Принять</button>
      <button type="button" onClick={() => room.send({ action: 'answer', accept: false })}><X aria-hidden="true"/>Отклонить</button></div> :
      mine.includes(request.team) ? <div className="answers"><span>Ждём ответа соперника</span><button type="button" onClick={() => room.send({ action: 'withdraw' })}><Undo2 aria-hidden="true"/>Отозвать</button></div> : <span>Ждём ответа соперника</span>}
  </motion.div>
}

const pointed = (event) => event.target.closest('.champion')?.dataset.id

// Each viewer owns a WebGL context. Keep the latest picks live if two samples are slow.
const maxModels = 2 * lanes.length
function useModelLimit(count) {
  const [limit, setLimit] = useState(maxModels)
  const live = Math.min(count, limit)
  useEffect(() => {
    if (!live) return
    let raf = 0
    let timer = 0
    let bad = 0
    let slow
    function step(now) {
      const answer = slow(now)
      if (answer === null) {
        raf = requestAnimationFrame(step)
        return
      }
      // One slow second may come from loading a model.
      bad = answer ? bad + 1 : 0
      if (bad > 1) setLimit(Math.floor(live / 2))
      else timer = setTimeout(measure, bad ? 0 : 2000)
    }
    function measure() {
      slow = slowFrames()
      raf = requestAnimationFrame(step)
    }
    timer = setTimeout(measure, 2000)
    return () => { clearTimeout(timer); cancelAnimationFrame(raf) }
  }, [live])
  return [limit, () => setLimit(maxModels)]
}

function phaseText(state, own) {
  if (state.turn) return (state.phase === 'paused' ? 'Пауза: ' : '') + (own === state.turn.team ? state.turn.kind === 'ban' ? 'Ваш бан' : 'Ваш пик' : state.teams[state.turn.team] + ': ' + kinds[state.turn.kind])
  return { waiting: 'Ждём готовности', roles: 'Расстановка ролей', playing: 'Драфт завершён', break: 'Перерыв между картами', ended: 'Серия завершена' }[state.phase]
}

function Draft({ room }) {
  const { state: raw, seat, local, error, connected } = useSyncExternalStore(room.subscribe, room.current)
  // Under the countdown the page stays as it was before the map.
  const starting = raw?.phase === 'countdown'
  const state = starting ? { ...raw, phase: idlePhase(raw), deadline: null } : raw
  const still = useSyncExternalStore(subscribeMotion, motionOff)
  const [picked, setPicked] = useState(null)
  const [target, setTarget] = useState(null)
  const [swap, setSwap] = useState(null)
  const [shownMap, showMap] = useState(null)
  const [live, setLive] = useSaved('models', null)
  const [sound, setSoundState] = useState(soundOn)
  const [stream, setStream] = useState(params.has('stream'))
  const [flying, setFlying] = useState(false)
  const [note, setNote] = useState('')
  const [asked, setAsked] = useSaved('enter', false)
  const dialog = useRef(null)
  const narrow = useSyncExternalStore(useCallback((listener) => {
    const query = matchMedia('(max-width: 900px)')
    query.addEventListener('change', listener)
    return () => query.removeEventListener('change', listener)
  }, []), () => matchMedia('(max-width: 900px)').matches)
  const models = (live ?? !still) && !narrow
  const inDraft = ['draft', 'paused', 'roles'].includes(state?.phase) && shownMap === null
  const picks = models && inDraft ? state.moves.filter(move => move.kind === 'pick' && move.champion) : []
  const [limit, resetLimit] = useModelLimit(picks.length)
  const showingModels = models && limit > 0
  const moving = limit ? picks.slice(-limit) : []
  const own = { team0: 0, team1: 1 }[seat]
  const myTurn = state?.phase === 'draft' && state.turn.team === own
  const free = state?.available
  const chosen = picked && (picked.turn === null || picked.turn === state?.moves.length) && free?.includes(picked.id) ? picked.id : null

  // A highlighted champion belongs to one turn, even on consecutive picks by the same captain.
  const { hover } = state ?? {}
  useEffect(() => {
    if (myTurn && target === null && chosen !== hover) room.send({ action: 'hover', champion: chosen })
  }, [room, myTurn, target, chosen, hover])
  const count = state?.moves.length
  // The icons load under the countdown, not in the moment when the draft opens.
  useEffect(() => {
    if (!starting) return
    const images = champions.map((item) => Object.assign(new Image(), { src: icon(item.id) }))
    return () => { images.length = 0 }
  }, [starting])
  const before = useRef(count)
  useEffect(() => {
    if (before.current !== undefined && count > before.current) play('pick', { volume: 0.4 })
    before.current = count
    if (dialog.current?.open) dialog.current.close()
  }, [count])
  useEffect(() => {
    if (!note) return
    const timer = setTimeout(() => setNote(''), 3200)
    return () => clearTimeout(timer)
  }, [note])
  useEffect(() => {
    document.body.toggleAttribute('data-stream', stream)
    const leave = (event) => {
      if (event.key !== 'Escape' || dialog.current?.open) return
      setStream(false)
      setSwap(null)
      setTarget(null)
    }
    document.addEventListener('keydown', leave)
    return () => document.removeEventListener('keydown', leave)
  }, [stream])
  // A request, a finished map or an undone move closes an unfinished choice.
  const stage = state && [state.phase, !!state.request, state.games.length, state.confirmed[own]].join()
  useEffect(() => { setSwap(null); setTarget(null); setPicked(null) }, [stage, seat])
  useEffect(() => { showMap(null) }, [state?.phase === 'draft', state?.games.length])

  if (!state) return <p className="loading" role="status">{error || 'Подключаемся к комнате…'}</p>

  const judge = local || seat === 'judge'
  const mine = own === undefined ? [] : [own]
  const send = (data) => room.send(data)
  // While the coin is in the air the rest of the page doesn't know the sides either.
  const undecided = state.phase === 'waiting' && (state.toss === null || flying)
  // Until the first map starts the coin has the whole screen, the podiums are still empty.
  const prelude = state.phase === 'waiting' && !stream
  const now = { moves: state.moves, lanes: state.lanes, blue: undecided ? 0 : state.blueSide, done: false }
  // Between maps the podiums keep the last draft.
  const last = ['break', 'ended'].includes(state.phase) ? state.games.length - 1 : null
  const past = shownMap ?? last
  const game = past !== null && state.games[past] ? { ...state.games[past], done: true } : now
  const sides = [game.blue, 1 - game.blue]
  const idle = ['waiting', 'break'].includes(state.phase)
  const finished = state.phase === 'playing' && !game.done
  const move = target === null ? null : state.moves[target]

  function confirm(sure) {
    if (target !== null) {
      if (!chosen) return false
      send({ action: 'request', kind: 'repick', move: target, champion: chosen })
      setTarget(null)
      setPicked(null)
      return true
    }
    if (!myTurn || !chosen) return false
    // Enter locks the choice at once, so the first time it asks.
    if (sure !== true && !asked) { dialog.current.showModal(); return false }
    send({ action: 'lock', champion: chosen })
    setPicked(null)
    return true
  }
  function choose(id) {
    if (id) play('choose', { volume: 0.25 })
    setPicked(id ? { id, turn: target === null ? state.moves.length : null } : null)
  }
  function exchange(player) {
    if (swap === null) return setSwap(player)
    if (swap !== player) send({ action: 'lanes', a: swap, b: player })
    setSwap(null)
  }
  async function copyLink() {
    const url = new URL(location.href)
    url.hash = ''
    try {
      await navigator.clipboard.writeText(url.href)
      setNote(local ? 'Ссылка скопирована. Этот драфт хранится в вашем браузере.' : 'Ссылка для зрителей скопирована')
    } catch { setNote('Не удалось скопировать ссылку') }
  }
  async function copyPicture() {
    setNote('Готовим картинку…')
    try {
      const colors = ['#5da4ff', '#ff6b75']
      const blob = drawDraft({
        title: state.teams[sides[0]] + ' — ' + state.teams[sides[1]],
        subtitle: [state.match, 'Карта ' + ((past ?? state.games.length) + 1), modes[state.mode]].join(' · '),
        sides: sides.map((team, side) => ({ name: state.teams[team], color: colors[side], team, moves: game.moves, lanes: game.lanes[team], players: state.players?.[team] ?? lanes.map(([, name]) => name) })),
      })
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      setNote('Картинка драфта в буфере обмена')
    } catch { setNote('Браузер не дал скопировать картинку') }
  }

  function action() {
    if (target !== null) return <button type="button" className="go" disabled={!chosen} onClick={() => confirm(true)}><RefreshCw aria-hidden="true"/>Предложить репик</button>
    if (past !== null && shownMap !== null) return <button type="button" className="go quiet" onClick={() => showMap(null)}><Undo2 aria-hidden="true"/>К текущей карте</button>
    if (undecided) {
      if (flying) return <button type="button" className="go" disabled>Монета в воздухе</button>
      return judge ? <button type="button" className="go" onClick={() => send({ action: 'toss' })}><CircleDollarSign aria-hidden="true"/>Подбросить монету</button> : <p>Монету подбросит судья</p>
    }
    if (idle) {
      if (own !== undefined) return <button type="button" className="go" data-on={state.ready[own] || undefined} onClick={() => send({ action: 'ready' })}><Check aria-hidden="true"/>{state.ready[own] ? 'Отменить готовность' : 'Готов'}</button>
      return <p>Драфт начнётся, когда будут готовы обе команды</p>
    }
    if (state.phase === 'draft' && myTurn) {
      const ban = state.turn.kind === 'ban'
      return <><button type="button" className="go" data-kind={state.turn.kind} disabled={!chosen} onClick={() => confirm(true)}>{ban ? <Ban aria-hidden="true"/> : <Lock aria-hidden="true"/>}<span>{chosen ? (ban ? 'Забанить: ' : 'Выбрать: ') + championOf(chosen).name : ban ? 'Выберите бан' : 'Выберите чемпиона'}</span></button>
        {ban && <button type="button" className="plain" onClick={() => { send({ action: 'lock', champion: null }); setPicked(null) }}>Без бана</button>}</>
    }
    if (state.phase === 'draft') return <button type="button" className="go" disabled>{own === undefined ? 'Команда ' : 'Соперник '}{state.turn.kind === 'ban' ? 'банит' : 'выбирает'}</button>
    if (state.phase === 'paused') return judge ? <button type="button" className="go" onClick={() => send({ action: 'resume' })}><Play aria-hidden="true"/>Продолжить</button> : <p>Судья остановил драфт</p>
    if (state.phase === 'roles') {
      if (!allPicked(state)) return <p>Остались пустые пики</p>
      if (state.request) return <p>Ждём ответа на репик</p>
      if (own !== undefined) return <button type="button" className="go" data-on={state.confirmed[own] || undefined} onClick={() => { setSwap(null); send({ action: 'confirm' }) }}><Check aria-hidden="true"/>{state.confirmed[own] ? 'Изменить роли' : 'Подтвердить роли'}</button>
      return judge && seat === 'judge' ? <button type="button" className="go" onClick={() => send({ action: 'reveal' })}><Check aria-hidden="true"/>Завершить расстановку</button> : <p>Команды расставляют роли</p>
    }
    if (state.phase === 'ended') return local ? <button type="button" className="go" onClick={() => room.restart()}><RotateCcw aria-hidden="true"/>Новая серия</button> : <p>Победа: {state.teams[state.score[0] > state.score[1] ? 0 : 1]}</p>
    return judge ? null : <p>Ждём результат карты</p>
  }

  let middle
  if (target !== null || shownMap === null && ['draft', 'paused'].includes(state.phase)) {
    middle = <Board key="board" state={state} locked={state.moves.filter((entry) => entry.team === own).length} chosen={chosen} choose={choose} confirm={confirm} mine={myTurn || target !== null} banning={(move ?? state.turn)?.kind === 'ban'} onCancel={() => setTarget(null)}
      title={move && <span>Репик: чем заменить {kinds[move.kind]} <strong>{move.champion ? championOf(move.champion).name : 'без чемпиона'}</strong>?</span>}/>
  } else if (idle && shownMap === null) middle = <Lobby key="lobby" room={room} state={state} rules={judge} starting={starting} onFly={setFlying}>{prelude && action()}</Lobby>
  else {
    const winner = game.done ? game.winner : null
    middle = <Lineups key={'lineups' + past + state.phase} game={game} state={state} heading={game.done ? state.phase === 'ended' && shownMap === null ? 'Победа в серии: ' + state.teams[winner] : 'Карта ' + (past + 1) + ': победа ' + state.teams[winner] : state.phase === 'roles' ? 'Расставьте роли' : 'Драфт собран'}>
      {state.phase === 'roles' && !game.done && <p className="hint" role="status">{
        !allPicked(state) ? 'Капитан может нажать «+» под пустым местом и предложить чемпиона сопернику на согласование.'
          : own === undefined ? 'Обе команды должны подтвердить роли.'
          : state.confirmed[own] ? 'Роли подтверждены. Ждём соперника.'
          : swap === null ? 'Чтобы поменять чемпионов местами, нажмите два ника под портретами.'
          : 'Выберите второго игрока. Чтобы отменить обмен, нажмите первый ник ещё раз.'
      }</p>}
    </Lineups>
  }
  const maps = Math.max(state.games.length + (state.phase === 'ended' ? 0 : 1), Math.ceil(state.bestOf / 2))
  const usedBefore = state.mode === 'classic' ? [] : state.games.map((item) => item.moves.filter((entry) => entry.champion && (entry.kind === 'pick' || state.mode === 'ironman')))
  const light = state.turn ? sideKeys[state.turn.team === state.blueSide ? 0 : 1] : undefined

  return <MotionConfig reducedMotion={still ? 'always' : 'never'}>
    <div className="arena" inert={starting} data-light={light} data-live={showingModels || undefined} data-undecided={undecided || undefined} data-prelude={prelude || undefined}>
      <div className="light" aria-hidden="true"/>
      <div className="toolbar">
        <a className="tool" href={match} aria-label="Назад к турниру"><ArrowLeft aria-hidden="true"/><span className="tip" aria-hidden="true">Назад к турниру</span></a>
        <h1>{state.match}</h1><p>BO{state.bestOf} · {modes[state.mode]} · {state.seconds} с на ход</p>
        {state.bestOf > 1 && <div className="maps" role="group" aria-label="Карты серии">{Array.from({ length: maps }, (_, index) => {
          const played = index < state.games.length
          const current = index === state.map - 1 && !['break', 'ended'].includes(state.phase)
          return <button type="button" key={index} disabled={!played && !current} aria-pressed={shownMap === index || shownMap === null && (current || index === last)} onClick={() => showMap(current ? null : index)}>{!played && !current && <Lock aria-hidden="true"/>}Карта {index + 1}</button>
        })}</div>}
        <div className="tools">
          {local ? <><label className="seat">Вы<select aria-label="Вы играете за" value={seat} onChange={(event) => room.sit(event.target.value)}><option value="team0">{state.teams[0]}</option><option value="team1">{state.teams[1]}</option><option value="judge">Судья</option><option value="viewer">Зритель</option></select></label>
            <Tool label="Бот за свободные команды" Icon={Bot} aria-pressed={state.bot} onClick={() => room.setBot(!state.bot)}/></> :
            <p className="seat">{{ team0: 'Капитан: ' + state.teams[0], team1: 'Капитан: ' + state.teams[1], judge: 'Судья', viewer: 'Зритель' }[seat]}</p>}
          {judge && <>{!finished && <Tool label={state.phase === 'paused' ? 'Продолжить драфт' : 'Пауза'} Icon={state.phase === 'paused' ? Play : Pause} kind="pause" disabled={!['draft', 'paused'].includes(state.phase)} onClick={() => send({ action: state.phase === 'paused' ? 'resume' : 'pause' })}/>}
            <Tool label="Отменить ход" Icon={Undo2} disabled={!['paused', 'roles', 'playing'].includes(state.phase) || !state.moves.length} onClick={() => send({ action: 'undo' })}/></>}
          {!finished && <Tool label="3D-модели" Icon={Box} kind="box" aria-pressed={showingModels} disabled={narrow} onClick={() => { resetLimit(); setLive(!showingModels) }}/>}
          <Tool label="Звук" Icon={sound ? Volume2 : VolumeX} aria-pressed={sound} onClick={() => { setSound(!sound); setSoundState(!sound) }}/>
          <Tool label="Скопировать картинку драфта" Icon={Camera} kind="camera" onClick={copyPicture}/>
          <Tool label="Скопировать ссылку" Icon={Link2} kind="link" onClick={copyLink}/>
          <Tool label="Режим эфира, выход по Esc" Icon={Radio} kind="radio" aria-pressed={stream} onClick={() => setStream(!stream)}/>
          {local && <Tool label="Начать серию заново" Icon={RotateCcw} onClick={() => { setPicked(null); room.restart() }}/>}
        </div>
      </div>
      <p className="notes" role="status">{!connected || error ? <span data-bad>{error || 'Нет связи с комнатой'}</span> : note && <span>{note}</span>}</p>
      <AnimatePresence>{state.request && <Request key="request" room={room} state={state} mine={mine}/>}</AnimatePresence>
      <AnimatePresence mode="wait" initial={false}>
        {finished ? <motion.div key="finished" className="draft-summary" initial={still ? false : { opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }} transition={{ duration: still ? 0 : 0.48, ease }}>
          <FinalDraft game={game} state={state} sides={sides}/>
        </motion.div> : <motion.div key="draft" className="draft-panels"
          exit={still ? { opacity: 0 } : { y: '110%', opacity: 0 }} transition={{ duration: still ? 0 : 0.44, ease: [0.55, 0, 0.85, 0.52] }}>
          <div className="stage">{middle}</div>
          <div className="strip">
            <Bans game={game} team={sides[0]} side={0} state={state} mine={own === sides[0]} repick={(index) => { setPicked(null); setTarget(index) }}/>
            <div className="used">{usedBefore.some((list) => list.length) && <><p>Сыграны в серии</p><ul>{usedBefore.map((list, index) => <li key={index}><b>К{index + 1}</b>{list.map((entry) => <span key={entry.champion} title={championOf(entry.champion).name}><Face id={entry.champion}/></span>)}</li>)}</ul></>}</div>
            <Bans game={game} team={sides[1]} side={1} state={state} mine={own === sides[1]} repick={(index) => { setPicked(null); setTarget(index) }}/>
          </div>
          <div className="deck" data-roles={state.phase === 'roles' || undefined}>
            {sides.map((team, side) => <ol key={side} className="slots" data-side={sideKeys[side]} aria-label={(undecided ? '' : sideNames[side] + ': ') + state.teams[team]}>
              {/* Reordering iframe nodes reloads Khada. Move the podiums visually when players trade. */}
              {lanes.map((_, number) => <Slot key={number} game={game} team={team} number={number} side={side} state={state} live={moving} mine={own === team}
                swap={own === team ? swap : null} exchange={exchange} repick={(index) => { setPicked(null); setSwap(null); setTarget(index) }}/>)}
            </ol>)}
            <div className="center">
              <div className="teams">{sides.map((team, side) => <div key={side} data-side={sideKeys[side]} data-turn={!game.done && state.turn?.team === team || undefined}>
                <Emblem name={state.teams[team]}/><strong>{state.teams[team]}</strong>
                <span className="wins" role="img" aria-label={'Побед: ' + state.score[team]}>{Array.from({ length: Math.ceil(state.bestOf / 2) }, (_, index) => <i key={index} data-won={index < state.score[team] || undefined}/>)}</span>
              </div>)}</div>
              {['roles', 'playing', 'break', 'ended'].includes(state.phase) ? <div className="clock"><p className="score" role="img" aria-label={'Счёт ' + sides.map((team) => state.score[team]).join(':')}><span data-side="blue">{state.score[sides[0]]}</span>:<span data-side="red">{state.score[sides[1]]}</span></p></div> : <Clock room={room} state={state}/>}
              <p className="phase" role="status">{undecided ? 'Выбор сторон' : phaseText(state, own)}</p>
              <ol className="track" aria-hidden="true">{order.map((step, index) => {
                const team = step.side === 0 ? game.first ?? state.first : 1 - (game.first ?? state.first)
                return <li key={index} data-kind={step.kind} data-side={sideKeys[team === sides[0] ? 0 : 1]} data-state={index < game.moves.length ? 'done' : !game.done && index === game.moves.length && state.turn ? 'now' : undefined}/>
              })}</ol>
              <div className="action">{!prelude && action()}</div>
            </div>
          </div>
        </motion.div>}
      </AnimatePresence>
      <dialog ref={dialog} className="ask" onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close() }}><div>
        <h2>Подтвердить: {chosen && championOf(chosen).name}?</h2><p>Enter фиксирует чемпиона сразу. Дальше мы не будем переспрашивать.</p>
        <div className="answers"><button type="button" className="yes" autoFocus onClick={() => { setAsked(true); dialog.current.close(); confirm(true) }}><Lock aria-hidden="true"/>Подтвердить</button><button type="button" onClick={() => dialog.current.close()}>Отмена</button></div>
      </div></dialog>
    </div>
    {createPortal(<AnimatePresence>{starting && <Countdown key="countdown" deadline={raw.deadline} now={room.now} teams={sides.map((team) => state.teams[team])} title={state.match} map={state.games.length + 1} still={still}
      onCancel={own === undefined ? undefined : () => send({ action: 'ready' })} emblem={(name) => <Emblem name={name}/>}/>}</AnimatePresence>, document.body)}
  </MotionConfig>
}

// The organizer opens a room for real captains. It needs the server and the key.
function Create() {
  const [links, setLinks] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const { draft } = tournamentState()
  const given = (name, other = '') => params.get(name) ?? other
  async function create(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/draft/rooms', {
        method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(6000),
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + fields.organizer },
        body: JSON.stringify({
          tournament: fields.tournament, match: fields.match, teams: [fields.team0, fields.team1], bestOf: Number(fields.bestOf), mode: fields.mode,
          seconds: Number(fields.seconds), timeout: fields.timeout, pool: fields.pool.split(/\r?\n/).map((name) => name.trim()).filter(Boolean),
          players: demoRosters(fields.team0, fields.team1),
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      setLinks(Object.entries({ judge: 'Судья', team0: fields.team0, team1: fields.team1, viewer: 'Зритель' }).map(([role, name]) => {
        const url = new URL(location.pathname, location.origin)
        url.searchParams.set('room', result.room)
        if (result.links[role]) url.hash = 'key=' + result.links[role]
        return { role, name, url: url.href }
      }))
    } catch (problem) {
      setError(problem.message)
    } finally {
      setBusy(false)
    }
  }
  if (links) return <div className="create"><h1>Ссылки комнаты</h1><p>Передайте каждой роли только её ссылку.</p>
    <ul>{links.map(({ role, name, url }) => <li key={role}><a href={url}>{name}</a><button type="button" aria-label={'Копировать ссылку: ' + name} onClick={async () => {
      try { await navigator.clipboard.writeText(url); setNote('Ссылка скопирована: ' + name) } catch { setNote('Скопируйте адрес через контекстное меню') }
    }}><Link2 aria-hidden="true"/>Копировать</button></li>)}</ul><p role="status">{note}</p></div>
  return <form className="create" onSubmit={create}>
    <h1>Создать комнату</h1><p>Комната проверяет ходы на сервере и подходит для турнирных матчей. Для тренировки откройте <a href="./draft.html">драфт в браузере</a>.</p>
    {error && <p role="alert">{error}</p>}
    <div className="settings">
      <label>Турнир<input name="tournament" defaultValue="Rift Crown" maxLength="80" required/></label>
      <label>Матч<input name="match" defaultValue={given('match')} maxLength="80" required/></label>
      <label>Первая команда<input name="team0" defaultValue={given('team0')} maxLength="80" required/></label>
      <label>Вторая команда<input name="team1" defaultValue={given('team1')} maxLength="80" required/></label>
      <label>Формат<select name="bestOf" defaultValue={given('bestOf', '3')}>{[1, 3, 5].map((count) => <option key={count} value={count}>BO{count}</option>)}</select></label>
      <label>Режим<select name="mode" defaultValue={draft.mode}>{Object.entries(modes).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label>
      <label>Секунд на ход<input name="seconds" type="number" min="10" max="120" defaultValue={draft.seconds} required/></label>
      <label>По истечении времени<select name="timeout"><option value="auto">Пропустить ход</option><option value="pause">Пауза для судьи</option></select></label>
      <label>Ключ организатора<input name="organizer" type="password" maxLength="256" autoComplete="off" required/></label>
      <details><summary>Пул чемпионов</summary><label>По одному на строку, имена Riot Data Dragon<textarea name="pool" rows="8" defaultValue={champions.map((item) => item.id).filter((id) => !draft.banned.includes(id)).join('\n')} required/></label></details>
    </div>
    <button className="go" disabled={busy}><Plus aria-hidden="true"/>Создать комнату</button>
  </form>
}
// Teams of the bracket bring the names of their players.
function demoRosters(...names) {
  const teams = names.map((name) => demoTeams.find((team) => team.name === name.trim()))
  return teams.every(Boolean) ? teams.map((team) => team.players.map((player) => player.name)) : null
}

setupMotion()
const key = new URLSearchParams(location.hash.slice(1)).get('key')
const place = params.get('room')
createRoot(document.querySelector('#draft')).render(!pages && !place && params.has('create') ? <Create/> : <Draft room={place && !pages ? serverRoom(place, key) : localRoom()}/>)
