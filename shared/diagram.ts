// The diagram format shared by the server (which asks the AI for it) and the page (which draws it).
import { z } from 'zod'

export const KINDS = ['client', 'gateway', 'service', 'database', 'queue', 'external'] as const
export type Kind = (typeof KINDS)[number]

export const MAX_NODES = 30
export const MAX_EDGES = 60

const nodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  sub: z.string(),
  kind: z.enum(KINDS),
})

const edgeSchema = z.object({
  from: z.string(),
  to: z.string(),
  label: z.string(),
  async: z.boolean(),
})

export const diagramSchema = z.object({
  title: z.string(),
  nodes: z.array(nodeSchema),
  edges: z.array(edgeSchema),
})

/** What the AI must return. `diagram` is null when the message needs no diagram change. */
export const answerSchema = z.object({
  reply: z.string(),
  diagram: diagramSchema.nullable(),
})

export const chatRequestSchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(4000) }))
    .min(1)
    .max(40)
    .refine((m) => m.at(-1)?.role === 'user', 'The last message must be from the user'),
  diagram: diagramSchema
    .extend({ nodes: z.array(nodeSchema).max(MAX_NODES), edges: z.array(edgeSchema).max(MAX_EDGES) })
    .nullable(),
})

export type DiagramNode = z.infer<typeof nodeSchema>
export type DiagramEdge = z.infer<typeof edgeSchema>
export type Diagram = z.infer<typeof diagramSchema>
export type Answer = z.infer<typeof answerSchema>
export type ChatRequest = z.infer<typeof chatRequestSchema>
export type ChatMessage = ChatRequest['messages'][number]

const clip = (s: string, max: number) => {
  const t = s.replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}

/** Problems the AI has to fix itself, because guessing would draw a wrong diagram. */
export function findProblems(d: Diagram): string[] {
  const problems: string[] = []
  const ids = new Set<string>()
  if (d.nodes.length < 2) problems.push('A diagram needs at least 2 nodes.')
  if (d.nodes.length > MAX_NODES) problems.push(`Too many nodes (${d.nodes.length}); the limit is ${MAX_NODES}.`)
  if (d.edges.length > MAX_EDGES) problems.push(`Too many edges (${d.edges.length}); the limit is ${MAX_EDGES}.`)
  for (const n of d.nodes) {
    if (!n.id.trim()) problems.push(`Node "${n.label}" has an empty id.`)
    if (!n.label.trim()) problems.push(`Node "${n.id}" has an empty label.`)
    if (ids.has(n.id)) problems.push(`Node id "${n.id}" is used twice.`)
    ids.add(n.id)
  }
  const linked = new Set<string>()
  for (const e of d.edges) {
    for (const end of [e.from, e.to]) {
      if (!ids.has(end)) problems.push(`Edge ${e.from} -> ${e.to} uses unknown node id "${end}".`)
    }
    if (e.from !== e.to) linked.add(e.from).add(e.to)
  }
  for (const id of ids) if (!linked.has(id)) problems.push(`Node "${id}" is not connected to anything.`)
  return problems
}

/** Harmless clean-up: shorten long text, drop self-links and repeated links. */
export function tidy(d: Diagram): Diagram {
  const seen = new Set<string>()
  return {
    title: clip(d.title, 80) || 'Untitled system',
    nodes: d.nodes.map((n) => ({ ...n, label: clip(n.label, 24), sub: clip(n.sub, 30) })),
    edges: d.edges
      .filter((e) => {
        const key = JSON.stringify([e.from, e.to])
        if (e.from === e.to || seen.has(key)) return false
        seen.add(key)
        return true
      })
      .map((e) => ({ ...e, label: clip(e.label, 18) })),
  }
}
