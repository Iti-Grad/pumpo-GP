# Stage 1: Build Angular app within npm workspaces monorepo
FROM node:22-slim AS builder

WORKDIR /usr/src/app

# Copy root workspace configurations
COPY package.json package-lock.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/
COPY admin-client/package.json ./admin-client/
COPY shared/ ./shared/
COPY shared/ ./Shared/

# Install workspace dependencies and Linux native bindings explicitly
RUN npm ci && npm install --no-save @esbuild/linux-x64

# Copy admin-client source code
COPY admin-client/ ./admin-client/

# Build Angular admin-client workspace (production by default)
RUN npm run build --workspace=admin-client -- --base-href /

# Stage 2: Serve with Nginx
FROM nginx:alpine

# Accept runtime configuration as build arguments
ARG PUMPO_API_URL=http://localhost:8000
ARG PUMPO_CLIENT_URL=http://localhost:5173

COPY admin-client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /usr/src/app/admin-client/dist/admin-client/browser /usr/share/nginx/html

# Replace placeholder values in index.html with actual URLs at build time
RUN sed -i \
      "s|PUMPO_API_URL_PLACEHOLDER|${PUMPO_API_URL}|g; \
       s|PUMPO_CLIENT_URL_PLACEHOLDER|${PUMPO_CLIENT_URL}|g" \
      /usr/share/nginx/html/index.html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
