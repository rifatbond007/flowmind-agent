# FlowMind

Describe a system in plain words and get its architecture diagram. Keep chatting to change it.

## Run it

1. `npm install`
2. Copy `.env.example` to `.env` and set `AI_API_KEY` (Grok `xai-...` or Groq `gsk_...`).
3. `npm run dev`, then open http://localhost:5173

Restart after changing `.env`. `npm test` runs the tests. For production: `npm run build`, then `npm start` (port 8787).

## Run it with Docker

Needs Docker, `make` and a `.env` file. `make up` tests, builds and starts the site on http://localhost:8080.
`make` lists the other commands. Use `make up PORT=3000` for another port, or `BIND=0.0.0.0` to open it to the network.

## How it works

- `shared/`: the diagram format, its checks, and the server-side schemas
- `server/agent.ts`: the prompt; asks the AI, checks the answer, lets it correct itself once
- `server/provider.ts`: the Grok / Groq client
- `server/app.ts`: `POST /api/chat` and the security headers
- `server/limits.ts`: limits per visitor, per minute and per day
- `src/pages/landing/`: the landing page at `/`, one folder per section in `sections/`, shared pieces and the motion switch in `ui/`
- `src/pages/app/`: the app at `/app/`
- `src/features/chat/`: the conversation and the request to the server
- `src/features/diagram/`: layout (dagre), the animated SVG, and SVG / PNG export
- `src/ui/`: colours, fonts and pieces every page shares

Pages use features; features never import from pages.

The API key stays on the server, so this needs a host that runs Node. Static hosting such as GitHub Pages is not enough.
There is no login. The server allows 8 requests a minute per visitor, 20 for everyone, and 500 a day (`DAILY_LIMIT`).
Before making it public, set a spending limit on the key, and set `TRUST_PROXY_HOPS` if a proxy or hosting platform sits in front.
