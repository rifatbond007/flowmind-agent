// One small client for both providers: Grok (xAI) and Groq share the same chat/completions format.
const PROVIDERS = {
  grok: { name: 'Grok', url: 'https://api.x.ai/v1/chat/completions', model: 'grok-4.7' },
  groq: { name: 'Groq', url: 'https://api.groq.com/openai/v1/chat/completions', model: 'openai/gpt-oss-120b' },
} as const

export interface AiConfig {
  name: string
  url: string
  model: string
  key: string
}

export interface AiMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

/** An error whose message is safe and useful to show to the person using the site. */
export class AiError extends Error {
  readonly status: 429 | 502 | 503 | 504
  constructor(message: string, status: 429 | 502 | 503 | 504 = 502) {
    super(message)
    this.status = status
  }
}

export function readConfig(env: Record<string, string | undefined>): AiConfig | null {
  const key = env.AI_API_KEY?.trim()
  if (!key) return null
  const id = env.AI_PROVIDER?.trim().toLowerCase() || (key.startsWith('gsk_') ? 'groq' : 'grok')
  if (id !== 'grok' && id !== 'groq') throw new Error(`AI_PROVIDER must be "grok" or "groq", not "${id}"`)
  const p = PROVIDERS[id]
  return { name: p.name, url: p.url, key, model: env.AI_MODEL?.trim() || p.model }
}

/** `signal` stops the call when the visitor leaves, so it costs nothing more. */
export interface CallOptions { fetcher?: typeof fetch; signal?: AbortSignal }

/** Returns the raw JSON text, or null when the provider could not produce text that fits the schema. */
export async function complete(
  config: AiConfig,
  messages: AiMessage[],
  schema: object,
  { fetcher = fetch, signal }: CallOptions = {},
): Promise<string | null> {
  let res: Response
  let body: string
  try {
    res = await fetcher(config.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${config.key}` },
      body: JSON.stringify({
        model: config.model,
        messages,
        response_format: { type: 'json_schema', json_schema: { name: 'diagram_answer', strict: true, schema } },
      }),
      signal: AbortSignal.any([AbortSignal.timeout(90_000), ...(signal ? [signal] : [])]),
    })
    body = await res.text()
  } catch (err) {
    if (signal?.aborted) throw err
    if (err instanceof Error && err.name === 'TimeoutError') {
      throw new AiError(`${config.name} took too long to answer. Please try again.`, 504)
    }
    console.error(`${config.name} request failed:`, err)
    throw new AiError(`Could not reach ${config.name}. Please try again.`)
  }

  if (!res.ok) {
    if (body.includes('json_validate_failed')) return null
    console.error(`${config.name} returned ${res.status}:`, body.slice(0, 500))
    if (res.status === 401 || /api key/i.test(body)) {
      console.error('Check AI_API_KEY in .env.')
      throw new AiError('FlowMind cannot reach its AI right now. Please try again later.')
    }
    if (res.status === 429) throw new AiError(`${config.name} is rate limiting us. Wait a moment and try again.`, 429)
    throw new AiError(`${config.name} returned an error (${res.status}). Please try again.`)
  }
  try {
    const content: unknown = JSON.parse(body)?.choices?.[0]?.message?.content
    return typeof content === 'string' ? content : null
  } catch {
    return null
  }
}
