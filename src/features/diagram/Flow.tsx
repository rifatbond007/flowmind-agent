// The InfraMind box diagram: boxes draw in column by column, then dots travel along the direct calls.
// When the diagram changes, boxes that stay glide to their new place and only new ones fade in.
// Dashed lines are events and background work. Hover or focus a box to highlight what it talks to.
// With `onPositions`, boxes can be dragged, or moved with the arrow keys, and their arrows follow.
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type Ref } from 'react'
import { KINDS, type Diagram, type DiagramNode, type Kind } from '../../../shared/diagram.ts'
import { arrange, labelWidth, layout, type Positions } from './layout.ts'

export const KIND_LABEL: Record<Kind, string> = {
  client: 'Client',
  gateway: 'Gateway',
  service: 'Service',
  database: 'Data store',
  queue: 'Queue',
  external: 'Third-party',
}

// "Fit" never shrinks text past reading size; a diagram that is still too big scrolls instead.
const PHONE_FIT = 0.88
const SCREEN_FIT = 0.5
const MIN_ZOOM = 0.25
const MAX_ZOOM = 2.5

const vars = (v: Record<string, number>) => v as CSSProperties

/** What a screen reader says for a box, including what it connects to. */
function describe(node: DiagramNode, { nodes, edges }: Diagram): string {
  const targets = (async: boolean) => edges
    .filter((e) => e.from === node.id && e.async === async)
    .map((e) => (nodes.find((n) => n.id === e.to)?.label ?? e.to) + (e.label ? ` (${e.label})` : ''))
    .join(', ')
  const calls = targets(false)
  const events = targets(true)
  return [node.label, node.sub, KIND_LABEL[node.kind], calls && `calls ${calls}`, events && `sends events to ${events}`].filter(Boolean).join('. ')
}

interface Props {
  diagram: Diagram
  svgRef?: Ref<SVGSVGElement>
  /** False shows only the picture: no zoom buttons, legend or keyboard stops. */
  interactive?: boolean
  reveal?: string
  /** Boxes people moved. Without `onPositions` nothing can be moved. */
  positions?: Positions
  onPositions?: (next: Positions) => void
}

const NONE: Positions = {}
const STEP = 10

export function Flow({ diagram, svgRef, interactive = true, reveal, positions = NONE, onPositions }: Props) {
  const base = useMemo(() => layout(diagram), [diagram])
  const { x: left, y: top, width, height, nodes, edges } = useMemo(() => arrange(base, positions), [base, positions])
  const movable = interactive && !!onPositions
  const drag = useRef<{ id: string; pointer: number; startX: number; startY: number; x: number; y: number } | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  // A box can be removed while the mouse is on it, so only trust ids that are still drawn.
  const hot = [hovered, focused].find((id) => nodes.some((n) => n.id === id)) ?? null

  // `zoom` is null while the diagram follows the size of its frame ("Fit").
  const frame = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState<number | null>(null)
  const [fitScale, setFitScale] = useState(1)
  const [frameWidth, setFrameWidth] = useState(Infinity)
  const scale = zoom ?? fitScale
  const lastScale = useRef(scale)

  useLayoutEffect(() => {
    const el = frame.current
    if (!el) return
    const measure = () => {
      const css = getComputedStyle(el)
      const w = el.offsetWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight)
      const h = el.offsetHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom)
      const whole = Math.min(1.25, w / base.width, h / base.height)
      setFrameWidth(w)
      setFitScale(Math.max(matchMedia('(max-width: 600px)').matches ? PHONE_FIT : SCREEN_FIT, whole))
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [base])

  // A changed diagram starts fitted and from its beginning, unless `reveal` says where to look.
  useLayoutEffect(() => {
    setZoom(null)
    if (!reveal) frame.current?.scrollTo(0, 0)
  }, [diagram])

  // Keep the middle of the view in place while zooming.
  useLayoutEffect(() => {
    const el = frame.current
    const ratio = scale / lastScale.current
    lastScale.current = scale
    if (!el || ratio === 1) return
    el.scrollLeft = (el.scrollLeft + el.clientWidth / 2) * ratio - el.clientWidth / 2
    el.scrollTop = (el.scrollTop + el.clientHeight / 2) * ratio - el.clientHeight / 2
  }, [scale])

  // Where the diagram is wider than its frame, bring the box named by `reveal` into view.
  useLayoutEffect(() => {
    const el = frame.current
    const box = nodes.find((n) => n.id === reveal)
    if (!el || !box) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: (box.x + box.w / 2) * scale - el.clientWidth / 2, behavior: still ? 'auto' : 'smooth' })
  }, [reveal, nodes, scale])

  const moveTo = (id: string, x: number, y: number) => onPositions?.({ ...positions, [id]: { x: Math.round(x), y: Math.round(y) } })

  function startDrag(e: PointerEvent<SVGGElement>, id: string) {
    const box = nodes.find((n) => n.id === id)
    if (!movable || !box || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id, pointer: e.pointerId, startX: e.clientX, startY: e.clientY, x: box.x, y: box.y }
  }
  function moveDrag(e: PointerEvent<SVGGElement>) {
    const d = drag.current
    if (!d || d.pointer !== e.pointerId) return
    const dx = (e.clientX - d.startX) / scale
    const dy = (e.clientY - d.startY) / scale
    if (!dragging && Math.hypot(dx, dy) < 3) return // a click, not a drag
    setDragging(d.id)
    moveTo(d.id, d.x + dx, d.y + dy)
  }
  function endDrag(e: PointerEvent<SVGGElement>) {
    if (drag.current?.pointer !== e.pointerId) return
    drag.current = null
    setDragging(null)
  }
  function nudge(e: KeyboardEvent<SVGGElement>, id: string) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    const box = nodes.find((n) => n.id === id)
    if (!movable || !step || !box) return
    e.preventDefault()
    const by = e.shiftKey ? STEP * 4 : STEP
    moveTo(id, box.x + step[0]! * by, box.y + step[1]! * by)
  }
  const moved = Object.keys(positions).some((id) => nodes.some((n) => n.id === id))

  const zoomBy = (factor: number) => setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, scale * factor)))

  const near = new Set(hot ? [hot, ...edges.flatMap((e) => (e.from === hot ? [e.to] : e.to === hot ? [e.from] : []))] : [])
  const used = KINDS.filter((k) => nodes.some((n) => n.kind === k))

  return (
    <figure className={'flow' + (hot ? ' focus' : '') + (movable ? ' movable' : '') + (dragging ? ' dragging' : '')}>
      <div ref={frame} className="flow-scroll">
        <svg ref={svgRef} viewBox={`${left} ${top} ${width} ${height}`} width={width * scale} height={height * scale} role={interactive ? 'group' : 'img'} aria-label={diagram.title}>
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" className="arrowhead" />
            </marker>
          </defs>
          {edges.map((e, i) => (
            <g
              aria-hidden="true"
              key={`${e.from}>${e.to}`}
              className={'edge-g' + (hot && (e.from === hot || e.to === hot) ? ' hot' : '')}
              style={vars({ '--i': e.rank + 0.5, '--k': i % 12, '--dot': 600 / e.span })}
            >
              <path d={e.d} pathLength={e.async ? undefined : 100} className={'edge' + (e.async ? ' async' : '')} markerEnd="url(#arr)" fill="none" />
              {!e.async && <path d={e.d} pathLength={100} className="packet" fill="none" />}
            </g>
          ))}
          {edges.map((e) => e.labelAt && (
            <g
              aria-hidden="true"
              key={`${e.from}>${e.to}`}
              className={'edge-g' + (hot && (e.from === hot || e.to === hot) ? ' hot' : '')}
              style={vars({ '--i': e.rank + 0.5 })}
            >
              <rect x={e.labelAt.x - labelWidth(e.label) / 2} y={e.labelAt.y - 8} width={labelWidth(e.label)} height={16} className="e-bg" />
              <text x={e.labelAt.x} y={e.labelAt.y + 3.5} className="e-label" textAnchor="middle">{e.label}</text>
            </g>
          ))}
          {nodes.map((n) => (
            <g key={n.id} className={'place' + (n.id in positions ? ' moved' : '') + (dragging === n.id ? ' held' : '')} transform={`translate(${n.x} ${n.y})`}>
            <g
              className={`node ${n.kind}` + (near.has(n.id) ? ' hot' : '')}
              style={vars({ '--i': n.rank })}
              {...(interactive && {
                tabIndex: 0,
                role: 'img',
                'aria-label': describe(n, diagram) + (movable ? '. Arrow keys move it.' : ''),
                onMouseEnter: () => setHovered(n.id),
                onMouseLeave: () => setHovered(null),
                onFocus: () => setFocused(n.id),
                onBlur: () => setFocused(null),
              })}
              {...(movable && {
                onPointerDown: (e: PointerEvent<SVGGElement>) => startDrag(e, n.id),
                onPointerMove: moveDrag,
                onPointerUp: endDrag,
                onPointerCancel: endDrag,
                onKeyDown: (e: KeyboardEvent<SVGGElement>) => nudge(e, n.id),
              })}
            >
              <rect width={n.w} height={n.h} />
              <text x={n.w / 2} y={(n.sub ? n.h / 2 - 4 : n.h / 2 + 4)} className="n-label" textAnchor="middle">{n.label}</text>
              {n.sub && <text x={n.w / 2} y={n.h / 2 + 12} className="n-sub" textAnchor="middle">{n.sub}</text>}
            </g>
            </g>
          ))}
        </svg>
      </div>
      {interactive && <figcaption className="flow-cap">
        <span className="legend">{used.map((k) => <span key={k} className={'pill ' + k}>{KIND_LABEL[k]}</span>)}</span>
        {edges.some((e) => e.async) && <span>Dashed lines are events or background work.</span>}
        {width * scale > frameWidth + 1 && <span>Scroll sideways to see the rest.</span>}
        {movable && !moved && <span className="flow-hint">Drag a box to move it.</span>}
        <span className="zoom">
          {moved && <button type="button" className="btn" onClick={() => onPositions?.({})}>Reset layout</button>}
          <button type="button" className="btn" aria-label="Zoom out" disabled={scale <= MIN_ZOOM} onClick={() => zoomBy(1 / 1.25)}>−</button>
          <span className="zoom-level" role="status">{Math.round(scale * 100)}%</span>
          <button type="button" className="btn" aria-label="Zoom in" disabled={scale >= MAX_ZOOM} onClick={() => zoomBy(1.25)}>+</button>
          <button type="button" className="btn" aria-pressed={zoom === null} onClick={() => setZoom(null)}>Fit</button>
        </span>
      </figcaption>}
    </figure>
  )
}
