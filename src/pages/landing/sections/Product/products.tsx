import type { ReactNode } from 'react'
import { appLink } from '../../../../features/chat/index.ts'
import type { IconName, Tone } from '../../ui/index.tsx'
import { ChangeWindow } from './windows/ChangeWindow.tsx'
import { CheckWindow } from './windows/CheckWindow.tsx'
import { DrawWindow } from './windows/DrawWindow.tsx'

interface Feature { icon: IconName; label: string; text: string; link: [text: string, href: string] }
export interface ProductProps { id: string; title: string; tone: Tone; flip?: boolean; body: string; cta: [text: string, href: string]; features: Feature[]; window: ReactNode }

export const PRODUCTS: ProductProps[] = [
  {
    id: 'draw', title: 'Chat to Diagram', tone: 'lime',
    body: 'Say what the product does. FlowMind picks sensible parts, names the technology and draws how they talk to each other.',
    cta: ['Draw this example', appLink('I want to build an ecommerce backend')],
    features: [
      { icon: 'chat', label: 'Plain words', text: 'No diagram language to learn. If you do know the stack you want, name it.', link: ['Try a chat app', appLink('A chat app with file sharing and push notifications')] },
      { icon: 'layers', label: 'Six kinds of box', text: 'Clients, gateways, services, data stores, queues and third-party systems, each in its own colour.', link: ['Read the colours', '#diagrams'] },
      { icon: 'bolt', label: 'You see the traffic', text: 'Dots run along direct calls. Dashed arrows are events and background work.', link: ['Try a ride sharing app', appLink('Design a ride sharing app like Uber')] },
    ],
    window: <DrawWindow />,
  },
  {
    id: 'check', title: 'Checked, Then Arranged', tone: 'yellow', flip: true,
    body: 'The AI returns data, never a picture. Code reads every box and arrow before anything is drawn.',
    cta: ['Try a booking system', appLink('A hotel booking system with payments and reviews')],
    features: [
      { icon: 'check', label: 'Every arrow checked', text: 'An arrow to a missing box, a repeated name or a box with no arrows is a mistake.', link: ['Try a video platform', appLink('A video streaming platform like YouTube')] },
      { icon: 'repeat', label: 'Sent back once', text: 'The AI gets the list of mistakes and one chance to fix them. A broken diagram is never shown.', link: ['Try a banking app', appLink('A mobile banking app with transfers and fraud alerts')] },
      { icon: 'columns', label: 'Arranged by an algorithm', text: 'Boxes are placed in columns from clients to data, so they never overlap.', link: ['See an example', '/app/'] },
    ],
    window: <CheckWindow />,
  },
  {
    id: 'change', title: 'Change It by Asking', tone: 'peach',
    body: 'Add a cache, drop a service, swap a database. New parts fade in and the rest of the diagram carries over.',
    cta: ['Start a diagram', '/app/'],
    features: [
      { icon: 'repeat', label: 'Keep chatting', text: '“Remove payments” or “use MongoDB for products” is enough.', link: ['Open the app', '/app/'] },
      { icon: 'keep', label: 'The rest stays', text: 'The AI is given the current diagram and told to keep every part you did not mention.', link: ['See use cases', '#use-cases'] },
      { icon: 'save', label: 'SVG and PNG', text: 'SVG stays sharp at any size. PNG drops into slides and documents.', link: ['Draw one to save', appLink('I want to build an ecommerce backend')] },
    ],
    window: <ChangeWindow />,
  },
]
