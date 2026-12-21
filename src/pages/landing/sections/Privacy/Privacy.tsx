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
  ['key', 'Nothing to set up', 'No download, no sign-up and no AI key of your own. Open the page and start typing.'],
  ['gauge', 'Limits on every request', 'Up to 8 messages a minute for each person, so FlowMind stays fast for everyone.'],
  ['person', 'Your chats stay with you', 'They are saved in your own browser, never on our server. Only a diagram you choose to share is stored, without the chat.'],
]

export function Privacy() {
  return (
    <section id="privacy" className="night">
      <PixelEdge at="top" />
      <div className="wide">
        <div className="night-head" data-reveal>
          <h2>Your words go out. A diagram comes back.<br /><span>FlowMind keeps neither, unless you share it.</span></h2>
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
