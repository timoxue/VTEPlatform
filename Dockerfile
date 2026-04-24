# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS base
WORKDIR /app
RUN apt-get update \
  && apt-get install -y --no-install-recommends curl openssl \
  && rm -rf /var/lib/apt/lists/*

# ── Dependencies ──────────────────────────────────────────────────────────────
FROM base AS deps
COPY package.json ./
COPY package-lock.json* ./
RUN npm ci --include=dev

# ── Prisma client ────────────────────────────────────────────────────────────
FROM deps AS prisma
COPY server/db/prisma/ ./server/db/prisma/
RUN npx prisma generate --schema=server/db/prisma/schema.prisma

# ── Build (frontend only) ────────────────────────────────────────────────────
FROM deps AS builder
COPY --from=prisma /app/node_modules/.prisma ./node_modules/.prisma
COPY . .
RUN npx prisma generate --schema=server/db/prisma/schema.prisma
RUN npm run build

# ── Runtime ────────────────────────────────────────────────────────────────
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

# node_modules (with .prisma from deps stage)
COPY --from=deps /app/node_modules ./node_modules
COPY --from=prisma /app/node_modules/.prisma ./node_modules/.prisma

# Frontend build (served as static files)
COPY --from=builder /app/dist ./dist

# Server TypeScript sources + package.json (tsx runs TS natively at runtime)
COPY --from=builder /app/server ./server
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/tsconfig*.json ./
RUN test -f /app/.env.example && cp /app/.env.example ./.env.example || true

EXPOSE 3002

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:3002/api/health || exit 1

# Use tsx to run TypeScript server directly (no compile step needed)
CMD ["node", "--import=tsx", "server/server.ts"]
