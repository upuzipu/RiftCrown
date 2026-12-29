import { setupMotion, motionOff, subscribeMotion } from './motion.js'
import { useState, useSyncExternalStore } from 'react'
import * as Accordion from '@radix-ui/react-accordion'
import { ChevronDown, Trash2 } from 'lucide-react'
import { animate } from 'motion/mini'
import { motion } from 'motion/react'

export function RiotCards({ ids, editing, select, unlink }) {
  return ids.map((id, i) => {
    const [name, tag] = id.split('#')
    return <div className="riot-card" key={id}>
      <button type="button" className="riot-select" title={id} aria-label={id} aria-pressed={i === editing} onClick={() => select(i)}>
        <strong>{name}</strong><span>#{tag}</span>
      </button>
      <button type="button" className="riot-unlink" aria-label={'Отвязать ' + id} onClick={() => unlink(id)}>
        <Trash2 aria-hidden="true"/>
      </button>
    </div>
  })
}

const questions = [
  ['Нужна своя команда?', 'Нет. Капитаны по очереди выберут игроков из общего пула. В каждой команде будет пять человек.'],
  ['Как подать заявку?', import.meta.env.MODE === 'pages'
    ? 'Здесь можно попробовать регистрацию с демопрофилем. Заявка останется в браузере.'
    : 'Войдите через Discord, добавьте Riot ID в личном кабинете и откройте регистрацию на Rift Crown. Выберите аккаунт на сервере RU и роль.'],
  ['Кто может участвовать?', 'Подойдёт любой ранг. Нужен активный аккаунт на сервере RU. Участие бесплатное.'],
]

// Arc UI Accordion, adapted to the shared tournament and profile help.
export function Help() {
  const [open, setOpen] = useState('')
  const reduced = useSyncExternalStore(subscribeMotion, motionOff)
  return <div className="help">
    <h2>Частые вопросы</h2>
    <Accordion.Root type="single" collapsible value={open} onValueChange={setOpen}>
      {questions.map(([question, answer]) => <Accordion.Item key={question} value={question}>
        <Accordion.Header>
          <Accordion.Trigger>{question}<ChevronDown/></Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content forceMount asChild>
          <motion.div initial={false} aria-hidden={open !== question} className="answer"
            animate={open === question ? {height: 'auto', opacity: 1} : {height: 0, opacity: 0}}
            transition={{duration: reduced ? 0 : 0.2, ease: 'easeOut'}}>
            <p>{answer}</p>
          </motion.div>
        </Accordion.Content>
      </Accordion.Item>)}
    </Accordion.Root>
  </div>
}

export function PlayerInfo() {
  return <>
    <h2>Ближайший турнир</h2>
    <div className="next-event">
      <h3>Rift Crown</h3>
      <p>13–14 марта 2027 · Драфт игроков · 5 на 5</p>
      <a className="text-link" href={import.meta.env.BASE_URL + 'tournaments/rift-crown/'}>О турнире</a>
    </div>
    <Help/>
  </>
}


export function setupHub() {
  setupMotion()
  if (import.meta.env.MODE !== 'pages') {
    const organizer = document.querySelector('.organizer')
    organizer.href = '/draft.html'
    organizer.hidden = false
  }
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
