// Words in, diagram out: four phrases stream in, the three stages light up, one small diagram comes out.
// Loops over three written examples.
import type { Kind } from '../../../../../shared/diagram.ts'
import { Dot, Icon, MotionButton, on, percent, vars, type IconName } from '../../ui/index.tsx'
import { useSteps } from '../../ui/motion.ts'

const W = 1200
const H = 300
const MID = H / 2
const WORD_Y = [45, 115, 185, 255]
const WORD_W = 214
const STAGES: [IconName, string, number][] = [['boxes', 'Choose', 340], ['check', 'Check', 525], ['columns', 'Arrange', 710]]
const STAGE_W = 130
const OUT_X = 890
const DURATIONS = [1800, 800, 800, 800, 4200] // words, choose, check, arrange, the diagram

interface Scene { title: string; words: string[]; boxes: [string, Kind][] }
const SCENES: Scene[] = [
  { title: 'Ecommerce backend', words: ['ecommerce backend', 'product search', 'card payments', 'order emails'],
    boxes: [['Web store', 'client'], ['Catalog', 'service'], ['Orders', 'service'], ['Search', 'database'], ['Stripe', 'external'], ['Emails', 'queue']] },
  { title: 'Ride sharing app', words: ['ride sharing app', 'live driver map', 'trip payments', 'push alerts'],
    boxes: [['Rider app', 'client'], ['Matching', 'service'], ['Trips', 'service'], ['Locations', 'database'], ['Stripe', 'external'], ['Alerts', 'queue']] },
  { title: 'Chat app', words: ['chat app', 'message history', 'file sharing', 'push alerts'],
    boxes: [['Phone app', 'client'], ['Messages', 'service'], ['Files', 'service'], ['History', 'database'], ['Storage', 'database'], ['Push', 'queue']] },
]

// Every scene has the same shape: one client, two services, three things behind them.
const BOX = { w: 78, h: 26 }
const SPOTS = [[0, 52], [98, 28], [98, 76], [196, 4], [196, 52], [196, 100]] as const
const LINKS = [[0, 1], [0, 2], [1, 3], [2, 4], [2, 5]] as const

function Mini({ boxes }: { boxes: Scene['boxes'] }) {
  return (
    <svg className="mini" viewBox="-1 0 276 132" aria-hidden="true">
      {LINKS.map(([a, b]) => {
        const [x1, y1] = SPOTS[a]
        const [x2, y2] = SPOTS[b]
        return <path key={`${a}${b}`} pathLength="1" d={`M${x1 + BOX.w} ${y1 + 13} h10 V${y2 + 13} H${x2}`} />
      })}
      {boxes.map(([label, kind], i) => (
        <g key={label} className={kind} style={vars({ '--i': i })}>
          <rect x={SPOTS[i]![0]} y={SPOTS[i]![1]} width={BOX.w} height={BOX.h} />
          <text x={SPOTS[i]![0] + BOX.w / 2} y={SPOTS[i]![1] + 17} textAnchor="middle">{label}</text>
        </g>
      ))}
    </svg>
  )
}

export function WordsFlow() {
  const { ref, step, run, playing } = useSteps(DURATIONS)
  const scene = SCENES[run % SCENES.length]!
  const wordPath = (y: number) => `M${WORD_W} ${y} C280 ${y} 275 ${MID} 340 ${MID}`
  const centre = (k: number) => STAGES[k]![2] + STAGE_W / 2
  const hops = [[centre(0), centre(1)], [centre(1), centre(2)], [centre(2), OUT_X]] as const

  return (
    <div className="words">
      <div className="words-stage" ref={ref} role="img" aria-label="Example: plain words are chosen, checked and arranged into one small diagram">
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          {WORD_Y.map((y) => <path key={y} className="line" d={wordPath(y)} />)}
          <path className="line" d={`M340 ${MID} H${OUT_X}`} />
          {hops.map(([a, b], k) => step >= k + 2 && <path key={`${run}-${k}`} className="line hot" pathLength="1" d={`M${a} ${MID} H${b}`} />)}
          {playing && WORD_Y.flatMap((y, k) => [0, 1, 2].map((n) => <Dot key={`${y}-${n}`} loop path={wordPath(y)} seconds={2.4} delay={k * 0.35 + n * 0.8} />))}
          {playing && step >= 2 && <Dot key={`${run}-${step}`} big path={`M${hops[Math.min(step, 4) - 2]![0]} ${MID} H${hops[Math.min(step, 4) - 2]![1]}`} seconds={0.7} />}
        </svg>
        {scene.words.map((word, k) => (
          <span key={k} className="tile" style={{ left: 0, top: percent(WORD_Y[k]!, H), width: percent(WORD_W, W) }}><Icon name="chat" /><span key={word} className="swap">{word}</span></span>
        ))}
        {STAGES.map(([icon, label, x], k) => (
          <span key={label} className={'tile stage' + on(step > k)} style={{ left: percent(x, W), top: '50%', width: percent(STAGE_W, W) }}><Icon name={icon} />{label}</span>
        ))}
        <div className={'words-out' + on(step === 4)} style={{ left: percent(OUT_X, W), width: percent(W - OUT_X, W) }}>
          <p>{scene.title}</p>
          <Mini key={`${run}-${step === 4}`} boxes={scene.boxes} />
        </div>
      </div>
      <div className="words-caps"><span>Plain words in</span><span>Chosen, checked, arranged</span><span>One diagram out <MotionButton /></span></div>
    </div>
  )
}
