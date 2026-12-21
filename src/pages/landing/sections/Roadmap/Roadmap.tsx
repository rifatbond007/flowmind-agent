import { GITHUB } from '../../links.ts'
import { Hl, SectionLabel } from '../../ui/index.tsx'
import './Roadmap.css'

const TODAY = ['Diagrams from plain words', 'Changes by chatting', 'Answers checked before drawing', 'Automatic layout', 'Zoom and highlight', 'SVG and PNG download', 'Light and dark mode', 'Free, with no account']
const NEW = ['Drag boxes by hand', 'Chats saved in your browser', 'Links to share a diagram']

const List = ({ title, items, className }: { title: string; items: string[]; className: string }) => (
  <div className={className}>
    <h3><i />{title}<span>{items.length}</span></h3>
    <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
  </div>
)

export function Roadmap() {
  return (
    <>
      <SectionLabel id="status" edge="left">What you get</SectionLabel>
      <section className="ruled">
        <div className="narrow">
          <div className="split-head" data-reveal>
            <h2>Everything you get, <Hl>and what is new.</Hl></h2>
            <a className="button ink" href={`${GITHUB}/issues`}>Suggest a feature</a>
          </div>
          <div className="status" data-reveal>
            <List className="works" title="Included" items={TODAY} />
            <List className="fresh" title="New" items={NEW} />
          </div>
        </div>
      </section>
    </>
  )
}
