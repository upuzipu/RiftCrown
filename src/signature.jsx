// The nib and the rewind of Bencho Signature pad (MIT), https://bencho.dev/blocks/signature
// See THIRD_PARTY.txt. The strokes live only in this component and are never stored.
import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'

const width = 320
const height = 132
const thin = 1.4
const thick = 4.2
const smooth = 0.62
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

// Every segment is its own curve through the midpoints, so its width can differ from the next one.
function draw(points, limit, id) {
  const count = Math.min(points.length, limit)
  if (count < 1) return null
  if (count === 1) return <circle key={id} cx={points[0].x} cy={points[0].y} r={points[0].w / 2} fill="currentColor"/>
  return Array.from({ length: count - 1 }, (_, index) => {
    const from = points[index]
    const to = points[index + 1]
    const middle = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
    const start = index ? middle(points[index - 1], from) : from
    const end = index + 2 === points.length ? to : middle(from, to)
    return <path key={id + '-' + index} strokeWidth={(from.w + to.w) / 2} d={`M${start.x} ${start.y}Q${from.x} ${from.y} ${end.x} ${end.y}`}/>
  })
}

export function Signature({ name, typed, signed, strokes, onChange, onType }) {
  const area = useRef(null)
  const nib = useRef(null)
  const frame = useRef(0)
  const [cut, setCut] = useState(null)
  const total = strokes.reduce((sum, item) => sum + item.length, 0)
  const inked = typed || total > 0
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const place = event => {
    const box = area.current.getBoundingClientRect()
    return { x: (event.clientX - box.left) * width / box.width, y: (event.clientY - box.top) * height / box.height }
  }
  function down(event) {
    if (event.button || signed || typed || cut !== null) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = { ...place(event), w: (thin + thick) / 2 }
    nib.current = { ...point, time: event.timeStamp }
    onChange(list => [...list, [point]])
  }
  function move(event) {
    const last = nib.current
    if (!last) return
    const at = place(event)
    const x = last.x + (at.x - last.x) * smooth
    const y = last.y + (at.y - last.y) * smooth
    const distance = Math.hypot(x - last.x, y - last.y)
    if (distance < 0.8) return
    // A fast nib is thin, a slow one pools. The width eases, so one quick frame cannot notch the line.
    const speed = distance / Math.max(1, event.timeStamp - last.time)
    const w = last.w + (thick - (thick - thin) * clamp(speed / 1.6, 0, 1) - last.w) * 0.35
    nib.current = { x, y, w, time: event.timeStamp }
    onChange(list => [...list.slice(0, -1), [...list.at(-1), { x, y, w }]])
  }
  function clear() {
    if (typed || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onType(false)
      onChange([])
      return
    }
    const time = clamp(total * 6, 300, 1100)
    const start = performance.now()
    frame.current = requestAnimationFrame(function tick(now) {
      const part = clamp((now - start) / time, 0, 1)
      setCut(Math.round(total * (1 - part * part * (3 - 2 * part))))
      if (part < 1) {
        frame.current = requestAnimationFrame(tick)
        return
      }
      onChange([])
      setCut(null)
    })
  }

  let left = cut ?? Infinity
  return <div className="sign-frame">
    <div ref={area} className="sign" data-signed={signed || undefined} onPointerDown={down} onPointerMove={move}
      onPointerUp={() => { nib.current = null }} onPointerCancel={() => { nib.current = null }}>
      <div className="sign-face">
        <span className="sign-line" aria-hidden="true"/>
        {!inked && <span className="sign-hint">Распишитесь здесь</span>}
        {typed ? <span className="sign-name">{name}</span>
          : <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={inked ? 'Подпись' : 'Поле для подписи пустое'}>
            {strokes.map((points, index) => {
              const part = draw(points, left, index)
              left -= points.length
              return part
            })}
          </svg>}
      </div>
      {signed && <span className="sign-done"><Check/>Подписано</span>}
    </div>
    {!signed && (inked ? <button type="button" className="text-link" disabled={cut !== null} onClick={clear}>Стереть</button>
      : <button type="button" className="text-link" onClick={() => onType(true)}>Подписать именем</button>)}
  </div>
}
