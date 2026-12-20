import { describe, expect, it, vi } from 'vitest'
import { findProblems, tidy, type Diagram } from '../shared/diagram.ts'
import { createApp } from '../server/app.ts'
import { readConfig } from '../server/provider.ts'
import { EXAMPLE } from '../src/features/diagram/example.ts'
import { layout } from '../src/features/diagram/layout.ts'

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
  it('explains a missing key, a bad request and the rate limit', async () => {
    expect((await post(createApp(null), hello)).status).toBe(503)
    expect((await post(createApp(config), { messages: [] })).status).toBe(400)
    const app = createApp(config, { limit: 1, fetcher: async () => ok({ reply: 'Hi', diagram: null }) })
    expect((await post(app, hello)).status).toBe(200)
    expect((await post(app, hello)).status).toBe(429)
  })
})
