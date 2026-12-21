// Runtime checks for data from outside: the AI's answers and the page's requests. Server only, so the page stays small.
import { z } from 'zod'
import { KINDS, MAX_EDGES, MAX_NODES, MAX_TEXT } from './diagram.ts'

export const nodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  sub: z.string(),
  kind: z.enum(KINDS),
})

export const edgeSchema = z.object({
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

// Text in a request is capped, so nobody can send a huge diagram at our cost.
const short = z.string().max(MAX_TEXT)

const requestDiagram = z.object({
  title: short,
  nodes: z.array(nodeSchema.extend({ id: short, label: short, sub: short })).max(MAX_NODES),
  edges: z.array(edgeSchema.extend({ from: short, to: short, label: short })).max(MAX_EDGES),
})

const coordinate = z.number().finite().min(-1e5).max(1e5)

/** A diagram someone shares: the boxes and arrows, and where they dragged boxes to. Never the chat. */
export const shareSchema = z.object({
  diagram: requestDiagram,
  positions: z.record(short, z.object({ x: coordinate, y: coordinate })).refine((p) => Object.keys(p).length <= MAX_NODES),
})

export const chatRequestSchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(4000) }))
    .min(1)
    .max(40)
    .refine((m) => m.at(-1)?.role === 'user', 'The last message must be from the user'),
  diagram: requestDiagram.nullable(),
})
