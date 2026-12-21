import { useEffect, useRef, useState } from 'react'
import type { ChatMessage, Diagram } from '../../../shared/diagram.ts'
import { ask } from './api.ts'

/** The conversation: what was said, what is being typed, and the request in flight. */
export function useChat(diagram: Diagram | null, onDiagram: (diagram: Diagram) => void) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pending = useRef<AbortController | null>(null)
  const input = useRef<HTMLTextAreaElement>(null)

  async function send(text: string) {
    const content = text.trim()
    if (!content || pending.current) return
    const before = messages
    const history: ChatMessage[] = [...before, { role: 'user', content }]
    const controller = new AbortController()
    pending.current = controller
    setMessages(history)
    setDraft('')
    setError(null)
    setBusy(true)
    try {
      const answer = await ask({ messages: history.slice(-20), diagram }, controller.signal)
      if (controller.signal.aborted) return
      setMessages([...history, { role: 'assistant', content: answer.reply.slice(0, 4000) }])
      if (answer.diagram) onDiagram(answer.diagram)
    } catch (err) {
      if (controller.signal.aborted) return
      // Put the text back so nothing typed is lost.
      setMessages(before)
      setDraft((typed) => (typed.trim() ? `${content}\n${typed}` : content))
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      if (pending.current === controller) {
        pending.current = null
        setBusy(false)
      }
    }
  }

  /** Continues a saved conversation. */
  function load(saved: ChatMessage[]) {
    reset()
    setMessages(saved)
  }

  function reset() {
    pending.current?.abort()
    pending.current = null
    setMessages([])
    setDraft('')
    setError(null)
    setBusy(false)
    input.current?.focus()
  }

  // The landing page hands over its prompt as /app/#q=... The address is cleaned so a refresh does not send it again.
  useEffect(() => {
    const prompt = new URLSearchParams(location.hash.slice(1)).get('q')?.slice(0, 4000)
    if (!prompt) return
    history.replaceState(null, '', location.pathname)
    // Only our own pages may start a request; a link from elsewhere just fills in the text.
    if (document.referrer.startsWith(location.origin + '/')) void send(prompt)
    else setDraft(prompt)
  }, [])

  return { messages, draft, setDraft, busy, error, input, send, reset, load }
}
