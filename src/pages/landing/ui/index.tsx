// The small pieces that every landing section shares.
import type { CSSProperties, ReactNode } from 'react'
import './ui.css'

export { Icon, type IconName } from './Icon.tsx'

export type Tone = 'lime' | 'yellow' | 'peach'

/** CSS custom properties, typed. */
export const vars = (v: Record<string, string | number>) => v as CSSProperties
export const percent = (value: number, of: number) => `${(value / of) * 100}%`
export const on = (condition: boolean, name = 'on') => (condition ? ` ${name}` : '')

export const Hl = ({ children, tone = 'lime' }: { children: ReactNode; tone?: Tone }) =>
  <span className={'mark ' + tone}><span>{children}</span></span>

/** The ruled bar that opens a section. */
export function SectionLabel({ id, children, edge }: { id: string; children: ReactNode; edge?: 'left' | 'right' }) {
  return (
    <div className="label-bar" id={id}>
      <div className="label-gap">{edge && <span className={'label-edge ' + edge} />}</div>
      <p className="label-row"><span className="wide">{children}</span></p>
    </div>
  )
}

/** A headline framed like a selected text box in a drawing tool. */
export function SelectBox({ children }: { children: ReactNode }) {
  return (
    <div className="select-wrap">
      <div className="select">
        {children}
        <i className="guide l" /><i className="guide r" />
        <i className="handle tl" /><i className="handle tr" /><i className="handle bl" /><i className="handle br" />
      </div>
    </div>
  )
}

/** A small square that travels along an SVG path, once or forever. */
export const Dot = ({ path, seconds = 1.3, delay = 0, loop = false, big = false }: { path: string; seconds?: number; delay?: number; loop?: boolean; big?: boolean }) => {
  const size = big ? 12 : 7
  return <rect className={'dot' + on(loop, 'loop') + on(big, 'big')} x={-size / 2} y={-size / 2} width={size} height={size}
    style={{ ...vars({ '--s': `${seconds}s`, '--wait': `${delay}s` }), offsetPath: `path('${path}')` }} />
}
