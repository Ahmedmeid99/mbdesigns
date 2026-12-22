import { withPayload } from '@payloadcms/tanstack-start'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import rsc from '@vitejs/plugin-rsc'
import { nitro } from 'nitro/vite'
import path from 'node:path'
import { defineConfig, loadEnv } from 'vite-plus'

const isCloudflare = process.env.BUILD_TARGET === 'cloudflare'

const payloadConfig = withPayload(
  ({ pluginOptions }) => ({
    server: { host: '127.0.0.1', port: 3000 },
    environments: {
      ssr: {
        optimizeDeps: { include: ['react-dom/server', 'react-dom/server.node'] },
        build: { rollupOptions: { external: isCloudflare ? ['cloudflare:workers'] : [] } },
      },
      rsc: { build: { rollupOptions: { external: isCloudflare ? ['cloudflare:workers'] : [] } } },
    },
    plugins: [
      {
        name: 'payload-media-dev-routing',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use((req, _res, next) => {
            if (req.url?.startsWith('/api/media/file/')) {
              req.headers.accept = 'text/html'
              req.headers['sec-fetch-dest'] = 'document'
            }
            next()
          })
        },
      },
      rsc(pluginOptions.rsc),
      tanstackStart(pluginOptions.tanstackStart),
      react(pluginOptions.react),
      nitro({
        ...pluginOptions.nitro,
        ...(isCloudflare
          ? { preset: 'cloudflare-module', compatibilityDate: '2026-05-15', exportConditions: ['node', 'workerd', 'worker'] }
          : {}),
      }),
    ],
    resolve: { alias: [{ find: /^tslib$/, replacement: path.resolve('node_modules/tslib/tslib.es6.mjs') }] },
  }),
  {
    payloadConfigPath: path.resolve(isCloudflare ? 'src/payload.cloudflare.config.ts' : 'src/payload.config.ts'),
    routesDirectory: 'routes',
  },
)

export default defineConfig((env) => {
  Object.assign(process.env, loadEnv(env.mode, process.cwd(), ''))
  return payloadConfig(env)
})
