import { on, vars } from '../../../ui/index.tsx'
import { useSteps } from '../../../ui/motion.ts'
import { Window } from './Window.tsx'

const DURATIONS = [700, 600, 600, 600, 2200, 1800, 6500] // empty, four arrows read, sent back, fixed, arranged
const ARROWS = [['Web store', 'API gateway'], ['API gateway', 'Orders'], ['Orders', 'Orders DB'], ['Orders', 'Invoices']] as const
const COLUMNS = [['Clients', 'client'], ['Gateway', 'gateway'], ['Services', 'service'], ['Data', 'database']] as const

/** The arrows of an answer are read one by one; the bad one goes back to the AI and comes back fixed. */
export function CheckWindow() {
  const { ref, step } = useSteps(DURATIONS)
  const fixed = step >= 6
  return (
    <Window title="Checking the answer" ref={ref}>
      <div className="arrows">
        <p className="arrow-row head"><span>From</span><span>To</span><span>Result</span></p>
        {ARROWS.map(([from, to], i) => {
          const bad = i === 3 && !fixed
          return (
            <p key={to} className={'arrow-row' + on(step > i) + on(bad, 'bad') + on(i === 3 && fixed, 'fixed')}>
              <span>{from}</span><span>{i === 3 && fixed ? 'Invoice worker' : to}</span>
              <span className={'result' + on(bad, 'bad')}>{bad ? 'no such box' : i === 3 ? 'fixed' : 'found'}</span>
            </p>
          )
        })}
      </div>
      <div className={'sent' + on(step >= 5)}>
        <b>{fixed ? 'Second answer' : 'Sent back to the AI'}</b>
        <p>{fixed ? 'Every arrow points at a real box.' : 'Arrow from “Orders” to “Invoices”: there is no box with that name.'}</p>
      </div>
      <div className={'arranged' + on(fixed)}>
        <b>Arranged in columns</b>
        <div>{COLUMNS.map(([name, kind], i) => <span key={name} className={kind} style={vars({ '--i': i })}>{name}</span>)}</div>
      </div>
    </Window>
  )
}
