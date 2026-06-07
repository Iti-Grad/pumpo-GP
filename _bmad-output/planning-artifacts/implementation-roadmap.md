# Pumpo-GP Technical Implementation Roadmap
## Separated Profile Architecture

This document provides the sequential, multi-phase technical roadmap for the Pumpo platform. The roadmap outlines five distinct sprints designed to transition the system from its current state to a production-grade, multi-tenant SaaS application. It details task dependencies, database schemas, API paths, architectural trade-offs, and verification steps under the **Separated Profile** architecture.

---

## 1. Architectural Strategy: The Separated Profile Design

To prepare Pumpo for scale (~15,000+ active customers and 500+ active coaches), we are decoupling core **Authentication Credentials** from **Personal/Health Profiles**. 

### 1.1 Model Split Overview
*   **`User` Model (`User.model.js`)**: Holds authentication credentials, account state metadata (verification, restrictions, soft-deletion), and session tokens. Strictly optimized for security, high-throughput auth checks, and rapid token validation.
*   **`Profile` Model (`Profile.model.js`)**: Holds demographic characteristics, biometrics, address sub-documents, and relations (such as coach linkages). Optimized for searchability, pagination, and application-level queries.

```mermaid
classDiagram
    class User {
        +ObjectId _id
        +String username
        +String email
        +String password
        +String googleId
        +String role
        +Boolean isEmailVerified
        +Boolean isRestricted
        +Boolean isDeleted
        +Date createdAt
    }
    class Profile {
        +ObjectId _id
        +ObjectId userId (1:1 Ref)
        +String fullName
        +String phoneNumber
        +String avatar
        +ObjectId coachId (Ref User)
        +Array addresses
        +Number age
        +Number weight
        +Number height
        +String gender
        +String goals
    }
    User "1" -- "1" Profile : has
```

### 1.2 Key Trade-Offs (System Architect Perspective)
1.  **Write Path Complexity vs. Clean Decoupling**: Creating an account now requires writing two documents (`User` and `Profile`). To guarantee database consistency, we must execute these writes atomically using MongoDB Sessions/Transactions where replica sets are active, or handle application-level rollbacks.
2.  **Read Latency vs. Joins**: Decoupling means profile information is not automatically present on the `User` object. We will utilize Mongoose `.populate()` or aggregation `$lookup` stages. To stay under our `<50ms` query latency target, compound indexes (e.g., `{ userId: 1 }` and `{ coachId: 1 }`) are applied to the `profiles` collection.
3.  **Authentication Security (Soft-Delete Validation)**: Checking if a user is deleted (`isDeleted`) or suspended (`isRestricted`) must be done at the `verifyJWT` middleware. Since `isDeleted` has `select: false` by default, the middleware must explicitly query and select `+isDeleted +isRestricted` to prevent unauthorized requests.

---

## 2. Project Phase Dependencies

The implementation sequence enforces a strict bottom-up path where security and identity are established before logging and monetization are layered on.

```mermaid
graph TD
    S1[Sprint 1: Base Setup, Auth & JWT Rotation] --> S2[Sprint 2: Separated Profiles & Coach-Client Links]
    S2 --> S3[Sprint 3: Workouts & Nutrition Logging with ABAC]
    S3 --> S4[Sprint 4: Adherence Scoring, AI Feedback & Storage]
    S4 --> S5[Sprint 5: Stripe Integration, Admin Moderation & Notifications]
```

---

## 3. Sprint Breakdown

### Sprint 1: Base Setup & Robust Authentication (Weeks 1-2)
*   **Goal**: Establish the core Express framework, secure MongoDB connectivity, schema foundations, and a high-security authentication mechanism using JWT rotation and Google OAuth 2.0.
*   **Core Tasks**:
    1.  Initialize Express server with security headers (`helmet`), CORS configuration restricted to client origins, and standard request logs.
    2.  Configure Mongoose connection to MongoDB and establish global plugins (such as auto-transformation of JSON outputs to strip `__v` and format IDs).
    3.  Define the base `User` model (`User.model.js`) containing security/credential fields and omitting profile attributes.
    4.  Implement request validation middlewares using Zod schemas for registrations and logins.
    5.  Build standard registration (`POST /api/v1/auth/register`) with `bcrypt` (10 salt rounds) and account verification email flows (transporter mail setups and `GET /api/v1/auth/verify-email/:token`).
    6.  Set up Passport.js configuration and callback controllers for Google OAuth 2.0.
    7.  Implement the **Hybrid Token Model** with short-lived Access Tokens (in-memory/header transmission) and HttpOnly, SameSite=Strict Refresh Cookies.
    8.  Implement **Refresh Token Rotation (RTR)**: Verify incoming tokens, rotate them on swap, and include reuse detection (invalidate all active sessions if an old refresh token is replayed).
*   **Dependencies**: Database setup and basic env configuration must be completed.
*   **Verification & Deliverables**:
    *   **Unit Tests**: Verify password hashing works and that registration rejects duplicate emails/usernames.
    *   **Integration Tests**: Test the `/login` and `/refresh-token` paths, confirming that the Refresh Cookie is set with `HttpOnly` and `SameSite=Strict`.
    *   **Security Validation**: Attempt to reply with a rotated refresh token and verify that the user's active session is successfully revoked.

---

### Sprint 2: Separated Profiles & Linkage Management (Weeks 3-4)
*   **Goal**: Refactor the database structure to implement the Separated Profile model, manage customer physical metrics, track addresses, and handle coach-client requests and linkages.
*   **Core Tasks**:
    1.  Create the `Profile` schema (`Profile.model.js`) containing `userId`, `fullName`, `phoneNumber`, `avatar`, `coachId`, nested `addresses` arrays, and biometric metrics (`age`, `height`, `weight`, `gender`, `medicalConditions`, `goals`).
    2.  Refactor `User` schema (`User.model.js`) to strip all demographic and coach relationship fields.
    3.  Update the Auth Service (`auth.service.js`) and Google callback routes (`passport.js`) to atomically create matching `Profile` documents when users register.
    4.  Implement profile update route (`PATCH /api/v1/users/update-profile`) to capture biometric parameters.
    5.  Build Address Book nested routes (`POST /api/v1/users/address` and `DELETE /api/v1/users/address/:id`), enforcing that only one address is flagged as default at any time.
    6.  Create coach roster list endpoints (`GET /api/v1/users/coaches`).
    7.  Implement Coach Linkage Request flows: clients requesting a coach (`POST /api/v1/users/request-coach`) and coach roster acceptance actions, saving `coachId` inside the client's `Profile`.
    8.  Implement client unlinking (`DELETE /api/v1/coach/unlink-customer/:id`) to clear `coachId` from the profile.
*   **Dependencies**: Requires Sprint 1 Authentication structures to resolve user contexts.
*   **Verification & Deliverables**:
    *   **Database Seed Audit**: Run seed scripts and confirm `users` and `profiles` are successfully written as separate, linked collections.
    *   **Biometric Schema Checks**: Confirm updating weight/height blocks invalid boundaries (e.g., negative values) and enforces gender enum strings.
    *   **Address Management Test**: Create multiple addresses and verify that marking a new one as default resets the `isDefault` flag on other items.
    *   **Roster Validation**: Confirm coach lists fetch correctly and client-coach mapping resolves.

---

### Sprint 3: Core Log Modules & Attribute-Based Access Control (Weeks 5-6)
*   **Goal**: Enable workout and nutrition logging for customers, roster management for coaches, and strict access controls to prevent horizontal privilege escalation.
*   **Core Tasks**:
    1.  Define the `WorkoutLog` schema (`WorkoutLog.model.js`) with an embedded `exercises` array (exercise name, sets, reps, weight, notes) and overall feedback comments.
    2.  Define the `NutritionLog` schema (`NutritionLog.model.js`) with an embedded `meals` array (meal name, foods list, calories, macros) and a derived daily calorie accumulator.
    3.  Build client submission routes (`POST /api/v1/workout/logs` and `POST /api/v1/nutrition/logs`). On save, the backend must resolve the client's `Profile.coachId` and automatically inject it into the log document.
    4.  Build log retrieval endpoints (`GET /api/v1/workout/logs` and `GET /api/v1/nutrition/logs`) supporting offset/limit pagination.
    5.  Implement the Ownership Verification Middleware (`checkOwnership` or similar ABAC logic):
        *   Customers can only read or write logs they own (`log.userId === req.user._id`).
        *   Coaches can only read or update logs of customers currently assigned to them (`clientProfile.coachId === req.user._id`).
        *   Admins bypass validation checks.
    6.  Implement coach review and status patch endpoints (`PATCH /api/v1/workout/logs/:id` and `PATCH /api/v1/nutrition/logs/:id`) to update state from `pending` to `reviewed` and add comments.
*   **Dependencies**: Requires Coach-Client relationship links (Sprint 2) to resolve target logs routing.
*   **Verification & Deliverables**:
    *   **ABAC Integration Tests**: Verify that attempting to read another user's workout log returns a `403 Forbidden` response.
    *   **Roster Security Test**: Log in as Coach A and attempt to query or update a log owned by client of Coach B, verifying access is blocked.
    *   **Status Workflows**: Verify logs are created as `pending` and successfully transitions to `reviewed` upon coach submission.

---

### Sprint 4: Compliance Scoring, AI Feedback & Resource Library (Weeks 7-8)
*   **Goal**: Create progress summary structures, generate compliance reviews using AI integrations, and set up cloud storage file uploads for coach resources.
*   **Core Tasks**:
    1.  Define the `AdherenceScore` schema (`Score.model.js`) tracking week boundaries, workout scores, and nutrition scores (0-100 values).
    2.  Build weekly check-in endpoints (`POST /api/v1/coach/adherence-score`) allowing coaches to submit weekly progress evaluations.
    3.  Integrate AI prompt service (OpenAI SDK/Helper) to analyze workout and nutrition compliance and generate structured, motivational check-in suggestions.
    4.  Configure Supabase Storage client in the backend server config.
    5.  Build the PDF upload endpoint (`POST /api/v1/knowledge`) supporting `multipart/form-data` uploads, storing assets on Supabase CDN, and saving database records.
    6.  Implement categorized resource query routes (`GET /api/v1/knowledge`) filtered by `Training`, `Nutrition`, or `General`.
*   **Dependencies**: Core logging logs (Sprint 3) must be active for compliance calculation context.
*   **Verification & Deliverables**:
    *   **Storage Limits**: Attempt to upload a file with an invalid extension (e.g., `.exe` or `.jpg`) or exceeding size bounds (e.g., >10MB) and verify the backend blocks the operation.
    *   **AI Compliance Test**: Supply mock weekly logs and verify the AI prompt generator compiles sensible summaries from input parameters.
    *   **Score Indexing Audit**: Confirm compound index queries on `adherencescores` maintain execution times below the 50ms boundary.

---

### Sprint 5: Monetization, Admin Auditing & Global Governance (Weeks 9-10)
*   **Goal**: Integrate Stripe Checkout payment flows, configure secure webhook processors, implement admin management screens, and set up dynamic system notification triggers.
*   **Core Tasks**:
    1.  Integrate Stripe SDK and implement payment intent generation (`POST /api/v1/payments/create-checkout-session`).
    2.  Create Stripe Webhook Endpoint (`POST /api/v1/payments/webhook`) parsing raw payloads to verify Stripe signatures.
    3.  Create the `Payment` tracking schema (`Payment.model.js`) and update transaction logs to `completed` upon verification of webhook signatures.
    4.  Build Admin directory routes (`GET /api/v1/admin/users` and `GET /api/v1/admin/payments`) with offset pagination, resolving display names via `$lookup` joins on the `profiles` collection.
    5.  Build Admin user suspension control endpoint (`PATCH /api/v1/admin/user-status/:userId`) allowing admins to toggle `isRestricted` status and record reasons.
    6.  Update `verifyJWT` middleware to query MongoDB on every request to verify `isRestricted !== true` and `isDeleted !== true`, invalidating tokens if restricted.
    7.  Create the `Notification` schema (`Notification.model.js`) and configure triggers for key events (`PAYMENT_RECEIVED`, `WORKOUT_LOG_SUBMITTED`, `CHECKIN_SUBMITTED`, etc.).
*   **Dependencies**: All primary database models and authentication middlewares must be established.
*   **Verification & Deliverables**:
    *   **Stripe Webhook Signature Verification**: Send fake webhook requests without signatures or with mismatched payloads, and verify the backend rejects them with `400 Bad Request`.
    *   **Account Restriction Test**: Suspend a customer via the admin API. Verify that their next request returns `403 Forbidden` and forces a logout.
    *   **Notification Engine**: Verify that client check-in log completions write correct records in the database and trigger notifications.

---

## 4. Database Indexing & Query Latency Plan

To satisfy performance metrics (<50ms reads), the database schemas will maintain the following indexing strategies:

| Target Model | Index Definition | Primary Query Use Case |
| :--- | :--- | :--- |
| `User` | `{ username: 1 }` (Unique) | User login and lookup |
| `User` | `{ email: 1 }` (Unique) | Password recovery / Auth checks |
| `User` | `{ googleId: 1 }` (Unique, Sparse) | Social Authentication bypass |
| `Profile` | `{ userId: 1 }` (Unique) | Resolve display attributes on token verification |
| `Profile` | `{ coachId: 1 }` (Indexed) | Fetch coach roster profiles |
| `WorkoutLog` | `{ userId: 1, date: -1 }` (Compound) | Client chronological training log feed |
| `NutritionLog` | `{ userId: 1, date: -1 }` (Compound) | Client chronological calorie tracker feed |
| `AdherenceScore`| `{ userId: 1, coachId: 1, weekStartDate: -1 }` (Compound) | Historical client compliance metrics charts |
| `Notification` | `{ recipientId: 1, isRead: 1 }` (Compound) | Quick unread alert notifications counter |

---

## 5. Architectural Quality Standards

1.  **Strict Data Separation**: No user biographical details are to be stored in the `users` collection. All writes during account setup must construct both standard credentials and the associated profile document.
2.  **NoSQL Injection Safeguards**: All inputs on queries must be validated via Zod/Joi. Raw queries using MongoDB operators (`$ne`, `$gt`, etc.) in request parameters must be neutralized.
3.  **Role Verification**: Endpoints must use sequential middleware: `verifyJWT` first, then `authorizeRoles` matching roles exactly, followed by `checkOwnership` if specific resources are targeted.
4.  **Error Consistency**: Errors must be routed through the central Express `errorHandler` and formatted using the `ApiError` class, returning localized messages instead of raw database trace leaks.
