import { setupMotion, motionOff, subscribeMotion } from './motion.js'
import { Star, Trash2 } from 'lucide-react'
import { animate } from 'motion/mini'
import { roles } from './applications.js'
import RoleIcon from './role-icon.jsx'

export function RiotCards({ ids, editing, select, promote, unlink }) {
  return ids.map((id, i) => {
    const [name, tag] = id.split('#')
    return <div className="riot-card" key={id}>
      <button type="button" className="riot-select" title={id} aria-label={id} aria-pressed={i === editing} onClick={() => select(i)}>
        <strong>{name}</strong><span>#{tag}</span>
      </button>
      {ids.length > 1 && (i
        ? <button type="button" className="riot-main" title="Сделать основным" aria-label={'Сделать основным ' + id} onClick={() => promote(id)}>
          <Star aria-hidden="true"/>
        </button>
        : <span className="riot-main" title="Основной аккаунт"><Star role="img" aria-label="Основной аккаунт"/></span>)}
      <button type="button" className="riot-unlink" aria-label={'Отвязать ' + id} onClick={() => unlink(id)}>
        <Trash2 aria-hidden="true"/>
      </button>
    </div>
  })
}

export function RolePicker({ role, choose }) {
  return roles.map((name, i) => <button type="button" key={name} aria-pressed={name === role} onClick={() => choose(name)}>
    <RoleIcon role={i}/>{name}
  </button>)
}

export function PlayerInfo() {
  return <>
    <h2>Ближайший турнир</h2>
    <div className="next-event">
      <h3>Rift Crown</h3>
      <p>13–14 марта 2027 · Драфт игроков · 5 на 5</p>
      <a className="text-link" href={import.meta.env.BASE_URL + 'tournaments/rift-crown/'}>О турнире</a>
    </div>
  </>
}


export function setupHub() {
  setupMotion()
  if (!motionOff()) {
    animate(document.querySelector('main h1'), { transform: ['translateY(12px)', 'translateY(0)'] },
      {duration: 0.32, ease: [0.2, 0.75, 0.3, 1]})
  }
}

export function tilt(panel) {
  function reset() {
    panel.style.transform = ''
  }
  panel.onpointermove = (event) => {
    if (motionOff() || event.pointerType !== 'mouse') return
    const box = panel.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width * 2 - 1
    const y = (event.clientY - box.top) / box.height * 2 - 1
    panel.style.transform = 'perspective(1200px) rotateY(' + x * 5 + 'deg) rotateX(' + -y * 4 + 'deg)'
  }
  panel.onpointerleave = reset
  subscribeMotion(reset)
}
