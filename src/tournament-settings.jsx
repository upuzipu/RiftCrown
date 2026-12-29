import { useRef, useSyncExternalStore } from 'react'
import { Settings2, X } from 'lucide-react'
import { formats, series, stageNames } from './tournament.js'
import { current, subscribe, update } from './tournament-store.js'
import './tournament-settings.css'

export function bestOf(state) {
  const used = [...new Set(formats[state.format].stages.map(stage => state.bo[stage]))].sort()
  return used.map(count => 'BO' + count).join(' / ')
}

// The format and the length of every stage. Saved at once, there is nothing to confirm.
export function SettingsButton() {
  const dialog = useRef(null)
  const state = useSyncExternalStore(subscribe, current)
  // Another format or length makes other matches, so the example starts from its usual place.
  const change = values => update(value => ({ ...value, ...values, played: null }))
  return <>
    <button type="button" className="settings-button" onClick={() => dialog.current.showModal()}><Settings2 aria-hidden="true"/>Настройки турнира</button>
    <dialog ref={dialog} className="settings-dialog" aria-labelledby="settings-title" onClick={event => event.target === dialog.current && dialog.current.close()}>
      <div className="settings-body">
        <div className="settings-head"><h2 id="settings-title">Настройки турнира</h2>
          <button type="button" className="close" aria-label="Закрыть" onClick={() => dialog.current.close()}><X aria-hidden="true"/></button></div>
        <fieldset className="format-list"><legend>Вид турнира</legend>
          {Object.entries(formats).map(([id, { name, text }]) => <label key={id}>
            <input type="radio" name="format" checked={state.format === id} onChange={() => change({ format: id })}/>
            <span><strong>{name}</strong><small>{text}</small></span>
          </label>)}
        </fieldset>
        <div className="series-list"><h3>Длина матчей</h3>
          {formats[state.format].stages.map(stage => <fieldset key={stage}><legend>{stageNames[stage]}</legend>
            <div>{series.map(count => <label key={count}>
              <input type="radio" name={'bo-' + stage} checked={state.bo[stage] === count} onChange={() => change({ bo: { ...state.bo, [stage]: count } })}/>
              <span>BO{count}</span>
            </label>)}</div>
          </fieldset>)}
        </div>
        <button type="button" className="cta" onClick={() => dialog.current.close()}>Готово</button>
      </div>
    </dialog>
  </>
}
