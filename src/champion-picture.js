import { championOf, icon } from './champions.js'
import { picksOf } from './champion-draft.js'

const load = (source) => new Promise((resolve) => {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.onload = () => resolve(image)
  image.onerror = () => resolve(null)
  image.src = source
})

// The finished draft as one picture. The 3D frames belong to another site and cannot be drawn, so it uses the icons.
export async function drawDraft({ title, subtitle, sides }) {
  const canvas = document.createElement('canvas')
  Object.assign(canvas, { width: 1600, height: 760 })
  const pen = canvas.getContext('2d')
  const font = (size, weight = 700) => { pen.font = `${weight} ${size}px "Manrope Variable", sans-serif` }
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--swatch').trim() || '#ff5728'
  pen.fillStyle = '#0b0b0d'
  pen.fillRect(0, 0, 1600, 760)
  pen.textAlign = 'center'
  pen.fillStyle = '#faf8f4'
  font(40, 790)
  pen.fillText(title, 800, 78, 1400)
  pen.fillStyle = accent
  font(22)
  pen.fillText(subtitle, 800, 116, 1400)
  for (const [index, { name, color, team, moves, lanes, players }] of sides.entries()) {
    const left = index ? 830 : 60
    pen.textAlign = index ? 'right' : 'left'
    pen.fillStyle = color
    font(34, 790)
    pen.fillText(name, index ? 1540 : 60, 190, 700)
    pen.fillRect(left, 208, 710, 4)
    const picks = picksOf(moves, team)
    pen.textAlign = 'center'
    for (const [player, pick] of lanes.entries()) {
      const champion = picks[pick]?.champion && championOf(picks[pick].champion)
      const x = left + player * 144
      pen.fillStyle = '#1b1b20'
      pen.fillRect(x, 240, 134, 134)
      if (!champion) continue
      const image = await load(icon(champion.id))
      if (image) pen.drawImage(image, x, 240, 134, 134)
      pen.fillStyle = '#faf8f4'
      font(20)
      pen.fillText(champion.name, x + 67, 408, 138)
      pen.fillStyle = '#bbb9bf'
      font(17, 550)
      pen.fillText(players[player], x + 67, 434, 138)
    }
    pen.textAlign = index ? 'right' : 'left'
    pen.fillStyle = '#bbb9bf'
    font(20)
    pen.fillText('Баны', index ? 1540 : 60, 510)
    for (const [place, move] of moves.filter((item) => item.kind === 'ban' && item.team === team).entries()) {
      const image = move.champion && await load(icon(move.champion))
      const x = left + (index ? 270 : 0) + place * 88
      pen.fillStyle = '#1b1b20'
      pen.fillRect(x, 530, 80, 80)
      pen.filter = 'grayscale(1)'
      if (image) pen.drawImage(image, x, 530, 80, 80)
      pen.filter = 'none'
      pen.strokeStyle = color
      pen.lineWidth = 3
      pen.beginPath()
      pen.moveTo(x, 610)
      pen.lineTo(x + 80, 530)
      pen.stroke()
    }
  }
  pen.textAlign = 'center'
  pen.fillStyle = '#8d8b92'
  font(18, 550)
  pen.fillText('CTL · Rift Crown', 800, 710)
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('empty')), 'image/png'))
}
