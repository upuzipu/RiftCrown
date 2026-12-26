import { defineConfig, loadEnv } from 'vite'
import { createApi } from './server/api.js'
import { renderPage } from './server/pages.js'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['DISCORD_CLIENT_ID', 'RIFT_ORIGIN', 'RIFT_DRAFT_KEY'])
  function attach(server) {
    const api = createApi({ clientId: env.DISCORD_CLIENT_ID, origin: env.RIFT_ORIGIN, draftKey: env.RIFT_DRAFT_KEY })
    server.middlewares.use(api.handle)
    server.httpServer?.once('close', api.close)
  }
  return {
    publicDir: false,
    build: { rollupOptions: { input: ['index.html', 'draft.html'] } },
    plugins: [{
      name: 'rift-account',
      configureServer: attach,
      transformIndexHtml: {
        order: 'pre',
        handler: (html, context) => renderPage(html, context.originalUrl?.split('?')[0] || context.path),
      },
      configurePreviewServer(server) {
        attach(server)
        server.middlewares.use(async (req, res, next) => {
          const pathname = req.url.split('?')[0]
          if (!['GET', 'HEAD'].includes(req.method) || !/^\/(account|tournaments)\/?$/.test(pathname)) return next()
          try {
            const html = await readFile(resolve(server.config.root, server.config.build.outDir, 'index.html'), 'utf8')
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.setHeader('Cache-Control', 'no-cache')
            res.end(req.method === 'HEAD' ? undefined : renderPage(html, pathname))
          } catch (error) {
            next(error)
          }
        })
      },
    }],
    server: { port: 5174, fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local/**'] } },
  }
})
