# FlowMind

Describe a system in plain words and get its architecture diagram. Keep chatting to change it.

## Setup

Copy `.env.example` to `.env` and set `AI_API_KEY` (Grok `xai-...` or Groq `gsk_...`). Restart after changing it.

## Run

**With Docker** (needs `make`): `make up`, then open http://localhost:8080

**Without the code:** `docker run --env-file .env -p 127.0.0.1:8080:8787 ghcr.io/rifatbond007/flowmind-agent`

**With Node:** `npm install`, `npm run dev`, then open http://localhost:5173

| Command | What it does |
|---|---|
| `make` | List all Docker commands |
| `make up PORT=3000` | Use another port |
| `make up BIND=0.0.0.0` | Open it to the network |
| `npm test` | Run the tests |
| `npm run build`, `npm start` | Run for production (port 8787) |

## Structure

| Path | What is inside |
|---|---|
| `src/pages/landing/` | Landing page at `/`, one folder per section |
| `src/pages/app/` | The app at `/app/` |
| `src/features/chat/` | Conversation and the request to the server |
| `src/features/diagram/` | Layout, animated SVG, SVG / PNG export |
| `src/ui/` | Shared colours, fonts and pieces |
| `server/app.ts` | `POST /api/chat` and security headers |
| `server/agent.ts` | The prompt; checks the answer, retries once |
| `server/provider.ts` | Grok / Groq client |
| `server/limits.ts` | Request limits |
| `shared/` | Diagram format, checks and schemas |

Pages use features; features never import from pages.

## Before going public

- **Host:** the server must run Node, because it keeps the API key.
- **GitHub Pages:** it can host only the pages. Set the repository variable `API_URL` to the server's address, and `ALLOWED_ORIGIN` on the server to the site's address.
- **Limits:** there is no login. Each visitor gets 8 requests a minute, everyone together 20, and 500 a day (`DAILY_LIMIT`).
- **Spending:** set a spending limit on the key.
- **Proxy:** set `TRUST_PROXY_HOPS` if a proxy or hosting platform sits in front.
