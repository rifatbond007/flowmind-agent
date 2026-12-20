export interface Step { name: string; text: string; ms: number }

/** What really happens between the sentence and the diagram (server/agent.ts, diagram/layout.ts). */
export const STEPS: Step[] = [
  { name: 'Describe', text: 'You say what you want to build, in your own words.', ms: 3200 },
  { name: 'Choose', text: 'The AI picks the parts the system needs and says which ones talk to each other.', ms: 3200 },
  { name: 'Check', text: 'Code checks the answer. An arrow to a box that does not exist goes back to the AI to fix.', ms: 3600 },
  { name: 'Arrange', text: 'A layout algorithm puts the boxes in columns, so they never overlap.', ms: 3000 },
  { name: 'Draw', text: 'The arrows connect and you see how a request travels through the system.', ms: 3600 },
  { name: 'Change', text: 'Ask for a change. The new part is added and the rest of the diagram stays.', ms: 4200 },
]
