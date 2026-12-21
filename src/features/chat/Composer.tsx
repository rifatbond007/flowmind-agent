import type { FormEvent, KeyboardEvent } from 'react'
import type { useChat } from './useChat.ts'

/** The message box. Enter sends, Shift+Enter starts a new line. */
export function Composer({ chat, placeholder, large = false }: { chat: ReturnType<typeof useChat>; placeholder: string; large?: boolean }) {
  const { draft, setDraft, busy, input, send } = chat
  const submit = (e: FormEvent) => { e.preventDefault(); void send(draft) }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(draft) }
  }
  return (
    <form className={'composer' + (large ? ' large' : '')} onSubmit={submit}>
      <textarea
        ref={input}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKey}
        rows={large ? 4 : 2}
        maxLength={4000}
        placeholder={placeholder}
        aria-label="Your message"
        autoFocus={large}
      />
      <div className="composer-bar">
        <span className="composer-hint" aria-hidden="true">Enter to send · Shift+Enter for a new line</span>
        <button type="submit" className="send" disabled={busy || !draft.trim()}>
          Send
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
        </button>
      </div>
    </form>
  )
}
