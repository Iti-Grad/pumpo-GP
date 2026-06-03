---
project_name: 'pumpo-GP'
user_name: 'Active'
date: '2026-06-03'
status: 'complete'
version: '1.0.0'
---

# Product Requirements Document (PRD) - pumpo-GP

## 1. Document Control & Metadata
* **Project Name**: pumpo-GP
* **Status**: Approved / Complete (Retroactively Generated)
* **Date**: 2026-06-03
* **Version**: 1.0.0
* **Author**: Senior Product Delivery Expert / AI Architect

---

## 2. Product Overview
**pumpo-GP** is a premium, full-stack 1-on-1 health and fitness coaching platform. The application bridges the gap between coaches and customers, enabling daily progress tracking (workout and nutrition logs), automated AI performance analysis grounded in a coaching knowledge base (RAG), real-time updates via WebSockets, and seamless monetization through Stripe. 

### Target Audience
1. **Customers**: Individuals seeking personalized fitness and nutrition coaching who want to log metrics, pay for upgrades, and receive AI-guided feedback.
2. **Coaches**: Fitness professionals managing client lists, reviewing logs, setting adherence targets, uploading knowledge guides, and tracking revenue.
3. **Administrators**: System coordinators monitoring platform health, user restrictions, and overall revenue metrics.

---

## 3. Scope of Features & Functional Requirements

### Epic 1: User Authentication & Onboarding
* **FR1: User Registration**: Visitors can register accounts by providing `fullName`, `email`, `username`, `password`, `phoneNumber`, and selecting a role (`Customer`, `Coach`, `Admin`). Default state is `isEmailVerified: false` and status `ACTIVE`.
* **FR2: Email Verification**: The system sends a verification token to the user's email. Requesting the verification route with a valid token marks the account as verified (`isEmailVerified: true`).
* **FR3: User Login**: Users can log in using `username` or `email` and password. The system responds with an access token and a refresh token, placing them in secure, HTTP-only cookies.
* **FR4: User Logout**: Logs the user out by clearing local cookies and invalidating the active refresh token in the database.
* **FR5: Token Refresh**: Enables automatic background token rotation using the refresh token stored in cookies or payload.
* **FR6: Google OAuth 2.0 Login**: Supports logging in and registering via Google single-sign-on using Passport.js, redirecting authenticated sessions to a frontend success route.
* **FR7: Profile Retrieval**: Logged-in users can retrieve their profiles, including demographics, physical statistics (age, weight, height, gender), and active status.
* **FR8: Profile Update**: Users can update their personal information (`fullName`, `phoneNumber`).
* **FR9: Address Management**: Users can manage an array of shipping and billing addresses, ensuring proper fallback handling for a default address.

### Epic 2: 1-on-1 Coaching Connections & Rosters
* **FR10: Link Coach**: Customers can request or assign a Coach to their account by submitting a valid `coachId`.
* **FR11: Coach client Roster**: Coaches can view a paginated, filterable, and searchable list of their assigned customers, filtered by status (`ACTIVE`, `INACTIVE`, `ARCHIVED`) and planType (`FREE`, `PREMIUM`).
* **FR12: View Customer Details**: Coaches can view the full profile details (including goals, age, gender, and medical conditions) of their assigned clients.
* **FR13: Manually Create Customer**: Coaches can register a new client profile manually, bypassing initial self-signup to speed up onboarding.
* **FR14: Link Customer by Email**: Coaches can claim and link an unassigned customer account using their email address.
* **FR15: Unlink Customer**: Coaches can detach a client from their roster, archiving the history.
* **FR16: Coach Dashboard Summary**: Coaches can view aggregate metrics: total customers, new customers (last 7 days), inactive customers, pending logs count, average adherence, and unread notifications.
* **FR17: Recent Activity Feed**: A unified stream of recent activity logs (workouts, nutrition, payments) across all clients assigned to the coach.
* **FR18: Export Client List**: Coaches can export their roster as a CSV file (`customers.csv`).

### Epic 3: Daily Activity Logging & Review
* **FR19: Submit Workout Log**: Customers can log exercises (name, sets, reps, weight, notes), date, and overall notes. Default status is `"pending"`.
* **FR20: Submit Nutrition Log**: Customers can log meals (name, foods, calories, protein, carbs, fat) and total daily calories. Default status is `"pending"`.
* **FR21: View Logs**: Customers can view their historical logs; coaches can view logs for their assigned clients.
* **FR22: Review Log**: Coaches can annotate logs with feedback notes and update their status to `"reviewed"`.
* **FR23: Delete Log**: Authorized users (owners and their coaches) can delete logs.

### Epic 4: Weekly Performance Adherence & AI Feedback (RAG)
* **FR24: Upload Knowledge Items**: Coaches/Admins can upload PDF documentation under categories (`"Nutrition"`, `"Training"`, `"General"`) stored in Supabase bucket storage.
* **FR25: Retrieve Knowledge Items**: Users can search and view uploaded knowledge articles.
* **FR26: Submit Adherence Score & AI Feedback**: Coaches grade a client's weekly compliance (workout and nutrition adherence scores: 0-100%). This triggers an AI service to execute a RAG query, evaluating the client's logs against the uploaded reference PDFs to write personalized feedback.
* **FR27: Get Adherence Scores History**: Users and their coaches can view compliance history trends.
* **FR28: Customer Progress Analytics**: Generates trend points (weight logs, caloric intakes) sorted by date for customer analytics charts (7d, 30d, 90d views).

### Epic 5: Premium Billing & Platform Administration
* **FR29: Create Stripe Checkout Session**: Customers can initiate upgrades, producing a Stripe Checkout redirect.
* **FR30: Stripe Webhook**: Captures success events to upgrade the customer's plan level to `"PREMIUM"` and notify the coach.
* **FR31: Verify Stripe Session**: Validates payments programmatically and presents a premium success landing page.
* **FR32: Payment Records History**: Users and coaches can view payment history (Admins see all records).
* **FR33: Admin Dashboard Summary**: Administrators can view system stats (total users, coaches, customers, overall revenue).
* **FR34: Update User Status**: Admins can restrict (ban/suspend with reason) or unrestrict users, as well as delete accounts.

---

## 4. Non-Functional Requirements (NFRs)
* **NFR1: Node ESM Imports**: All backend files must use native ES modules and explicitly declare extension types for relative imports (e.g. `import x from './y.js'`).
* **NFR2: Express 5 Routing**: Compatibility with Express 5.2.1 must be preserved. Legacy middleware like `express-mongo-sanitize` is prohibited.
* **NFR3: Stripe Webhook Payload**: Webhook verification must preserve and validate standard raw buffers (`req.rawBody`).
* **NFR4: Secure JWT Storage**: Token exchanges must rely on secure, `httpOnly`, `sameSite` cookies with SSL enforcement in production.
* **NFR5: Rate Limiting & Security Headers**: Helmet middleware is required, and global rate limits (100 requests per 15 mins per IP) are enforced under `/api/`.
* **NFR6: Database Indexing**: DB collections must define indexes on frequently joined/searched properties (`email`, `userId`, `coachId`, `status`, `planType`).
* **NFR7: Decoupled Service Architecture**: REST controllers and GraphQL resolvers must delegate core data operations to services (`server/services/`) to maintain data integrity.
* **NFR8: Shared Validation Aliasing**: Zod verification schemas must live in the `@pumpo/shared` package.
* **NFR9: MUI CSS Theme Variables**: Frontend components must use Material UI (v9) theme CSS variables to support fluid light/dark mode transitions.

---

## 5. System Architecture Integration
```
                     +---------------------------------------+
                     |             React Client              |
                     |  (Vite SPA, Material UI, Axios HTTP)  |
                     +---+-------------------------------+---+
                         |                               |
          REST HTTP API  |                               | Real-time Socket Events
          (e.g. /api/v1) |                               | (Socket.io Namespace)
                         v                               v
                     +---+-------------------------------+---+
                     |           Express Server              |
                     |   (Express 5, Apollo GraphQL, ESM)    |
                     +---+-------------------------------+---+
                         |                               |
                         | Mongoose Queries              | RAG Context & Embeddings
                         v                               v
                 +-------+--------+              +-------+-------+
                 | MongoDB (Atlas)|              | Supabase Storage /
                 |  (7 Collections)              | Open AI RAG Service
                 +----------------+              +---------------+
```

---

## 6. Success Metrics
1. **User Retention**: Over 80% customer engagement through weekly log compliance.
2. **Payment Conversion**: Conversion rate of free customers upgrading to premium coaching plans.
3. **AI Accuracy**: RAG-based performance reviews aligned with the coach's uploaded guidance documents.
4. **Performance**: API responses returning under 200ms; socket updates dispatched in real-time (<50ms).
