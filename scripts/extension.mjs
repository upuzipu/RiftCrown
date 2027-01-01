import { build, loadEnv } from 'vite'
import { resolve } from 'node:path'

const { CTL_EXTENSION_API } = loadEnv('production', process.cwd(), 'CTL_EXTENSION_')
if (CTL_EXTENSION_API) {
  const url = new URL(CTL_EXTENSION_API)
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/api/extension')
    throw Error('Укажите HTTPS-адрес /api/extension без параметров.')
} else console.log('Адрес сервера будет получен из глобальных настроек расширения Twitch.')
await build({
  configFile: false, root: 'extension', base: './', publicDir: false,
  define: { 'import.meta.env.CTL_EXTENSION_API': JSON.stringify(CTL_EXTENSION_API || '') },
  build: {
    outDir: resolve('.local/twitch-build'), emptyOutDir: true, license: { fileName: 'dependencies.txt' },
    rolldownOptions: {
      input: ['overlay', 'config'].map(page => resolve('extension', page + '.html')),
      onLog(level, log, handler) {
        if (log.code !== 'MODULE_LEVEL_DIRECTIVE') handler(level, log)
      },
    },
  },
})
