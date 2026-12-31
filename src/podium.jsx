import { useEffect, useRef, useState } from 'react'
import { useIsPresent } from 'motion/react'
import { poster } from './champions.js'

// Live models come from the free embed of Khada, https://modelviewer.lol/embed-a-model
// Its terms: keep the watermark and the bar in sight, do not take the models out of the embed.
const embed = 'https://modelviewer.lol/embed'
// The bar of the embed needs this width. A narrower podium shows the whole frame smaller.
const minimum = 190
const publicKey = import.meta.env.VITE_KHADA_EMBED_PUBLIC_KEY
let reachable
// A blocked or missing site would put an error page on the podium, so the frame appears only after one answer.
const reach = () => reachable ??= fetch(embed + '?id=103000', { mode: 'no-cors', signal: AbortSignal.timeout(8000) }).then(() => true, () => false)

// Returning to a full draft must not start ten WebGL contexts on the same frame.
const waiting = new Set()
let timer
function startNext() {
  const [start] = waiting
  if (!start) {
    timer = null
    return
  }
  waiting.delete(start)
  start()
  timer = setTimeout(startNext, 400)
}

function Model({ champion }) {
  const holder = useRef(null)
  const [size, setSize] = useState(null)
  const [ready, setReady] = useState(false)
  const present = useIsPresent()
  const [allowed, allow] = useState(false)
  const sized = !!size
  useEffect(() => {
    if (!present || !sized) return
    let here = true
    const start = () => allow(true)
    const update = () => {
      if (document.hidden) {
        waiting.delete(start)
        setReady(false)
        allow(false)
        return
      }
      reach().then(answer => {
        if (!answer || !here || document.hidden) return
        waiting.add(start)
        if (!timer) startNext()
      })
    }
    update()
    document.addEventListener('visibilitychange', update)
    return () => { here = false; waiting.delete(start); document.removeEventListener('visibilitychange', update) }
  }, [present, sized])
  useEffect(() => {
    let timer
    // The model starts to load after the podium has moved in.
    let wait = 900
    // Resize the iframe only after the podium settles.
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (!width || !height) return
        wait = 180
        setSize([Math.round(width), Math.round(height)])
      }, wait)
    })
    observer.observe(holder.current)
    return () => { observer.disconnect(); clearTimeout(timer) }
  }, [])
  const scale = size && Math.min(1, size[0] / minimum)
  const query = new URLSearchParams({ id: champion.key + '000', dark: true, background: '101015', shadow: false, lang: 'ru-RU' })
  // Named clips and a locked camera require an authorised Khada Pro embed.
  if (publicKey) {
    query.set('key', publicKey)
    query.set('animation', 'Idle1')
    query.set('interactable', 'false')
  }
  return <div className="model" ref={holder} data-ready={ready || undefined}>
    {present && allowed && size && <iframe src={embed + '?' + query} title={'3D-модель: ' + champion.name} referrerPolicy="strict-origin" tabIndex={-1}
      sandbox="allow-scripts allow-same-origin allow-popups" style={{ width: size[0] / scale, height: size[1] / scale, transform: `translateX(-50%) scale(${scale})` }}
      onLoad={() => setReady(true)}/>}
  </div>
}

// A glass case on a round podium. `champion` is empty before the pick.
export function Podium({ champion, live, empty, children }) {
  return <>
    <div className="case">
      {champion ? <img decoding="async" key={champion.id} className="case-art" src={poster(champion.id)} alt="" onError={(event) => { event.currentTarget.hidden = true }}/> : <span className="case-empty">{empty}</span>}
      {champion?.key && live && <Model key={'model-' + champion.id} champion={champion}/>}
    </div>
    <div className="podium">
      <span className="disc" aria-hidden="true"><i/></span>
      {children}
    </div>
  </>
}
