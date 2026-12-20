import { GITHUB } from '../../links.ts'
import { Hl, SectionLabel } from '../../ui/index.tsx'
import './Roadmap.css'

const TODAY = ['Diagrams from plain words', 'Changes by chatting', 'Answers checked before drawing', 'Automatic layout', 'Zoom and highlight', 'SVG and PNG download', 'Light and dark mode', 'Groq and xAI', 'Runs in Docker']
const NOT_YET = ['Dragging boxes by hand', 'Saved chats', 'Links to share a diagram']

const List = ({ title, items, className }: { title: string; items: string[]; className: string }) => (
  <div className={className}>
    <h3><i />{title}<span>{items.length}</span></h3>
    <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
  </div>
)

export function Roadmap() {
  return (
    <>
      <SectionLabel id="status" edge="left">Status</SectionLabel>
      <section className="ruled">
        <div className="narrow">
          <div className="split-head" data-reveal>
            <h2>What works today, <Hl>and what does not.</Hl></h2>
            <a className="button ink" href={`${GITHUB}/issues`}>Suggest something</a>
          </div>
          <div className="status" data-reveal>
            <List className="works" title="Works today" items={TODAY} />
            <List className="not-yet" title="Not yet" items={NOT_YET} />
          </div>
        </div>
      </section>
    </>
  )
}
