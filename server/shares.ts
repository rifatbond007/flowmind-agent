// Shared diagrams, kept under a short random id so a link can be 6 characters long.
// Production uses Upstash Redis over HTTPS, because the host wipes its own disk on every deploy.
import { randomInt } from 'node:crypto'

export interface ShareStore {
  /** Stores `value` under `id` unless the id is taken. False when it is taken. */
  add(id: string, value: string): Promise<boolean>
  /** The value, or null when there is none. Reading a link keeps it alive for another year. */
  get(id: string): Promise<string | null>
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789' // no 0/O, 1/l/I: easy to read aloud
export const ID_LENGTH = 6
export const isShareId = (id: string) => id.length === ID_LENGTH && [...id].every((c) => ALPHABET.includes(c))
export const newShareId = () => Array.from({ length: ID_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')

const KEEP_SECONDS = 365 * 24 * 60 * 60
const key = (id: string) => `share:${id}`

export function upstashStore(url: string, token: string, fetcher: typeof fetch = fetch): ShareStore {
  async function run(command: (string | number)[]): Promise<unknown> {
    const res = await fetcher(url.replace(/\/+$/, ''), {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(8000),
    })
    const data = (await res.json().catch(() => null)) as { result?: unknown; error?: string } | null
    if (!res.ok || !data || data.error) throw new Error(`Upstash ${res.status}: ${data?.error ?? 'no answer'}`)
    return data.result
  }
  return {
    add: async (id, value) => (await run(['SET', key(id), value, 'NX', 'EX', KEEP_SECONDS])) === 'OK',
    get: async (id) => {
      const result = await run(['GETEX', key(id), 'EX', KEEP_SECONDS])
      return typeof result === 'string' ? result : null
    },
  }
}

/** For local runs without Upstash. Everything is gone when the server stops. */
export function memoryStore(): ShareStore {
  const items = new Map<string, string>()
  return {
    add: async (id, value) => (items.has(id) ? false : (items.set(id, value), true)),
    get: async (id) => items.get(id) ?? null,
  }
}

export function readShareStore(env: Record<string, string | undefined>): { store: ShareStore; lasting: boolean } {
  const url = env.UPSTASH_REDIS_REST_URL?.trim()
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim()
  return url && token ? { store: upstashStore(url, token), lasting: true } : { store: memoryStore(), lasting: false }
}
