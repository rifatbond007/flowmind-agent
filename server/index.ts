import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { createApp } from './app.ts'
import { readConfig } from './provider.ts'

const config = readConfig(process.env)
const port = Number(process.env.PORT ?? 8787)
const hostname = process.env.HOST ?? '127.0.0.1'

const app = createApp(config)
app.use('/*', serveStatic({ root: './dist' })) // the built page, for `npm start`

serve({ fetch: app.fetch, port, hostname }, () => {
  console.log(`FlowMind API on http://${hostname}:${port}`)
  console.log(config ? `Using ${config.name}, model ${config.model}` : 'No AI_API_KEY set: add it to .env')
})
