import { useRef, useSyncExternalStore } from 'react'
import { motion } from 'motion/react'
import { Settings2, X } from 'lucide-react'
import { closeSoftly, softDialog } from './dialog-motion.js'
import { motionOff } from './motion.js'
import { modes } from './champion-draft.js'
import { champions, icon } from './champions.js'
import { formats, maxBanned, series, stageNames, turnTimes } from './tournament.js'
import { current, subscribe, update } from './tournament-store.js'
import './tournament-settings.css'

export function bestOf(state) {
  const used = [...new Set(formats[state.format].stages.map(stage => state.bo[stage]))].sort()
  return used.map(count => 'BO' + count).join(' / ')
}

// One of a few short values.
function Choice({ name, title, options, value, onChange }) {
  return <fieldset><legend>{title}</legend>
    <div>{options.map(([option, text]) => <label key={option}>
      <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)}/>
      {value === option && <motion.i layoutId={name} transition={motionOff() ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 36 }}/>}
      <span>{text}</span>
    </label>)}</div>
  </fieldset>
}

// The format, the length of every stage and the rules of the champion draft. Saved at once, there is nothing to confirm.
export function SettingsButton() {
  const dialog = useRef(null)
  const state = useSyncExternalStore(subscribe, current)
  // Another format or length makes other matches, so the example starts from its usual place.
  const change = values => update(value => ({ ...value, ...values, played: null }))
  // The rules of the draft change no matches.
  const rules = values => update(value => ({ ...value, draft: { ...value.draft, ...values } }))
  const { banned } = state.draft
  const limit = maxBanned(state, champions.length)
  return <>
    <button type="button" className="settings-button" onClick={() => dialog.current.showModal()}><Settings2 aria-hidden="true"/>Настройки турнира</button>
    <dialog ref={dialog} className="settings-dialog" aria-labelledby="settings-title" data-still={motionOff() || undefined} {...softDialog}>
      <div className="settings-body">
        <div className="settings-head"><h2 id="settings-title">Настройки турнира</h2>
          <button type="button" className="close" aria-label="Закрыть" onClick={() => closeSoftly(dialog.current)}><X aria-hidden="true"/></button></div>
        <fieldset className="format-list"><legend>Вид турнира</legend>
          {Object.entries(formats).map(([id, { name, text }]) => <label key={id}>
            <input type="radio" name="format" checked={state.format === id} onChange={() => change({ format: id })}/>
            <span><strong>{name}</strong><small>{text}</small></span>
          </label>)}
        </fieldset>
        <div className="series-list"><h3>Длина матчей</h3>
          {formats[state.format].stages.map(stage => <Choice key={stage} name={'bo-' + stage} title={stageNames[stage]} options={series.map(count => [count, 'BO' + count])}
            value={state.bo[stage]} onChange={count => change({ bo: { ...state.bo, [stage]: count } })}/>)}
        </div>
        <div className="series-list"><h3>Драфт чемпионов</h3>
          <Choice name="draft-mode" title="Режим" options={Object.entries(modes)} value={state.draft.mode} onChange={mode => rules({ mode })}/>
          <Choice name="draft-seconds" title="Время на ход, с" options={turnTimes.map(count => [count, count])} value={state.draft.seconds} onChange={seconds => rules({ seconds })}/>
          <details className="ban-list"><summary>Запрещённые чемпионы<span>{banned.length || 'Нет'}</span></summary>
            <div>{champions.map(({ id, name }) => {
              const on = banned.includes(id)
              return <button type="button" key={id} aria-pressed={on} aria-label={name} title={name} disabled={!on && banned.length >= limit}
                onClick={() => rules({ banned: on ? banned.filter(item => item !== id) : [...banned, id] })}><img src={icon(id)} alt="" loading="lazy" decoding="async"/></button>
            })}</div></details>
        </div>
        <button type="button" className="cta" onClick={() => closeSoftly(dialog.current)}>Готово</button>
      </div>
    </dialog>
  </>
}
