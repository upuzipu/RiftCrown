// One toss of a coin chooses the sides of the first map. The room decides the result, the coin shows it.
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { motionOff, subscribeMotion } from './motion.js'
import './side-toss.css'

const sides = ['Синяя сторона', 'Красная сторона']

// `result` is null before the toss, then the team on the blue side. The face that is up is the side of the team 0.
// `onFly` tells the page when to keep the result to itself. `corner` adds details under the name of a team, `hidden` stops the picture.
export function SideToss({ teams, result, onToss, onFly, corner, hidden }) {
  const canvas = useRef(null)
  const stage = useRef(null)
  const coin = useRef(null)
  // A result that is already there on the first render has no flight to show.
  const [phase, setPhase] = useState(result === null ? 'rest' : 'done')

  const change = useEffectEvent(() => {
    if (result === null) {
      if (phase === 'rest') return
      coin.current?.rest()
      setPhase('rest')
      onFly(false)
    } else if (phase === 'rest' && coin.current && !motionOff()) {
      coin.current.toss(result)
      setPhase('fly')
      onFly(true)
    } else if (phase !== 'done') land()
  })
  const land = useEffectEvent(() => {
    if (motionOff()) coin.current?.show(result)
    setPhase('done')
    onFly(false)
  })
  // Before the paint, so the page never shows the result ahead of the coin.
  useLayoutEffect(() => { change() }, [result])
  useEffect(() => subscribeMotion(() => {
    if (motionOff() && result !== null) land()
    coin.current?.wake()
  }), [result])

  useEffect(() => coin.current?.hold(hidden), [hidden])

  const ready = useEffectEvent((scene) => {
    coin.current = scene
    scene.hold(hidden)
    if (result !== null) scene.show(result)
  })
  const leave = useEffectEvent(() => onFly(false))
  useEffect(() => {
    let gone = false
    let scene
    async function load() {
      try {
        const [{ createScene }] = await Promise.all([import('./coin.js'), document.fonts.load('750 50px "Manrope Variable"', 'Синяя RIFT').catch(() => {})])
        if (gone) return
        const made = await createScene(canvas.current, stage.current, () => land())
        if (gone) return made.dispose()
        scene = made
        ready(scene)
      } catch { /* Without WebGL the names appear at once. */ }
    }
    load()
    return () => {
      gone = true
      coin.current = null
      scene?.dispose()
      leave()
    }
  }, [])

  const done = phase === 'done' && result !== null
  const names = done ? [teams[result], teams[1 - result]] : []
  return <div className="side-toss">
    <canvas ref={canvas} aria-hidden="true"/>
    <div className="side-toss-stage" ref={stage} data-ready={onToss ? '' : undefined} onClick={(event) => { if (!event.target.closest('button')) onToss?.() }}
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse') return
        const box = event.currentTarget.getBoundingClientRect()
        coin.current?.lean((event.clientX - box.left) / box.width * 2 - 1, (event.clientY - box.top) / box.height * 2 - 1)
      }}
      onPointerLeave={() => coin.current?.lean(0, 0)}>
      {sides.map((name, side) => <div key={name} className="side-toss-team" data-side={side ? 'red' : 'blue'}>
        <p>{name}</p>{done && <><h2>{names[side]}</h2>{corner?.(side ? 1 - result : result)}</>}
      </div>)}
    </div>
    <p className="side-toss-text" role="status">{done ? `За синих ${names[0]}, за красных ${names[1]}` :
      <>Какой стороной упадёт монета, за ту и играет <strong>{teams[0]}</strong></>}</p>
  </div>
}
