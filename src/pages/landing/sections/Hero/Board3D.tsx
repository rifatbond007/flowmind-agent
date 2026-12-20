// The hero scene in plain CSS 3D: FlowMind (the dark tower) makes an example diagram on a canvas.
//   1 describe  empty canvas      2 choose   the parts come out     3 check  an arrow to a missing box is caught
//   4 arrange   parts line up     5 draw     arrows and traffic     6 change one part is added
// Decorative: the caption under the scene says the same in words.
import { useEffect, useRef, type ReactNode } from 'react'
import type { Kind } from '../../../../../shared/diagram.ts'
import { on, vars } from '../../ui/index.tsx'
import './Board3D.css'

const BLOCK = { w: 70, d: 46 }
const BOARD = 16 // thickness
const COLUMNS = [24, 121, 218, 315]
const TOWER = { x: 30, y: 22, w: 46, d: 52, h: 92 }

interface Part { name: string; kind: Kind; h: number; at: [number, number]; loose: [number, number, number] }

// `at` is the place in the finished diagram; `loose` is x, y and turn while nothing is arranged yet.
const PARTS = {
  web: { name: 'Web store', kind: 'client', h: 16, at: [24, 122], loose: [120, 54, -9] },
  mobile: { name: 'Mobile app', kind: 'client', h: 16, at: [24, 262], loose: [38, 306, 8] },
  gateway: { name: 'API gateway', kind: 'gateway', h: 30, at: [121, 192], loose: [298, 46, 10] },
  catalog: { name: 'Catalog', kind: 'service', h: 34, at: [218, 112], loose: [146, 328, -8] },
  orders: { name: 'Orders', kind: 'service', h: 34, at: [218, 272], loose: [204, 152, 6] },
  redis: { name: 'Redis', kind: 'database', h: 24, at: [315, 34], loose: [315, 34, 0] },
  catalogdb: { name: 'Catalog DB', kind: 'database', h: 24, at: [315, 130], loose: [34, 204, -6] },
  orderdb: { name: 'Orders DB', kind: 'database', h: 24, at: [315, 226], loose: [302, 246, 9] },
  stripe: { name: 'Stripe', kind: 'external', h: 20, at: [315, 322], loose: [214, 248, -5] },
} satisfies Record<string, Part>
type PartId = keyof typeof PARTS

const WIRES: [PartId, PartId][] = [
  ['web', 'gateway'], ['mobile', 'gateway'], ['gateway', 'catalog'], ['gateway', 'orders'],
  ['catalog', 'catalogdb'], ['orders', 'orderdb'], ['orders', 'stripe'], ['catalog', 'redis'],
]
function wire(a: PartId, b: PartId) {
  const [x1, y1] = PARTS[a].at
  const [x2, y2] = PARTS[b].at
  const from = x1 + BLOCK.w
  const mid = (from + x2) / 2
  return `M${from} ${y1 + BLOCK.d / 2} H${mid} V${y2 + BLOCK.d / 2} H${x2 - 5}`
}

function Solid({ w, d, h, className, style, top, front }: { w: number; d: number; h: number; className: string; style?: object; top?: ReactNode; front?: ReactNode }) {
  return (
    <div className={'solid ' + className} style={{ width: w, height: d, ...vars({ '--h': `${h}px` }), ...style }}>
      <div className="face top">{top}</div>
      <div className="face front">{front}</div>
      <div className="face right" />
    </div>
  )
}

/** A label that always faces the viewer. */
const Chip = ({ x, y, z, show, children }: { x: number; y: number; z: number; show: boolean; children: ReactNode }) => (
  <div className="chip" style={{ transform: `translate3d(${x}px, ${y}px, ${z}px) rotateZ(calc(-1 * var(--turn))) rotateX(calc(-1 * var(--tilt)))` }}>
    <span className={on(show, 'in')}>{children}</span>
  </div>
)

/** The scene is built 400px wide; this scales it to its container. */
function useFit() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    const watch = new ResizeObserver(() => el.style.setProperty('--scale', (el.clientWidth / 640).toFixed(3)))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  return ref
}

export function Board3D({ phase, playing }: { phase: number; playing: boolean }) {
  const ref = useFit()
  const at = phase || 6 // phase 0 rests on the finished diagram
  const drawn = (a: PartId, b: PartId) => at >= (a === 'redis' || b === 'redis' ? 6 : 5)

  const place = (id: PartId, i: number) => {
    const { at: [x, y], loose }: Part = PARTS[id]
    const out = at >= (id === 'redis' ? 6 : 2)
    const [px, py, turn] = !out ? [TOWER.x, TOWER.y, 0] : at >= 4 ? [x, y, 0] : loose
    return {
      transform: `translate3d(${px}px, ${py}px, ${out ? BOARD : TOWER.h}px) rotateZ(${turn}deg) scale3d(${out ? '1, 1, 1' : '.01, .01, .01'})`,
      transitionDelay: `${i * (out ? 70 : 20)}ms`,
    }
  }

  return (
    <div className={`board at-${phase}` + on(!playing, 'paused')} ref={ref}>
      <div className="world">
        <div className="ground" />
        <Solid w={400} d={400} h={BOARD} className="canvas" />
        <svg className="layer" viewBox="0 0 400 400" style={{ transform: `translateZ(${BOARD + 0.6}px)` }}>
          <defs><marker id="wire-end" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" /></marker></defs>
          {COLUMNS.map((x) => <rect key={x} className={'column' + on(at === 4)} x={x - 8} y="12" width={BLOCK.w + 16} height="376" />)}
          {WIRES.map(([a, b]) => <path key={a + b} d={wire(a, b)} pathLength="1" className={'wire' + on(drawn(a, b))} markerEnd="url(#wire-end)" />)}
          <g className={'missing' + on(at === 3)}>
            <path d="M239 175 L100 140" />
            <rect x="32" y="110" width={BLOCK.w} height={BLOCK.d} />
            <text x="67" y="138" textAnchor="middle">?</text>
          </g>
        </svg>
        <div className="layer" style={{ transform: `translateZ(${BOARD + 3}px)` }}>
          {WIRES.map(([a, b], i) => drawn(a, b) && (
            <span key={a + b} className="traffic" style={{ offsetPath: `path('${wire(a, b)}')`, ...vars({ '--s': `${1.7 + (i % 3) * 0.4}s`, '--wait': `${0.7 + (i % 4) * 0.35}s` }) }} />
          ))}
        </div>
        <Solid {...TOWER} className={'tower' + on(at === 2 || at === 3 || phase === 1, 'busy')} style={{ transform: `translate3d(${TOWER.x}px, ${TOWER.y}px, ${BOARD}px)` }}
          top="FlowMind" front={<span className="slots">{[0, 1, 2, 3, 4].map((k) => <i key={k} style={vars({ '--k': k })} />)}</span>} />
        {(Object.keys(PARTS) as PartId[]).map((id, i) => (
          <Solid key={id} {...BLOCK} h={PARTS[id].h} className={`part ${PARTS[id].kind}` + on(phase === 6 && id === 'redis', 'new')} style={place(id, i)} top={PARTS[id].name} />
        ))}
        <Chip x={68} y={133} z={60} show={phase === 3}><b>Caught</b> arrow to a missing box</Chip>
        <Chip x={350} y={57} z={84} show={phase === 6}><b>Added</b> Redis cache</Chip>
      </div>
    </div>
  )
}
