import { defineConfig, loadEnv } from 'vite'
import { createApi } from './server/api.js'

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
    plugins: [{ name: 'rift-account', configureServer: attach, configurePreviewServer: attach }],
    server: { port: 5174, fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local/**'] } },
  }
})
