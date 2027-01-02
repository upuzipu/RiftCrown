import { events } from './src/catalog-events.js'
import { themes, themeKey } from './src/themes.js'
import { defineConfig, loadEnv } from 'vite'
import { createApi } from './server/api.js'
import { readFileSync } from 'node:fs'
import { copyFile } from 'node:fs/promises'
import { join } from 'node:path'

export default defineConfig(({ mode }) => {
  const pages = mode === 'pages'
  const env = loadEnv(mode, process.cwd(), ['DISCORD_CLIENT_ID', 'TWITCH_CLIENT_ID', 'TWITCH_EXTENSION_', 'RIFT_ORIGIN', 'RIFT_DRAFT_KEY', 'RIOT_API_KEY'])
  function attach(server) {
    if (!pages) {
      const api = createApi(mode === 'test' ? { file: ':memory:' } : { clientId: env.DISCORD_CLIENT_ID, twitchClientId: env.TWITCH_CLIENT_ID, origin: env.RIFT_ORIGIN, draftKey: env.RIFT_DRAFT_KEY, riotKey: env.RIOT_API_KEY,
        extensionId: env.TWITCH_EXTENSION_ID, extensionSecret: env.TWITCH_EXTENSION_SECRET })
      server.middlewares.use(api.handle)
      server.httpServer?.once('close', api.close)
    }
    server.middlewares.use((req, res, next) => {
      // Preserve direct links and the existing Discord /account callback.
      if (req.method === 'GET' || req.method === 'HEAD') {
        const path = req.url.split('?', 1)[0]
        if (routes.has(path)) req.url = path + '/' + req.url.slice(path.length)
      }
      next()
    })
  }
  const input = ['index.html', 'tournaments/index.html',
    ...events.filter(event => event.slug).map(event => 'tournaments/' + event.slug + '/index.html'),
    'teams/index.html', 'account/index.html', 'organize/index.html', 'tournaments/rift-crown/register/index.html', 'tournaments/rift-crown/index.html',
    'tournaments/rift-crown/scrims/index.html', 'tournaments/rift-crown/team/index.html', 'tournaments/rift-crown/draft/index.html',
    'tournaments/rift-crown/bracket/index.html', 'tournaments/rift-crown/match/index.html', 'draft.html']
  const base = pages ? '/RiftCrown/' : '/'
  const routes = new Set(input.filter(file => file.endsWith('/index.html')).map(file => base + file.slice(0, -'/index.html'.length)))
  return {
    publicDir: false,
    appType: 'mpa',
    base,
    build: {
      license: { fileName: 'dependencies.txt' },
      rolldownOptions: {
        input,
        onLog(level, log, handler) {
          // All entry points are browser documents with no server components.
          if (log.code === 'MODULE_LEVEL_DIRECTIVE' && log.message.includes('use client')) return
          handler(level, log)
        },
      },
    },
    plugins: [{
      name: 'platform-navigation',
      transformIndexHtml: {
        order: 'pre',
        handler(html, {path}) {
          let header = readFileSync('src/topbar.html', 'utf8')
          if (path.startsWith('/account/')) header = header.replace('class="outline"', 'class="outline" aria-current="page"')
          if (path.startsWith('/teams/')) header = header.replace('class="my-teams"', 'class="my-teams" aria-current="page"')
          if (path.startsWith('/tournaments/')) {
            const current = /^\/tournaments\/(index\.html)?$/.test(path) ? 'page' : 'location'
            header = header.replace('class="catalog-link"', `class="catalog-link" aria-current="${current}"`)
          }
          return html.replace('<!-- CTL topbar -->', header)
            .replace('<!-- Champion draft -->', '<a class="champion-draft" href="%BASE_URL%draft.html">Драфт чемпионов</a>')
        },
      },
    }, {
      name: 'tournament-pages',
      // Restore only the public colour before the first paint, including on static Pages.
      transformIndexHtml() {
        const colors = Object.fromEntries(Object.entries(themes).map(([id,t]) => [id, t.accent || t.color]))
        return [{ tag: 'script', injectTo: 'head-prepend', children: `
          try {
            const id = localStorage.getItem('${themeKey}'), colors = ${JSON.stringify(colors)}
            if (Object.hasOwn(colors, id)) {
              document.documentElement.dataset.theme = id
              document.documentElement.style.setProperty('--swatch', colors[id])
            }
          } catch {}
        ` }]
      },
      configureServer: attach,
      configurePreviewServer: attach,
      async writeBundle({ dir }) {
        await copyFile('THIRD_PARTY.txt', join(dir, 'THIRD_PARTY.txt'))
      },
    }],
    server: { port: 5174, fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local/**'] } },
  }
})
