import type { SavedChat } from './store.ts'

const when = (t: number) => {
  const minutes = Math.round((Date.now() - t) / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)} h ago`
  return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

/** The chats saved in this browser, newest first. */
export function RecentChats({ chats, open, remove }: { chats: SavedChat[]; open: (chat: SavedChat) => void; remove: (chat: SavedChat) => void }) {
  if (!chats.length) return null
  return (
    <section className="recent" aria-labelledby="recent-title">
      <div className="recent-head">
        <h3 id="recent-title">Recent chats</h3>
        <span>Saved in this browser only</span>
      </div>
      <ul>
        {chats.map((chat) => (
          <li key={chat.id}>
            <button type="button" className="recent-open" onClick={() => open(chat)}>
              <span className="recent-title">{chat.title}</span>
              <span className="recent-when">{when(chat.updated)}</span>
            </button>
            <button type="button" className="recent-delete" aria-label={`Delete ${chat.title}`} title="Delete" onClick={() => remove(chat)}>
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
