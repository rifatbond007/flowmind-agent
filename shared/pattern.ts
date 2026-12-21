// The shape every FlowMind diagram follows, the same as the example: clients -> gateway -> services -> their data,
// events through a queue, and outside systems behind a service. Breaking it usually means the AI got the system wrong.
import type { Diagram, DiagramNode, Kind } from './diagram.ts'

const named = (n: DiagramNode) => `"${n.label}" (${n.kind})`

/** Problems with the shape of a diagram. Each one tells the AI what to change. */
export function findPatternProblems(d: Diagram): string[] {
  const problems: string[] = []
  const byId = new Map(d.nodes.map((n) => [n.id, n]))
  const kindOf = (id: string): Kind | undefined => byId.get(id)?.kind
  const of = (kind: Kind) => d.nodes.filter((n) => n.kind === kind)
  const into = (id: string) => d.edges.filter((e) => e.to === id)
  const outOf = (id: string) => d.edges.filter((e) => e.from === id)

  // A worker is a service that only queues reach.
  const isWorker = (id: string) => into(id).length > 0 && into(id).every((e) => kindOf(e.from) === 'queue')

  const clients = of('client')
  const gateways = of('gateway')
  if (clients.length === 0) problems.push('Add at least one client (web app, mobile app or admin) where requests start.')
  if (of('service').length >= 2 && clients.length > 0 && gateways.length === 0) {
    problems.push('Clients reach several services, so put an API gateway between the clients and the services.')
  }

  for (const n of clients) {
    if (into(n.id).length) problems.push(`${named(n)} has arrows coming in. Clients only start requests, so arrows leave them.`)
    for (const e of outOf(n.id)) {
      const to = byId.get(e.to)
      if (to && gateways.length && to.kind !== 'gateway') problems.push(`${named(n)} calls ${named(to)} directly. Clients go through the gateway.`)
    }
  }
  for (const n of gateways) {
    for (const e of into(n.id)) {
      const from = byId.get(e.from)
      if (from && from.kind !== 'client' && from.kind !== 'gateway') problems.push(`${named(from)} points to the gateway ${named(n)}. Only clients call a gateway; draw the arrow from the client.`)
    }
    // A CDN serving files straight from storage is normal; any other gateway only routes.
    const cdn = /\bcdn\b|edge/i.test(`${n.label} ${n.sub}`)
    for (const e of outOf(n.id)) {
      const to = byId.get(e.to)
      if (!to || to.kind === 'service' || to.kind === 'gateway' || (cdn && to.kind === 'database')) continue
      problems.push(`The gateway ${named(n)} calls ${named(to)}. A gateway only routes to services.`)
    }
  }
  for (const n of of('database')) {
    if (outOf(n.id).length) problems.push(`${named(n)} has arrows going out. Data stores never call anything; the service that uses one points to it.`)
    for (const e of into(n.id)) {
      const from = byId.get(e.from)
      const cdn = from?.kind === 'gateway' && /\bcdn\b|edge/i.test(`${from.label} ${from.sub}`)
      if (from && from.kind !== 'service' && !cdn) problems.push(`${named(from)} reads ${named(n)} directly. Only services use data stores.`)
    }
    // Each store has one owner. A background worker may use the store of the service it works for.
    const owners = into(n.id).filter((e) => kindOf(e.from) === 'service' && !isWorker(e.from)).map((e) => byId.get(e.from)!)
    if (owners.length >= 2) problems.push(`${named(n)} is used by ${owners.map((o) => `"${o.label}"`).join(' and ')}. Each service owns its own data store; another service asks the owner instead.`)
  }
  for (const n of of('queue')) {
    const producers = into(n.id), consumers = outOf(n.id)
    if (!producers.length) problems.push(`Nothing publishes to ${named(n)}. A service sends events to it.`)
    if (!consumers.length) problems.push(`Nothing reads from ${named(n)}. Point it at the services that handle its events.`)
    for (const e of [...producers, ...consumers]) {
      const other = byId.get(e.from === n.id ? e.to : e.from)
      if (other && other.kind !== 'service') problems.push(`${named(n)} is linked to ${named(other)}. Queues sit between services only.`)
    }
  }
  for (const n of of('external')) {
    if (/\b(s3|blob|bucket|object storage|file storage|cloud storage)\b/i.test(`${n.label} ${n.sub}`)) {
      problems.push(`${named(n)} stores files, so make it a database (data store) owned by the service that uses it.`)
    }
    for (const e of [...into(n.id), ...outOf(n.id)]) {
      const other = byId.get(e.from === n.id ? e.to : e.from)
      if (other && other.kind !== 'service') problems.push(`${named(n)} is linked to ${named(other)}. Outside systems are used through one of your services.`)
    }
  }

  // Everything you run must be reachable from a client, or nobody can use it.
  const reached = new Set(clients.map((n) => n.id))
  for (let grew = true; grew;) {
    grew = false
    for (const e of d.edges) if (reached.has(e.from) && !reached.has(e.to)) { reached.add(e.to); grew = true }
  }
  for (const n of d.nodes) {
    if (!reached.has(n.id) && kindOf(n.id) !== 'external' && n.kind !== 'client') {
      problems.push(`${named(n)} cannot be reached from any client. Connect it the way requests or events really reach it.`)
    }
  }
  return [...new Set(problems)]
}
