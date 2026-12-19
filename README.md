# FlowMind

Describe a system in plain words and get its architecture diagram. Keep chatting to change it.

## Run it

1. `npm install`
2. Copy `.env.example` to `.env` and set `AI_API_KEY` (Grok `xai-...` or Groq `gsk_...`).
3. `npm run dev`, then open http://localhost:5173

Restart after changing `.env`. `npm test` runs the tests. For production: `npm run build`, then `npm start` (port 8787).

## How it works

- `shared/diagram.ts`: the diagram format and the checks on it
- `server/agent.ts`: the prompt; asks the AI, checks the answer, lets it correct itself once
- `server/provider.ts`: the Grok / Groq client
- `server/app.ts`: `POST /api/chat`, limited to 20 requests a minute for the whole server
- `src/layout.ts`: box positions and arrows (dagre)
- `src/Flow.tsx`: the animated SVG diagram
- `src/export.ts`: SVG / PNG export

The API key stays on the server, so this needs a host that runs Node. Static hosting such as GitHub Pages is not enough.
There is no login yet: add one, or a spending limit on the key, before making it public.
