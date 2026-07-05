# Pumpo - AI-Driven Personal Coaching & Fitness Community

Pumpo is an intelligent personal training and coaching platform that automates the client assessment and program adjustment lifecycle. By bridging the gap between coaches and customers, the platform integrates daily exercise/nutrition tracking with Stripe-hosted billing, real-time WebSocket alerts, and advanced AI diagnostics.

---

## 1. Documentations Index

For deep-dives into specific platform layers, consult our comprehensive documentation suites:

* **[Software Architecture Document (SAD)](file:///c:/Users/Hosopa/Desktop/pumpo-GP/docs/architecture/README.md)**: High-level design blocks, design patterns, security auth sequences, and request lifecycles.
* **[API Reference Guides](file:///c:/Users/Hosopa/Desktop/pumpo-GP/docs/api/README.md)**: Complete HTTP REST request/response schemas, Joi validation rules, and examples.
* **[Database Design Specs](file:///c:/Users/Hosopa/Desktop/pumpo-GP/docs/database/README.md)**: Collection schema properties, indexing strategies, ER diagrams, and concurrency locks.
* **[AI Architecture Specifications](file:///c:/Users/Hosopa/Desktop/pumpo-GP/docs/ai/README.md)**: Context aggregators, Gemini feedback prompt designs, and Langflow orchestration pipelines.
* **[Business Workflow Frameworks](file:///c:/Users/Hosopa/Desktop/pumpo-GP/docs/business/README.md)**: Customer journeys, payment verification loops, and subscription state charts.

---

## 2. Core Features

* **Separated Portals**: Dedicated dashboard views for Customers (physical metrics, daily logs, check-ins) and Coaches (client roster, custom program designers, transaction ledgers).
* **Automated Weekly Check-Ins**: Scale weight inputs, mood ratings, and progress photo uploads (stored in Supabase edge storage) combined with AI-generated weekly feedback.
* **Deep Monthly Diagnostics**: Historical aggregations (workout volumes, calories, consistency ratios) analyzed by Langflow to identify client strengths, weaknesses, and goal risk levels.
* **AI Plan Adjustments**: The AI analyzes logs and suggests specific training adjustments (sets, reps, target weights) or diet changes (target calories, macro limits).
* **Coach Approval Cycle**: Proposed changes are saved as pending drafts. Upon coach approval, the system clones plans and updates client schedules inside a transaction.
* **Real-Time Gateway**: Live notifications (notifications, comments, likes, connection updates) broadcasted via WebSockets (Socket.IO).
* **Stripe Billing**: Secure checkout links for coach subscriptions packages, with automatic fulfillment and profile setup via Stripe webhooks.
* **Angular Admin Console**: Back-office overview dashboard for revenue statistics, user restrictions, and feed moderation.

---

## 3. Technology Stack

### 3.1 Backend Server (`server/`)
* **Core**: Node.js, Express.js.
* **Database**: MongoDB & Mongoose ODM.
* **Real-time Gateway**: Socket.IO.
* **Authentication**: JWT (JSON Web Tokens) & Passport.js (Google OAuth 2.0).
* **Integrations**: Stripe SDK, Supabase SDK, Google Gemini 2.5 Flash, Langflow API.

### 3.2 Frontend Applications
* **React Client (`client/`)**: React 18, Vite (build engine), Material UI (MUI), Zustand (state management), Socket.io-client.
* **Angular Admin (`admin-client/`)**: Angular, SCSS.

---

## 4. Installation & Setup

Ensure you have **Node.js (v18+)** and **MongoDB** installed on your system.

### 4.1 Install Monorepo Dependencies
Run npm install in the root directory to fetch dependencies for all services:
```bash
# From the project root folder
npm install
```

### 4.2 Seed Mock Data
To populate the database with mock coaches, customers, workout/nutrition logs, and subscriptions:
```bash
# Seed the database
npm run seed --workspace=server
```

---

## 5. Environment Variables Configuration

Create `.env` configuration files in the client and server directories:

### 5.1 Backend Environment (`server/.env`)
```ini
PORT=8000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/pumpo-GP
CLIENT_URL=http://localhost:5173

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d

EMAIL_HOST=sandbox.smtp.mailtrap.io
EMAIL_PORT=465
EMAIL_USER=your_mailtrap_user
EMAIL_PASS=your_mailtrap_password

STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

SUPABASE_URL=https://vmapedsalnpwgpbccwaz.supabase.co
SUPABASE_KEY=your_supabase_anon_key

GEMINI_API_KEY=your_gemini_api_key
LANGFLOW_API_URL=http://localhost:7860
LANGFLOW_FLOW_ID=your_langflow_flow_id
```

### 5.2 Client Environment (`client/.env`)
```ini
VITE_API_URL=http://localhost:8000
VITE_ADMIN_URL=http://localhost:4200
VITE_SUPABASE_URL=https://vmapedsalnpwgpbccwaz.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_SUPABASE_PROGRESS_BUCKET=pdf-library
```

---

## 6. Running the Project

You can boot up the individual services concurrently:

```bash
# Start Express Backend Server (binds to http://localhost:8000)
npm run dev:server

# Start React Coach/Customer Client (binds to http://localhost:5173)
npm run dev:client

# Start Angular Admin Dashboard (binds to http://localhost:4200)
npm run dev:admin
```

---

## 7. Troubleshooting

### 7.1 "Uncaught Error: supabaseUrl is required" in React Client
* **Cause**: Client environment variables are missing or were not detected by Vite.
* **Solution**: Ensure your `client/.env` file is present in the `client/` folder. If recently created, stop and restart your Vite client dev server (`npm run dev:client`).

### 7.2 Stripe Webhook Verification Fails
* **Cause**: Stripe webhook payloads cannot be validated if the Express JSON parser alters raw payload spacing.
* **Solution**: Ensure `express.json()` utilizes the custom `rawBody` capture verify middleware configured in the backend's `index.js`.

### 7.3 MongoDB Transactions Fail Local Executions
* **Cause**: Mongoose transactions require a MongoDB replica set deployment.
* **Solution**: Ensure your local MongoDB is running as a replica set. If running as a standalone node, the codebase will automatically fall back to sequential writes, but production environments must use cluster databases.

### 7.4 Supabase File Uploads Return "404 Bucket not found"
* **Cause**: The bucket name in `VITE_SUPABASE_PROGRESS_BUCKET` (e.g. `pdf-library`) does not exist.
* **Solution**: Open your Supabase Console, navigate to Storage, and create a public bucket named `pdf-library` with appropriate read/write RLS policies.
