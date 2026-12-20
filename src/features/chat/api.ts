import type { Answer, ChatRequest } from '../../../shared/diagram.ts'

/** Empty when one server runs the pages and the API. GitHub Pages cannot run the API, so there it is another address. */
const API = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export async function ask(request: ChatRequest, signal: AbortSignal): Promise<Answer> {
  const res = await fetch(`${API}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data) throw new Error(data?.error ?? 'The server is not answering. Try again in a moment.')
  return data
}
