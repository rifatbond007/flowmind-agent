import { describe, expect, it, vi } from 'vitest'
import { findProblems, tidy, type Diagram } from '../shared/diagram.ts'
import { createApp } from '../server/app.ts'
import { readConfig } from '../server/provider.ts'
import { EXAMPLE } from '../src/features/diagram/example.ts'
import { CONVERSATION } from '../src/pages/landing/sections/Product/conversation.ts'
import { createLimiter, visitorId } from '../server/limits.ts'
import { isShareId, memoryStore, newShareId, upstashStore } from '../server/shares.ts'
import { layout } from '../src/features/diagram/layout.ts'
import { findPatternProblems } from '../shared/pattern.ts'

const config = readConfig({ AI_API_KEY: 'xai-test' })!
const ok = (content: unknown) => Response.json({ choices: [{ message: { content: JSON.stringify(content) } }] })
const broken: Diagram = { ...EXAMPLE, edges: [...EXAMPLE.edges, { from: 'web', to: 'ghost', label: '', async: false }] }
const post = (app: ReturnType<typeof createApp>, body: unknown) =>
  app.request('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
const hello = { messages: [{ role: 'user', content: 'ecommerce backend' }], diagram: null }

describe('diagram checks', () => {
  it('accepts the example and reports broken links, duplicates and loose boxes', () => {
    expect(findProblems(EXAMPLE)).toEqual([])
    expect(findProblems(broken).join()).toContain('ghost')
    expect(findProblems({ ...EXAMPLE, nodes: [...EXAMPLE.nodes, EXAMPLE.nodes[0]!] }).join()).toContain('used twice')
    expect(findProblems({ ...EXAMPLE, edges: EXAMPLE.edges.slice(1) }).join()).toContain('"web" is not connected')
  })
  it('keeps the landing page conversation valid', () => {
    for (const turn of CONVERSATION) {
      expect(findProblems(turn.diagram)).toEqual([])
      if (turn.newest) expect(turn.diagram.nodes.map((n) => n.id)).toContain(turn.newest)
    }
  })
  it('drops self-links and repeats', () => {
    const e = EXAMPLE.edges[0]!
    expect(tidy({ ...EXAMPLE, edges: [e, e, { ...e, to: e.from }] }).edges).toHaveLength(1)
  })
})

describe('layout', () => {
  it('never overlaps boxes, even with a cycle', () => {
    const { nodes, edges, width, height } = layout({ ...EXAMPLE, edges: [...EXAMPLE.edges, { from: 'stock', to: 'catalog', label: 'update', async: true }] })
    for (const a of nodes) {
      expect(a.x >= 0 && a.y >= 0 && a.x + a.w <= width && a.y + a.h <= height).toBe(true)
      for (const b of nodes) {
        if (a === b) continue
        expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true)
      }
    }
    for (const e of edges) expect(e.d).not.toMatch(/NaN|undefined/)
  })
})

describe('provider', () => {
  it('picks the provider from the key', () => {
    expect(config.url).toContain('api.x.ai')
    expect(readConfig({ AI_API_KEY: 'gsk_x' })?.url).toContain('api.groq.com')
    expect(readConfig({ AI_API_KEY: '' })).toBeNull()
  })
})

describe('POST /api/chat', () => {
  it('returns a valid answer', async () => {
    const fetcher = vi.fn(async () => ok({ reply: 'Done', diagram: EXAMPLE }))
    const res = await post(createApp(config, { fetcher }), hello)
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ reply: 'Done', diagram: EXAMPLE })
  })
  it('asks the AI to fix a broken diagram, then gives up after two tries', async () => {
    const fixes = vi.fn().mockResolvedValueOnce(ok({ reply: 'a', diagram: broken })).mockResolvedValueOnce(ok({ reply: 'b', diagram: EXAMPLE }))
    expect((await (await post(createApp(config, { fetcher: fixes }), hello)).json()).reply).toBe('b')
    expect(fixes.mock.calls[1]![1].body).toContain('ghost')

    const never = vi.fn(async () => ok({ reply: 'a', diagram: broken }))
    expect((await post(createApp(config, { fetcher: never }), hello)).status).toBe(502)
    expect(never).toHaveBeenCalledTimes(2)
  })
  it('asks once to fix the pattern, but never throws away a usable diagram', async () => {
    const offPattern: Diagram = { ...EXAMPLE, edges: [...EXAMPLE.edges, { from: 'userdb', to: 'orders', label: '', async: false }] }
    const fixed = vi.fn().mockResolvedValueOnce(ok({ reply: 'a', diagram: offPattern })).mockResolvedValueOnce(ok({ reply: 'b', diagram: EXAMPLE }))
    expect((await (await post(createApp(config, { fetcher: fixed }), hello)).json()).reply).toBe('b')
    expect(fixed.mock.calls[1]![1].body).toContain('Data stores never call anything')

    const stubborn = vi.fn(async () => ok({ reply: 'a', diagram: offPattern }))
    const res = await post(createApp(config, { fetcher: stubborn }), hello)
    expect(res.status).toBe(200)
    expect(stubborn).toHaveBeenCalledTimes(2)

    const worse = vi.fn().mockResolvedValueOnce(ok({ reply: 'a', diagram: offPattern })).mockResolvedValueOnce(ok({ reply: 'b', diagram: broken }))
    expect((await (await post(createApp(config, { fetcher: worse }), hello)).json()).reply).toBe('a')
  })
  it('explains a missing key, a bad request and the rate limit', async () => {
    expect((await post(createApp(null), hello)).status).toBe(503)
    expect((await post(createApp(config), { messages: [] })).status).toBe(400)
    const app = createApp(config, { limits: { perMinute: 1 }, fetcher: async () => ok({ reply: 'Hi', diagram: null }) })
    expect((await post(app, hello)).status).toBe(200)
    expect((await post(app, hello)).status).toBe(429)
  })
})

describe('protection', () => {
  const fetcher = async () => ok({ reply: 'Hi', diagram: null })

  it('limits each visitor, then everyone, then the day', () => {
    let t = 0
    const refuse = createLimiter({ visitorPerMinute: 1, perMinute: 2, perDay: 3 }, () => t)
    expect(refuse('a')).toBeNull()
    expect(refuse('a')).toContain('very quickly')
    expect(refuse('b')).toBeNull()
    expect(refuse('c')).toContain('busy')
    t = 61_000
    expect(refuse('a')).toBeNull()
    expect(refuse('b')).toContain('today')
    t = 25 * 3_600_000
    expect(refuse('b')).toBeNull()
  })
  it('does not believe forged forwarding headers', () => {
    expect(visitorId('9.9.9.9', '1.1.1.1', 0)).toBe('9.9.9.9')
    expect(visitorId('10.0.0.1', 'forged, 2.2.2.2', 1)).toBe('2.2.2.2')
    expect(visitorId('2001:db8:1:2:3:4:5:6', undefined, 0)).toBe(visitorId('2001:db8:1:2::9', undefined, 0))
  })
  it('refuses plain-text posts from other sites and oversized text', async () => {
    const app = createApp(config, { fetcher })
    expect((await app.request('/api/chat', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(hello) })).status).toBe(415)
    const big = { ...EXAMPLE, title: 'x'.repeat(500) }
    expect((await post(app, { ...hello, diagram: big })).status).toBe(400)
  })
  it('lets only the chosen site call the API from a browser', async () => {
    const ask = (app: ReturnType<typeof createApp>, origin: string) => app.request('/api/chat', {
      method: 'OPTIONS', headers: { origin, 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type' },
    })
    const allowed = async (app: ReturnType<typeof createApp>, origin: string) => (await ask(app, origin)).headers.get('access-control-allow-origin')
    const app = createApp(config, { origin: 'https://flow.example' })
    expect(await allowed(app, 'https://flow.example')).toBe('https://flow.example')
    expect(await allowed(app, 'https://evil.example')).toBeNull()
    expect(await allowed(createApp(config), 'https://flow.example')).toBeNull()
  })
  it('forbids being framed', async () => {
    const res = await createApp(config).request('/api/none')
    expect(res.headers.get('content-security-policy')).toContain("frame-ancestors 'none'")
  })
  it('stops calling the AI when the visitor leaves', async () => {
    const leave = new AbortController()
    const calls = vi.fn(async () => { leave.abort(); return ok({ reply: 'a', diagram: broken }) })
    await createApp(config, { fetcher: calls }).request('/api/chat', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(hello), signal: leave.signal,
    })
    expect(calls).toHaveBeenCalledTimes(1)
  })
})

describe('diagram pattern', () => {
  const d = (nodes: [string, Diagram['nodes'][number]['kind']][], edges: string[]): Diagram => ({
    title: 't',
    nodes: nodes.map(([id, kind]) => ({ id, label: id, sub: '', kind })),
    edges: edges.map((s) => { const [from = '', to = ''] = s.split('>'); return { from, to, label: '', async: false } }),
  })
  it('accepts the example and the landing page diagrams', () => {
    expect(findPatternProblems(EXAMPLE)).toEqual([])
    for (const turn of CONVERSATION) expect(findPatternProblems(turn.diagram)).toEqual([])
  })
  it('finds a data store that calls out, is shared, or is read by a client', () => {
    const bad = d([['web', 'client'], ['gw', 'gateway'], ['a', 'service'], ['b', 'service'], ['db', 'database']], ['web>gw', 'gw>a', 'gw>b', 'a>db', 'b>db', 'db>a', 'web>db'])
    const problems = findPatternProblems(bad).join('\n')
    expect(problems).toContain('has arrows going out')
    expect(problems).toContain('is used by "a" and "b"')
    expect(problems).toContain('calls "db" (database) directly')
  })
  it('lets a background worker use its service’s store and a CDN serve files', () => {
    const ok = d([['web', 'client'], ['cdn', 'gateway'], ['gw', 'gateway'], ['up', 'service'], ['q', 'queue'], ['work', 'service'], ['files', 'database']],
      ['web>cdn', 'web>gw', 'gw>up', 'up>files', 'up>q', 'q>work', 'work>files', 'cdn>files'])
    ok.nodes[1]!.label = 'CDN'
    expect(findPatternProblems(ok)).toEqual([])
  })
  it('finds services that call a gateway and parts nobody can reach', () => {
    const bad = d([['web', 'client'], ['gw', 'gateway'], ['a', 'service'], ['lost', 'service'], ['db', 'database']], ['web>gw', 'gw>a', 'a>gw', 'lost>db'])
    const problems = findPatternProblems(bad).join('\n')
    expect(problems).toContain('Only clients call a gateway')
    expect(problems).toContain('"lost" (service) cannot be reached')
  })
})

describe('short share links', () => {
  const share = (app: ReturnType<typeof createApp>, body: unknown) =>
    app.request('/api/share', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

  it('stores a diagram under a 6-character id and gives it back', async () => {
    const app = createApp(config)
    const res = await share(app, { diagram: EXAMPLE, positions: { web: { x: 1, y: 2 } } })
    expect(res.status).toBe(201)
    const { id } = await res.json()
    expect(id).toHaveLength(6)
    expect(isShareId(id)).toBe(true)
    expect(await (await app.request(`/api/share/${id}`)).json()).toEqual({ diagram: EXAMPLE, positions: { web: { x: 1, y: 2 } } })
    const short = await app.request(`/s/${id}`)
    expect(short.status).toBe(302)
    expect(short.headers.get('location')).toBe(`/app/#s=${id}`)
  })
  it('refuses broken diagrams, unknown ids and too many links', async () => {
    const app = createApp(config)
    expect((await share(app, { diagram: broken, positions: {} })).status).toBe(400)
    expect((await share(app, { diagram: EXAMPLE, positions: { web: { x: Infinity, y: 0 } } })).status).toBe(400)
    expect((await app.request('/api/share/AAAAAA')).status).toBe(404)
    expect((await app.request('/api/share/../../x')).status).toBe(404)
    expect((await app.request('/s/nope')).status).toBe(404)
    for (let i = 0; i < 10; i++) await share(app, { diagram: EXAMPLE, positions: {} })
    expect((await share(app, { diagram: EXAMPLE, positions: {} })).status).toBe(429)
  })
  it('says so when the store is down, and never reuses a taken id', async () => {
    const down = { add: async () => { throw new Error('down') }, get: async () => { throw new Error('down') } }
    const app = createApp(config, { shares: down })
    expect((await share(app, { diagram: EXAMPLE, positions: {} })).status).toBe(503)
    expect((await app.request('/api/share/AAAAAA')).status).toBe(503)
    const store = memoryStore()
    expect(await store.add('AAAAAA', 'one')).toBe(true)
    expect(await store.add('AAAAAA', 'two')).toBe(false)
    expect(await store.get('AAAAAA')).toBe('one')
    expect(new Set(Array.from({ length: 200 }, newShareId)).size).toBe(200)
  })
  it('talks to Upstash with SET NX and keeps read links alive', async () => {
    const sent: unknown[] = []
    const fake = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      const command = JSON.parse(String(init?.body))
      sent.push(command)
      return Response.json({ result: command[0] === 'SET' ? 'OK' : 'stored' })
    })
    const store = upstashStore('https://db.upstash.io/', 'token', fake as typeof fetch)
    expect(await store.add('AAAAAA', 'v')).toBe(true)
    expect(await store.get('AAAAAA')).toBe('stored')
    expect(sent).toEqual([['SET', 'share:AAAAAA', 'v', 'NX', 'EX', 31536000], ['GETEX', 'share:AAAAAA', 'EX', 31536000]])
    expect(fake.mock.calls[0]![0]).toBe('https://db.upstash.io')
    expect((fake.mock.calls[0]![1]!.headers as Record<string, string>).authorization).toBe('Bearer token')
  })
})
