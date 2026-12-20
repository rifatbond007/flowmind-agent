import { GITHUB } from '../../links.ts'
import { Command, Hl, SectionLabel } from '../../ui/index.tsx'
import './Quickstart.css'

const STEPS = [
  { name: 'Get the code', text: 'Clone the repository. You need Docker and make, nothing else.', command: `git clone ${GITHUB}` },
  { name: 'Add your key', text: 'Put your own Groq or xAI key in the .env file. The provider is picked from the key.', command: 'cd flowmind-agent && cp .env.example .env' },
  { name: 'Start it', text: 'This tests, builds and starts the site. Then open localhost:8080.', command: 'make up' },
]

export function Quickstart() {
  return (
    <>
      <SectionLabel id="quickstart">Quickstart</SectionLabel>
      <section className="ruled">
        <div className="narrow">
          <div className="split-head" data-reveal>
            <h2>On your computer in <Hl>three</Hl> steps.</h2>
            <a className="button ink" href={GITHUB}>View on GitHub</a>
          </div>
          <ol className="cards" data-reveal>
            {STEPS.map(({ name, text, command }, i) => (
              <li key={name} className="grain">
                <p>{text}</p>
                <h3>Step {i + 1}<span>{name}</span></h3>
                <Command text={command} />
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
