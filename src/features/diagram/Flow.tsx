// The InfraMind box diagram: boxes draw in column by column, then dots travel along the direct calls.
// When the diagram changes, boxes that stay glide to their new place and only new ones fade in.
// Dashed lines are events and background work. Hover or focus a box to highlight what it talks to.
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type Ref } from 'react'
import { KINDS, type Diagram, type DiagramNode, type Kind } from '../../../shared/diagram.ts'
import { labelWidth, layout } from './layout.ts'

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
}

export function Flow({ diagram, svgRef, interactive = true, reveal }: Props) {
  const { width, height, nodes, edges } = useMemo(() => layout(diagram), [diagram])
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
      const whole = Math.min(1.25, w / width, h / height)
      setFrameWidth(w)
      setFitScale(Math.max(matchMedia('(max-width: 600px)').matches ? PHONE_FIT : SCREEN_FIT, whole))
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [width, height])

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

  const zoomBy = (factor: number) => setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, scale * factor)))

  const near = new Set(hot ? [hot, ...edges.flatMap((e) => (e.from === hot ? [e.to] : e.to === hot ? [e.from] : []))] : [])
  const used = KINDS.filter((k) => nodes.some((n) => n.kind === k))

  return (
    <figure className={'flow' + (hot ? ' focus' : '')}>
      <div ref={frame} className="flow-scroll">
        <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} width={width * scale} height={height * scale} role={interactive ? 'group' : 'img'} aria-label={diagram.title}>
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" className="arrowhead" />
            </marker>
          </defs>
          {edges.map((e, i) => (
            <g
              aria-hidden="true"
              key={e.from + e.d + e.to}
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
              key={e.from + e.d + e.to}
              className={'edge-g' + (hot && (e.from === hot || e.to === hot) ? ' hot' : '')}
              style={vars({ '--i': e.rank + 0.5 })}
            >
              <rect x={e.labelAt.x - labelWidth(e.label) / 2} y={e.labelAt.y - 8} width={labelWidth(e.label)} height={16} className="e-bg" />
              <text x={e.labelAt.x} y={e.labelAt.y + 3.5} className="e-label" textAnchor="middle">{e.label}</text>
            </g>
          ))}
          {nodes.map((n) => (
            <g key={n.id} className="place" transform={`translate(${n.x} ${n.y})`}>
            <g
              className={`node ${n.kind}` + (near.has(n.id) ? ' hot' : '')}
              style={vars({ '--i': n.rank })}
              {...(interactive && {
                tabIndex: 0,
                role: 'img',
                'aria-label': describe(n, diagram),
                onMouseEnter: () => setHovered(n.id),
                onMouseLeave: () => setHovered(null),
                onFocus: () => setFocused(n.id),
                onBlur: () => setFocused(null),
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
        <span className="zoom">
          <button type="button" className="btn" aria-label="Zoom out" disabled={scale <= MIN_ZOOM} onClick={() => zoomBy(1 / 1.25)}>−</button>
          <span className="zoom-level" role="status">{Math.round(scale * 100)}%</span>
          <button type="button" className="btn" aria-label="Zoom in" disabled={scale >= MAX_ZOOM} onClick={() => zoomBy(1.25)}>+</button>
          <button type="button" className="btn" aria-pressed={zoom === null} onClick={() => setZoom(null)}>Fit</button>
        </span>
      </figcaption>}
    </figure>
  )
}
