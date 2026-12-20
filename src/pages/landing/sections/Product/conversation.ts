import type { Diagram, DiagramEdge, DiagramNode } from '../../../../../shared/diagram.ts'

export interface Turn { ask: string; reply: string; diagram: Diagram; newest?: string }

const call = (from: string, to: string): DiagramEdge => ({ from, to, label: '', async: false })
const event = (from: string, to: string, label = ''): DiagramEdge => ({ from, to, label, async: true })

const shop: { nodes: DiagramNode[]; edges: DiagramEdge[] } = {
  nodes: [
    { id: 'web', label: 'Web store', sub: 'React', kind: 'client' },
    { id: 'mobile', label: 'Mobile app', sub: 'iOS · Android', kind: 'client' },
    { id: 'gateway', label: 'API gateway', sub: 'auth · rate limits', kind: 'gateway' },
    { id: 'catalog', label: 'Catalog service', sub: 'products · search', kind: 'service' },
    { id: 'orders', label: 'Order service', sub: 'cart · checkout', kind: 'service' },
    { id: 'catalogdb', label: 'Catalog DB', sub: 'PostgreSQL', kind: 'database' },
    { id: 'orderdb', label: 'Orders DB', sub: 'PostgreSQL', kind: 'database' },
    { id: 'stripe', label: 'Stripe', sub: 'card payments', kind: 'external' },
  ],
  edges: [
    call('web', 'gateway'), call('mobile', 'gateway'), call('gateway', 'catalog'), call('gateway', 'orders'),
    call('catalog', 'catalogdb'), call('orders', 'orderdb'), call('orders', 'stripe'),
  ],
}

const cache = {
  nodes: [...shop.nodes, { id: 'redis', label: 'Redis cache', sub: 'hot products', kind: 'database' }] satisfies DiagramNode[],
  edges: [...shop.edges, call('catalog', 'redis')],
}

const email = {
  nodes: [
    ...cache.nodes,
    { id: 'events', label: 'Event bus', sub: 'RabbitMQ', kind: 'queue' },
    { id: 'mailer', label: 'Email worker', sub: 'order updates', kind: 'service' },
  ] satisfies DiagramNode[],
  edges: [...cache.edges, event('orders', 'events', 'order placed'), event('events', 'mailer')],
}

/** A written example, not a recording: each turn adds to the diagram before it. */
export const CONVERSATION: Turn[] = [
  {
    ask: 'I want to build an ecommerce backend',
    reply: 'Two services behind one gateway. Stripe takes the payments.',
    diagram: { title: 'Ecommerce backend', ...shop },
  },
  {
    ask: 'Add a Redis cache for products',
    reply: 'The catalog now reads popular products from Redis first.',
    diagram: { title: 'Ecommerce backend with a cache', ...cache },
    newest: 'redis',
  },
  {
    ask: 'Email customers when they order',
    reply: 'Orders publish an event and a worker sends the email, so checkout never waits for it.',
    diagram: { title: 'Ecommerce backend with a cache and order emails', ...email },
    newest: 'events',
  },
]
