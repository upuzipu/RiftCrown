import { defineConfig, loadEnv } from 'vite'
import { createApi } from './server/api.js'
import { copyFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'

export default defineConfig(({ mode }) => {
  const pages = mode === 'pages'
  const env = loadEnv(mode, process.cwd(), ['DISCORD_CLIENT_ID', 'RIFT_ORIGIN', 'RIFT_DRAFT_KEY'])
  function attach(server) {
    if (!pages) {
      const api = createApi({ clientId: env.DISCORD_CLIENT_ID, origin: env.RIFT_ORIGIN, draftKey: env.RIFT_DRAFT_KEY })
      server.middlewares.use(api.handle)
      server.httpServer?.once('close', api.close)
    }
    server.middlewares.use((req, res, next) => {
      // Preserve direct links and the existing Discord /account callback.
      if (req.method === 'GET' || req.method === 'HEAD') {
        req.url = req.url.replace(/^\/tournaments\/?(?=\?|$)/, '/')
          .replace(/^\/(account|tournaments\/rift-crown)(?=\?|$)/, '/$1/')
      }
      next()
    })
  }
  const input = ['index.html', 'account/index.html', 'tournaments/rift-crown/index.html']
  if (!pages) input.push('draft.html')
  return {
    publicDir: false,
    appType: 'mpa',
    base: pages ? '/RiftCrown/' : '/',
    build: {
      license: { fileName: 'dependencies.txt' },
      rolldownOptions: {
        input,
        onLog(level, log, handler) {
          // All four entry points are browser documents with no server components.
          if (log.code === 'MODULE_LEVEL_DIRECTIVE' && log.message.includes('use client')) return
          handler(level, log)
        },
      },
    },
    plugins: [{
      name: 'tournament-pages',
      configureServer: attach,
      configurePreviewServer: attach,
      async writeBundle({ dir }) {
        await mkdir(join(dir, 'tournaments'), { recursive: true })
        await copyFile(join(dir, 'index.html'), join(dir, 'tournaments/index.html'))
        await copyFile('THIRD_PARTY.txt', join(dir, 'THIRD_PARTY.txt'))
      },
    }],
    server: { port: 5174, fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local/**'] } },
  }
})
