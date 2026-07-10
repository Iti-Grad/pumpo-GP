# Stage 1: Build Angular app within npm workspaces monorepo
FROM node:22-slim AS builder

WORKDIR /usr/src/app

# Copy root workspace configurations
COPY package.json package-lock.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/
COPY admin-client/package.json ./admin-client/
COPY Shared/ ./shared/
COPY Shared/ ./Shared/

# Install workspace dependencies and Linux native bindings explicitly
RUN npm ci && npm install --no-save @esbuild/linux-x64

# Copy admin-client source code
COPY admin-client/ ./admin-client/

# Build Angular admin-client workspace
RUN npm run build --workspace=admin-client -- --base-href /admin/

# Stage 2: Serve with Nginx
FROM nginx:alpine
COPY admin-client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /usr/src/app/admin-client/dist/admin-client/browser /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
