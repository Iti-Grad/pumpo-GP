# Pumpo System Overview

This document provides a technical overview of the Pumpo platform, outlining its system architecture, technology stack, database schemas, third-party integrations, and communication flows.

---

## 1. System Architecture

Pumpo is built as a split-architecture Web Application comprising a Single Page Application (SPA) frontend, a RESTful backend API server, and a MongoDB database.

```mermaid
graph TD
    %% Frontend Client
    Client[React SPA Client<br/>Vite / MUI / React Router]
    
    %% API Server & Middlewares
    Server[Node.js Express Server<br/>Port 4000 / api/v1]
    AuthMW[Auth Middleware<br/>JWT Verification]
    RoleMW[Role Check Middleware<br/>Customer / Coach / Admin]
    
    %% Database
    DB[(MongoDB Database<br/>Mongoose schemas)]
    
    %% Third-party Services
    Stripe[Stripe Payments API]
    Supabase[Supabase PDF Storage]
    GoogleOAuth[Google OAuth 2.0]
    
    %% Connections
    Client -- HTTPS Requests --> Server
    Server -- Validates JWT --> AuthMW
    AuthMW -- Authorization checks --> RoleMW
    RoleMW -- Read/Write --> DB
    
    %% External Connections
    Client -- Redirects Checkout --> Stripe
    Stripe -- Webhooks / Success Redirects --> Server
    Server -- Uploads / Serves PDFs --> Supabase
    Client -- Initiates OAuth flow --> GoogleOAuth
    GoogleOAuth -- Callback token redirects --> Server
```

---

## 2. Technology Stack

### Frontend (Client)
* **Framework:** React 18 (Vite-powered SPA)
* **Styling:** Material UI (MUI v5) for layout structures and input fields; Vanilla CSS for visual overrides (`index.css`)
* **State & Routing:** React Router DOM (client-side routing)
* **Internationalization:** i18next (translation config found in `client/src/i18n`)
* **Utilities:** React Hot Toast for micro-animations and status notifications

### Backend (Server)
* **Platform:** Node.js
* **Framework:** Express
* **Database Driver:** Mongoose (MongoDB ODM)
* **Authentication:** JSON Web Tokens (JWT) + Bcrypt password hashing
* **Validation:** Custom middleware validation rules
* **Internationalization:** Backend translations mapping to local request headers (`locales/` directory)

---

## 3. Database Schema Models

The database structure consists of 7 primary collections structured in MongoDB:

### 3.1 Users (`users`)
Stores profile characteristics, credentials, user roles, and coach associations.
* **Fields:** `username`, `email`, `fullName`, `phoneNumber`, `password`, `googleId` (OAuth identifier), `role` (Customer/Coach/Admin), `coachId` (Self-reference pointer), `addresses` (Sub-document schema containing default flags and location details), `isEmailVerified`, `age`, `weight`, `height`, `gender`, `medicalConditions`, `goals`, `isRestricted`, `restrictionReason`, `isDeleted`.

### 3.2 Workout Logs (`workoutlogs`)
Logs client exercise sessions.
* **Fields:** `userId` (Ref User), `coachId` (Ref User), `date`, `exercises` (Array of sub-documents: `exerciseName`, `sets`, `reps`, `weight`, `notes`), `overallNotes`, `status` (`pending` / `reviewed`).

### 3.3 Nutrition Logs (`nutritionlogs`)
Logs client calorie ingestion.
* **Fields:** `userId` (Ref User), `coachId` (Ref User), `date`, `meals` (Array: `mealName`, `foods` array, `calories`, `protein`, `carbs`, `fat`), `totalDailyCalories`, `status` (`pending` / `reviewed`).

### 3.4 Adherence Scores (`adherencescores`)
Evaluates consistency.
* **Fields:** `userId` (Ref User), `coachId` (Ref User), `weekStartDate`, `workoutAdherence` (Number 0-100), `nutritionAdherence` (Number 0-100), `aiFeedback` (String).

### 3.5 Knowledge Bases (`knowledgebases`)
Educational distribution catalog.
* **Fields:** `coachId` (Ref User), `title`, `fileUrl` (Supabase PDF storage pointer), `category` (`Nutrition` / `Training` / `General`).

### 3.6 Payments (`payments`)
Tracks monetary records.
* **Fields:** `userId` (Ref User), `coachId` (Ref User), `amount` (Double), `paymentMethod`, `status` (String, default `pending`), `transactionId` (Stripe session reference).

### 3.7 Notifications (`notifications`)
Stores system alerts for user communication.
* **Fields:** `recipientId` (Ref User), `senderId` (Ref User), `type` (e.g., `PAYMENT_RECEIVED`, `WORKOUT_LOG_SUBMITTED`, etc.), `content`, `isRead`.

---

## 4. Key Integrations

### 4.1 Stripe Gateway
1. **Initiation:** Customer requests checkout session via `/api/v1/payments/create-checkout-session` specifying the coach and price.
2. **Redirect:** Backend requests Stripe Session URL and responds. The client redirects the user to Stripe.
3. **Webhook Verification:** Once paid, Stripe notifies the backend at `/api/v1/payments/webhook`. The server parses the event signature and marks the database payment model record as `paid`.

### 4.2 Google OAuth
* Leverages Google APIs to enable password-less authentication. On successful OAuth callback redirects, the server issues Access and Refresh tokens to authorize subsequent API requests.

### 4.3 Supabase Storage
* Used to store PDF assets. When coaches upload assets, files are stored on Supabase cloud storage, and public access links are stored in the database.
