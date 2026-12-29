import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ChevronLeft, ChevronRight, ChevronsRight, Crown, Play, RotateCcw, Undo2, X } from 'lucide-react'
import './chat-entry.js'
import { formats, pathOf, sizes, statusOf, when } from './tournament.js'
import { update } from './tournament-store.js'
import { SettingsButton, bestOf } from './tournament-settings.jsx'
import { Emblem, OpGG, Roster, averageRank, base, matchUrl, useTournament } from './tournament-ui.jsx'

const winnerId = match => match.teams[match.winner]

function MatchCard({ match, event, active, open, style }) {
  const played = match.winner !== undefined
  const label = `${match.title}, матч №${match.number}: ` + [0, 1].map(side => event.teams[match.teams[side]]?.name || match.waiting[side]).join(' — ')
  return <article className="match-card" style={style} data-stage={match.stage} data-next={event.next === match.id || undefined}
    data-path={match.teams.includes(active) || undefined}>
    <a className="match-head" href={matchUrl(match)} aria-label={label}>
      <small>№{match.number}</small><b>BO{match.bo}</b><span>{event.next === match.id ? 'Следующий' : when(match)}</span><ChevronRight aria-hidden="true"/>
    </a>
    {[0, 1].map(side => {
      const team = event.teams[match.teams[side]]
      return <div key={side} className="match-side" data-team={team?.id} data-result={played ? (match.winner === side ? 'win' : 'loss') : undefined}
        data-active={team && team.id === active || undefined}>
        {team ? <button type="button" title={team.name} onClick={() => open(team.id)}><Emblem team={team}/><span>{team.name}</span></button>
          : <span className="waiting">{match.waiting[side]}</span>}
        <a href={matchUrl(match)} tabIndex={-1} aria-hidden="true">{played ? match.score[side] : ''}</a>
      </div>
    })}
  </article>
}

function useWidth() {
  const box = useRef(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])
  return [box, width]
}

// Every match has a place in columns and rows, the lines follow from the places.
const cardHeight = 92
const gap = 22
const pitch = 116
function placeSingle({ rounds }, third, narrow) {
  const last = rounds.length - 1
  const first = rounds[0].length
  const spots = new Map()
  const titles = []
  const mirrored = !narrow && last > 0
  const slots = mirrored ? first / 2 : first
  const height = Math.max(slots * pitch, mirrored ? 500 : 0)
  rounds.forEach((matches, round) => {
    const title = matches[0].title
    titles.push([round, title])
    if (mirrored && round < last) titles.push([2 * last - round, title])
    const half = mirrored && round < last ? matches.length / 2 : matches.length
    matches.forEach((match, index) => spots.set(match.id, {
      match, column: mirrored && index >= half ? 2 * last - round : round, y: height * ((index % half) + 0.5) / half,
    }))
  })
  if (third) spots.set(third.id, { match: third, column: last, y: mirrored ? height - cardHeight / 2 : height / 2 + pitch + 34, note: third.title })
  return { spots, titles, columns: mirrored ? 2 * last + 1 : last + 1, height: third && !mirrored ? Math.max(height, height / 2 + pitch * 1.5 + 34) : height, centre: mirrored ? last : null }
}
function placeDouble({ upper, lower, final }) {
  const spots = new Map()
  const titles = []
  const top = upper[0].length * pitch
  const bottom = lower[0].length * pitch
  const from = top + 64
  // The upper rounds stand over the lower rounds that take their losers.
  upper.forEach((matches, round) => {
    const column = round ? round * 2 - 1 : 0
    titles.push([column, matches.length === 1 ? 'Финал верхней' : 'Верхняя, раунд ' + (round + 1)])
    matches.forEach((match, index) => spots.set(match.id, { match, column, y: top * (index + 0.5) / matches.length }))
  })
  lower.forEach((matches, column) => {
    titles.push([column, matches.length === 1 && column === lower.length - 1 ? 'Финал нижней' : 'Нижняя, раунд ' + (column + 1), from])
    matches.forEach((match, index) => spots.set(match.id, { match, column, y: from + bottom * (index + 0.5) / matches.length }))
  })
  titles.push([lower.length, final.title])
  spots.set(final.id, { match: final, column: lower.length, y: top / 2 })
  return { spots, titles, columns: lower.length + 1, height: from + bottom, centre: null }
}

function Bracket({ stage, event, active, open }) {
  const [box, width] = useWidth()
  const single = stage.kind === 'bracket'
  const third = single ? event.matches.find(match => match.stage === 'third') : null
  const { spots, titles, columns, height, centre } = single ? placeSingle(stage, third, width < 860) : placeDouble(stage)
  const size = Math.max(165, Math.min(300, (width - gap * (columns - 1)) / columns))
  const x = column => column * (size + gap)
  const line = (from, to) => {
    if (from.column === to.column) {
      // The way to the lower bracket runs beside the cards.
      const side = x(from.column) + size
      return `M ${side} ${from.y} H ${side + gap / 2 - 3} V ${to.y} H ${side}`
    }
    const forward = from.column < to.column
    const start = x(from.column) + (forward ? size : 0)
    const end = x(to.column) + (forward ? 0 : size)
    const bend = end + (forward ? -gap / 2 : gap / 2)
    return `M ${start} ${from.y} H ${bend} V ${to.y} H ${end}`
  }
  const lines = [...spots.values()].filter(({ match }) => match.next && spots.has(match.next))
  const path = [...spots.values()].filter(({ match }) => match.teams.includes(active) && match.winner !== undefined).flatMap(from => {
    const target = spots.get(winnerId(from.match) === active ? from.match.next : from.match.drop)
    return target ? [{ from, target, lost: winnerId(from.match) !== active }] : []
  })
  const champion = event.teams[event.champion]
  const total = x(columns - 1) + size
  return <div ref={box} className="bracket-scroll" tabIndex={total > width + 1 ? 0 : undefined} role="group" aria-label={stage.title}>
    {width > 0 && <div className="bracket" data-compact={size < 200 || undefined} style={{ width: total, marginInline: 'auto' }}>
      <div className="round-titles">{titles.filter(item => !item[2]).map(([column, title]) => <h3 key={column} style={{ left: x(column), width: size }}>{title}</h3>)}</div>
      <div className="bracket-field" style={{ height }}>
        {titles.filter(item => item[2]).map(([column, title, y]) => <h3 key={column} style={{ left: x(column), top: y - 44, width: size }}>{title}</h3>)}
        <svg width={total} height={height} aria-hidden="true">
          {lines.map(from => <path key={from.match.id} d={line(from, spots.get(from.match.next))}/>)}
          {path.map(({ from, target, lost }) => <path key={from.match.id} className="path-line" data-lost={lost || undefined}
            style={{ '--team': event.teams[active].color }} d={line(from, target)}/>)}
        </svg>
        {centre !== null && <div className="champion" style={{ left: x(centre), width: size, height: height / 2 - cardHeight / 2 - 14 }}>
          <Crown aria-hidden="true"/><p>{champion ? 'Чемпион' : 'Чемпион ещё не определён'}</p>{champion && <strong>{champion.name}</strong>}</div>}
        {[...spots.values()].map(({ match, column, y, note }) => <div key={match.id}>
          {note && <h3 style={{ left: x(column), top: y - cardHeight / 2 - 30, width: size }}>{note}</h3>}
          <MatchCard match={match} event={event} active={active} open={open} style={{ left: x(column), top: y - cardHeight / 2, width: size }}/>
        </div>)}
      </div>
    </div>}
  </div>
}

function TeamButton({ team, active, open, children }) {
  return <button type="button" className="team-button" data-team={team.id} data-active={team.id === active || undefined} onClick={() => open(team.id)}>
    <Emblem team={team}/><span>{team.name}</span>{children}</button>
}

// Columns are rounds, a box holds the matches of teams with the same record.
function Swiss({ stage, event, active, open }) {
  const list = (title, rows) => <div className="record" data-out={title === 'Вылет' || undefined}><h4>{title}</h4>
    {rows.map(row => <TeamButton key={row.id} team={event.teams[row.id]} active={active} open={open}><b>{row.wins}–{row.losses}</b></TeamButton>)}
    {!rows.length && <p>Пока никого</p>}</div>
  return <div className="bracket-scroll" tabIndex={0} role="group" aria-label={stage.title}><div className="swiss" style={{ '--rounds': stage.rounds.length + 1 }}>
    {stage.rounds.map((groups, round) => <div className="swiss-round" role="group" key={round} aria-label={'Раунд ' + (round + 1)}><h3>Раунд {round + 1}</h3>
      {groups.map(({ wins, losses, matches }) => <div className="record" key={wins + '-' + losses}><h4>{wins}–{losses}</h4>
        {matches.map(match => <MatchCard key={match.id} match={match} event={event} active={active} open={open}/>)}</div>)}
    </div>)}
    <div className="swiss-round" role="group" aria-label="Итог"><h3>Итог</h3>{list('В плей-офф', stage.through)}{list('Вылет', stage.out)}</div>
  </div></div>
}

function Table({ group, event, active, open }) {
  const { rows, matches, ids, advance, title } = group
  return <div className="table-scroll" tabIndex={0} role="group" aria-label={title}><table className="standings">
    <thead><tr><th scope="col" aria-label="Место">#</th><th scope="col">{title}</th>
      {rows.map(row => <th key={row.id} scope="col" className="versus" title={event.teams[row.id].name} data-active={row.id === active || undefined}><Emblem team={event.teams[row.id]}/></th>)}
      <th scope="col">В–П</th><th scope="col">Карты</th></tr></thead>
    <tbody>{rows.map((row, index) => <tr key={row.id} data-team={row.id} data-active={row.id === active || undefined} data-advance={index < advance || undefined}>
      <td>{index + 1}</td><th scope="row"><TeamButton team={event.teams[row.id]} open={open}/></th>
      {rows.map(rival => {
        if (rival === row) return <td key={rival.id} className="self"/>
        const match = matches.find(item => item.teams.includes(row.id) && item.teams.includes(rival.id))
        const side = match.teams.indexOf(row.id)
        const played = match.winner !== undefined
        return <td key={rival.id} className="versus"><a href={matchUrl(match)} data-result={played ? (match.winner === side ? 'win' : 'loss') : undefined}
          aria-label={`${event.teams[row.id].name} — ${event.teams[rival.id].name}, BO${match.bo}`}>{played ? match.score[side] + ':' + match.score[1 - side] : '·'}</a></td>
      })}
      <td>{row.wins}–{row.losses}</td><td>{row.maps.join(':')}</td>
    </tr>)}</tbody>
  </table>{ids.length > 4 && <p className="table-note">При равенстве побед выше команда с лучшей разницей карт, затем победитель личной встречи.</p>}</div>
}
function Tables({ stage, event, active, open }) {
  const first = stage.rounds.findIndex(matches => matches.some(match => match.winner === undefined))
  const now = first < 0 ? stage.rounds.length - 1 : first
  const [chosen, choose] = useState(null)
  const tour = Math.min(chosen ?? now, stage.rounds.length - 1)
  return <>
    <div className="groups" data-many={stage.groups.length > 1 || undefined}>{stage.groups.map(group =>
      <Table key={group.title} group={group} event={event} active={active} open={open}/>)}</div>
    <div className="tour" role="group" aria-label={'Тур ' + (tour + 1)}>
      <div className="tour-head"><h3>Тур {tour + 1} из {stage.rounds.length}</h3>
        <button type="button" aria-label="Предыдущий тур" disabled={!tour} onClick={() => choose(tour - 1)}><ChevronLeft/></button>
        <button type="button" aria-label="Следующий тур" disabled={tour === stage.rounds.length - 1} onClick={() => choose(tour + 1)}><ChevronRight/></button></div>
      <div className="tour-matches">{stage.rounds[tour].map(match => <MatchCard key={match.id} match={match} event={event} active={active} open={open}/>)}</div>
    </div>
  </>
}

function TeamPanel({ team, event, onClose }) {
  const dialog = useRef(null)
  useEffect(() => { dialog.current.showModal() }, [])
  const path = pathOf(event.matches, team.id)
  return <dialog ref={dialog} className="team-panel" aria-labelledby="team-title" style={{ '--team': team.color }} onClose={onClose}
    onClick={event => event.target === dialog.current && dialog.current.close()}>
    <div className="team-panel-body">
      <header className="print"><Emblem team={team}/><div><h2 id="team-title">{team.name}</h2><p>{statusOf(event, team.id)}, средний ранг {averageRank(team)}</p></div>
        <button type="button" className="close" aria-label="Закрыть" onClick={() => dialog.current.close()}><X aria-hidden="true"/></button></header>
      <div className="panel-part"><h3>Путь команды</h3><ol className="team-path">{path.map(match => {
        const side = match.teams.indexOf(team.id)
        const played = match.winner !== undefined
        const rival = event.teams[match.teams[1 - side]]
        return <li key={match.id}><a href={matchUrl(match)} data-result={played ? (match.winner === side ? 'win' : 'loss') : undefined}>
          <span>{match.title}<small>BO{match.bo}, {when(match)}</small></span><strong>{rival?.name || match.waiting[1 - side]}</strong>
          <b>{played ? match.score[side] + ':' + match.score[1 - side] : 'Впереди'}</b></a></li>
      })}</ol></div>
      <div className="panel-part"><div className="panel-row"><h3>Состав</h3><OpGG team={team}/></div><Roster team={team}/></div>
    </div>
  </dialog>
}

const views = { bracket: Bracket, double: Bracket, swiss: Swiss, tables: Tables }
function Page() {
  const { state, event } = useTournament()
  const [hovered, hover] = useState(null)
  const [opened, open] = useState(null)
  const active = opened ?? hovered
  const created = !!state.picks
  const teamAt = event => {
    const id = event.target.closest?.('[data-team]')?.dataset.team
    hover(id === undefined ? null : Number(id))
  }
  const change = values => { hover(null); update(value => ({ ...value, ...values })) }
  return <>
    <a className="text-link" href={base}>Rift Crown</a>
    <div className="page-head"><h1>Турнирная сетка</h1><p><strong>{formats[state.format].name}</strong><span>{state.size} команд</span><span>{bestOf(state)}</span></p></div>
    <div className="demo-bar">
      <p><strong>Демо</strong>{created ? 'Команды из вашего драфта, результаты вымышлены' : 'Команды и результаты вымышлены'}</p>
      {!created && <label>Команд<select value={state.size} onChange={event => change({ size: Number(event.target.value), played: null })}>{sizes.map(size => <option key={size}>{size}</option>)}</select></label>}
      {!created && <SettingsButton/>}
      <button type="button" disabled={!event.next} onClick={() => change({ played: event.played + 1 })}><Play aria-hidden="true"/>Сыграть матч</button>
      <button type="button" disabled={!event.next} onClick={() => change({ played: event.count })}><ChevronsRight aria-hidden="true"/>До конца</button>
      <button type="button" disabled={!event.played} onClick={() => change({ played: 0 })}><RotateCcw aria-hidden="true"/>Сначала</button>
      {created && <button type="button" onClick={() => { change({ picks: null, played: null }); location.assign(base + 'draft/') }}><Undo2 aria-hidden="true"/>Вернуться к драфту</button>}
    </div>
    {!created && <div className="format-tabs" role="group" aria-label="Вид турнира">{Object.entries(formats).map(([id, format]) =>
      <button key={id} type="button" aria-pressed={state.format === id} onClick={() => change({ format: id, played: null })}>{format.name}</button>)}</div>}
    <div className="tournament-view" data-focus={active !== null || undefined} onPointerOver={event => event.pointerType === 'mouse' && teamAt(event)}
      onPointerLeave={() => hover(null)} onFocus={teamAt} onBlur={() => hover(null)}>
      {event.stages.map(stage => {
        const View = views[stage.kind]
        return <div key={state.format + state.size + stage.kind} className="stage">{event.stages.length > 1 && <h2>{stage.title}</h2>}
          <View stage={stage} event={event} active={active} open={open}/></div>
      })}
      <div className="team-list"><h2>Команды</h2><ul>{event.teams.map(team => <li key={team.id} data-team={team.id} data-active={team.id === active || undefined}>
        <TeamButton team={team} open={open}><small>{statusOf(event, team.id)}</small></TeamButton><OpGG team={team}/></li>)}</ul></div>
    </div>
    {opened !== null && <TeamPanel key={opened} team={event.teams[opened]} event={event} onClose={() => open(null)}/>}
  </>
}

createRoot(document.querySelector('#bracket')).render(<Page/>)
