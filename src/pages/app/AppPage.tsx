import { useState } from 'react'
import type { Diagram } from '../../../shared/diagram.ts'
import { ChatPanel, useChat } from '../../features/chat/index.ts'
import { DiagramPanel, EXAMPLE } from '../../features/diagram/index.ts'
import { Brand } from '../../ui/Brand.tsx'
import { ThemeToggle } from '../../ui/ThemeToggle.tsx'

export function AppPage() {
  const [diagram, setDiagram] = useState<Diagram | null>(null)
  const chat = useChat(diagram, setDiagram)

  const reset = () => {
    chat.reset()
    setDiagram(null)
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1 className="sr-only">FlowMind diagram app</h1>
        <Brand />
        <div className="topbar-right">
          {(chat.messages.length > 0 || diagram) && <button type="button" className="btn" onClick={reset}>New</button>}
          <ThemeToggle />
        </div>
      </header>
      <ChatPanel chat={chat} hasDiagram={diagram !== null} />
      <main className="canvas">
        {diagram ? <DiagramPanel diagram={diagram} isExample={diagram === EXAMPLE} /> : (
          <div className="empty">
            <p>Your diagram will appear here.</p>
            <button type="button" className="btn" onClick={() => setDiagram(EXAMPLE)}>Show an example</button>
          </div>
        )}
      </main>
    </div>
  )
}
