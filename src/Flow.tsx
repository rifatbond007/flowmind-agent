// The InfraMind box diagram: boxes draw in column by column, then dots travel along the direct calls.
// Dashed lines are events and background work. Hover or focus a box to highlight what it talks to.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type Ref } from 'react'
import { KINDS, type Diagram, type Kind } from '../shared/diagram.ts'
import { labelWidth, layout } from './layout.ts'

const KIND_LABEL: Record<Kind, string> = {
  client: 'Client',
  gateway: 'Gateway',
  service: 'Service',
  database: 'Data store',
  queue: 'Queue',
  external: 'Third-party',
}

const PHONE_FIT = 0.75 // on a phone the whole diagram would be unreadable, so it scrolls instead
const MIN_ZOOM = 0.25
const MAX_ZOOM = 2.5

const vars = (v: Record<string, number>) => v as CSSProperties

interface Props { diagram: Diagram; svgRef?: Ref<SVGSVGElement> }

export function Flow({ diagram, svgRef }: Props) {
  const { width, height, nodes, edges } = useMemo(() => layout(diagram), [diagram])
  const [drawn, setDrawn] = useState(false)
  const [hot, setHot] = useState<string | null>(null)

  // `zoom` is null while the diagram follows the size of its frame ("Fit").
  const frame = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState<number | null>(null)
  const [fitScale, setFitScale] = useState(1)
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
      setFitScale(Math.max(MIN_ZOOM, matchMedia('(max-width: 900px)').matches ? Math.max(PHONE_FIT, whole) : whole))
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [width, height])

  // Keep the middle of the view in place while zooming.
  useLayoutEffect(() => {
    const el = frame.current
    const ratio = scale / lastScale.current
    lastScale.current = scale
    if (!el || ratio === 1) return
    el.scrollLeft = (el.scrollLeft + el.clientWidth / 2) * ratio - el.clientWidth / 2
    el.scrollTop = (el.scrollTop + el.clientHeight / 2) * ratio - el.clientHeight / 2
  }, [scale])

  const zoomBy = (factor: number) => setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, scale * factor)))

  useEffect(() => {
    const id = setTimeout(() => setDrawn(true), 40)
    return () => clearTimeout(id)
  }, [])

  const near = new Set(hot ? [hot, ...edges.flatMap((e) => (e.from === hot ? [e.to] : e.to === hot ? [e.from] : []))] : [])
  const used = KINDS.filter((k) => nodes.some((n) => n.kind === k))

  return (
    <figure className={'flow' + (drawn ? ' in' : '') + (hot ? ' focus' : '')}>
      <div ref={frame} className="flow-scroll">
        <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} width={width * scale} height={height * scale} role="group" aria-label={diagram.title}>
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" className="arrowhead" />
            </marker>
          </defs>
          {edges.map((e, i) => (
            <g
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
              key={`${e.from}>${e.to}`}
              className={'edge-g' + (hot && (e.from === hot || e.to === hot) ? ' hot' : '')}
              style={vars({ '--i': e.rank + 0.5 })}
            >
              <rect x={e.labelAt.x - labelWidth(e.label) / 2} y={e.labelAt.y - 8} width={labelWidth(e.label)} height={16} className="e-bg" />
              <text x={e.labelAt.x} y={e.labelAt.y + 3.5} className="e-label" textAnchor="middle">{e.label}</text>
            </g>
          ))}
          {nodes.map((n) => (
            <g
              key={n.id}
              className={`node ${n.kind}` + (near.has(n.id) ? ' hot' : '')}
              style={vars({ '--i': n.rank })}
              tabIndex={0}
              role="img"
              aria-label={[n.label, n.sub, KIND_LABEL[n.kind]].filter(Boolean).join(', ')}
              onMouseEnter={() => setHot(n.id)}
              onMouseLeave={() => setHot(null)}
              onFocus={() => setHot(n.id)}
              onBlur={() => setHot(null)}
            >
              <rect x={n.x} y={n.y} width={n.w} height={n.h} />
              <text x={n.x + n.w / 2} y={n.y + (n.sub ? n.h / 2 - 4 : n.h / 2 + 4)} className="n-label" textAnchor="middle">{n.label}</text>
              {n.sub && <text x={n.x + n.w / 2} y={n.y + n.h / 2 + 12} className="n-sub" textAnchor="middle">{n.sub}</text>}
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="flow-cap">
        <span className="legend">{used.map((k) => <span key={k} className={'pill ' + k}>{KIND_LABEL[k]}</span>)}</span>
        {edges.some((e) => e.async) && <span>Dashed lines are events or background work.</span>}
        <span className="zoom">
          <button type="button" className="btn" aria-label="Zoom out" disabled={scale <= MIN_ZOOM} onClick={() => zoomBy(1 / 1.25)}>−</button>
          <span className="zoom-level">{Math.round(scale * 100)}%</span>
          <button type="button" className="btn" aria-label="Zoom in" disabled={scale >= MAX_ZOOM} onClick={() => zoomBy(1.25)}>+</button>
          <button type="button" className="btn" aria-pressed={zoom === null} onClick={() => setZoom(null)}>Fit</button>
        </span>
      </figcaption>
    </figure>
  )
}
