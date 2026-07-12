# Stage 1: Build & Install dependencies
FROM node:22-slim AS builder

WORKDIR /usr/src/app

# Install build dependencies for native modules (e.g., bcrypt)
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Copy package configurations
COPY package.json package-lock.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/
COPY admin-client/package.json ./admin-client/
COPY shared/ ./shared/

# Install workspaces dependencies from root
RUN npm ci --omit=dev

# Stage 2: Runtime
FROM node:22-slim

WORKDIR /usr/src/app

ENV NODE_ENV=production

# Use non-root node user for security
USER node

# Copy root configurations
COPY --chown=node:node package.json ./

# Copy server and shared source code
COPY --chown=node:node server/ ./server/
COPY --chown=node:node shared/ ./shared/

# Copy installed node_modules from builder with correct ownership
COPY --chown=node:node --from=builder /usr/src/app/node_modules ./node_modules
COPY --chown=node:node --from=builder /usr/src/app/server/node_modules ./server/node_modules

# Railway dynamically assigns PORT; expose the default fallback
EXPOSE 8000

WORKDIR /usr/src/app/server

# Health check — Railway uses this to determine service readiness
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD node -e "require('http').get('http://localhost:' + (process.env.PORT || 8000) + '/health', (r) => r.statusCode === 200 ? process.exit(0) : process.exit(1)).on('error', () => process.exit(1))"

CMD ["node", "index.js"]
