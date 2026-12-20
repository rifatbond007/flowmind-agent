import { Hono, type Context } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { compress } from 'hono/compress'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import { chatRequestSchema } from '../shared/schema.ts'
import { runAgent } from './agent.ts'
import { createLimiter, DEFAULT_LIMITS, type Limits } from './limits.ts'
import { AiError, type AiConfig } from './provider.ts'

/** `origin` is the one other site whose pages may call the API, for when they are hosted apart from it. */
interface Options { origin?: string; limits?: Partial<Limits>; visitor?: (c: Context) => string; fetcher?: typeof fetch }

export function createApp(config: AiConfig | null, { origin, limits, visitor = () => 'local', fetcher = fetch }: Options = {}) {
  const app = new Hono()
  const refuse = createLimiter({ ...DEFAULT_LIMITS, ...limits })

  app.use(compress())
  app.use(secureHeaders({
    referrerPolicy: 'strict-origin-when-cross-origin',
    xFrameOptions: 'DENY',
    contentSecurityPolicy: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'blob:'],
      fontSrc: ["'self'", 'data:'],
      objectSrc: ["'none'"],
      baseUri: ["'none'"],
      frameAncestors: ["'none'"],
    },
  }))

  if (origin) app.use('/api/*', cors({ origin, allowMethods: ['POST'], allowHeaders: ['content-type'], maxAge: 600 }))

  app.post('/api/chat', bodyLimit({ maxSize: 64 * 1024 }), async (c) => {
    // Browsers let other sites post plain text here without asking, but not JSON.
    if (!/^application\/json\b/i.test(c.req.header('content-type') ?? '')) return c.json({ error: 'Send JSON' }, 415)
    const body = chatRequestSchema.safeParse(await c.req.json().catch(() => null))
    if (!body.success) return c.json({ error: body.error.issues[0]?.message ?? 'Bad request' }, 400)
    if (!config) return c.json({ error: 'FlowMind has no AI key yet. If this is your site, add AI_API_KEY to .env and restart.' }, 503)

    const refused = refuse(visitor(c))
    if (refused) return c.json({ error: refused }, 429)

    const { signal } = c.req.raw
    try {
      return c.json(await runAgent(config, body.data, { fetcher, signal }))
    } catch (err) {
      if (signal.aborted) return c.body(null, 408) // the visitor left; nobody reads this
      if (err instanceof AiError) return c.json({ error: err.message }, err.status)
      console.error(err)
      return c.json({ error: 'Something went wrong on the server. Try again.' }, 500)
    }
  })
  app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404))
  return app
}
