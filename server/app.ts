import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { chatRequestSchema } from '../shared/diagram.ts'
import { runAgent } from './agent.ts'
import { AiError, type AiConfig } from './provider.ts'

const WINDOW_MS = 60_000

/** `limit` caps AI calls per minute for the whole server, so a public page cannot drain the API credit. */
export function createApp(config: AiConfig | null, { limit = 20, fetcher = fetch as typeof fetch } = {}) {
  const app = new Hono()
  let calls: number[] = []

  app.post('/api/chat', bodyLimit({ maxSize: 256 * 1024 }), async (c) => {
    const body = chatRequestSchema.safeParse(await c.req.json().catch(() => null))
    if (!body.success) return c.json({ error: body.error.issues[0]?.message ?? 'Bad request' }, 400)
    if (!config) return c.json({ error: 'No API key yet. Add AI_API_KEY to the .env file and restart the server.' }, 503)

    const now = Date.now()
    calls = calls.filter((t) => now - t < WINDOW_MS)
    if (calls.length >= limit) return c.json({ error: 'Too many requests right now. Try again in a minute.' }, 429)
    calls.push(now)

    try {
      return c.json(await runAgent(config, body.data, fetcher))
    } catch (err) {
      if (err instanceof AiError) return c.json({ error: err.message }, err.status)
      console.error(err)
      return c.json({ error: 'Something went wrong on the server.' }, 500)
    }
  })
  app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404))
  return app
}
