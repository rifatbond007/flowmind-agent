import { Icon, type IconName } from '../../ui/index.tsx'
import './Privacy.css'
import { RequestPath } from './RequestPath.tsx'

/** Square steps at the edges of the dark band: x, y, and whether it is a light square. */
const STEPS: Record<'top' | 'bottom', [number, number, boolean?][]> = {
  top: [[0, 0], [2, 0], [0, 1], [1, 1], [3, 1], [4, 1], [5, 1], [7, 2, true]],
  bottom: [[1, 0, true], [0, 1], [2, 1], [3, 1], [3, 2]],
}
const PixelEdge = ({ at }: { at: 'top' | 'bottom' }) => (
  <div className={'pixels ' + at} aria-hidden="true">
    {STEPS[at].map(([x, y, light]) => <i key={`${x}${y}`} className={light ? 'light' : ''} style={{ left: `calc(${x} * var(--px))`, top: `calc(${y} * var(--px))` }} />)}
  </div>
)

const POINTS: [IconName, string, string][] = [
  ['key', 'The key stays on the server', 'Your browser never receives the AI key. Only the FlowMind server uses it.'],
  ['gauge', 'Limits on every request', 'Up to 8 messages a minute for one visitor, and 500 a day for everyone unless the owner changes it.'],
  ['person', 'No account, no saved chats', 'Close the page and the conversation is gone. FlowMind has no database.'],
]

export function Privacy() {
  return (
    <section id="privacy" className="night">
      <PixelEdge at="top" />
      <div className="wide">
        <div className="night-head" data-reveal>
          <h2>Your words go out. A diagram comes back.<br /><span>FlowMind keeps neither.</span></h2>
          <a className="button white" href="#faq">What happens to my text?</a>
        </div>
        <RequestPath />
        <div className="night-points" data-reveal>
          {POINTS.map(([icon, title, text]) => <div key={title}><h3><Icon name={icon} />{title}</h3><p>{text}</p></div>)}
        </div>
      </div>
      <PixelEdge at="bottom" />
    </section>
  )
}
