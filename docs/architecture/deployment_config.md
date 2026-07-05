# 10. Configuration & Deployment Overview

This section covers the configuration variables, security requirements, and production deployment parameters of the Pumpo platform.

---

## 10.1 Environment Configurations

The platform requires distinct environment files for the backend and the frontend.

### 10.1.1 Backend Environment Configurations (`server/.env`)

These settings control API bindings, database paths, and external API credentials:

| Variable | Example / Default | Description |
|---|---|---|
| `PORT` | `8000` | Port the Express application binds to. |
| `NODE_ENV` | `development` | Runtime environment (`development`, `production`). |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/pumpo-GP` | Connection string for MongoDB (Atlas or local replica set). |
| `CLIENT_URL` | `http://localhost:5173` | The Client URL, used for CORS authorization. |
| `ACCESS_TOKEN_SECRET` | `[Secure Cryptographic Key]` | Secret key to sign JWT Access Tokens. |
| `ACCESS_TOKEN_EXPIRY` | `1d` | Token lifetime (e.g. 1 day). |
| `REFRESH_TOKEN_SECRET` | `[Secure Cryptographic Key]` | Secret key to sign JWT Refresh Tokens. |
| `REFRESH_TOKEN_EXPIRY` | `10d` | Refresh token lifetime (e.g. 10 days). |
| `EMAIL_HOST` | `sandbox.smtp.mailtrap.io` | SMTP server host for sending verification emails. |
| `EMAIL_PORT` | `465` | SMTP port. |
| `EMAIL_USER` | `[Mailtrap User]` | Username credential for email service. |
| `EMAIL_PASS` | `[Mailtrap Password]` | Password credential for email service. |
| `STRIPE_SECRET_KEY` | `sk_test_...` | Stripe secret key used for checkout session generation. |
| `STRIPE_WEBHOOK_SECRET`| `whsec_...` | Verification secret to validate Stripe webhook payloads. |
| `SUPABASE_URL` | `https://vmapedsalnpwgpbccwaz.supabase.co`| The URL of the Supabase project. |
| `SUPABASE_KEY` | `[Supabase Anon Key]` | Public anon key for uploading/deleting assets. |
| `GEMINI_API_KEY` | `AIzaSy...` | API key used for Gemini weekly logs analysis. |
| `LANGFLOW_API_URL` | `http://localhost:7860` | Langflow server HTTP endpoint. |
| `LANGFLOW_FLOW_ID` | `17bb47c1-...` | Specific flow identifier for monthly client diagnostic analytics. |
| `LANGFLOW_API_KEY` | `sk-...` | API authorization key for private flows. |

### 10.1.2 Client Environment Configurations (`client/.env`)

| Variable | Example / Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000` | Backend API base URL. |
| `VITE_ADMIN_URL` | `http://localhost:4200` | Angular admin dashboard URL. |
| `VITE_SUPABASE_URL` | `https://vmapedsalnpwgpbccwaz.supabase.co`| The URL of your Supabase instance. |
| `VITE_SUPABASE_ANON_KEY` | `[Supabase Anon Key]` | Public client-side token for direct storage operations. |
| `VITE_SUPABASE_PROGRESS_BUCKET`| `pdf-library` | Name of the bucket for storing progress photos. |

---

## 10.2 Deployment Architecture

The monorepo architecture allows for decoupled deployments:

```mermaid
graph TD
    subgraph Hosting ["Production Cloud Host"]
        VercelClient["Client hosting: Vercel / Netlify<br/>(Static SPA React deployment)"]
        VercelAdmin["Admin client hosting: Vercel / Netlify<br/>(Static SPA Angular deployment)"]
        RailwayBackend["Backend hosting: Railway / Render / AWS ECS<br/>(Node.js Express application container)"]
    end
    
    subgraph ManagedData ["Cloud Database Layers"]
        MongoAtlas["MongoDB Atlas Cluster<br/>(Managed replica set)"]
        SupabaseCloud["Supabase Storage Cluster<br/>(Edge CDN media storage)"]
    end

    VercelClient -->|HTTPS requests| RailwayBackend
    VercelAdmin -->|HTTPS requests| RailwayBackend
    RailwayBackend -->|Mongoose BSON| MongoAtlas
    RailwayBackend -->|HTTPS file uploads| SupabaseCloud
```

### 10.2.1 Frontend Build Deployment
* The React client (`client/`) and Angular admin (`admin-client/`) are compiled into static build outputs (`dist/` or `browser/`) and hosted on Jamstack runners (Vercel, Netlify, AWS S3+CloudFront).
* Both frontends require client-side routing fallback redirection (e.g. `index.html` rewriting) to support path refreshes.

### 10.2.2 Backend Container Deployment
* The backend server (`server/`) is containerized (Dockerized) and run on Platform-as-a-Service (PaaS) nodes (Railway, Render, AWS ECS) or virtual machines (DigitalOcean Droplet managed via PM2).
* Security dictates that a reverse proxy (e.g. Nginx or Cloudflare) handles SSL certificate termination to redirect external port `443` HTTPS traffic into local port `8000` HTTP.

### 10.2.3 Cross-Origin Resource Sharing (CORS)
* The Express backend limits requests to the URLs specified in `process.env.CLIENT_URL`.
* WebSockets require CORS verification matching the domain name of the React app.

### 10.2.4 Database replica set
* Production MongoDB must use a replica set deployment (minimum three nodes). This enables transactional support (`session.startTransaction()`) required by client plan updates.
