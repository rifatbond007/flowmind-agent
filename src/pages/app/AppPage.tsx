import { useEffect, useRef, useState } from 'react'
import type { Diagram } from '../../../shared/diagram.ts'
import { ChatPanel, useChat } from '../../features/chat/index.ts'
import { DiagramPanel, EXAMPLE, openShare, shareIdIn, type Positions } from '../../features/diagram/index.ts'
import { deleteChat, listChats, saveChat, type SavedChat } from '../../features/history/index.ts'
import { Brand } from '../../ui/Brand.tsx'
import { ThemeToggle } from '../../ui/ThemeToggle.tsx'
import { StartScreen } from './StartScreen.tsx'

export function AppPage() {
  const [diagram, setDiagram] = useState<Diagram | null>(null)
  const [positions, setPositions] = useState<Positions>({})
  // A new answer is laid out again from scratch, so boxes moved by hand start over.
  const chat = useChat(diagram, (next) => { setDiagram(next); setPositions({}) })
  const [chatId, setChatId] = useState<string | null>(null)
  const [saved, setSaved] = useState<SavedChat[]>(listChats)
  const [notice, setNotice] = useState<string | null>(null)
  const started = chat.messages.length > 0 || chat.busy || diagram !== null
  // What was last opened or saved, so opening a chat without changing it does not move it to the top.
  const lastSaved = useRef('')

  // Every chat is kept in this browser as it goes, so it can be opened again later.
  useEffect(() => {
    if (!chat.messages.length || chat.busy) return
    const snapshot = JSON.stringify([chat.messages, diagram, positions])
    if (snapshot === lastSaved.current) return
    lastSaved.current = snapshot
    const id = chatId ?? crypto.randomUUID()
    if (!chatId) setChatId(id)
    const first = chat.messages.find((m) => m.role === 'user')?.content ?? 'Untitled chat'
    saveChat({ id, title: diagram?.title ?? first.slice(0, 80), updated: Date.now(), messages: chat.messages, diagram, positions })
  }, [chat.messages, chat.busy, diagram, positions])

  // A short link (/s/ID, which lands here as #s=ID) opens its diagram, ready for changes.
  useEffect(() => {
    const id = shareIdIn(location.hash)
    if (!id) return
    history.replaceState(null, '', location.pathname)
    openShare(id).then(
      (shared) => { setDiagram(shared.diagram); setPositions(shared.positions) },
      (err: unknown) => setNotice(err instanceof Error ? err.message : 'This shared diagram could not be opened.'),
    )
  }, [])

  const reset = () => {
    chat.reset()
    setDiagram(null)
    setPositions({})
    setChatId(null)
    setSaved(listChats())
  }
  const open = (c: SavedChat) => {
    lastSaved.current = JSON.stringify([c.messages, c.diagram, c.positions])
    chat.load(c.messages)
    setDiagram(c.diagram)
    setPositions(c.positions)
    setChatId(c.id)
  }
  const remove = (c: SavedChat) => {
    deleteChat(c.id)
    setSaved(listChats())
  }

  return (
    <div className={'app' + (started ? ' split' : '')}>
      <header className="topbar">
        <h1 className="sr-only">FlowMind diagram app</h1>
        <Brand />
        <div className="topbar-right">
          {started && <button type="button" className="btn" onClick={reset}>New chat</button>}
          <ThemeToggle />
        </div>
      </header>
      {started ? (
        <>
          <ChatPanel chat={chat} hasDiagram={diagram !== null} />
          <main className="canvas">
            {diagram ? <DiagramPanel diagram={diagram} isExample={diagram === EXAMPLE} positions={positions} onPositions={setPositions} /> : (
              <div className="drafting" aria-hidden="true">
                <div className="drafting-board"><i /><i /><i /><i /><i /></div>
                <p>Your diagram is being drawn</p>
              </div>
            )}
          </main>
        </>
      ) : <StartScreen chat={chat} notice={notice} showExample={() => setDiagram(EXAMPLE)} saved={saved} open={open} remove={remove} />}
    </div>
  )
}
