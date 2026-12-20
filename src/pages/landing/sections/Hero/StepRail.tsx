import { MotionButton, vars } from '../../ui/index.tsx'
import { STEPS } from './steps.ts'

/** Six steps on one line that fills as the scene plays. A click jumps to a step. */
export function StepRail({ phase, choose }: { phase: number; choose: (phase: number) => void }) {
  const current = STEPS[phase - 1]
  return (
    <div className="rail">
      <ol aria-label="How FlowMind works">
        {STEPS.map(({ name, ms }, i) => {
          const n = i + 1
          return (
            <li key={name} className={n < phase ? 'done' : n === phase ? 'active' : ''} style={vars({ '--ms': `${ms}ms` })}>
              <button type="button" aria-current={n === phase ? 'step' : undefined} onClick={() => choose(n)}>
                <span className="rail-n">0{n}</span>
                <span className="rail-name">{name}</span>
              </button>
            </li>
          )
        })}
      </ol>
      <div className="rail-foot">
        <p key={phase}>{current ? <><b>{current.name}.</b> {current.text}</> : <><b>Example.</b> An ecommerce backend, finished.</>}</p>
        <MotionButton />
      </div>
    </div>
  )
}
