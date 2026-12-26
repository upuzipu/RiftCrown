import { defineConfig, loadEnv } from 'vite'
import { createApi } from './server/api.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['DISCORD_CLIENT_ID', 'RIFT_ORIGIN'])
  function attach(server) {
    const api = createApi({ clientId: env.DISCORD_CLIENT_ID, origin: env.RIFT_ORIGIN })
    server.middlewares.use(api.handle)
    server.httpServer?.once('close', api.close)
  }
  return {
    publicDir: false,
    plugins: [{ name: 'rift-account', configureServer: attach, configurePreviewServer: attach }],
    server: { port: 5174, fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local/**'] } },
    build: {
      rollupOptions: {
        input: ['index.html', 'overlay/index.html', 'overlay/control.html'],
      },
    },
  }
})
