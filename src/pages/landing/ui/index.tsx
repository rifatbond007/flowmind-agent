// The small pieces that every landing section shares.
import { useState, type CSSProperties, type ReactNode } from 'react'
import { setStill, useStill } from './motion.ts'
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

export function MotionButton() {
  const still = useStill()
  return (
    <button type="button" className="motion" aria-label={still ? 'Play the animations' : 'Stop the animations'} title={still ? 'Play' : 'Stop'} onClick={() => setStill(!still)}>
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={still ? 'M4 2.5v11l9-5.5z' : 'M4 3h3v10H4zM9 3h3v10H9z'} /></svg>
    </button>
  )
}

export function Command({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* not allowed here; the text can still be selected */ }
  }
  return (
    <div className="command">
      <span aria-hidden="true">$</span>
      <code>{text}</code>
      <button type="button" onClick={copy} aria-label={`Copy ${text}`}>{copied ? 'Copied' : 'Copy'}</button>
    </div>
  )
}
