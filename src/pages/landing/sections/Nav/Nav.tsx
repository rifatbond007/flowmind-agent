import { useState } from 'react'
import { Brand } from '../../../../ui/Brand.tsx'
import { GITHUB } from '../../links.ts'
import './Nav.css'

const LINKS = [['Product', '#product'], ['Privacy', '#privacy'], ['Diagrams', '#diagrams'], ['Quickstart', '#quickstart'], ['FAQ', '#faq']]

export function Nav() {
  const [open, setOpen] = useState(false)
  return (
    <header className={'nav' + (open ? ' open' : '')} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="wide">
        <Brand />
        <nav id="menu" aria-label="Sections" onClick={() => setOpen(false)}>
          {LINKS.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="nav-right">
          <a className="nav-github" href={GITHUB}>GitHub</a>
          <a className="button ink small" href="/app/">Open app</a>
          <button type="button" className="nav-menu" aria-label="Menu" aria-controls="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 8h16M4 16h16'} /></svg>
          </button>
        </div>
      </div>
    </header>
  )
}
