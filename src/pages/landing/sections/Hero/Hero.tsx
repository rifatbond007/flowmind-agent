import type { FormEvent } from 'react'
import { appLink } from '../../../../features/chat/index.ts'
import { Hl, on } from '../../ui/index.tsx'
import { useSteps } from '../../ui/motion.ts'
import { Board3D } from './Board3D.tsx'
import './Hero.css'
import { StepRail } from './StepRail.tsx'
import { STEPS } from './steps.ts'

// Phase 0 shows the finished example; phases 1 to 6 are the steps.
const PHASES = [2600, ...STEPS.map((s) => s.ms)]

function openApp(e: FormEvent<HTMLFormElement>) {
  e.preventDefault()
  const prompt = String(new FormData(e.currentTarget).get('prompt')).trim()
  if (prompt) location.assign(appLink(prompt))
}

export function Hero() {
  const { ref, step: phase, setStep, playing } = useSteps(PHASES, 0.2)
  return (
    <section className="hero" ref={ref}>
      <div className="hero-back" aria-hidden="true" />
      <div className="hero-split wide">
        <div className="hero-copy">
          <h1>Describe the system.<br /><Hl>Get the diagram.</Hl></h1>
          <p>FlowMind turns plain words into an architecture diagram, and you keep chatting until it is right.</p>
          <form className="ask" onSubmit={openApp}>
            <input name="prompt" required maxLength={1000} autoComplete="off" enterKeyHint="go" aria-label="What do you want to build?" placeholder="I want to build an ecommerce backend" />
            <button className="button ink" type="submit">Draw it</button>
          </form>
        </div>
        <div className="hero-scene" aria-hidden="true">
          <Board3D phase={phase} playing={playing} />
          <p className={'bubble' + on(phase === 1 || phase === 2, 'in')}><b>You</b>I want to build an ecommerce backend</p>
          <p className={'bubble' + on(phase === 6, 'in')}><b>You</b>Add a Redis cache for products</p>
        </div>
        <StepRail phase={phase} choose={setStep} />
      </div>
    </section>
  )
}
