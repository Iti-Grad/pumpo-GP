# One image with the API and the website: the server also serves client/dist
FROM node:22-slim AS base

WORKDIR /usr/src/app

# Build tools for native modules (e.g., bcrypt)
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/
COPY shared/ ./shared/

# The website
FROM base AS website
RUN npm ci
COPY client/ ./client/
# Same address for the website and the API
RUN VITE_API_URL=/api npm run build --workspace=client

# What the server needs to run
FROM base AS modules
RUN npm ci --omit=dev

# Runtime
FROM node:22-slim

WORKDIR /usr/src/app

ENV NODE_ENV=production PORT=8000

# Use non-root node user for security
USER node

COPY --chown=node:node package.json ./
COPY --chown=node:node server/ ./server/
COPY --chown=node:node shared/ ./shared/
COPY --chown=node:node --from=modules /usr/src/app/node_modules ./node_modules
COPY --chown=node:node --from=modules /usr/src/app/server/node_modules ./server/node_modules
COPY --chown=node:node --from=website /usr/src/app/client/dist ./client/dist

# The hosting service can choose another PORT
EXPOSE 8000

WORKDIR /usr/src/app/server

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD node -e "require('http').get('http://localhost:' + (process.env.PORT || 8000) + '/health', (r) => r.statusCode === 200 ? process.exit(0) : process.exit(1)).on('error', () => process.exit(1))"

CMD ["node", "index.js"]
