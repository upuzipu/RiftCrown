import { useRef, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import './chat-entry.js'
import { motion } from 'motion/react'
import { Check, Copy, MailOpen, Pencil } from 'lucide-react'
import '@arclux/arc-ui/form'
import '@arclux/arc-ui/input'
import '@arclux/arc-ui/textarea'
import '@arclux/arc-ui/button'
import { motionOff, setupMotion, subscribeMotion } from './motion.js'

// Arc UI Contact Section, with a local preview in place of the delivery receipt.
function Contact() {
  const reduced = useSyncExternalStore(subscribeMotion, motionOff)
  const [values, setValues] = useState({sender:'', email:'', subject:'', message:''})
  const [errors, setErrors] = useState({})
  const [preview, setPreview] = useState('')
  const [status, setStatus] = useState('')
  const letter = useRef(null)
  const editing = useRef(false)

  function prepare(event) {
    const {sender, email, subject, message} = event.detail.values
    const problems = {}
    if (sender.trim().length > 80) problems.sender = 'Сократите имя до 80 символов.'
    if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email.trim()))
      problems.email = 'Укажите почту для ответа, например name@example.com.'
    if (!subject.trim() || subject.length > 140) problems.subject = 'Введите тему письма до 140 символов.'
    if (!message.trim()) problems.message = 'Напишите сообщение.'
    setErrors(problems)
    const first = Object.keys(problems)[0]
    if (first) {
      event.currentTarget.querySelector('[name="' + first + '"]').focus()
      return
    }

    setValues({sender, email, subject, message})
    const from = sender.trim() ? sender.trim() + ' <' + email.trim() + '>' : email.trim()
    setPreview('Тема: ' + subject.trim() + '\nОт: ' + from + '\n\n' + message.trim())
    setStatus('')
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(preview)
      setStatus('copied')
    } catch {
      letter.current?.select()
      setStatus('manual')
    }
  }

  function clearError(event) {
    const key = event.target.name
    if (errors[key]) setErrors({...errors, [key]:''})
  }

  return <motion.div key={preview ? 'preview' : 'form'} className="contact-panel"
    initial={reduced ? false : {opacity:0, y:preview ? 10 : -10}}
    animate={{opacity:1, y:0}} transition={{duration:reduced ? 0 : 0.2}}>
    {preview ? <>
      <label htmlFor="letter">Черновик письма</label>
      <textarea id="letter" ref={letter} readOnly autoFocus value={preview}/>
      <div className="letter-actions">
        <arc-button onClick={() => {editing.current = true; setPreview('')}} class="edit-letter">
          <Pencil slot="prefix" aria-hidden="true"/>Изменить
        </arc-button>
        <arc-button onClick={copy}>
          {status === 'copied' ? <Check slot="prefix" aria-hidden="true"/> : <Copy slot="prefix" aria-hidden="true"/>}
          Скопировать
        </arc-button>
      </div>
      <p role="status">{status === 'copied' && 'Письмо скопировано.'}
        {status === 'manual' && 'Скопируйте выделенный текст через меню браузера.'}</p>
    </> : <arc-form novalidate onarc-submit={prepare} onarc-input={clearError} role="form" aria-label="Письмо организаторам">
      <div className="contact-pair">
        <arc-input name="sender" label="Имя (необязательно)" value={values.sender} error={errors.sender}/>
        <arc-input name="email" label="Почта для ответа" type="email" required value={values.email} error={errors.email}/>
      </div>
      <arc-input name="subject" label="Тема" required value={values.subject} error={errors.subject}
        ref={field => { if (field && editing.current) {
          editing.current = false
          field.updateComplete.then(() => field.focus())
        } }}/>
      <arc-textarea name="message" label="Сообщение" rows={6} maxlength={3000} required
        placeholder="Например, расскажите, какой турнир хотите провести и для кого." value={values.message} error={errors.message}/>
      <arc-button type="submit"><MailOpen slot="prefix" aria-hidden="true"/>Посмотреть письмо</arc-button>
    </arc-form>}
  </motion.div>
}

setupMotion()
createRoot(document.querySelector('#contact')).render(<Contact/>)
