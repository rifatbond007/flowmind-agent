import { appLink } from '../../../../features/chat/index.ts'
import { Hl, SectionLabel } from '../../ui/index.tsx'
import './UseCases.css'

// Who uses FlowMind and for what. Each card opens the app with a prompt that fits the case.
const CASES = [
  {
    who: 'Founders and developers', name: 'Plan before you build',
    text: 'See every part of a new product, and how they talk, before anyone writes code.',
    prompt: 'A food delivery app with live order tracking',
  },
  {
    who: 'Students', name: 'Practise system design',
    text: 'Draw a classic interview question, then ask why each part is there and what to change.',
    prompt: 'Design a URL shortener that handles heavy traffic',
  },
  {
    who: 'Teams', name: 'Explain it to everyone',
    text: 'Turn a long thread into one picture, then save it for docs, slides and tickets.',
    prompt: 'A SaaS app with teams, billing and email notifications',
  },
]

export function UseCases() {
  return (
    <>
      <SectionLabel id="use-cases">Use cases</SectionLabel>
      <section className="ruled">
        <div className="narrow">
          <div className="split-head" data-reveal>
            <h2>One diagram, <Hl>three ways</Hl> to use it.</h2>
            <a className="button ink" href="/app/">Start drawing</a>
          </div>
          <ul className="cards" data-reveal>
            {CASES.map(({ who, name, text, prompt }) => (
              <li key={name} className="grain">
                <p>{text}</p>
                <h3>{who}<span>{name}</span></h3>
                <a className="case-try" href={appLink(prompt)}><span>Try</span>{prompt}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
