import { Composer, type useChat } from '../../features/chat/index.ts'
import { RecentChats, type SavedChat } from '../../features/history/index.ts'

/** What a new visitor sees: one question and one box. The page splits once the first answer arrives. */
interface Props { chat: ReturnType<typeof useChat>; notice: string | null; showExample: () => void; saved: SavedChat[]; open: (c: SavedChat) => void; remove: (c: SavedChat) => void }

export function StartScreen({ chat, notice, showExample, saved, open, remove }: Props) {
  return (
    <main className="start">
      <div className="start-inner">
        <h2>What do you want <span className="hl">to build?</span></h2>
        <p className="start-sub">Describe it in plain words. You get an architecture diagram, and you can keep asking for changes.</p>
        <Composer chat={chat} placeholder="Describe what you want to build" large />
        {(chat.error ?? notice) && <p className="error" role="alert">{chat.error ?? notice}</p>}
        <p className="start-foot">Not sure yet? <button type="button" className="link" onClick={showExample}>See an example diagram</button></p>
        <RecentChats chats={saved} open={open} remove={remove} />
      </div>
    </main>
  )
}
