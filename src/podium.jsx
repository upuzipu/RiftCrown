import { useEffect, useRef, useState } from 'react'
import { poster } from './champions.js'

// Live models come from the free embed of Khada, https://modelviewer.lol/embed-a-model
// Its terms: keep the watermark and the bar in sight, do not take the models out of the embed.
const embed = 'https://modelviewer.lol/embed'
// The bar of the embed needs this width. A narrower podium shows the whole frame smaller.
const minimum = 190
let reachable
// A blocked or missing site would put an error page on the podium, so the frame appears only after one answer.
const reach = () => reachable ??= fetch(embed + '?id=103000', { mode: 'no-cors', signal: AbortSignal.timeout(8000) }).then(() => true, () => false)

function Model({ champion, spin }) {
  const holder = useRef(null)
  const [size, setSize] = useState(null)
  const [ready, setReady] = useState(false)
  const [allowed, allow] = useState(false)
  useEffect(() => {
    let here = true
    reach().then((answer) => { if (here) allow(answer) })
    return () => { here = false }
  }, [])
  useEffect(() => {
    let timer
    // The model starts to load after the podium has moved in.
    let wait = 900
    // The podium widens smoothly. The model is resized once, when the width settles. Under the pointer it keeps its size.
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (!width || wait < 900 && holder.current.closest('.slot').matches(':hover')) return
        wait = 180
        setSize([Math.round(width), Math.round(height)])
      }, wait)
    })
    observer.observe(holder.current)
    return () => { observer.disconnect(); clearTimeout(timer) }
  }, [])
  const scale = size && Math.min(1, size[0] / minimum)
  const query = new URLSearchParams({ id: champion.key + '000', dark: true, background: '101015', shadow: false, lang: 'ru-RU', ...(spin ? { autoRotate: 0.5 } : {}) })
  return <div className="model" ref={holder} data-ready={ready || undefined}>
    {allowed && size && <iframe src={embed + '?' + query} title={'3D-модель: ' + champion.name} referrerPolicy="strict-origin" tabIndex={-1}
      sandbox="allow-scripts allow-same-origin allow-popups" style={{ width: size[0] / scale, height: size[1] / scale, transform: `translateX(-50%) scale(${scale})` }}
      onLoad={() => setReady(true)}/>}
  </div>
}

// A glass case on a round podium. `champion` is empty before the pick, `sure` is false while the captain is still choosing.
export function Podium({ champion, sure, live, spin, empty, children }) {
  return <>
    <div className="case">
      {champion ? <img key={champion.id} className="case-art" src={poster(champion.id)} alt="" onError={(event) => { event.currentTarget.hidden = true }}/> : <span className="case-empty">{empty}</span>}
      {champion?.key && sure && live && <Model key={champion.id + spin} champion={champion} spin={spin}/>}
    </div>
    <div className="podium">
      <span className="disc" aria-hidden="true"><i/></span>
      {children}
    </div>
  </>
}
