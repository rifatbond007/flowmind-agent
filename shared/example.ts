import type { Diagram } from './diagram.ts'

/** The model diagram. The page shows it as the example, and the AI is told to follow its pattern. */

export const EXAMPLE: Diagram = {
  title: 'E-commerce backend',
  nodes: [
    { id: 'web', label: 'Web store', sub: 'React', kind: 'client' },
    { id: 'mobile', label: 'Mobile app', sub: 'iOS · Android', kind: 'client' },
    { id: 'gateway', label: 'API gateway', sub: 'auth · rate limits', kind: 'gateway' },
    { id: 'users', label: 'User service', sub: 'accounts · login', kind: 'service' },
    { id: 'catalog', label: 'Catalog service', sub: 'products · search', kind: 'service' },
    { id: 'orders', label: 'Order service', sub: 'cart · checkout', kind: 'service' },
    { id: 'payments', label: 'Payment service', sub: 'charges · refunds', kind: 'service' },
    { id: 'userdb', label: 'Users DB', sub: 'PostgreSQL', kind: 'database' },
    { id: 'catalogdb', label: 'Catalog DB', sub: 'PostgreSQL', kind: 'database' },
    { id: 'orderdb', label: 'Orders DB', sub: 'PostgreSQL', kind: 'database' },
    { id: 'stripe', label: 'Stripe', sub: 'card payments', kind: 'external' },
    { id: 'events', label: 'Event bus', sub: 'RabbitMQ', kind: 'queue' },
    { id: 'notify', label: 'Notifications', sub: 'email · SMS', kind: 'service' },
    { id: 'stock', label: 'Inventory', sub: 'stock levels', kind: 'service' },
  ],
  edges: [
    { from: 'web', to: 'gateway', label: 'HTTPS', async: false },
    { from: 'mobile', to: 'gateway', label: 'HTTPS', async: false },
    { from: 'gateway', to: 'users', label: '', async: false },
    { from: 'gateway', to: 'catalog', label: '', async: false },
    { from: 'gateway', to: 'orders', label: '', async: false },
    { from: 'users', to: 'userdb', label: '', async: false },
    { from: 'catalog', to: 'catalogdb', label: '', async: false },
    { from: 'orders', to: 'orderdb', label: '', async: false },
    { from: 'orders', to: 'payments', label: 'charge', async: false },
    { from: 'payments', to: 'stripe', label: '', async: false },
    { from: 'orders', to: 'events', label: 'order placed', async: true },
    { from: 'events', to: 'notify', label: '', async: true },
    { from: 'events', to: 'stock', label: '', async: true },
  ],
}
