// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useChat } from '../src/features/chat/index.ts'
import { EXAMPLE, Flow } from '../src/features/diagram/index.ts'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

describe('Flow', () => {
  it('stops dimming when the box under the mouse is removed', () => {
    const without = { ...EXAMPLE, nodes: EXAMPLE.nodes.filter((n) => n.id !== 'stripe'), edges: EXAMPLE.edges.filter((e) => e.to !== 'stripe') }
    const { container, rerender, getByRole } = render(<Flow diagram={EXAMPLE} />)
    fireEvent.mouseEnter(getByRole('img', { name: /^Stripe/ }))
    expect(container.querySelector('.focus')).not.toBeNull()
    rerender(<Flow diagram={without} />)
    expect(container.querySelector('.focus')).toBeNull()
  })
  it('tells screen readers what a box connects to', () => {
    const { getByRole } = render(<Flow diagram={EXAMPLE} />)
    expect(getByRole('img', { name: /^Order service/ }).getAttribute('aria-label')).toMatch(/calls Orders DB, Payment service \(charge\)\. sends events to Event bus/)
  })
})

describe('useChat', () => {
  it('keeps both texts when a request fails while typing', async () => {
    let fail = () => {}
    vi.stubGlobal('fetch', () => new Promise((_, no) => { fail = () => no(new Error('offline')) }))
    const { result } = renderHook(() => useChat(null, () => {}))
    act(() => { void result.current.send('first') })
    act(() => result.current.setDraft('second'))
    await act(async () => fail())
    await waitFor(() => expect(result.current.error).toBe('offline'))
    expect(result.current.draft).toBe('first\nsecond')
  })
  it('only fills in a prompt that comes from another site', () => {
    const fetcher = vi.fn()
    vi.stubGlobal('fetch', fetcher)
    location.hash = '#q=hello'
    const { result } = renderHook(() => useChat(null, () => {}))
    expect(result.current.draft).toBe('hello')
    expect(fetcher).not.toHaveBeenCalled()
  })
})
