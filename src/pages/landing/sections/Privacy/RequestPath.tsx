// One message on its way: chat -> FlowMind server -> limits -> AI provider, and the checked answer back.
import { Logo } from '../../../../ui/Brand.tsx'
import { Dot, Icon, MotionButton, on, percent, type IconName } from '../../ui/index.tsx'
import { useSteps } from '../../ui/motion.ts'

const W = 1200
const H = 330
const DURATIONS = [900, 1500, 1300, 5200] // message, sent, the AI works, answer
const SCENES = [
  { title: 'ecommerce', ask: 'I want to build an ecommerce backend', answer: 'Two services behind one gateway. Stripe takes the payments.', provider: 0 },
  { title: 'ride sharing', ask: 'Design a ride sharing app like Uber', answer: 'A matching service pairs riders with drivers. Trips and payments are separate.', provider: 1 },
  { title: 'chat app', ask: 'A chat app with file sharing', answer: 'Messages go through one service and files through another, so big uploads never slow the chat.', provider: 0 },
]
const PROVIDERS = [['Groq', 101], ['xAI Grok', 181]] as const

const Pill = ({ x, y, w, icon, className = '', children }: { x: number; y: number; w: number; icon: IconName; className?: string; children: string }) => (
  <span className={'route-pill ' + className} style={{ left: percent(x, W), top: percent(y, H), width: percent(w, W) }}><Icon name={icon} />{children}</span>
)

const Tick = ({ x, y, label, side = false }: { x: number; y: number; label: string; side?: boolean }) => (
  <g className="tick">
    <rect x={x - 7} y={y - 7} width="14" height="14" />
    <path d={`M${x - 4} ${y} l3 3 l5 -6`} />
    <text x={side ? x + 15 : x} y={side ? y + 4 : y + 28} textAnchor={side ? 'start' : 'middle'}>{label}</text>
  </g>
)

export function RequestPath() {
  const { ref, step, run, playing } = useSteps(DURATIONS)
  const scene = SCENES[run % SCENES.length]!
  const targetY = PROVIDERS[scene.provider]![1]
  return (
    <div className="route" ref={ref}>
      <div className="route-stage">
        <div className="route-card">
          <p className="route-title"><span>Example · {scene.title}</span><MotionButton /></p>
          <div key={run}>
            <div className="route-message"><span className="who"><Icon name="person" /></span><p><b>You</b>{scene.ask}</p></div>
            {step >= 1 && <div className="route-message"><span className="who flowmind"><Logo /></span><p><b>FlowMind</b>{step >= 3 ? <span key="answer" className="rise">{scene.answer}</span> : <span className="thinking">Thinking…</span>}</p></div>}
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <path d="M380 20H960V181M960 101H1030M960 181H1030" />
          <path className="dashed" d="M742 36V122" />
          <path d="M960 181V300H190V246" />
          {step >= 3 && <path key={run} className="back" pathLength="1" d={`M960 ${targetY}V300H190V246`} />}
          <path className={'tip' + on(step >= 3)} d="M184 254L190 245L196 254" />
          {playing && step === 1 && <Dot key={run} path={`M380 20H960V${targetY}H1030`} seconds={1.5} />}
          <Tick x={633} y={20} label="size checked" />
          <Tick x={850} y={20} label="within limits" />
          <Tick x={960} y={20} label="key added" side />
          <Tick x={575} y={300} label="answer checked" />
        </svg>
        <Pill x={440} y={20} w={150} icon="server">Server</Pill>
        <Pill x={677} y={20} w={130} icon="gauge">Limits</Pill>
        <Pill x={677} y={138} w={130} icon="key" className={'key' + on(playing && step === 1, 'pulse')}>API key</Pill>
        {PROVIDERS.map(([name, y], i) => <Pill key={name} x={1030} y={y} w={165} icon="cpu" className={'ai' + on(step >= 2 && scene.provider === i)}>{name}</Pill>)}
      </div>
    </div>
  )
}
