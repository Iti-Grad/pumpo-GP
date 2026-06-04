# Pumpo Project Context

This document provides a comprehensive overview of the Pumpo codebase, outlining its business goals, technology stack, folder structure, system modules, database models, API endpoints, authentication flows, and core architectural decisions.

---

## 1. Project Overview

**Pumpo** is a premium, dual-sided fitness coaching and client management web application. It connects professional fitness coaches with their clients (customers) to streamline fitness tracking, payment handling, and coaching workflows, while providing administrators with a central monitoring dashboard.

### Target Audiences & Personas
*   **Customers (Clients):** Log daily workout sessions and nutrition data, purchase subscription plans, track their adherence levels over time, read educational PDF articles shared by their coach, and receive personalized feedback.
*   **Coaches:** Manage a roster of customers, review and sign off on workout/nutrition logs, submit weekly adherence scores with AI-generated or custom feedback, share knowledge base PDFs, and track client metrics through graphical charts.
*   **Administrators:** View system-wide metrics (signups, total revenue), manage all users and payments, and restrict or suspend accounts violating terms of service.

---

## 2. Business Goals

1.  **Unified Digital Portal:** Replace fragmented platforms (spreadsheets for workouts, messaging apps for chat, manual invoice creation) with a single, elegant interface.
2.  **Monetize Coaching Services:** Integrated payment flows allow coaches to collect subscription fees directly through Stripe Checkout.
3.  **Drive Adherence & Success:** Weekly adherence tracking paired with AI feedback helps keep clients accountable and motivated.
4.  **Multilingual Readiness:** Localized language strings (i18n) support scaling across global markets.

---

## 3. Technology Stack

### Backend (Server)
*   **Core Framework:** Node.js with **Express.js (v5.2.1)**
*   **GraphQL Engine:** **Apollo Server (v4)** mounted at `/graphql` (skeletal query schema)
*   **Database ODM:** **Mongoose (v8.1.1)** with **MongoDB**
*   **Authentication:** JWT (Access & Refresh tokens) and **Passport.js** (Standard local and Google OAuth 2.0 logins)
*   **Storage Provider:** **Supabase Storage** (via `@supabase/supabase-js`) for storing uploaded PDF files
*   **Payment Processing:** **Stripe SDK** for handling checkout sessions, webhooks, and transactions
*   **Notification/Email:** **Nodemailer** for sending transactional/verification emails
*   **Localization:** `i18next` & `i18next-http-middleware`
*   **Security & Validation:** `helmet`, `cors`, `express-rate-limit`, `joi` (server-side parameters validation), `bcrypt` (password hashing)

### Frontend (Client)
*   **Build Tool & Dev Server:** **Vite**
*   **Core Library:** **React (v19)**
*   **Routing:** **React Router DOM (v7)** with nested route hierarchies
*   **UI Layout & Styling:** **Material UI (MUI v9)** with **Emotion** styling engine, custom Vanilla CSS variables for base aesthetics
*   **State Management:** React Context (Theme, Language, Auth)
*   **Validation & Forms:** **React Hook Form** paired with **Zod**
*   **HTTP Client:** **Axios** for REST API communications
*   **Micro-Animations:** **Framer Motion (v12)**

---

## 4. Folder Structure

```
pumpo-GP/
├── client/                     # Vite + React Frontend Application
│   ├── public/                 # Static assets (favicons, logos)
│   └── src/                    # Frontend source code
│       ├── assets/             # Media and styling assets
│       ├── components/         # Reusable UI widgets and layout structures
│       ├── context/            # React Context Providers (ThemeContext, LanguageContext)
│       ├── hooks/              # Custom React hooks
│       ├── i18n/               # Translation configuration files
│       ├── pages/              # Page views (Landing, Auth pages, CoachDashboard, etc.)
│       ├── services/           # Network request layers (Axios clients)
│       ├── theme/              # MUI themes, customized typography, toast settings
│       ├── App.jsx             # Main routing component
│       ├── index.css           # Global CSS variables and fonts
│       └── main.jsx            # React root mount point
│
├── server/                     # Express & Apollo Server Backend
│   ├── config/                 # DB connectors, Passport OAuth settings, Supabase init
│   ├── controllers/            # Controller layers handling HTTP responses
│   ├── locales/                # JSON translation translation strings (en, ar, etc.)
│   ├── middleware/             # Express Middlewares (Auth, guards, validations, rate limits)
│   ├── models/                 # Mongoose schemas (User, logs, payments, scores, notifications)
│   ├── routes/                 # Express API endpoint directories (Admin, Coach, User, Fitness, Payment)
│   ├── seeders/                # Database seed scripts for test mock-ups
│   ├── services/               # Core business services (Stripe, Supabase Storage, Emails)
│   ├── utils/                  # Helpers (ApiError, ApiResponse, asyncHandler)
│   ├── validations/            # Joi verification schemas
│   └── index.js                # App initialization and Server boot file
│
├── Shared/                     # Shares files between Client and Server
│   ├── loginSchema.js          # Shared validation logic
│   └── validations/            # Shared Zod / validation rules
│
├── _bmad/                      # BMAD Method directory tree (agile design modules)
└── _bmad-output/               # BMAD output folder (test and development execution artifacts)
```

---

## 5. Modules

### 1. Authentication & Security
Manages registration, credential verification, and account control. It includes email verification (using Nodemailer to send unique tokens), session control using JSON Web Tokens (Access and Refresh token rotation), Google OAuth integration via Passport, and administrative controls (blocking, restricting, or deactivating accounts).

### 2. User & Address Management
Provides profile updates, goal specifications, medical notes, physical metrics (height, weight, age), and address books with default toggle capabilities. Also handles coach-request pathways where a customer initiates a connection to a specific coach.

### 3. Fitness Logging (Workouts & Nutrition)
Enables clients to log exercise sets, reps, weight levels, and overall notes, as well as meals containing caloric and macronutrient breakdowns (protein, carbs, fats). Coaches review, comment, and mark these logs as "reviewed".

### 4. Coach Management & Client Analytics
Allows coaches to view linked clients, edit user metrics, access client progress history, and submit weekly adherence scores. Aggregates data daily/weekly/monthly for graphical chart rendering (e.g. tracking average calories consumed vs weight change).

### 5. Payments & Webhooks
Integrates Stripe to initiate checkout links for clients. Employs a dual-pipeline strategy: checkout session updates are validated directly on success page redirect and concurrently validated via raw body Stripe Webhook listeners, utilizing upsert queries to prevent duplicates.

### 6. RAG & Knowledge Base Sharing
Allows coaches or admins to upload informational PDF documents to Supabase Storage, saving titles and categorizations ("Nutrition", "Training", "General") to MongoDB for customer lookup.

---

## 6. Database Models

The MongoDB structure consists of the following primary collections defined via Mongoose:

```mermaid
classDiagram
    direction LR
    class User {
        +ObjectId _id
        +String username
        +String email
        +String fullName
        +String password
        +String googleId
        +String role [Customer|Coach|Admin]
        +ObjectId coachId
        +Array addresses
        +Boolean isEmailVerified
        +Number age
        +Number weight
        +Number height
        +Boolean isRestricted
    }

    class WorkoutLog {
        +ObjectId _id
        +ObjectId userId
        +ObjectId coachId
        +Date date
        +Array exercises
        +String overallNotes
        +String status [pending|reviewed]
    }

    class NutritionLog {
        +ObjectId _id
        +ObjectId userId
        +ObjectId coachId
        +Date date
        +Array meals
        +Number totalDailyCalories
        +String status [pending|reviewed]
    }

    class Payment {
        +ObjectId _id
        +ObjectId userId
        +ObjectId coachId
        +Number amount
        +String paymentMethod
        +String status
        +String transactionId
    }

    class AdherenceScore {
        +ObjectId _id
        +ObjectId userId
        +ObjectId coachId
        +Date weekStartDate
        +Number workoutAdherence
        +Number nutritionAdherence
        +String aiFeedback
    }

    class KnowledgeBase {
        +ObjectId _id
        +ObjectId coachId
        +String title
        +String fileUrl
        +String category [Nutrition|Training|General]
    }

    class Notification {
        +ObjectId _id
        +ObjectId recipientId
        +ObjectId senderId
        +String type
        +String content
        +Boolean isRead
    }

    User --> User : coachId
    WorkoutLog --> User : userId / coachId
    NutritionLog --> User : userId / coachId
    Payment --> User : userId / coachId
    AdherenceScore --> User : userId / coachId
    KnowledgeBase --> User : coachId
    Notification --> User : recipientId / senderId
```

### Model Specifications
1.  **User (`User.model.js`):** Stores account information, credentials, address arrays, fitness attributes, deactivation status, and token records. Hashing hooks use `bcrypt` to digest passwords before DB saves.
2.  **WorkoutLog (`WorkoutLog.model.js`):** Points to client and coach. Contains an array of exercises (exerciseName, sets, reps, weight, notes), overall log summary notes, and review status.
3.  **NutritionLog (`NutritionLog.model.js`):** Stores client, coach, logging date, total calories, status, and meals array (mealName, foods array, and macros: calories, protein, carbs, fat).
4.  **Payment (`Payment.model.js`):** Documents financial exchanges. Stores client and coach IDs, amount paid, method, transaction identifier (payment intent), and status.
5.  **AdherenceScore (`Score.model.js`):** Contains weekly compliance stats. Workout and nutrition fields are bounded (0 to 100). Stores custom coach or AI-generated feedback.
6.  **KnowledgeBase (`RAG.model.js`):** Holds references to PDFs uploaded to Supabase Storage. Tracks which coach uploaded the document, the public URL, title, and category.
7.  **Notification (`Notification.model.js`):** Holds communication alerts (new log notifications, payment updates, and messages) sent between coaches, customers, and admins.

---

## 7. API Endpoints

### 🔐 Authentication (`/api/v1/auth`)
*   `POST /register` - Registers account, hashes token, and triggers verification email.
*   `GET /verify-email/:token` - Validates token and activates account.
*   `POST /login` - Processes credentials, returns access & refresh tokens, sets session.
*   `POST /logout` - Removes the refresh token. (JWT required)
*   `POST /refresh-token` - Checks refresh token to yield a new token pair.
*   `GET /google` - Dispatches OAuth authentication flow.
*   `GET /google/callback` - Callback handler, redirects to `/auth-success?token=...`.

### 👤 User Services (`/api/v1/users`)
*   `GET /profile` - Fetches profile details. (JWT required)
*   `PATCH /update-profile` - Updates basic user parameters. (JWT required)
*   `POST /address` - Records address configurations. (JWT required)
*   `POST /request-coach` - Dispatches link request to coach. (JWT required)

### 💳 Payments (`/api/v1/payments`)
*   `POST /create-checkout-session` - Generates Stripe session redirect links.
*   `POST /webhook` - Receives Stripe Webhook payloads.
*   `GET /success` - Displays success page. (Query param: `session_id`)
*   `GET /verify-session/:id` - Validates payment session status.
*   `POST /create` - Records a manual transaction entry.
*   `GET /all` - Retrieves transactions.
*   `GET /:id` - Yields transaction details by ID.

### 🛡 Admin Controls (`/api/v1/admin`)
*   `GET /summary` - Fetches user signups, coach rosters, and billing metrics.
*   `GET /payments` - Retrieves payments with paginated filtering.
*   `GET /users` - Lists all user accounts.
*   `PATCH /user-status/:userId` - restricts, bans, or restores user accounts.

### 📋 Coach Console (`/api/v1/coach`)
*   `GET /my-customers` - Retrieves customers assigned to the coach.
*   `GET /dashboard-summary` - Details active client count, inactive metrics, pending logs, and average adherence stats.
*   `GET /recent-activity` - Logs workout completions, payments, and nutrition submissions.
*   `POST /link-customer` - Connects client to coach.
*   `GET /customer-details/:id` - Customer data summary. (Ownership required)
*   `GET /customer-logs/:id` - Customer fitness history logs. (Ownership required)
*   `GET /customer-progress/:id` - Aggregated progress data for plotting. (Ownership required)
*   `PATCH /customer-profile/:id` - Edits details of client. (Ownership required)
*   `DELETE /unlink-customer/:id` - Unlinks coach-client relationship. (Ownership required)
*   `POST /adherence-score` - Saves compliance metrics. (Ownership required)

### 🏋️ Workouts (`/api/v1/workout`) & 🍎 Nutrition (`/api/v1/nutrition`)
*   `POST /logs` - Submits log data. (Customer required)
*   `GET /logs` - Retrieves user logs.
*   `GET /logs/:id` - Retrieves detailed log data.
*   `PATCH /logs/:id` - Updates notes and changes status from pending to reviewed.
*   `DELETE /logs/:id` - Removes log entry.

### 🧠 Knowledge Base (`/api/v1/knowledge`)
*   `POST /` - Accepts file upload (PDF), saves to storage, and indexes meta. (Coach/Admin required)
*   `GET /` - Fetches shared files.
*   `GET /:id` - Fetches metadata for a single shared file.
*   `PATCH /:id` - Edits category/title metadata. (Coach/Admin required)
*   `DELETE /:id` - Deletes index entry and cleans up files on Supabase storage. (Coach/Admin required)

---

## 8. Authentication & Authorization Flow

```
1. REGISTER FLOW
User Registration Form
   └── [Post Param /register]
       ├── Hashes Password via bcrypt
       ├── Generates random Email Verification Token
       ├── Saves User (isEmailVerified = false)
       └── Sends verification link via Nodemailer SMTP

2. OAUTH FLOW
Google OAuth Sign In
   ├── Express Route `/api/v1/auth/google`
   ├── Passport.js intercepts and redirects to Google
   ├── User Authenticates on Google Portal
   └── Callback `/api/v1/auth/google/callback`
       ├── Finds/Creates User
       ├── Generates JWT Access & Refresh Token
       └── Redirects to Client: `/auth-success?token=...`

3. REQUEST INTERCEPT & AUTHORIZATION
Incoming Request with Bearer Token / Cookie
   └── [Middleware verifyJWT]
       ├── Decodes JWT using ACCESS_TOKEN_SECRET
       ├── Verifies User exists, isNotDeleted, isNotRestricted
       ├── Populates `req.user`
       └── [Middleware authorizeRoles]
           └── Guards endpoints against unauthorized roles (e.g. Coach, Admin)
```

---

## 9. Architectural Decisions

1.  **Service-Controller-Route Layering (Clean API Design):** 
    Routes map paths to Controller functions. Controllers extract payload details and invoke Services containing database operations and third-party integrations (Stripe, Supabase, Nodemailer). This structure keeps routes decluttered and enhances unit testability.

2.  **Attribute-Based Access Control (ABAC) Middleware:**
    Ownership verification is abstracted into a reusable middleware (`checkOwnership(model)`). Instead of writing ownership validation checks within individual controller routes, the middleware checks permissions before reaching the controllers:
    *   **Admin:** Bypasses restrictions.
    *   **Customer:** Allowed access only if the logged-in user matches the owner.
    *   **Coach:** Allowed access only if the client associated with the resource is assigned to their coach roster.

3.  **Compensating Payment Pipelines:**
    To safeguard against payment status discrepancies, the system implements two parallel validation triggers. The client redirect path (`/payments/success`) initiates instant DB updates on page load. In parallel, Stripe Webhook notifications (`checkout.session.completed`) handle background processing if the user closes their browser early. Duplicate entries are blocked by using `findOneAndUpdate` with MongoDB transaction ID upserts.

4.  **Custom DNS Fallbacks:**
    To circumvent ISP DNS filtering that often disrupts MongoDB SRV connection strings in certain target locations (e.g., Egypt DNS blocking +srv), the server explicitly overrides global DNS server routes during initialization:
    `dns.setServers(['8.8.8.8', '8.8.4.4']);`

5.  **Decoupled PDF Storage:**
    To keep the database lightweight, large file attachments are offloaded to Supabase Storage. The backend processes file uploads, sanitizes filenames, uploads buffers to the `pdf-library` bucket, and saves only the resulting public URLs in MongoDB, reducing database backup sizes and keeping queries fast.
