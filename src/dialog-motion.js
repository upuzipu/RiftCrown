import { motionOff } from './motion.js'

// A native dialog closes at once, so its way out is played first. The styles follow [data-closing].
export function closeSoftly(dialog) {
  if (motionOff()) return dialog.close()
  if ('closing' in dialog.dataset) return
  dialog.dataset.closing = ''
  setTimeout(() => {
    delete dialog.dataset.closing
    dialog.close()
  }, 260)
}
// Escape and a click on the backdrop leave the same way as the button.
export const softDialog = {
  onCancel: event => { event.preventDefault(); closeSoftly(event.currentTarget) },
  onClick: event => event.target === event.currentTarget && closeSoftly(event.currentTarget),
}
