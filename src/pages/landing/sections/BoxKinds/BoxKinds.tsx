import { KINDS, type Kind } from '../../../../../shared/diagram.ts'
import { KIND_LABEL } from '../../../../features/diagram/index.ts'
import { Hl, Icon, SectionLabel } from '../../ui/index.tsx'
import './BoxKinds.css'
import { DotDiagram } from './DotDiagram.tsx'

const ABOUT: Record<Kind, string> = {
  client: 'What people open: a website, a phone app, an admin page.',
  gateway: 'The front door. It checks who is asking and sends them to the right place.',
  service: 'Code you write, including the workers that run in the background.',
  database: 'Where things are kept: databases, caches, search and files.',
  queue: 'A waiting line, so slow work never holds up a fast request.',
  external: 'Someone else’s system. The dashed border means you do not run it.',
}

export function BoxKinds() {
  return (
    <>
      <SectionLabel id="diagrams" edge="right">Diagrams</SectionLabel>
      <section className="ruled">
        <div className="narrow">
          <div className="split-head" data-reveal>
            <div>
              <p className="eyebrow"><Icon name="layers" />Six kinds of box</p>
              <h2>Read any diagram <Hl>at a glance.</Hl></h2>
            </div>
            <a className="button ink" href="/app/">Draw your own</a>
          </div>
          <div data-reveal><DotDiagram /></div>
          <dl className="kinds" data-reveal>
            {KINDS.map((kind) => <div key={kind}><dt><i className={kind} />{KIND_LABEL[kind]}</dt><dd>{ABOUT[kind]}</dd></div>)}
          </dl>
        </div>
      </section>
    </>
  )
}
