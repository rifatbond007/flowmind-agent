import { Hl, SectionLabel, SelectBox } from '../../ui/index.tsx'
import './Intro.css'
import { WordsFlow } from './WordsFlow.tsx'

export function Intro() {
  return (
    <>
      <SectionLabel id="product" edge="left">Product</SectionLabel>
      <section className="intro">
        <SelectBox><h2>From a few plain words to <Hl>one clear diagram,</Hl><br />that changes when you ask.</h2></SelectBox>
        <div className="narrow" data-reveal><WordsFlow /></div>
        <div className="intro-foot" data-reveal>
          <p>Language models are good at choosing the parts of a system and bad at placing boxes on a page. So the AI chooses, and code checks and draws.</p>
          <a className="button ink" href="#check">See how it checks</a>
        </div>
      </section>
    </>
  )
}
