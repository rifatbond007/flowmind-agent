// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest'
import { EXAMPLE } from '../shared/example.ts'
import { arrange, layout } from '../src/features/diagram/layout.ts'
import { readDiagram, shareIdIn } from '../src/features/diagram/share.ts'
import { deleteChat, listChats, saveChat } from '../src/features/history/store.ts'

afterEach(() => localStorage.clear())

describe('moving boxes', () => {
  it('moves one box, redraws only its arrows and grows the picture', () => {
    const base = layout(EXAMPLE)
    const moved = arrange(base, { stripe: { x: -300, y: 900 } })
    expect(moved.nodes.find((n) => n.id === 'stripe')).toMatchObject({ x: -300, y: 900 })
    expect(moved.x).toBeLessThan(0)
    expect(moved.height).toBeGreaterThan(base.height)
    const changed = moved.edges.filter((e, i) => e.d !== base.edges[i]!.d)
    expect(changed.map((e) => `${e.from}>${e.to}`)).toEqual(['payments>stripe'])
  })
  it('ignores positions of boxes that are gone', () => {
    const base = layout(EXAMPLE)
    expect(arrange(base, { ghost: { x: 1, y: 1 } })).toBe(base)
  })
})

describe('share links', () => {
  it('reads only real 6-character ids from the link', () => {
    expect(shareIdIn('#s=Ab3x9K')).toBe('Ab3x9K')
    expect(shareIdIn('#s=toolongid')).toBeNull()
    expect(shareIdIn('#s=../../x')).toBeNull()
    expect(shareIdIn('#q=hello')).toBeNull()
  })
  it('refuses diagrams that do not hold together', () => {
    expect(readDiagram(EXAMPLE)).toEqual(EXAMPLE)
    expect(readDiagram({ ...EXAMPLE, nodes: [{ id: 'a', label: 'A', sub: '', kind: 'virus' }] })).toBeNull()
    expect(readDiagram({ ...EXAMPLE, edges: [...EXAMPLE.edges, { from: 'web', to: 'ghost', label: '', async: false }] })).toBeNull()
  })
})

describe('saved chats', () => {
  const chat = (id: string, updated: number) => ({ id, title: id, updated, messages: [{ role: 'user' as const, content: 'hi' }], diagram: EXAMPLE, positions: {} })
  it('keeps chats newest first and deletes them', () => {
    saveChat(chat('old', 1))
    saveChat(chat('new', 2))
    saveChat(chat('old', 3))
    expect(listChats().map((c) => c.id)).toEqual(['old', 'new'])
    deleteChat('old')
    expect(listChats().map((c) => c.id)).toEqual(['new'])
  })
  it('survives damaged storage', () => {
    localStorage.setItem('flowmind.chats.v1', '{oops')
    expect(listChats()).toEqual([])
    localStorage.setItem('flowmind.chats.v1', JSON.stringify([{ id: 1 }, chat('ok', 1)]))
    expect(listChats().map((c) => c.id)).toEqual(['ok'])
  })
})
