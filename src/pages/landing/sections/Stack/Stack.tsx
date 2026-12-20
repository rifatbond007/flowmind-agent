import { appLink } from '../../../../features/chat/index.ts'
import { Hl, Icon, SectionLabel } from '../../ui/index.tsx'
import './Stack.css'

// [name, short, colour]. Technologies people can name in a message; FlowMind does not connect to them.
const TOOLS: Record<string, [string, string, string]> = {
  react: ['React', 'Re', '#087ea4'], node: ['Node.js', 'No', '#3c7a34'], nginx: ['NGINX', 'Ng', '#007a33'], pg: ['PostgreSQL', 'Pg', '#336791'],
  mongo: ['MongoDB', 'Mo', '#13704a'], redis: ['Redis', 'Rd', '#c4281d'], kafka: ['Kafka', 'Ka', '#231f20'], rabbit: ['RabbitMQ', 'Rb', '#b84700'],
  s3: ['Amazon S3', 'S3', '#4d7c1f'], elastic: ['Elasticsearch', 'El', '#8a6100'], stripe: ['Stripe', 'St', '#5a50e0'], twilio: ['Twilio', 'Tw', '#cf1f3a'],
}
// 6 x 5 board: names in the middle, "o" dotted, "x" silver, "." empty
const BOARD = '. o o . . . / . x react node o o / x nginx pg mongo redis o / o kafka rabbit s3 elastic o / o o stripe twilio x x'.split(/[ /]+/)

export function Stack() {
  return (
    <>
      <SectionLabel id="stack">Your stack</SectionLabel>
      <section className="stack grain">
        <div className="stack-box" data-reveal>
          <div className="stack-board">
            {BOARD.map((key, i) => {
              const tool = TOOLS[key]
              return tool
                ? <div key={i} className="tool" style={{ background: tool[2] }}><b aria-hidden="true">{tool[1]}</b><span>{tool[0]}</span></div>
                : <i key={i} className={key === 'o' ? 'dots' : key === 'x' ? 'silver' : ''} />
            })}
          </div>
          <div className="stack-copy">
            <p className="eyebrow"><Icon name="boxes" />Name anything</p>
            <h2>Draws with<br /><Hl>your stack.</Hl></h2>
            <p>Name the technology you want and it goes on the diagram. Say nothing and FlowMind picks a common choice. These are examples, not a fixed list.</p>
            <a className="tlink" href={appLink('An online store with React, Node.js, PostgreSQL, Redis and Kafka')}>Try React, Node.js, PostgreSQL, Redis and Kafka</a>
          </div>
        </div>
      </section>
    </>
  )
}
