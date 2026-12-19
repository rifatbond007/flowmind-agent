import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import type { Answer, ChatMessage, ChatRequest, Diagram } from '../shared/diagram.ts'
import { EXAMPLE } from './example.ts'
import { exportDiagram } from './export.ts'
import { Flow } from './Flow.tsx'

const IDEAS = [
  'I want to build an ecommerce backend',
  'Design a ride sharing app like Uber',
  'A chat app with file sharing and push notifications',
]

async function ask(request: ChatRequest, signal: AbortSignal): Promise<Answer> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data) throw new Error(data?.error ?? 'The server is not answering. Is it running?')
  return data
}

function ThemeToggle() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
  const next = theme === 'dark' ? 'light' : 'dark'
  const change = () => {
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch { /* private mode */ }
    setTheme(next)
  }
  return <button type="button" className="btn" onClick={change} aria-label={`Switch to ${next} mode`}>{next}</button>
}

export function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [view, setView] = useState<{ diagram: Diagram; version: number; example: boolean } | null>(null)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const pending = useRef<AbortController | null>(null)

  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [messages, busy, error])

  const show = (diagram: Diagram, example = false) =>
    setView((v) => ({ diagram, example, version: (v?.version ?? 0) + 1 }))

  async function send(text: string) {
    const content = text.trim()
    if (!content || busy) return
    const before = messages
    const history: ChatMessage[] = [...before, { role: 'user', content }]
    const controller = new AbortController()
    pending.current = controller
    setMessages(history)
    setDraft('')
    setError(null)
    setBusy(true)
    try {
      const request = { messages: history.slice(-20), diagram: view?.diagram ?? null }
      const answer = await ask(request, controller.signal)
      if (controller.signal.aborted) return
      setMessages([...history, { role: 'assistant', content: answer.reply.slice(0, 4000) }])
      if (answer.diagram) show(answer.diagram)
    } catch (err) {
      if (controller.signal.aborted) return
      // Put the text back so nothing typed is lost.
      setMessages(before)
      setDraft(content)
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      if (pending.current === controller) setBusy(false)
    }
  }

  function reset() {
    pending.current?.abort()
    pending.current = null
    setMessages([])
    setView(null)
    setError(null)
    setDraft('')
    setBusy(false)
  }

  async function download(type: 'svg' | 'png') {
    if (!svg.current || !view) return
    try {
      await exportDiagram(svg.current, view.diagram.title, type)
    } catch {
      setError(`Could not export the ${type.toUpperCase()}.`)
    }
  }

  const submit = (e: FormEvent) => { e.preventDefault(); void send(draft) }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(draft) }
  }

  return (
    <div className="app">
      <header className="topbar">
        <span className="wordmark">FlowMind</span>
        <div className="topbar-right">
          {(messages.length > 0 || view || busy) && <button type="button" className="btn" onClick={reset}>New</button>}
          <ThemeToggle />
        </div>
      </header>

      <section className="chat" aria-label="Chat">
        <div className="messages" role="log" aria-live="polite">
          {messages.length === 0 && (
            <div className="intro">
              <h1>Describe a system, <span className="hl">get the diagram</span></h1>
              <p>Say what you want to build. Then ask for changes, like “add a Redis cache”.</p>
              {IDEAS.map((idea) => (
                <button key={idea} type="button" className="idea" disabled={busy} onClick={() => void send(idea)}>{idea}</button>
              ))}
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={'msg ' + m.role}>
              <span className="who">{m.role === 'user' ? 'You' : 'FlowMind'}</span>
              <p>{m.content}</p>
            </div>
          ))}
          {busy && <p className="thinking">Designing your system…</p>}
          {error && <p className="error" role="alert">{error}</p>}
          <div ref={end} />
        </div>
        <form className="composer" onSubmit={submit}>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKey}
            rows={3}
            maxLength={4000}
            placeholder={view ? 'Ask for a change…' : 'I want to build…'}
            aria-label="Your message"
          />
          <button type="submit" className="send" disabled={busy || !draft.trim()}>Send</button>
        </form>
      </section>

      <main className="canvas">
        {view ? (
          <>
            <div className="canvas-head">
              <h2>{view.diagram.title}{view.example && <span className="tag">Example</span>}</h2>
              <div className="actions">
                <button type="button" className="btn" onClick={() => void download('svg')}>SVG</button>
                <button type="button" className="btn" onClick={() => void download('png')}>PNG</button>
              </div>
            </div>
            <Flow key={view.version} diagram={view.diagram} svgRef={svg} />
          </>
        ) : (
          <div className="empty">
            <p>Your diagram will appear here.</p>
            <button type="button" className="btn" onClick={() => show(EXAMPLE, true)}>Show an example</button>
          </div>
        )}
      </main>
    </div>
  )
}
