// Keeps one visitor, or a busy day, from using up the AI credit.
import { isIPv6 } from 'node:net'

const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE

export interface Limits { visitorPerMinute: number; perMinute: number; perDay: number }
export const DEFAULT_LIMITS: Limits = { visitorPerMinute: 8, perMinute: 20, perDay: 500 }

/** Returns a function that counts one request, or explains why it is refused. */
export function createLimiter(limits: Limits, now: () => number = Date.now) {
  let recent: { at: number; visitor: string }[] = []
  let day = { start: now(), count: 0 }

  return (visitor: string): string | null => {
    const t = now()
    recent = recent.filter((r) => t - r.at < MINUTE)
    if (t - day.start >= DAY) day = { start: t, count: 0 }

    if (recent.filter((r) => r.visitor === visitor).length >= limits.visitorPerMinute) return 'You are sending messages very quickly. Wait a minute and try again.'
    if (recent.length >= limits.perMinute) return 'FlowMind is busy right now. Try again in a minute.'
    if (day.count >= limits.perDay) return 'FlowMind has reached its limit for today. Try again tomorrow.'
    recent.push({ at: t, visitor })
    day.count++
    return null
  }
}

/**
 * Who is asking. Without a proxy that is the connection's address. Behind `hops` trusted proxies it is the
 * entry that the outermost one added, counted from the right, because visitors can forge everything to its left.
 */
export function visitorId(socketAddress: string, forwardedFor: string | undefined, hops: number): string {
  const chain = forwardedFor?.split(',').map((s) => s.trim()) ?? []
  const address = (hops > 0 && chain[chain.length - hops]) || socketAddress
  // One home or phone usually owns a whole IPv6 /64.
  if (!isIPv6(address) || address.startsWith('::ffff:')) return address
  const [head = '', tail] = address.split('::')
  const left = head ? head.split(':') : []
  const right = tail ? tail.split(':') : []
  const full = tail === undefined ? left : [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right]
  return full.slice(0, 4).join(':')
}
