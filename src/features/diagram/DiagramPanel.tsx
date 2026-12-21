import { useEffect, useRef, useState } from 'react'
import type { Diagram } from '../../../shared/diagram.ts'
import { exportDiagram } from './export.ts'
import { Flow } from './Flow.tsx'
import type { Positions } from './layout.ts'
import { shareLink } from './share.ts'

interface Props { diagram: Diagram; isExample: boolean; positions: Positions; onPositions: (next: Positions) => void }

/** A diagram with its title, and buttons to share and download it. */
export function DiagramPanel({ diagram, isExample, positions, onPositions }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const [failed, setFailed] = useState(false)
  const [shared, setShared] = useState<'copied' | 'busy' | string | null>(null)
  const [shareError, setShareError] = useState<string | null>(null)
  useEffect(() => { setShared(null); setShareError(null) }, [diagram, positions])

  async function share() {
    setShareError(null)
    setShared('busy')
    let link: string
    try {
      link = await shareLink({ diagram, positions })
    } catch (err) {
      setShared(null)
      setShareError(err instanceof Error ? err.message : 'Sharing failed. Try again.')
      return
    }
    try {
      await navigator.clipboard.writeText(link)
      setShared('copied')
    } catch {
      setShared(link) // no clipboard here: show the link so it can be copied by hand
    }
  }

  // The button that opens the example disappears, so keyboard users continue from the title.
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (isExample) title.current?.focus() }, [isExample])

  async function download(type: 'svg' | 'png') {
    if (!svg.current) return
    setFailed(false)
    try {
      await exportDiagram(svg.current, diagram.title, type)
    } catch {
      setFailed(true)
    }
  }

  return (
    <>
      <div className="canvas-head">
        <h2 ref={title} tabIndex={-1}>{diagram.title}{isExample && <span className="tag">Example</span>}</h2>
        <div className="actions">
          {failed && <span role="alert">The export failed. Try again.</span>}
          {shareError && <span className="share-error" role="alert">{shareError}</span>}
          <span className="share-status" role="status">{shared === 'copied' ? 'Link copied' : shared === 'busy' ? 'Making a link…' : ''}</span>
          <button type="button" className="btn" disabled={shared === 'busy'} onClick={() => void share()}>Share</button>
          <button type="button" className="btn" aria-label="Download as SVG" onClick={() => void download('svg')}>SVG</button>
          <button type="button" className="btn" aria-label="Download as PNG" onClick={() => void download('png')}>PNG</button>
        </div>
      </div>
      {shared && shared !== 'copied' && shared !== 'busy' && (
        <label className="share-link">Copy this link<input readOnly value={shared} onFocus={(e) => e.currentTarget.select()} autoFocus /></label>
      )}
      <Flow diagram={diagram} svgRef={svg} positions={positions} onPositions={onPositions} />
    </>
  )
}
