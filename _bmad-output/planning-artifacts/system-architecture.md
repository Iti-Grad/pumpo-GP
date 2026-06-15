# Pumpo System Architecture Document

This document provides a deep technical architectural blueprint of the Pumpo platform. It details the separation of concerns across the split-architecture stack, including the React Vite SPA frontend, the Node.js Express backend, and the Mongoose/MongoDB database layer.

---

## 1. System Topology & Communication Flow
Pumpo operates under a decoupled Client-Server architecture. The React client acts as a Single Page Application (SPA), routing traffic on the client side and communicating via secure HTTP/REST calls and GraphQL endpoints with the Express server.

```mermaid
graph TD
    %% Frontend Client
    Client[React SPA Frontend<br/>Vite / MUI / React Router / i18next]
    
    %% Gateway / Middleware Layer
    Gateway[Express API Server<br/>Port 4000 / api/v1]
    HelmetMW[Helmet Security Headers]
    RateMW[Rate Limit Middleware]
    AuthMW[verifyJWT Middleware]
    ABACMW[checkOwnership Middleware]
    
    %% Services / Business Logic
    AuthSvc[Auth Service]
    StripeSvc[Stripe Payment Service]
    EmailSvc[Email Service]
    
    %% Databases
    DB[(MongoDB Database<br/>Mongoose schemas & indexes)]
    
    %% Third-party Platforms
    StripeAPI[Stripe Gateway API]
    SupabaseStorage[Supabase Storage CDN]
    GoogleOAuth[Google OAuth 2.0]

    %% Connection Traces
    Client -- HTTPS Request --> Gateway
    Gateway --> HelmetMW
    HelmetMW --> RateMW
    RateMW -- Check JWT --> AuthMW
    AuthMW -- ABAC Authorization --> ABACMW
    ABACMW -- Query/Update --> DB
    
    %% Core Interactions
    AuthMW -- Invokes --> AuthSvc
    Gateway -- Webhook / Checkout --> StripeSvc
    StripeSvc -- Triggers webhook completion --> StripeAPI
    Gateway -- File Uploads --> SupabaseStorage
    Client -- Social Login --> GoogleOAuth
    GoogleOAuth -- Callback token redirects --> Gateway
    AuthSvc -- Transmits alerts --> EmailSvc
```

---

## 2. Frontend (React Vite SPA)

### 2.1 Routing Architecture & Guard Logic
The frontend routes are structured using `react-router-dom` in `client/src/App.jsx`. Access is protected via Route Guards and layouts:
* **Public Routes**: Accessible to all users. Includes `/landing`, `/login`, `/register`, `/verify-email/:token`, and `/auth-success`.
* **Standard Client Routes**: Mapped under `/dashboard` using `MainLayout`. Allows Customers to view profiles, log exercises/nutrition, and initiate checkouts.
* **Coach Dashboard Layout (`/coach/dashboard/*`)**: Access is restricted strictly to users with the `"Coach"` role. Nested sub-routes include:
  * `/overview`: Compliance KPIs, active count summaries, revenue metrics, and notification widgets.
  * `/clients`: Interactive client rosters with logs drilldowns.
  * `/workouts`: Client exercise tracking review interface.
  * `/nutrition`: Client calorie/macronutrient review interface.
  * `/check-ins`: Interface for scoring and AI-assisted feedback.
  * `/clients/add`: Email linkage form to register new customers.

### 2.2 Global State & Authentication Context
* **Session Storage**: JWT Access Tokens are stored in-memory (variables) or in secure HTTPOnly SameSite cookies. The browser maintains a flag in `localStorage` indicating login state.
* **Axios Instance Configuration**: Configured in `client/src/services/auth.service.js` with `withCredentials: true` to pass secure cookies cross-origin.
* **Refresh Token Interceptor**: Automatically captures `401 Unauthorized` responses. It triggers a token rotation request (`POST /auth/refresh-token`), updates the cookies, and retries the failed request. If the refresh token has expired or is invalid, it clears local storage and forces a redirect to `/login`.

### 2.3 Styling & Typography Conventions
* **Base System**: Material UI (MUI v5) Theme (`client/src/theme`).
* **Design Tokens**: Standardized CSS variables (gradients, margins, dark mode HSL variables) configured inside `client/src/index.css`.
* **Micro-Animations**: Handled via React Hot Toast animations for feedback prompts.

---

## 3. Backend (Express Server)

### 3.1 Global Middleware Chaining
Incoming requests pass through the following middleware chain in `server/index.js`:
1. **Helmet Middleware (`helmet()`)**: Sets secure HTTP response headers (e.g. Content-Security-Policy, X-Content-Type-Options).
2. **CORS Middleware (`cors()`)**: Securely permits requests specifically from `process.env.CLIENT_URL`, enforcing credentials transmission.
3. **i18next HTTP Middleware**: Parses `Accept-Language` headers and binds translator references (`req.t`) to request payloads.
4. **JSON Parser**: Captures raw request buffer specifically for Stripe webhook signature audits, parsing standard JSON payloads elsewhere.
5. **Rate Limiting (`express-rate-limit`)**: Restricts generic API endpoints to 100 requests per 15 minutes per IP, and auth/login endpoints to 20 requests per 15 minutes.
6. **Error Handler (`errorHandler`)**: Intercepts server exceptions, formatting structured, localized JSON responses through the `ApiError` class.

### 3.2 Key Route Handlers & Controllers
The routing paths are structured under `/api/v1`:
* **Auth Route (`/api/v1/auth/*`)**: Coordinates standard logins, registration, email token validation, OAuth callbacks, and token refreshes.
* **User Profile Route (`/api/v1/users/*`)**: Manages profile changes, address books, and coach request hooks.
* **Fitness Modules (`/api/v1/workout/*`, `/api/v1/nutrition/*`)**: Standard CRUD logging routes secured by client verification policies.
* **Coach Services (`/api/v1/coach/*`)**: Handles client rosters, unlinking hooks, and adherence logs.
* **Knowledge Base Route (`/api/v1/knowledge/*`)**: Coordinates resource document listings and Supabase uploads.
* **Payments Route (`/api/v1/payments/*`)**: Maps Stripe checkout creation and webhook callbacks.
* **Admin Module (`/api/v1/admin/*`)**: Global user list audits, suspension toggles, and payment directories.

---

## 4. Database Schema & Index Design (Mongoose)

MongoDB models are configured in `server/models` utilizing indices to achieve latency targets (<50ms query times):

### 4.1 Collection Indexes & Rules

#### Users Collection (`users`)
* **Indexes**:
  * `{ username: 1 }` (Unique, unique lookup)
  * `{ email: 1 }` (Unique, credentials verify)
  * `{ googleId: 1 }` (Unique, sparse, OAuth match)
  * `{ coachId: 1 }` (Index, fast client searches)
* **TTL / Expiry**:
  * `{ emailVerificationExpiry: 1 }` (Optional TTL index on verification states)

#### Workout Logs Collection (`workoutlogs`)
* **Indexes**:
  * `{ userId: 1, date: -1 }` (Compound index, fast client chronological lookup)
  * `{ coachId: 1 }` (Index, coach roster checks)

#### Nutrition Logs Collection (`nutritionlogs`)
* **Indexes**:
  * `{ userId: 1, date: -1 }` (Compound index, diet trend auditing)
  * `{ coachId: 1 }` (Index, coach overview reports)

#### Adherence Scores Collection (`adherencescores`)
* **Indexes**:
  * `{ userId: 1, coachId: 1, weekStartDate: -1 }` (Compound index, check-in history charts)

#### Payments Collection (`payments`)
* **Indexes**:
  * `{ userId: 1 }` (Index, customer transaction lookup)
  * `{ transactionId: 1 }` (Index, Stripe webhook mapping)

#### Notifications Collection (`notifications`)
* **Indexes**:
  * `{ recipientId: 1, isRead: 1 }` (Compound index, fast unread count queries)

---

## 5. API Specifications

### 5.1 Authentication APIs

#### Register User
* **Endpoint**: `POST /api/v1/auth/register`
* **Access**: Public
* **Request Body**:
  ```json
  {
    "username": "johndoe",
    "email": "john@example.com",
    "fullName": "John Doe",
    "phoneNumber": "+1234567890",
    "password": "securepassword",
    "role": "Customer"
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "60d011111111111111111111",
      "username": "johndoe",
      "email": "john@example.com",
      "fullName": "John Doe",
      "phoneNumber": "+1234567890",
      "role": "Customer",
      "isEmailVerified": false
    },
    "message": "User registered successfully. Please verify your email."
  }
  ```

#### Verify Email Address
* **Endpoint**: `GET /api/v1/auth/verify-email/:token`
* **Access**: Public
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Email verified successfully"
  }
  ```

#### Login User
* **Endpoint**: `POST /api/v1/auth/login`
* **Access**: Public
* **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "securepassword"
  }
  ```
* **Success Headers**: `Set-Cookie: accessToken=...; HttpOnly; Secure; SameSite=Strict`
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "_id": "60d011111111111111111111",
        "username": "johndoe",
        "email": "john@example.com",
        "fullName": "John Doe",
        "role": "Customer",
        "isEmailVerified": true
      },
      "accessToken": "eyJhbGciOi...",
      "refreshToken": "eyJhbGciOi..."
    },
    "message": "User logged in successfully"
  }
  ```

#### Rotate Refresh Token
* **Endpoint**: `POST /api/v1/auth/refresh-token`
* **Access**: Public (Cookie Auth)
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "accessToken": "newAccessTokenString",
      "refreshToken": "newRefreshTokenString"
    },
    "message": "Access token refreshed"
  }
  ```

---

### 5.2 Workout & Nutrition APIs

#### Submit Workout Log
* **Endpoint**: `POST /api/v1/workout/logs`
* **Access**: Private (Verified Customer Only)
* **Request Body**:
  ```json
  {
    "date": "2026-06-04T00:00:00.000Z",
    "exercises": [
      {
        "exerciseName": "Bench Press",
        "sets": 4,
        "reps": 10,
        "weight": 80,
        "notes": "Felt good"
      }
    ],
    "overallNotes": "Solid session."
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "60d022222222222222222222",
      "userId": "60d011111111111111111111",
      "coachId": "60d033333333333333333333",
      "date": "2026-06-04T00:00:00.000Z",
      "exercises": [...],
      "status": "pending"
    }
  }
  ```

#### Review Workout Log
* **Endpoint**: `PATCH /api/v1/workout/logs/:id`
* **Access**: Private (Linked Coach Only)
* **Request Body**:
  ```json
  {
    "status": "reviewed",
    "overallNotes": "Increase weight on bench press next time."
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "60d022222222222222222222",
      "status": "reviewed",
      "overallNotes": "Increase weight on bench press next time."
    }
  }
  ```

---

### 5.3 Billing & Stripe Webhook APIs

#### Create Checkout Session
* **Endpoint**: `POST /api/v1/payments/create-checkout-session`
* **Access**: Private (Verified Customer Only)
* **Request Body**:
  ```json
  {
    "coachId": "60d033333333333333333333",
    "amount": 99.00
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "url": "https://checkout.stripe.com/c/pay/cs_test_..."
    }
  }
  ```

#### Stripe Webhook Receiver
* **Endpoint**: `POST /api/v1/payments/webhook`
* **Access**: Public (Verifies Stripe Event Signature)
* **Success Response (200 OK)**:
  ```json
  {
    "received": true
  }
  ```
