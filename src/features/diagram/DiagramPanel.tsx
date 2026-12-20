import { useEffect, useRef, useState } from 'react'
import type { Diagram } from '../../../shared/diagram.ts'
import { exportDiagram } from './export.ts'
import { Flow } from './Flow.tsx'

/** A diagram with its title and the export buttons. */
export function DiagramPanel({ diagram, isExample }: { diagram: Diagram; isExample: boolean }) {
  const svg = useRef<SVGSVGElement>(null)
  const [failed, setFailed] = useState(false)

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
          <button type="button" className="btn" aria-label="Download as SVG" onClick={() => void download('svg')}>SVG</button>
          <button type="button" className="btn" aria-label="Download as PNG" onClick={() => void download('png')}>PNG</button>
        </div>
      </div>
      <Flow diagram={diagram} svgRef={svg} />
    </>
  )
}
