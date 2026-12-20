import { useEffect, useRef, type FormEvent, type KeyboardEvent } from 'react'
import { IDEAS } from './ideas.ts'
import type { useChat } from './useChat.ts'

export function ChatPanel({ chat, hasDiagram }: { chat: ReturnType<typeof useChat>; hasDiagram: boolean }) {
  const { messages, draft, setDraft, busy, error, input, send } = chat
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (messages.length > 0 || error) end.current?.scrollIntoView({ block: 'nearest' })
  }, [messages, busy, error])

  const submit = (e: FormEvent) => { e.preventDefault(); void send(draft) }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(draft) }
  }

  return (
    <section className="chat" aria-label="Chat">
      <div className="messages" role="log" aria-live="polite">
        {messages.length === 0 && (
          <div className="intro">
            <h2>Describe a system, <span className="hl">get the diagram</span></h2>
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
          ref={input}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKey}
          rows={3}
          maxLength={4000}
          placeholder={hasDiagram ? 'Ask for a change…' : 'I want to build…'}
          aria-label="Your message"
        />
        <button type="submit" className="send" disabled={busy || !draft.trim()}>Send</button>
      </form>
    </section>
  )
}
