import type { ReactNode } from 'react'

const ICONS = {
  chat: <path d="M4 4h16v12H11l-5 4v-4H4z" />,
  boxes: <><rect x="3" y="3" width="6" height="6" /><rect x="15" y="15" width="6" height="6" /><rect x="15" y="3" width="6" height="6" /><path d="M9 6h6M18 9v6" /></>,
  check: <><rect x="4" y="4" width="16" height="16" /><path d="M8 12l3 3 5-6" /></>,
  columns: <path d="M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z" />,
  repeat: <path d="M4 12V7h14M15 4l3 3-3 3M20 12v5H6M9 20l-3-3 3-3" />,
  keep: <path d="M6 3h12v18l-6-5-6 5z" />,
  save: <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />,
  server: <><rect x="4" y="4" width="16" height="7" /><rect x="4" y="13" width="16" height="7" /><path d="M8 7.5h.01M8 16.5h.01" /></>,
  gauge: <path d="M4 18a8 8 0 1 1 16 0M12 18l4-6" />,
  key: <><circle cx="8" cy="15" r="4" /><path d="M11 12l8-8M16 7l3 3" /></>,
  cpu: <><rect x="6" y="6" width="12" height="12" /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></>,
  person: <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2" /></>,
  list: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
  layers: <path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" />,
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof ICONS

export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" aria-hidden="true">{ICONS[name]}</svg>
)
