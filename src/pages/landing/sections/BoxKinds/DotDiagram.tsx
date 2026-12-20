// A wide architecture diagram made of dots: each box kind in its colour, the arrows as bright dots. Decorative.
import { KINDS, type Kind } from '../../../../../shared/diagram.ts'
import { vars } from '../../ui/index.tsx'
import './DotDiagram.css'

const COLS = 113
const ROWS = 27
const PITCH = 10
const BOXES: [Kind, number, number][] = [ // kind, column, row (14 x 5 dots each)
  ['client', 1, 4], ['client', 1, 18], ['gateway', 25, 11], ['service', 49, 3], ['service', 49, 11], ['service', 49, 19],
  ['database', 73, 1], ['queue', 73, 11], ['database', 73, 21], ['service', 97, 7], ['external', 97, 16],
]
const LINKS = [[0, 2], [1, 2], [2, 3], [2, 4], [2, 5], [3, 6], [4, 7], [5, 8], [7, 9], [7, 10]] as const
const BOX_W = 14
const BOX_H = 5

type Cell = Kind | 'link'
const cells = new Map<string, Cell>()
for (const [a, b] of LINKS) {
  const [, x1, y1] = BOXES[a]!
  const [, x2, y2] = BOXES[b]!
  const [from, to, mid] = [x1 + BOX_W, x2 - 1, x1 + BOX_W + 5]
  for (let x = from; x <= to; x++) cells.set(`${x},${(x <= mid ? y1 : y2) + 2}`, 'link')
  for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) cells.set(`${mid},${y + 2}`, 'link')
}
for (const [kind, x, y] of BOXES) for (let dx = 0; dx < BOX_W; dx++) for (let dy = 0; dy < BOX_H; dy++) cells.set(`${x + dx},${y + dy}`, kind)

/** One path per colour keeps this at a handful of elements instead of three thousand. */
const paths: Record<string, string> = {}
for (let x = 0; x < COLS; x++) {
  for (let y = 0; y < ROWS; y++) {
    const cell = cells.get(`${x},${y}`)
    const size = cell ? 6 : 3
    const inset = (PITCH - size) / 2
    paths[cell ?? 'empty'] = (paths[cell ?? 'empty'] ?? '') + `M${x * PITCH + inset} ${y * PITCH + inset}h${size}v${size}h-${size}z`
  }
}

export function DotDiagram() {
  return (
    <svg className="dots-diagram" viewBox={`0 0 ${COLS * PITCH} ${ROWS * PITCH}`} aria-hidden="true">
      <path className="empty-dots" d={paths.empty} />
      {KINDS.map((kind, i) => <path key={kind} className={'kind-dots ' + kind} d={paths[kind]} style={vars({ '--i': i })} />)}
      <path className="link-dots" d={paths.link} />
    </svg>
  )
}
