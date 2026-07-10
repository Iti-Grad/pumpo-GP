# Stage 1: Build React Vite app within npm workspaces monorepo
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
RUN npm ci && npm install --no-save @rolldown/binding-linux-x64-gnu @esbuild/linux-x64 lightningcss-linux-x64-gnu

# Copy client source code
COPY client/ ./client/

# Accept build arguments for Vite injection
ARG VITE_API_URL
ARG VITE_ADMIN_URL
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_SUPABASE_PROGRESS_BUCKET

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_ADMIN_URL=$VITE_ADMIN_URL
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY
ENV VITE_SUPABASE_PROGRESS_BUCKET=$VITE_SUPABASE_PROGRESS_BUCKET

# Build React client workspace
RUN npm run build --workspace=client

# Stage 2: Serve with Nginx
FROM nginx:alpine
COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /usr/src/app/client/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
