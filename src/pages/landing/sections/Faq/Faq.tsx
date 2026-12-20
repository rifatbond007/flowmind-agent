import { useState } from 'react'
import { GITHUB } from '../../links.ts'
import { Hl, Icon, on, SectionLabel } from '../../ui/index.tsx'
import './Faq.css'

const QUESTIONS = [
  { q: 'Do I need to know software architecture?', a: 'No. Describe what the product does and FlowMind picks sensible parts. If you do know, name the technology you want and it will use it.' },
  { q: 'Can I change the diagram after it is drawn?', a: 'Yes, by asking. “Remove payments” or “use MongoDB for products” changes that part and keeps the rest. You cannot drag boxes by hand yet.' },
  { q: 'Can I take the diagram with me?', a: 'Download it as an SVG, which stays sharp at any size, or as a PNG for slides and documents.' },
  { q: 'What happens to what I type?', a: 'It is sent to the AI provider that runs the model, Groq or xAI, to produce the answer. FlowMind has no accounts and does not store your chats, so they are gone when you close or refresh the page.' },
  { q: 'Should I build exactly what it draws?', a: 'Treat it as a first draft. It is a fast way to see the parts and talk about them, and an AI can still make a poor choice for your case.' },
  { q: 'How big can a diagram be?', a: 'Up to 30 boxes and 60 arrows. Most systems come out with 6 to 14 boxes, which still fit on one screen.' },
  { q: 'Can I run it myself?', a: 'Yes. The code is on GitHub and starts with one command. You need Docker and your own Groq or xAI key.' },
]

export function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <>
      <SectionLabel id="faq">FAQ</SectionLabel>
      <section className="faq narrow">
        <div className="faq-side" data-reveal>
          <p className="eyebrow"><Icon name="list" />Before you start</p>
          <h2>Questions, <Hl>answered.</Hl></h2>
          <p>Is yours missing? Ask it on GitHub, or try the app and see.</p>
          <div className="faq-links">
            <a className="button ink" href="/app/">Open the app</a>
            <a className="button soft" href={`${GITHUB}/issues`}>Ask on GitHub</a>
          </div>
        </div>
        <div className="faq-list" data-reveal>
          {QUESTIONS.map(({ q, a }, i) => {
            const isOpen = open === i
            return (
              <div key={q} className={'faq-item' + on(isOpen, 'open')}>
                <h3>
                  <button type="button" aria-expanded={isOpen} aria-controls={`answer-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                    <span className="faq-n">0{i + 1}</span>{q}<i aria-hidden="true" />
                  </button>
                </h3>
                <div className="faq-answer" id={`answer-${i}`} inert={!isOpen}><div><p>{a}</p></div></div>
              </div>
            )
          })}
        </div>
      </section>
    </>
  )
}
