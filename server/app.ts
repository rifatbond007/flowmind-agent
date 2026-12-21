import { Hono, type Context } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { compress } from 'hono/compress'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import { findProblems } from '../shared/diagram.ts'
import { chatRequestSchema, shareSchema } from '../shared/schema.ts'
import { runAgent } from './agent.ts'
import { createLimiter, DEFAULT_LIMITS, type Limits } from './limits.ts'
import { AiError, type AiConfig } from './provider.ts'
import { isShareId, memoryStore, newShareId, type ShareStore } from './shares.ts'

/** `origin` is the one other site whose pages may call the API, for when they are hosted apart from it. */
interface Options { origin?: string; shares?: ShareStore; limits?: Partial<Limits>; visitor?: (c: Context) => string; fetcher?: typeof fetch }

export function createApp(config: AiConfig | null, { origin, shares = memoryStore(), limits, visitor = () => 'local', fetcher = fetch }: Options = {}) {
  const app = new Hono()
  const refuse = createLimiter({ ...DEFAULT_LIMITS, ...limits })
  // Sharing costs no AI credit, but each link is stored, so it has its own, wider limit.
  const refuseShare = createLimiter({ visitorPerMinute: 10, perMinute: 60, perDay: 2000 })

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

  if (origin) app.use('/api/*', cors({ origin, allowMethods: ['GET', 'POST'], allowHeaders: ['content-type'], maxAge: 600 }))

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
  app.post('/api/share', bodyLimit({ maxSize: 64 * 1024 }), async (c) => {
    if (!/^application\/json\b/i.test(c.req.header('content-type') ?? '')) return c.json({ error: 'Send JSON' }, 415)
    const body = shareSchema.safeParse(await c.req.json().catch(() => null))
    if (!body.success || findProblems(body.data.diagram).length) return c.json({ error: 'This diagram cannot be shared.' }, 400)
    const refused = refuseShare(visitor(c))
    if (refused) return c.json({ error: refused.replace('messages', 'share links') }, 429)
    try {
      const value = JSON.stringify(body.data)
      for (let tries = 0; tries < 5; tries++) {
        const id = newShareId()
        if (await shares.add(id, value)) return c.json({ id }, 201)
      }
      throw new Error('no free share id')
    } catch (err) {
      console.error('Sharing failed:', err)
      return c.json({ error: 'Sharing is not available right now. Try again later.' }, 503)
    }
  })
  app.get('/api/share/:id', async (c) => {
    const id = c.req.param('id')
    if (!isShareId(id)) return c.json({ error: 'Not found' }, 404)
    try {
      const value = await shares.get(id)
      return value ? c.body(value, 200, { 'content-type': 'application/json', 'cache-control': 'no-store' }) : c.json({ error: 'Not found' }, 404)
    } catch (err) {
      console.error('Reading a share failed:', err)
      return c.json({ error: 'Sharing is not available right now. Try again later.' }, 503)
    }
  })
  // The short link itself. The app reads the id after the #, then fetches the diagram.
  app.get('/s/:id', (c) => (isShareId(c.req.param('id')) ? c.redirect(`/app/#s=${c.req.param('id')}`, 302) : c.notFound()))
  app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404))
  return app
}
