import { serve } from '@hono/node-server'
import { getConnInfo } from '@hono/node-server/conninfo'
import { serveStatic } from '@hono/node-server/serve-static'
import { createApp } from './app.ts'
import { visitorId } from './limits.ts'
import { readConfig } from './provider.ts'

const config = readConfig(process.env)
const port = Number(process.env.PORT ?? 8787)
const hostname = process.env.HOST ?? '127.0.0.1'

const proxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 0)

const app = createApp(config, {
  origin: process.env.ALLOWED_ORIGIN?.trim().replace(/\/+$/, ''),
  limits: process.env.DAILY_LIMIT ? { perDay: Number(process.env.DAILY_LIMIT) } : {},
  visitor: (c) => visitorId(getConnInfo(c).remote.address ?? 'unknown', c.req.header('x-forwarded-for'), proxyHops),
})
// The built pages, for `npm start`. Files in /assets have a hash in their name, so they never change.
app.use('/*', serveStatic({
  root: './dist',
  onFound: (path, c) => c.header('Cache-Control', path.includes('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache'),
}))

const server = serve({ fetch: app.fetch, port, hostname }, () => {
  console.log(`FlowMind API on http://${hostname}:${port}`)
  console.log(config ? `Using ${config.name}, model ${config.model}` : 'No AI_API_KEY set: add it to .env')
})

// Docker and hosting platforms stop the app with SIGTERM; without this they wait, then kill it.
for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.once(signal, () => {
    server.close(() => process.exit(0))
    setTimeout(() => process.exit(0), 5000).unref()
  })
}
