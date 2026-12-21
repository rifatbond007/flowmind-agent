// Sharing stores the diagram (never the chat) on the FlowMind server under a 6-character id,
// so the link stays short: https://flowmind.asf.run/s/Ab3x9K
import { apiUrl } from '../../api.ts'
import { KINDS, MAX_EDGES, MAX_NODES, MAX_TEXT, findProblems, tidy, type Diagram } from '../../../shared/diagram.ts'
import type { Positions } from './layout.ts'

export interface Shared { diagram: Diagram; positions: Positions }

const ID = /^[A-Za-z0-9]{6}$/

async function call(path: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(apiUrl(path), init)
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(res.status === 404 ? 'This shared diagram was not found. The link may be wrong.' : data?.error ?? 'Sharing is not available right now. Try again later.')
  return data
}

/** Stores the diagram and returns its short link. */
export async function shareLink({ diagram, positions }: Shared): Promise<string> {
  const data = await call('/api/share', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ diagram, positions }) })
  const id = (data as { id?: unknown })?.id
  if (typeof id !== 'string' || !ID.test(id)) throw new Error('Sharing is not available right now. Try again later.')
  return `${location.origin}/s/${id}`
}

/** The id in a short link's #s=..., which /s/ID turns into. */
export const shareIdIn = (hash: string) => {
  const id = new URLSearchParams(hash.slice(1)).get('s')
  return id && ID.test(id) ? id : null
}

/** Fetches a shared diagram and checks it before it is drawn. */
export async function openShare(id: string): Promise<Shared> {
  const data = (await call(`/api/share/${id}`)) as { diagram?: unknown; positions?: unknown } | null
  const diagram = readDiagram(data?.diagram)
  if (!diagram) throw new Error('This shared diagram could not be opened.')
  return { diagram, positions: readPositions(data?.positions, diagram) }
}

const text = (v: unknown, max = MAX_TEXT): v is string => typeof v === 'string' && v.length <= max
const point = (v: unknown) => !!v && typeof v === 'object' && [(v as { x: unknown }).x, (v as { y: unknown }).y].every((n) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) < 1e5)

/** Checks a diagram that came from outside the page, such as a link or saved data. Null when it is not usable. */
export function readDiagram(v: unknown): Diagram | null {
  if (!v || typeof v !== 'object') return null
  const { title, nodes, edges } = v as Record<string, unknown>
  if (!text(title) || !Array.isArray(nodes) || !Array.isArray(edges) || nodes.length > MAX_NODES || edges.length > MAX_EDGES) return null
  const okNodes = nodes.every((n) => n && text(n.id) && text(n.label) && text(n.sub) && KINDS.includes(n.kind))
  const okEdges = edges.every((e) => e && text(e.from) && text(e.to) && text(e.label) && typeof e.async === 'boolean')
  if (!okNodes || !okEdges) return null
  const diagram = {
    title,
    nodes: nodes.map(({ id, label, sub, kind }) => ({ id, label, sub, kind })),
    edges: edges.map(({ from, to, label, async }) => ({ from, to, label, async })),
  } as Diagram
  return findProblems(diagram).length ? null : tidy(diagram)
}

export function readPositions(v: unknown, diagram: Diagram): Positions {
  if (!v || typeof v !== 'object') return {}
  const out: Positions = {}
  for (const n of diagram.nodes) {
    const p = (v as Record<string, unknown>)[n.id]
    if (point(p)) out[n.id] = { x: (p as { x: number }).x, y: (p as { y: number }).y }
  }
  return out
}
