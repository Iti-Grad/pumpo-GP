# Project Map - Pumpo-GP Architecture

This document provides a complete map of the modules in the **Pumpo-GP** codebase, illustrating responsibilities, dependencies, data flows, request life-cycles, database transactions, external integrations, and key design decisions.

---

## 1. Authentication & Security Module

### Responsibility
Handles user registration, login, logout, OAuth2.0 authentication via Google, access and refresh token rotation, email verification, password reset, and account security checks (restriction/ban guards).

### Dependencies
- **Libraries**: `passport`, `passport-google-oauth20`, `jsonwebtoken`, `bcrypt`, `cookie-parser`
- **Models**: [User](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/User.model.js), [Profile](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Profile.model.js)
- **Services**: [AuthService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/auth.service.js), [EmailService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/email.service.js)

### Data Flow
```mermaid
sequenceDiagram
    participant C as Client
    participant A as AuthController
    participant S as AuthService
    participant DB as MongoDB
    participant ES as EmailService

    C->>A: POST /register (credentials)
    A->>S: registerUser(payload)
    S->>DB: Check existence (email/username)
    S->>S: Hash password (bcrypt) + Generate crypto verification token
    S->>DB: Save User & create Profile
    S->>ES: Send email (verification URL)
    S-->>A: Created User
    A-->>C: 201 Created (Please verify email)
```

### Request Flow
1. Client issues `POST /api/v1/auth/login`.
2. [validation.middleware.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/middleware/validation.middleware.js) runs Joi validation.
3. [auth.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/auth.controller.js) invokes `AuthService.loginUser`.
4. Password comparison runs using `bcrypt.compare`.
5. Access and Refresh tokens are signed.
6. Tokens are returned in both the JSON payload and HttpOnly, Secure, SameSite cookies.
7. Future requests include the Bearer token in the `Authorization` header, intercepted by `verifyJWT` middleware.

### Database Flow
- Writes to `users` and `profiles` collections.
- Stores hashed passwords and `emailVerificationToken`.
- Indexes: `email` (unique, lowercase), `username` (unique, lowercase), `googleId` (unique, sparse).

### External Services
- **Google OAuth 2.0 API**: Intercepted by Passport strategy for login delegation.
- **Nodemailer SMTP**: Dispatches email verifications and password reset links.

### Design Decisions
- **Token Rotation**: Refresh tokens are stored in the DB and validated on rotation to prevent token replay attacks.
- **Cookie Security**: Dynamic `sameSite: "none"` and `secure: true` are enabled in production if the client and server domains are on different registrable subdomains (e.g., frontend on Netlify/Vercel and backend on Heroku/Render).
- **Virtual Association**: User model exposes a virtual `profile` targeting the `Profile` model with `justOne: true` for clean populated queries.

---

## 2. User & Profile Management Module

### Responsibility
Updates customer physical and biometric data (weight, height, age, medical notes, goals), manages address structures, lists available coaches, and dispatches connection requests.

### Dependencies
- **Models**: [User](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/User.model.js), [Profile](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Profile.model.js)
- **Services**: [UserService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/user.service.js)

### Data Flow
- Clients fetch profiles via `GET /api/v1/users/profile`.
- Updates profile details via `PATCH /api/v1/users/update-profile`.
- Add addresses via `POST /api/v1/users/address` (which manages an array of addresses).

### Database Flow
- Updates fields directly in the `profiles` collection.
- Address arrays: Adding a default address runs a pre-save check (or query update) to toggle off `isDefault` on other addresses in the client profile.

### Design Decisions
- **Separated Schemas**: Split Auth data (`User`) from physical/biometric/coach metadata (`Profile`) to optimize security and search lookups.
- **Virtual Resolution**: The virtual resolver connects the user collection to profiles, keeping `User` documents lightweight and optimized for standard session verification.

---

## 3. Fitness Logging Module (Workout & Nutrition)

### Responsibility
Allows customers to log exercises (sets, reps, weight, notes) and daily meals (protein, carbs, fat, calories) and enables coaches to review and mark these logs.

### Dependencies
- **Models**: [WorkoutLog](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/WorkoutLog.model.js), [NutritionLog](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/NutritionLog.model.js)
- **Services**: [WorkoutService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/workout.service.js), [NutritionService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/nutrition.service.js)

### Request Flow
1. Customer requests `POST /api/v1/workout/logs`.
2. Middleware checks client role (`Customer`) and injects active `coachId`.
3. Validates structures using Joi schemas.
4. Controller invokes service to save log in pending state.
5. In-app Socket.io event alerts coach that a client has submitted a log.
6. Coach reads log and submits `PATCH /api/v1/workout/logs/:id` to update status to `reviewed`.

### Database Flow
- Writes documents directly to the `workoutlogs` and `nutritionlogs` collections.
- Stores exercise arrays as subdocuments within `WorkoutLog`.
- Indexes: `userId` (index), `coachId` (index), `date` (index).

### Design Decisions
- **Embedded Arrays**: Exercises and meals are modeled as embedded arrays within logs instead of separate collections, avoiding heavy relational joins and speeding up daily loading.
- **Pending/Reviewed Status**: Simplifies tracking of client submissions, giving coaches a central review queue.

---

## 4. Coach Management & Client Analytics

### Responsibility
Provides dashboards for coaches to track active rosters, review history, and calculate statistics (average calorie compliance, workout volumes).

### Dependencies
- **Models**: [User](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/User.model.js), [Subscription](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Subscription.model.js), [Score](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Score.model.js)
- **Services**: [CoachService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/coach.service.js), aggregations ([biometrics](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/aggregations/biometrics.aggregation.js), [checkin](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/aggregations/checkin.aggregation.js), [consistency](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/aggregations/consistency.aggregation.js), [nutrition](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/aggregations/nutrition.aggregation.js), [workout](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/aggregations/workout.aggregation.js))

### Database Flow
Uses MongoDB aggregation pipelines to process log statistics over selected date ranges:
- **Workout Aggregation**: Tallies completed sessions, workout days, and calculates total lifting volume in kg.
- **Nutrition Aggregation**: Computes average daily calories, protein, carbs, and fats.
- **Biometrics Aggregation**: Compares first and last logged weights to return weight delta.
- **Consistency Aggregation**: Computes overall compliance percentage (logged days vs days in period).

### Design Decisions
- **On-the-fly Aggregations**: Computes metrics in real-time using Mongoose aggregation pipes instead of pre-saving daily stats. This guarantees data accuracy even if a user edits past logs.
- **ABAC Security**: Guarded by `checkOwnership` and `verifyCoachOrClientAccess` middleware, ensuring coaches can only query analytics for users with active coaching subscriptions.

---

## 5. Stripe Payments & Subscriptions Module

### Responsibility
Manages package checkout generation, processes payments, coordinates subscription timelines, and links paying clients to coaches.

### Dependencies
- **Libraries**: `stripe`
- **Models**: [Payment](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Payment.model.js), [Subscription](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Subscription.model.js), [SubscriptionPackage](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/SubscriptionPackage.model.js)
- **Services**: [StripeService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/stripe.service.js)

### Data Flow
```mermaid
sequenceDiagram
    participant Client
    participant Backend
    participant Stripe API
    participant WebhookListener

    Client->>Backend: POST /create-checkout-session (packageId)
    Backend->>Stripe API: Create session (meta: coachId, userId, packageId)
    Stripe API-->>Backend: Return session URL
    Backend-->>Client: Return URL
    Client->>Stripe API: Complete payment on Stripe page
    Stripe API-->>Client: Redirect to /payment/success?session_id=XYZ
    Client->>Backend: GET /verify-session/XYZ OR success route
    Stripe API->>WebhookListener: POST /webhook (checkout.session.completed)
    Note over Backend, WebhookListener: Both handlers process fulfillment securely (upsert via transaction ID)
```

### Database Flow
- Writes transaction logs to `payments` and timelines to `subscriptions`.
- Updates `coachId` and `subscriptionStatus = "active"` in the user's `Profile` document.

### External Services
- **Stripe SDK**: Handles card authorizations, checkout UI generation, and signature verifications.

### Design Decisions
- **Double-Fulfillment Protection**: Updates are initiated by both the success redirect handler (instant UI feedback) and the raw webhook (background check). Duplicate processing is prevented by:
  1. Deactivating older active subscriptions.
  2. Querying `Payment.findOne({ transactionId: session.payment_intent })`.
  3. Running `findOneAndUpdate` upsert queries.
- **Raw Body Handling**: Explicitly mounts a global body verify parser in `index.js` to preserve `req.rawBody` buffer strictly for signature verification.

---

## 6. RAG & Knowledge Base Module

### Responsibility
Allows coaches to upload research/educational PDF documents to Supabase Storage, saving titles and categorizations ("Nutrition", "Training", "General") in MongoDB for customer lookup.

### Dependencies
- **Libraries**: `@supabase/supabase-js`, `multer`
- **Models**: [RAG](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/RAG.model.js)
- **Services**: [StorageService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/storage.service.js), [KnowledgeService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/knowledge.service.js)

### Database Flow
- Uploads binary file buffers to Supabase `pdf-library` bucket.
- Stores document metadata and public bucket URLs in the `knowledgebases` collection.

### Design Decisions
- **Decoupled PDF Storage**: Offloads large files to cloud buckets, keeping the database lightweight and queries fast.
- **Multer Memory Storage**: Files are processed entirely in-memory using `multer.memoryStorage()`. They are sent directly as buffers to Supabase, eliminating local disk clutter and preventing local OS storage vulnerabilities.

---

## 7. AI Analysis & RAG Orchestration Module

### Responsibility
Orchestrates automated weekly/monthly check-ins, evaluates consistency metrics, generates personalized recommendations, and suggests plan changes.

### Dependencies
- **Libraries**: `@google/generative-ai` (Gemini API), Langflow API endpoints
- **Services**: [ContextBuilderService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/contextBuilder.service.js), [LangflowService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/langflow.service.js), [AnalysisService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/analysis.service.js), [RecommendationService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/recommendation.service.js), [PlanAdjustmentService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/planAdjustment.service.js)

### Data Flow
```mermaid
graph TD
    UserLogs[User Logs & Plans] -->|Aggregate| ContextBuilder[ContextBuilderService]
    ContextBuilder -->|Verify| ContextValidator[ContextValidatorService]
    ContextValidator -->|Validated Context| PromptBuilder[Prompt Builder]
    PromptBuilder -->|Compiled Prompt| LangflowService[LangflowService]
    LangflowService -->|REST HTTP| Langflow[Langflow Flow API]
    Langflow -->|Raw AI Response| OutputValidator[Output Validators]
    OutputValidator -->|Verified Schema| DBSave[MongoDB Save]
```

### Sequential Orchestration Flow
The AI Analysis module is split into three distinct sequential steps:
1. **Analysis Step**: Calculates client compliance scores deterministically, sends context to Langflow, and receives a summary, strengths, weaknesses, and risk evaluation.
2. **Recommendation Step**: Triggered after the Analysis document is saved. Sends the context and analysis to Langflow to generate 3-6 actionable recommendations (category, title, reason, action, priority).
3. **Plan Adjustment Step**: Proposes specific changes to active workout and nutrition plans based on the generated recommendations. Clones and modifies plan variables (e.g. increase weight/reps) inside a session transaction once approved by the coach.

### Design Decisions
- **Deterministic-First Calculation**: Adherence scores (workout completed vs planned, average calories vs target) are computed programmatically rather than letting the LLM calculate them. This eliminates math hallucinations.
- **Strict Validation Rules**: AI JSON outputs are validated by dedicated validators (`analysis.validator.js`, `recommendation.validator.js`, `planAdjustment.validator.js`). A malformed or empty output raises a `500 ApiError` and blocks database saving.
- **Optimistic Concurrency**: The plan adjustment proposal stores the target plan version. If the coach approves a proposal but the plan was modified in the meantime, approval is rejected (`409 Conflict`) to prevent overwriting updates.

---

## 8. Real-time Communication & Notifications Module

### Responsibility
Dispatches real-time UI notifications via Socket.io and schedules automated daily plan reminders and old read notification cleanups.

### Dependencies
- **Libraries**: `socket.io`
- **Models**: [Notification](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Notification.model.js)
- **Services**: [NotificationService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/notification.service.js)

### Data Flow
- In-app triggers (new workout submission, payment completion) invoke `NotificationService.sendNotification`.
- Saves notification details in MongoDB.
- Emits real-time messages over Socket.io namespaces.
- Daily scheduler ([scheduler.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/utils/scheduler.js)) checks for missing logs and dispatches daily reminders, and purges read alerts older than 30 days.

### Design Decisions
- **Unified Alert Delivery**: Blends persistent database notification history with instant real-time Socket.io transmissions.
- **Lightweight Cron Fallback**: Built using JavaScript's native `setInterval` and `setTimeout` loop. This avoids heavy external cron libraries, keeping the Node.js process lightweight.
