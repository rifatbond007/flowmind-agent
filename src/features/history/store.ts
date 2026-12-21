// Chats are kept in this browser only (localStorage). Nothing is sent to or stored on the FlowMind server.
import type { ChatMessage, Diagram } from '../../../shared/diagram.ts'
import { readDiagram, readPositions } from '../diagram/share.ts'
import type { Positions } from '../diagram/layout.ts'

export interface SavedChat { id: string; title: string; updated: number; messages: ChatMessage[]; diagram: Diagram | null; positions: Positions }

const KEY = 'flowmind.chats.v1'
const MAX = 30

function read(): SavedChat[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    if (!Array.isArray(list)) return []
    return list.flatMap((c): SavedChat[] => {
      if (!c || typeof c.id !== 'string' || typeof c.title !== 'string' || typeof c.updated !== 'number' || !Array.isArray(c.messages)) return []
      const messages = c.messages.filter((m: ChatMessage) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string')
      const diagram = c.diagram ? readDiagram(c.diagram) : null
      return [{ id: c.id, title: c.title, updated: c.updated, messages, diagram, positions: diagram ? readPositions(c.positions, diagram) : {} }]
    })
  } catch {
    return [] // blocked storage or damaged data: start empty rather than break the page
  }
}

function write(list: SavedChat[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // Storage is full or turned off. Keep the oldest out and try once more, then give up quietly.
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, Math.ceil(list.length / 2)))) } catch { /* not saved */ }
  }
}

export const listChats = () => read().sort((a, b) => b.updated - a.updated)

export function saveChat(chat: SavedChat) {
  write([chat, ...read().filter((c) => c.id !== chat.id)].sort((a, b) => b.updated - a.updated).slice(0, MAX))
}

export const deleteChat = (id: string) => write(read().filter((c) => c.id !== id))
