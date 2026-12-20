import { Flow } from '../../../../../features/diagram/index.ts'
import { on } from '../../../ui/index.tsx'
import { useSteps } from '../../../ui/motion.ts'
import { CONVERSATION } from '../conversation.ts'
import { Window } from './Window.tsx'

const DURATIONS = [2600, 3400, 3600, 5000] // three turns, then saved

/** Three messages in a row. Boxes that stay glide to their new place. */
export function ChangeWindow() {
  const { ref, step } = useSteps(DURATIONS)
  const turn = Math.min(step, CONVERSATION.length - 1)
  const { diagram, newest } = CONVERSATION[turn]!
  return (
    <Window title="Ecommerce backend" ref={ref}>
      <ol className="turns">
        {CONVERSATION.map(({ ask }, i) => <li key={ask} className={i < turn ? 'done' : i === turn ? 'now' : ''}>{ask}</li>)}
      </ol>
      <div className="window-flow"><Flow diagram={diagram} interactive={false} reveal={newest ?? 'gateway'} /></div>
      <p className="saves"><b>Save as</b>{['SVG', 'PNG'].map((type) => <span key={type} className={on(step === 3)}>{type}</span>)}</p>
    </Window>
  )
}
