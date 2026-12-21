import { useEffect, useRef } from 'react'
import { Logo } from '../../ui/Brand.tsx'
import { Composer } from './Composer.tsx'
import type { useChat } from './useChat.ts'

/** The conversation beside the diagram, with the message box at the bottom. */
export function ChatPanel({ chat, hasDiagram }: { chat: ReturnType<typeof useChat>; hasDiagram: boolean }) {
  const { messages, busy, error, input } = chat
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [messages, busy, error])
  // This panel replaces the start screen, whose message box had the focus.
  useEffect(() => { if (document.activeElement === document.body) input.current?.focus({ preventScroll: true }) }, [input])

  return (
    <section className="chat" aria-label="Chat">
      <div className="messages" role="log" aria-live="polite">
        {!messages.length && !busy && hasDiagram && <p className="chat-empty">Ask for a change to keep working on this diagram, or drag its boxes to tidy it up.</p>}
        {messages.map((m, i) => m.role === 'user'
          ? <div key={i} className="msg user"><span className="sr-only">You:</span><p>{m.content}</p></div>
          : (
            <div key={i} className="msg assistant">
              <span className="avatar" aria-hidden="true"><Logo /></span>
              <div><span className="who">FlowMind</span><p>{m.content}</p></div>
            </div>
          ))}
        {busy && (
          <div className="msg assistant">
            <span className="avatar" aria-hidden="true"><Logo /></span>
            <div><span className="who">FlowMind</span><p className="thinking">{hasDiagram ? 'Updating the diagram' : 'Drawing your diagram'}<i /><i /><i /></p></div>
          </div>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <div ref={end} />
      </div>
      <Composer chat={chat} placeholder={hasDiagram ? 'Ask for a change, like “add a Redis cache”' : 'Describe what you want to build'} />
    </section>
  )
}
