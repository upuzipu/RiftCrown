export const themeKey = 'rift-crown:theme'

// Screen colours for the tournament. The optional lighter accent keeps black text legible.
export const themes = {
  crown: { title: 'Корона', name: 'Rift Crown', color: '#ff5728' },
  aqua: { title: 'Прилив', name: 'Aqua Splash', year: 2027, color: '#83d7cf' },
  cloud: { title: 'Серафим', name: 'Cloud Dancer', year: 2026, color: '#f0eee9' },
  // Keep the stored key for existing profiles and theme preferences.
  mocha: { title: 'Тигр', name: 'Solar Gold', color: '#ffce32' },
  peach: { title: 'Лиса', name: 'Peach Fuzz', year: 2024, color: '#ffbe98' },
  magenta: { title: 'Шип', name: 'Viva Magenta', year: 2023, color: '#bb2649', accent: '#f55d80' },
  peri: { title: 'Оракул', name: 'Very Peri', year: 2022, color: '#6667ab', accent: '#999afb' },
}

export function mix(from, to, amount) {
  return '#' + [1,3,5].map(i => {
    const a = parseInt(from.slice(i, i + 2), 16)
    const b = parseInt(to.slice(i, i + 2), 16)
    return Math.round(a + (b - a) * amount).toString(16).padStart(2, '0')
  }).join('')
}
