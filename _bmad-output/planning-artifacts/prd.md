# Product Requirements Document (PRD) - Pumpo-GP

## 1. Document Control
* **Product Name:** Pumpo
* **Module/Project:** Pumpo-GP (Graduate Project / Digital Fitness Coaching Platform)
* **Status:** Approved / Analyzed
* **Author:** Mary (BMAD Business Analyst)
* **Target Audience:** Engineering Team, UX Design Team, Project Stakeholders
* **Version:** 1.1.0
* **Date:** June 4, 2026

---

## 2. Product Vision & Objectives
Pumpo is a premium digital fitness coaching platform designed to bridge the gap between clients (**Customers**) and personal trainers (**Coaches**), overseen by platform operators (**Admins**). The platform's mission is to eliminate fragmented, unstructured fitness tracking (spreadsheets, text messages) by delivering a unified, real-time feedback loop. 

### Core Pillars
1. **Coach Efficiency & Roster Management:** Enable coaches to scale their roster (up to 30 clients) by providing real-time compliance dashboards and centralized log reviews.
2. **Elevated Client Adherence:** Motivate clients through daily workout and nutrition logs, direct access to premium coaching resources, and automated AI-assisted weekly progress assessments.
3. **Seamless Monetization:** Implement Stripe Checkout to handle coach-client subscriptions and checkouts securely.
4. **Governed Environment:** Provide platform operators with robust user directories, financial audit logs, and account moderation tools.

---

## 3. SaaS Scaling Metrics
To transition Pumpo into a production-grade SaaS, the platform is designed to sustain the following operational capacity and scaling targets:

* **Roster Scale**: Supporting 500+ active coaches, each managing up to 30 concurrent customers (15,000+ total active customers).
* **Database Volume**: Expected accumulation of ~500,000 workout and nutrition logs per year. Database structures must use sparse indexing, compound indexes, and pagination to maintain efficiency.
* **Concurrent Traffic**: Supporting 1,000+ concurrent active sessions at peak load.
* **API Throughput**: Capped and designed for 100 requests/sec average, with spike capacity up to 300 requests/sec.
* **Data Storage**: Supabase storage bucket capacity of 500GB+ for knowledge base PDF assets with quick CDN loading times.

---

## 4. User Personas
To ground the design and technical scope, the platform centers on three primary personas:

### A. Harriet the Health-Seeker (Customer)
* **Profile:** A busy professional looking for dedicated, structured coaching to reach her fitness goals (e.g., Fat Loss, Muscle Gain).
* **Needs:** Easy-to-use logs for daily meals and workouts, direct access to premium coaching resources, clear tracking of payment/subscription statuses, and weekly progress scores.
* **Pain Points:** Hard to keep track of workouts across different apps; lacks feedback loop from her trainer.
* **Jobs-to-be-Done (JTBD):** *"When I log my meals and workouts, I want my coach to review them easily and give me feedback, so that I stay accountable and reach my fitness goals."*

### B. Charlie the Coach (Coach)
* **Profile:** An independent personal trainer managing 15-30 clients.
* **Needs:** A unified list of all active/pending clients, ability to review workout and meal logs, tools to upload categorized PDFs to a digital library, and an easy way to score weekly progress.
* **Pain Points:** Spends hours texting clients for logs; tracking client monthly renewals and payments is disorganized.
* **Jobs-to-be-Done (JTBD):** *"When I review my clients' daily logs, I want a single dashboard that highlights pending items and calculates compliance, so that I can provide professional coaching in minutes rather than hours of texting."*

### C. Alice the Admin (Admin)
* **Profile:** Platform operator responsible for governance, financial audits, and safety.
* **Needs:** Paginated transaction audits, user directories, and capabilities to restrict/suspend violating or problematic accounts.
* **Pain Points:** Needs structural insight into payments and security control without manual database edits.
* **Jobs-to-be-Done (JTBD):** *"When a dispute or policy violation occurs, I want to quickly view the user's status and restrict their account with an audit trail reason, so that the platform remains safe and compliant."*

---

## 5. Comprehensive User Journeys

### 5.1 Journey 1: Handling Unverified Emails
```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant Frontend as Vite Frontend
    participant Server as Express Backend
    participant DB as MongoDB
    participant Email as Email Service

    Customer->>Frontend: Register (inputs email/password)
    Frontend->>Server: POST /api/v1/auth/register
    Server->>DB: Save User (isEmailVerified=false, generate token)
    Server-->>Email: Send verification email with token
    Server-->>Frontend: 201 Created (User saved, token sent)
    Customer->>Frontend: Attempt to view Dashboard or logs
    Frontend->>Server: GET /api/v1/users/profile or logs
    Note over Server: Auth Middleware detects isEmailVerified=false
    Server-->>Frontend: 403 Forbidden ("Email verification required")
    Frontend->>Frontend: Render Verification Prompt Page
    Customer->>Email: Click verification link
    Email->>Server: GET /api/v1/auth/verify-email/:token
    Server->>DB: Set isEmailVerified=true
    Server-->>Customer: Render verification success page
    Customer->>Frontend: Access Dashboard (authorized)
```

### 5.2 Journey 2: Payment Failures & Recovery
* **Trigger**: A Customer initiates checkout but their card is declined or the session expires.
* **Flow**:
  1. The Customer clicks "Pay Coach Subscription" on the Frontend.
  2. Frontend sends request `POST /api/v1/payments/create-checkout-session`.
  3. Server queries Stripe, registers a pending transaction in MongoDB, and returns the Stripe Checkout URL.
  4. Customer is redirected to Stripe Checkout.
  5. The Customer enters details but the card is declined, or they click "Cancel" to return.
  6. Stripe redirects to the `cancel_url` configured in the backend (e.g. `/checkout/cancel`).
  7. Frontend displays a detailed payment failure and recovery screen.
  8. The MongoDB `Payment` document status remains `pending` or is updated to `failed` upon Stripe webhook feedback.
  9. The Customer's subscription state remains inactive. The Coach is notified of the failed checkout, and the client receives a reminder notification to update their payment method.

### 5.3 Journey 3: Rate-Limiting Triggers
* **Trigger**: A client application makes excessive requests within a short timeframe (e.g. automated scraper or brute-force tool).
* **Flow**:
  1. An IP address issues requests exceeding 100 requests per 15 minutes to `/api` or 20 requests per 15 minutes to `/api/v1/auth`.
  2. The `express-rate-limit` middleware intercepts the request.
  3. Server responds with HTTP status code `429 Too Many Requests` and a message: *"Too many requests from this IP, please try again after 15 minutes"*.
  4. The frontend intercepts the 429 status and renders a global "Rate limit exceeded" toast/banner, blocking user operations until the cooldown window expires.

### 5.4 Journey 4: Account Restriction & Suspension
* **Trigger**: Admin suspends/restricts an account due to policy violation or payment dispute.
* **Flow**:
  1. Admin goes to Admin Panel, clicks "Restrict User" on user list.
  2. Frontend sends request `PATCH /api/v1/admin/user-status/:userId` with `isRestricted: true` and `restrictionReason: "Suspicious Activity"`.
  3. Server updates `isRestricted: true` and sets `restrictionReason`.
  4. The restricted user's active session is invalidated. On the next API request, the `auth` middleware detects `isRestricted === true` from the database.
  5. Server returns HTTP status code `403 Forbidden` with the restriction reason.
  6. Frontend automatically clears credentials, redirects to the login screen, and renders a modal stating that the account has been restricted.

---

## 6. Feature Dependencies & Architecture Map
```mermaid
graph TD
    %% Core Nodes
    Auth[1. Authentication & Registration]
    Verify[2. Email Verification]
    Profile[3. Profile setup & Address Book]
    Pay[4. Payments & Billing]
    Link[5. Coach-Client Linkage]
    Log[6. Workout & Nutrition Logging]
    Score[7. Adherence Scoring & AI Feedback]
    Doc[8. RAG Resource Library]
    Notif[9. In-app & Email Notifications]
    Admin[10. Admin Governance & Auditing]

    %% Relationships / Dependencies
    Auth --> Verify
    Verify --> Profile
    Verify --> Pay
    Pay -- Subscribed Status Required --> Link
    Link --> Log
    Log --> Score
    Score --> Notif
    Link --> Doc
    Admin --> Auth
    Admin --> Pay
```

---

## 7. Functional Requirements

### Module 7.1: Authentication & Account Verification
* **Req-01 (Standard Registration):** Users must be able to register with username, email, fullName, phoneNumber, password, and role selection ("Customer", "Coach").
  * *Code Link:* [register.schema.js](file:///e:/pumpo-GP/Shared/validations/register.schema.js)
* **Req-02 (Google OAuth):** Users can authenticate via Google OAuth, automatically matching/creating an account in the DB.
  * *Code Link:* [passport.js](file:///e:/pumpo-GP/server/config/passport.js)
* **Req-03 (Email Verification):** On registration, a verification email containing a temporary token is sent. Users cannot access restricted data without verification.
  * *Code Link:* [auth.controller.js](file:///e:/pumpo-GP/server/controllers/auth.controller.js)
* **Req-04 (Token Refreshing):** JWT-based authentication using short-lived Access Tokens (header/cookies) and long-lived Refresh Tokens (secure HTTP-only cookies).
  * *Code Link:* [auth.middleware.js](file:///e:/pumpo-GP/server/middleware/auth.middleware.js)

### Module 7.2: Client Profile & Health Characteristics
* **Req-05 (Personal Metrics):** Customers can specify height (cm), weight (kg), age, gender (Male/Female/Other), goals (e.g., Muscle Gain), and medical conditions (e.g., knee injury).
  * *Code Link:* [User.model.js](file:///e:/pumpo-GP/server/models/User.model.js)
* **Req-06 (Address Book):** Customers can maintain a list of billing/shipping addresses, selecting a default address.
  * *Code Link:* [user.controller.js](file:///e:/pumpo-GP/server/controllers/user.controller.js)

### Module 7.3: Relationship Management (Coaching Linkages)
* **Req-07 (Client Requesting):** Customers can request a Coach by specifying their Coach ID.
* **Req-08 (Email Linking):** Coaches can link a customer directly by sending a link request to the customer's email.
  * *Code Link:* [coach.controller.js](file:///e:/pumpo-GP/server/controllers/coach.controller.js)
* **Req-09 (Client Unlinking):** Both Coach and Customer can terminate their association, unsetting the `coachId` reference.

### Module 7.4: Workout Tracking
* **Req-10 (Workout Log Creation):** Customers can create daily workout logs containing an array of exercises (exerciseName, sets, reps, weight, notes) and overall notes.
  * *Code Link:* [WorkoutLog.model.js](file:///e:/pumpo-GP/server/models/WorkoutLog.model.js)
* **Req-11 (Status Workflow):** Workout logs start as `pending`. Once reviewed/annotated by the Coach, the status updates to `reviewed`.
* **Req-12 (Review and Annotation):** Coaches can update client workout logs, adding comments or changing statuses.
  * *Code Link:* [workout.controller.js](file:///e:/pumpo-GP/server/controllers/workout.controller.js)

### Module 7.5: Nutrition Tracking
* **Req-13 (Nutrition Log Creation):** Customers can submit daily nutrition logs containing meals (mealName, foods array, calories, protein, carbs, fat) and total daily calories.
  * *Code Link:* [NutritionLog.model.js](file:///e:/pumpo-GP/server/models/NutritionLog.model.js)
* **Req-14 (Review Workflow):** Nutrition logs support status transitions (`pending` to `reviewed`) managed by the Coach.

### Module 7.6: Adherence Scoring & AI Feedback
* **Req-15 (Adherence Tracking):** Coaches can submit a weekly score (0-100) assessing workout adherence and nutrition adherence for a specific client.
  * *Code Link:* [Score.model.js](file:///e:/pumpo-GP/server/models/Score.model.js)
* **Req-16 (AI-Assisted Feedback):** The platform generates (or supports entry of) AI-assisted feedback summaries based on the client's logged data to motivate them.

### Module 7.7: Knowledge Base (RAG Resource Library)
* **Req-17 (Asset Upload):** Coaches and Admins can upload educational PDFs to the library, categorizing them under `Training`, `Nutrition`, or `General`. Files are stored in Supabase Storage.
  * *Code Link:* [RAG.model.js](file:///e:/pumpo-GP/server/models/RAG.model.js)
* **Req-18 (Asset Access):** Customers can view and read the uploaded PDF resources relative to their categories.

### Module 7.8: Payments & Checkout
* **Req-19 (Stripe Checkout Session):** Customers can initiate a checkout session for an amount specified for a coach, generating a Stripe-hosted payment portal.
  * *Code Link:* [stripe.service.js](file:///e:/pumpo-GP/server/services/stripe.service.js)
* **Req-20 (Webhook Verification):** Stripe webhooks verify successful payments (`checkout.session.completed`), updating the database transaction record and mapping the payment status to `completed`.
  * *Code Link:* [payment.controller.js](file:///e:/pumpo-GP/server/controllers/payment.controller.js)

### Module 7.9: Admin Dashboard & Governance
* **Req-21 (Global Summary):** Admins can view system totals (Total Users, Coaches, Customers, Revenue) and recent activities.
  * *Code Link:* [admin.controller.js](file:///e:/pumpo-GP/server/controllers/admin.controller.js)
* **Req-22 (User Moderation):** Admins can view a paginated list of users and restrict/suspend an account with a written reason, or unrestrict/reactivate it.
* **Req-23 (Audit Trail):** Admins can view a paginated list of all system payments and Stripe transaction IDs.

### Module 7.10: Notifications & Alerts
* **Req-24 (Automated Alerts):** The system triggers real-time in-app notifications on key events:
  * `PAYMENT_RECEIVED`: Triggered when a customer checkout is successful.
  * `WORKOUT_LOG_SUBMITTED` / `NUTRITION_LOG_SUBMITTED`: Triggered when a customer logs daily progress, notifying the linked coach.
  * `CHECKIN_SUBMITTED`: Triggered when a coach saves a weekly score.
  * *Code Link:* [Notification.model.js](file:///e:/pumpo-GP/server/models/Notification.model.js)

---

## 8. Non-Functional Requirements

### 8.1 Security & Privacy
* **Hashing Standard**: All password credentials must be hashed via `bcrypt` with salt rounds of 10.
* **API Security**: APIs must be secured with JSON Web Tokens (JWT) mapped to role-based authorization middlewares (`authorizeRoles`).
* **Access Control**: Cross-cutting access controls (ABAC) must ensure client data (workout logs, nutrition logs, health profiles) is viewable ONLY by the customer who owns it, their linked coach, or platform Admins.
* **HTTP Protection**: Implement Helmet security headers, rate limiting (auth routes capped at 20 reqs/15m, api routes capped at 100 reqs/1m), and sanitization middlewares.
* **Cookie Standards**: Credentials, access tokens, and refresh tokens passed via cookies must use the `HttpOnly`, `Secure` (in production), and `SameSite=Strict` attributes to protect against XSS and CSRF attacks.

### 8.2 Performance & Database Constraints
* **Latency Targets**: 95% of database read queries must execute in <50ms. Standard API endpoint response times must be <200ms.
* **Pagination Standards**: Large queries (e.g., payment logs, user lists, workout logs) must support offset/limit pagination using database plugins (`mongoose-paginate-v2`). API responses must contain standardized pagination metadata.
* **Indices**: Indexed fields must include `username`, `email`, `googleId`, `coachId`, `userId`, and `recipientId` to guarantee fast query response times.

### 8.3 CORS Policies
* CORS configurations must explicitly list trusted origins (e.g. `process.env.CLIENT_URL`).
* Credentials must be enabled (`credentials: true`) to allow cross-origin cookie passing.
* Generic wildcards (`origin: "*"`) are strictly forbidden in production.

### 8.4 Globalization (i18n)
* The platform must support multi-language routing driven by client-side and backend translation files.
* Client localization is configured in `client/src/i18n` (React i18next), and backend localizations are mapped in `server/locales` (i18next-http-middleware).
* All user-facing alerts, verification emails, and error messages must dynamically load translations depending on the `Accept-Language` headers parsed by the server.

---

## 9. Epic & User Story Mapping

### Epic 1: Authentication & Verification
* **Story 1.1 (Standard Registration):** As a new visitor, I want to create an account selecting either the Customer or Coach role, so that I can access my respective platform dashboards.
  * *Acceptance Criteria:* Input validated via shared Zod schema. Returns JWTs.
* **Story 1.2 (OAuth Integration):** As a user, I want to sign in with Google OAuth, so that I can bypass typing passwords.
  * *Acceptance Criteria:* Auto-creates account in MongoDB on first login; subsequent logins redirect successfully.
* **Story 1.3 (Email Token Verification):** As a registered user, I want to receive a verification email, so that my account access is secured.
  * *Acceptance Criteria:* Access token blocked from restricted resources until token verified via `GET /verify-email/:token`.

### Epic 2: Logging & Adherence
* **Story 2.1 (Workout Log submission):** As a Customer, I want to log my exercises (names, sets, reps, weight) for the day, so that my coach knows I am training.
  * *Acceptance Criteria:* Generates workout log status as `pending`. Notifies coach.
* **Story 2.2 (Weekly Score submission):** As a Coach, I want to grade my client's weekly consistency (0-100) and input comments, so that they have guidance on their progress.
  * *Acceptance Criteria:* Creates `AdherenceScore` document. Triggers check-in notification.
