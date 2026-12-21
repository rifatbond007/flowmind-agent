// Works out where every box and arrow goes, so the AI never has to think about coordinates.
import dagre from '@dagrejs/dagre'
import type { Diagram, DiagramEdge, DiagramNode } from '../../../shared/diagram.ts'

const H = 52
const PAD = 8
const GAP = 6 // room for the arrowhead

export interface Point { x: number; y: number }
export interface PlacedNode extends DiagramNode { x: number; y: number; w: number; h: number; rank: number }
export interface PlacedEdge extends DiagramEdge { d: string; rank: number; span: number; labelAt: Point | null }
export interface Placed { x: number; y: number; width: number; height: number; nodes: PlacedNode[]; edges: PlacedEdge[] }
/** Where people dragged boxes to: the top-left corner of each moved box, by id. */
export type Positions = Record<string, Point>

export const labelWidth = (text: string) => text.length * 5.2 + 8

/** A smooth left-to-right curve through the points. */
function curve(points: Point[]): string {
  const [first, ...rest] = points
  if (!first) return ''
  let d = `M${first.x},${first.y}`
  let prev = first
  for (const p of rest) {
    const mx = (prev.x + p.x) / 2
    d += ` C${mx},${prev.y} ${mx},${p.y} ${p.x},${p.y}`
    prev = p
  }
  return d
}

export function layout(diagram: Diagram): Placed {
  // One width for all boxes keeps the grid look; it grows to fit the longest text.
  const w = Math.max(124, ...diagram.nodes.map((n) => Math.max(n.label.length * 7.3, n.sub.length * 5.6) + 20))

  const g = new dagre.graphlib.Graph({ multigraph: true })
  g.setGraph({ rankdir: 'LR', nodesep: 22, ranksep: 44, edgesep: 12, marginx: PAD, marginy: PAD })
  for (const n of diagram.nodes) g.setNode(n.id, { width: w, height: H })
  diagram.edges.forEach((e, i) => {
    g.setEdge(e.from, e.to, { width: e.label ? labelWidth(e.label) : 0, height: e.label ? 16 : 0, labelpos: 'c' }, `e${i}`)
  })
  dagre.layout(g)

  const columns = [...new Set(diagram.nodes.map((n) => Math.round(g.node(n.id).x)))].sort((a, b) => a - b)
  const rankOf = (id: string) => columns.indexOf(Math.round(g.node(id).x))

  const nodes = diagram.nodes.map((n) => {
    const p = g.node(n.id)
    return { ...n, x: p.x - w / 2, y: p.y - H / 2, w, h: H, rank: rankOf(n.id) }
  })

  const edges = diagram.edges.map((e, i) => {
    const a = g.node(e.from)
    const b = g.node(e.to)
    const placed = g.edge(e.from, e.to, `e${i}`)
    const dir = b.x >= a.x ? 1 : -1 // links back to an earlier column leave from the left side
    const middle: Point[] = (placed.points ?? []).slice(1, -1)
    const d = curve([
      { x: a.x + (dir * w) / 2, y: a.y },
      ...middle,
      { x: b.x - dir * (w / 2 + GAP), y: b.y },
    ])
    return {
      ...e,
      d,
      rank: Math.min(rankOf(e.from), rankOf(e.to)),
      span: Math.max(40, Math.hypot(Math.abs(b.x - a.x) - w, b.y - a.y)), // rough length of the arrow
      labelAt: e.label && placed.x !== undefined && placed.y !== undefined ? { x: placed.x, y: placed.y } : null,
    }
  })

  const size = g.graph()
  return { x: 0, y: 0, width: Math.ceil(size.width ?? 0), height: Math.ceil(size.height ?? 0), nodes, edges }
}

/** An arrow from the side of one box to the side of the other, the way the layout draws them. */
function route(a: PlacedNode, b: PlacedNode): { d: string; labelAt: Point } {
  const dir = b.x + b.w / 2 >= a.x + a.w / 2 ? 1 : -1
  const start = { x: dir > 0 ? a.x + a.w : a.x, y: a.y + a.h / 2 }
  const end = { x: dir > 0 ? b.x - GAP : b.x + b.w + GAP, y: b.y + b.h / 2 }
  return { d: curve([start, end]), labelAt: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 } }
}

/** Moves the boxes people dragged and redraws only the arrows that touch them. The picture grows to fit. */
export function arrange(placed: Placed, positions: Positions): Placed {
  const moved = new Set(Object.keys(positions).filter((id) => placed.nodes.some((n) => n.id === id)))
  if (!moved.size) return placed
  const nodes = placed.nodes.map((n) => (moved.has(n.id) ? { ...n, ...positions[n.id]! } : n))
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const edges = placed.edges.map((e) => {
    if (!moved.has(e.from) && !moved.has(e.to)) return e
    const { d, labelAt } = route(byId.get(e.from)!, byId.get(e.to)!)
    return { ...e, d, labelAt: e.label ? labelAt : null }
  })
  const left = Math.min(0, ...nodes.map((n) => n.x - PAD))
  const top = Math.min(0, ...nodes.map((n) => n.y - PAD))
  const right = Math.max(placed.width, ...nodes.map((n) => n.x + n.w + PAD))
  const bottom = Math.max(placed.height, ...nodes.map((n) => n.y + n.h + PAD))
  return { x: Math.floor(left), y: Math.floor(top), width: Math.ceil(right - left), height: Math.ceil(bottom - top), nodes, edges }
}
