# Pumpo-GP Implementation Roadmap

This document outlines the sequential, multi-phase implementation roadmap for the Pumpo platform. The timeline is divided into five distinct sprints, mapping out task dependencies, milestones, and testing requirements to transition the codebase from development to production-grade SaaS.

---

## 1. Project Phase Dependencies

```mermaid
graph TD
    S1[Sprint 1: Auth & Core Setup] --> S2[Sprint 2: Profiles & Linkages]
    S2 --> S3[Sprint 3: Logs & Review Dashboards]
    S3 --> S4[Sprint 4: Scoring, AI Feedback & Storage]
    S4 --> S5[Sprint 5: Payments, Admin Dashboard & Notifications]
```

---

## 2. Sprint Breakdown

### Sprint 1: Base Setup & Authentication (Weeks 1-2)
* **Goal**: Establish the base codebase structure, database connections, and secure user registration/authentication mechanisms.
* **Core Tasks**:
  * Set up Node.js Express server boilerplate with Helmet, CORS, and logging middlewares.
  * Connect MongoDB via Mongoose and configure sparse/unique indices for the `User` model.
  * Implement Zod-driven request validation middlewares.
  * Write standard registration (`POST /api/v1/auth/register`) and bcrypt password hashing.
  * Implement email verification token generation, mailing transporter service, and token validation route.
  * Setup passport.js configuration and callback route for Google OAuth 2.0.
  * Implement Hybrid Token model: Access token verification (`verifyJWT`) and token rotation logic (`refreshAccessToken`).
* **Dependencies**: Setup database instance before registering users.
* **Deliverables / Verification**:
  * Passing Unit tests for model creations and password encryption.
  * Verified email transmission using mock SMTP servers (e.g. Mailtrap).
  * API endpoints register, login, and verify-email return expected JSON payloads.

---

### Sprint 2: Profiles, Addresses & Relationships (Weeks 3-4)
* **Goal**: Enable user profiles customization, address tracking, and core coach-client relationship links.
* **Core Tasks**:
  * Build customer health profile setup routes (`PATCH /api/v1/users/update-profile`) to capture biometrics (height, weight, age, goals).
  * Implement Address Book sub-documents schema and CRUD operations (`POST /api/v1/users/address`), ensuring only one default address is active.
  * Create coach dashboard listings endpoint.
  * Implement coach request endpoint for clients (`POST /api/v1/users/request-coach`) and coach linkage email controller (`POST /api/v1/coach/link-customer`).
  * Implement unlinking endpoint (`DELETE /api/v1/coach/unlink-customer/:id`).
* **Dependencies**: Requires Authentication model (Sprint 1) for user context.
* **Deliverables / Verification**:
  * Verify biometric inputs block negative values or invalid gender enums.
  * Address updates default flag resets existing records correctly.
  * Confirm that a user's `coachId` successfully maps to a Coach user record on linkage confirmation.

---

### Sprint 3: Core Log Modules (Workouts & Nutrition) (Weeks 5-6)
* **Goal**: Enable daily exercise and meal logging for clients alongside review tools for coaches.
* **Core Tasks**:
  * Create `WorkoutLog` and `NutritionLog` schemas with compound indexes (`userId` and `date`).
  * Implement client logs submission routes (`POST /api/v1/workout/logs`, `POST /api/v1/nutrition/logs`) with default `status: "pending"`.
  * Set up automatic coach association matching by fetching the client's `coachId` on log submission.
  * Build the Ownership Verification Middleware (`checkOwnership`) to enforce ABAC:
    * Customers can only read/write their own logs.
    * Coaches can only view and review logs of clients assigned to them.
  * Build review endpoints (`PATCH /api/v1/workout/logs/:id`, `PATCH /api/v1/nutrition/logs/:id`) for status updates and comments.
* **Dependencies**: Requires Coach-Client linkages (Sprint 2) to route logs to coaches.
* **Deliverables / Verification**:
  * Confirm that unauthorized users receive `403 Forbidden` if attempting to view another user's logs.
  * Verify status transitions successfully update from `pending` to `reviewed` upon coach interaction.

---

### Sprint 4: Scoring, AI Feedback & Storage (Weeks 7-8)
* **Goal**: Implement weekly coaching feedback loops and support resource sharing via cloud storage.
* **Core Tasks**:
  * Build `AdherenceScore` schemas to log weekly compliance metrics (0-100).
  * Build the weekly scoring endpoint (`POST /api/v1/coach/adherence-score`).
  * Integrate OpenAI / AI prompt helper service to generate compliance text based on workout/nutrition inputs.
  * Set up Supabase Storage file client to hold coach guides.
  * Build PDF upload endpoint (`POST /api/v1/knowledge`) supporting `multipart/form-data` file uploads.
  * Implement metadata listings (`GET /api/v1/knowledge`) filtered by categories (`Training`, `Nutrition`, `General`).
* **Dependencies**: Daily logs (Sprint 3) must be active for weekly compliance score calculations.
* **Deliverables / Verification**:
  * Verify file uploads restrict filetypes to PDFs and check max file size bounds (e.g. 10MB).
  * Verify AI feedback successfully compiles statistics from the client's workout logs during the target week.

---

### Sprint 5: Payments, Admin Dashboard & Governance (Weeks 9-10)
* **Goal**: Integrate secure monetization, system-wide admin control directories, and global in-app notifications.
* **Core Tasks**:
  * Integrate Stripe SDK and implement Checkout Session redirect creation (`POST /api/v1/payments/create-checkout-session`).
  * Implement Stripe Webhook receiver endpoint (`POST /api/v1/payments/webhook`) verification checks using raw request payloads.
  * Build transaction tracking databases updating payment states to `completed` on signature verification.
  * Build Admin directory APIs (`GET /api/v1/admin/users`, `GET /api/v1/admin/payments`) with offsets pagination.
  * Implement Admin moderation toggles (`PATCH /api/v1/admin/user-status/:userId`) supporting user suspensions and restriction reasons.
  * Create `Notification` schemas and dynamic alert trigger triggers across events (`PAYMENT_RECEIVED`, `WORKOUT_LOG_SUBMITTED`, etc.).
* **Dependencies**: High security standards (Sprint 1) and core logging tools (Sprint 3) must be complete.
* **Deliverables / Verification**:
  * Simulated webhook payloads verify signature checks block fake Stripe events.
  * Suspended users' JSON Web Tokens are successfully blocked by verifyJWT middleware, returning `403 Forbidden`.
  * In-app notifications register and toggle to `isRead: true` upon customer click.
