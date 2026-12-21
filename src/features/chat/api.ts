import type { Answer, ChatRequest } from '../../../shared/diagram.ts'

import { apiUrl } from '../../api.ts'

export async function ask(request: ChatRequest, signal: AbortSignal): Promise<Answer> {
  const res = await fetch(apiUrl('/api/chat'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data) throw new Error(data?.error ?? 'The server is not answering. Try again in a moment.')
  return data
}
