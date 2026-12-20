import { Flow } from '../../../../../features/diagram/index.ts'
import { on, vars } from '../../../ui/index.tsx'
import { useSteps } from '../../../ui/motion.ts'
import { CONVERSATION } from '../conversation.ts'
import { Window } from './Window.tsx'

const DURATIONS = [600, 2300, 1700, 8000] // empty, typing, thinking, drawn
const { ask, reply, diagram } = CONVERSATION[0]!

/** A sentence is typed, FlowMind thinks, the diagram draws itself. */
export function DrawWindow() {
  const { ref, step, run } = useSteps(DURATIONS)
  return (
    <Window title="New diagram" ref={ref}>
      <div className="talk">
        <p><b>You</b><span className={'typed' + on(step >= 1)} key={run}>{ask.split(' ').map((word, i) => <span key={i} style={vars({ '--i': i })}>{word} </span>)}</span></p>
        <p><b>FlowMind</b>{step >= 3 ? <span className="rise">{reply}</span> : step === 2 && <span className="thinking">Choosing the parts…</span>}</p>
      </div>
      <div className="window-flow">{step >= 3 && <Flow key={run} diagram={diagram} interactive={false} reveal="gateway" />}</div>
    </Window>
  )
}
