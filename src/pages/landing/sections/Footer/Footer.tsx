import { Brand } from '../../../../ui/Brand.tsx'
import { ThemeToggle } from '../../../../ui/ThemeToggle.tsx'
import { GITHUB } from '../../links.ts'
import './Footer.css'

const COLUMNS: [string, [string, string][]][] = [
  ['Product', [['Chat to diagram', '#draw'], ['Checks and layout', '#check'], ['Changes', '#change'], ['Privacy', '#privacy']]],
  ['Learn', [['Box kinds', '#diagrams'], ['Your stack', '#stack'], ['Status', '#status'], ['FAQ', '#faq']]],
  ['Start', [['Open the app', '/app/'], ['Run it yourself', '#quickstart'], ['GitHub', GITHUB]]],
]

export function Footer() {
  return (
    <footer className="footer">
      <div className="wide footer-grid">
        <div><Brand /><p>Architecture diagrams from plain words.</p></div>
        {COLUMNS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <p>{title}</p>
            {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
          </nav>
        ))}
      </div>
      <div className="footer-bar"><div className="wide"><span>© 2026 FlowMind</span><ThemeToggle /></div></div>
    </footer>
  )
}
