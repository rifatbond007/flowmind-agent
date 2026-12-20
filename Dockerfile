# syntax=docker/dockerfile:1
# Production image. For development use `npm run dev` instead.

# Not /app: Vite would mix it up with the project's own app/ folder and skip the landing page.
FROM node:26-alpine AS base
WORKDIR /flowmind
COPY package.json package-lock.json ./

# 1. Test the code and build the web page (needs every dependency).
FROM base AS build
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
RUN npm test && npm run build && test -f dist/index.html && test -f dist/app/index.html

# 2. Only the packages the server needs while running.
FROM base AS prod-deps
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev

# 3. The final image: no build tools, no tests, not running as root.
FROM node:26-alpine AS runtime
WORKDIR /flowmind
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8787
COPY --from=prod-deps /flowmind/node_modules ./node_modules
COPY package.json ./
COPY server ./server
COPY shared ./shared
COPY --from=build /flowmind/dist ./dist
USER node
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s \
  CMD node -e "fetch('http://127.0.0.1:' + process.env.PORT).then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"
CMD ["node", "server/index.ts"]
