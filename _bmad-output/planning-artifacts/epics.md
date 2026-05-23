---
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - "d:/pumpo-GP/_bmad-output/project-context.md"
  - "d:/pumpo-GP/_bmad-output/planning-artifacts/architecture.md"
  - "C:/Users/Active/.gemini/antigravity-ide/brain/0dc97a07-551d-48c5-a4c5-3815dd590e3a/domain_model.md"
  - "d:/pumpo-GP/api_reference.md"
  - "d:/pumpo-GP/auth_api_reference.md"
  - "d:/pumpo-GP/coach_api_reference .md"
  - "d:/pumpo-GP/coach_clients_api_reference.md"
  - "d:/pumpo-GP/payment_api_reference.md"
  - "d:/pumpo-GP/user_mangment_api_reference.md"
---

# pumpo-GP - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for pumpo-GP, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: **User Registration** - Users must be able to register an account with fullName, email, username, password, phoneNumber, and role (Customer, Coach, Admin).
FR2: **Email Verification** - The system must support email verification via a token sent to the user's email.
FR3: **User Login** - Users must be able to log in using their email/username and password, returning an access token and refresh token (also saved in secure cookies).
FR4: **User Logout** - Users must be able to log out, invalidating their session tokens.
FR5: **Token Refresh** - The system must support JWT access/refresh token rotation using cookies or body payloads.
FR6: **Google OAuth** - Users must be able to register and log in via Google OAuth, redirecting to a success route on success.
FR7: **User Profile Retrieval** - Users must be able to view their profile, including age, weight, height, gender, medical conditions, goals, and addresses.
FR8: **User Profile Update** - Users must be able to update their fullName and phoneNumber.
FR9: **Address Management** - Users must be able to add/update their address (addressLine1, city, state, postalCode, country, isDefault).
FR10: **Link Coach** - Customers must be able to request or link a Coach by their coachId.
FR11: **List Coach's Customers** - Coaches must be able to view a paginated list of their assigned customers, filterable by status (`ACTIVE`, `INACTIVE`, `ARCHIVED`), planType, and searchable by name/email.
FR12: **View Customer Details** - Coaches must be able to view the full profile details of their assigned customers.
FR13: **View Customer Logs** - Coaches must be able to view a paginated list of workout, nutrition, and water logs submitted by their assigned customers.
FR14: **Submit Adherence Score** - Coaches must be able to submit a weekly adherence score (workout adherence 0-100, nutrition adherence 0-100) and AI feedback for their customers.
FR15: **Coach Dashboard Summary** - Coaches must be able to view a high-level dashboard summary (total customers, new customers last 7 days, inactive customers, pending logs, total revenue, revenue change %, active plans, avg adherence, unread notifications count).
FR16: **Manually Create Customer** - Coaches must be able to manually create a customer account (email, fullName, planType, age, gender, goals) and link them.
FR17: **Link Customer by Email** - Coaches must be able to link an existing customer (without a coach) using their email address.
FR18: **Unlink Customer** - Coaches must be able to unlink/remove a customer from their roster (archives the relationship).
FR19: **Customer Progress Analytics** - Coaches must be able to view progress charts (average calories, average weight) for a specific client over various periods (7d, 30d, 90d).
FR20: **Update Client Profile** - Coaches must be able to update a client's fitness profile data (age, weight, height, gender, goals, planType, status, medical conditions).
FR21: **Export Customer List** - Coaches must be able to export their client list as a CSV file.
FR22: **Recent Activity Feed** - Coaches must be able to view a unified feed of recent activities (workouts, nutrition, payments, notifications) across all their customers.
FR23: **Submit Workout Log** - Customers must be able to create a workout log specifying date, list of exercises (name, sets, reps, weight, notes), and overall notes. Defaults to `"pending"` status.
FR24: **Submit Nutrition Log** - Customers must be able to create a nutrition log specifying date, list of meals (name, foods, calories, protein, carbs, fat), and total daily calories. Defaults to `"pending"` status.
FR25: **Get Logs** - Customers must be able to view all their workout and nutrition logs, and coaches must be able to view them for their clients.
FR26: **Review/Update Log** - Coaches must be able to review and update logs (updating overall notes and changing status to `"reviewed"`).
FR27: **Delete Log** - Customers/coaches must be able to delete activity logs.
FR28: **Upload Knowledge Item** - Coaches/Admins must be able to upload PDF documents as knowledge items under categories (`"Nutrition"`, `"Training"`, `"General"`).
FR29: **Retrieve Knowledge Items** - Users must be able to search and retrieve knowledge items, optionally filtered by category.
FR30: **Update/Delete Knowledge Item** - Coaches/Admins must be able to update title/category or delete knowledge items.
FR31: **Create Checkout Session** - Customers must be able to initiate a Stripe checkout session for a coach upgrade.
FR32: **Stripe Success Redirect** - The system must handle Stripe redirect callbacks, verifying the session and showing a premium success page.
FR33: **Verify Stripe Session** - The system must verify checkout sessions by ID and update the customer's record to `"paid"` status.
FR34: **Stripe Webhook** - The backend must handle real-time Stripe webhooks (e.g. for payments/subscriptions) and update database records.
FR35: **Manual Payments** - Admins must be able to manually create payment records.
FR36: **View Payments** - Users must be able to view their payments (customers see their own, coaches see payments from their clients, admins see all payments).
FR37: **Admin Summary** - Admins must be able to view system statistics (total users, total coaches, total customers, total revenue) and recent activity.
FR38: **Update User Status** - Admins must be able to delete, restrict (with reason), or unrestrict users.

### NonFunctional Requirements

NFR1: **Node ESM Compatibility** - All server files must use ES modules with explicit file extensions for relative imports to prevent runtime import failures.
NFR2: **Express 5 Compatibility** - Server routing and validation must be compatible with Express 5.2.1; legacy middleware like `express-mongo-sanitize` is forbidden.
NFR3: **Stripe Webhook Raw Payload** - Stripe webhook handler must parse the raw request body payload (`req.rawBody`) for signature validation.
NFR4: **Real-time Session Verification** - API endpoints and WebSockets must validate user sessions using the same JWT access/refresh token mechanism. Sockets must validate sessions before establishing connection rooms.
NFR5: **Secure JWT Storage** - JWT access and refresh tokens must be stored in secure, `httpOnly` cookies with `secure` flags in production.
NFR6: **API Rate Limiting** - The API must enforce global rate limiting under `/api/` (100 requests per 15-minute window per IP) to mitigate DDoS/brute-force attacks.
NFR7: **Security Headers** - Standard security response headers must be set using Helmet middleware.
NFR8: **Database Indexing** - MongoDB collections must have indexes defined on heavily queried fields (`email`, `userId`, `coachId`, `status`, `planType`, `googleId`, `lastActivityAt`, `performanceScore`).
NFR9: **Decoupled Architecture** - REST controllers and GraphQL resolvers must delegate core database queries and domain logic to the shared services layer under `server/services/` to avoid data drift.
NFR10: **Symmetric Validation** - Data validation must use the shared `@pumpo/shared` workspace schemas to ensure client-side form validation matches backend parsing.
NFR11: **MUI CSS Theme Variables** - The client interface must utilize MUI v9 CSS custom properties and light/dark theme providers rather than hardcoding style definitions.
NFR12: **Localization Setup** - Client and server must support localized resources (managed via `react-i18next` on client and `i18next-http-middleware` on server).

### Additional Requirements

AR1: **Monorepo Workspaces** - Monorepo must be maintained as an npm workspaces setup containing `client`, `server`, and `Shared` packages.
AR2: **Dual Gateway Routing** - System must support REST endpoints under `/api/v1/` and Apollo GraphQL operations under `/graphql` referencing the same underlying services.
AR3: **Real-Time Notification Delivery** - Real-time notifications and activity feed events must be dispatched via Socket.io using camelCase event names (`newMessage`, `workoutLogSubmitted`, etc.) and JSON payloads.
AR4: **AI RAG Grounding** - KnowledgeBase collection PDFs must serve as grounding vectors for RAG-based AI feedback on weekly adherence scores.

### UX Design Requirements

None (No UX design document exists in the workspace).

### FR Coverage Map

- FR1: Epic 1 - User Registration
- FR2: Epic 1 - Email Verification
- FR3: Epic 1 - User Login (JWT)
- FR4: Epic 1 - User Logout
- FR5: Epic 1 - Token Refresh
- FR6: Epic 1 - Google OAuth Login
- FR7: Epic 1 - Retrieve Profile
- FR8: Epic 1 - Update Profile
- FR9: Epic 1 - Address Management
- FR10: Epic 2 - Request/Link Coach (Customer side)
- FR11: Epic 2 - List Coach's Customers
- FR12: Epic 2 - View Customer Details (Coach side)
- FR13: Epic 3 - View Customer Logs (Coach side)
- FR14: Epic 4 - Submit Adherence Score & AI Feedback
- FR15: Epic 2 - Get Coach Dashboard Summary
- FR16: Epic 2 - Create Client Account (Manual creation)
- FR17: Epic 2 - Link Client by Email
- FR18: Epic 2 - Unlink/Remove Customer
- FR19: Epic 4 - Get Customer Progress Analytics
- FR20: Epic 2 - Update Client Profile
- FR21: Epic 2 - Export Customer List (CSV)
- FR22: Epic 2 - Get Recent Activity Feed
- FR23: Epic 3 - Create Workout Log (Customer side)
- FR24: Epic 3 - Create Nutrition Log (Customer side)
- FR25: Epic 3 - Get All Workout/Nutrition Logs
- FR26: Epic 3 - Review/Update Log (Coach side)
- FR27: Epic 3 - Delete Activity Log
- FR28: Epic 4 - Upload Knowledge Item (PDF)
- FR29: Epic 4 - Retrieve Knowledge Items
- FR30: Epic 4 - Update/Delete Knowledge Item
- FR31: Epic 5 - Create Stripe Checkout Session
- FR32: Epic 5 - Stripe Success Redirect (Aesthetic landing page)
- FR33: Epic 5 - Verify Stripe Session status
- FR34: Epic 5 - Stripe Webhook parser
- FR35: Epic 5 - Create Manual Payment record
- FR36: Epic 5 - Get Payments list
- FR37: Epic 5 - Get Admin Dashboard Summary
- FR38: Epic 5 - Update User Status & Restriction

## Epic List

### Epic 1: User Authentication & Profile Onboarding
Enable all system roles to securely sign up, log in (using local accounts or Google Single-Sign-On), manage their personal/fitness profiles, and configure default shipping/billing addresses.
**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR6, FR7, FR8, FR9

### Epic 2: 1-on-1 Coaching Linkages & Rosters
Provide the core linkage system between Coaches and Customers, allowing customers to request a coach, coaches to link/unlink customers, manually create accounts, view recent cross-client activity feeds, and manage client profiles.
**FRs covered:** FR10, FR11, FR12, FR15, FR16, FR17, FR18, FR20, FR21, FR22

### Epic 3: Daily Activity Logging & Review
Enable customers to track their fitness progress via daily workout logs (exercises, sets, reps, weight) and nutrition logs (meals, foods, calories, macronutrients), and allow coaches to view, comment on, and mark these logs as reviewed.
**FRs covered:** FR13, FR23, FR24, FR25, FR26, FR27

### Epic 4: Weekly Performance Adherence & AI Feedback
Provide coaches with tools to submit weekly workout/diet compliance scores and generate automated AI performance feedback grounded in PDF reference documents (Knowledge Base RAG), plus client progress analytics.
**FRs covered:** FR14, FR19, FR28, FR29, FR30

### Epic 5: Premium Billing & Platform Administration
Enable customers to purchase premium coaching upgrades via Stripe checkout sessions, receive real-time webhook events, track payment logs, and allow admins to view global revenue metrics and restrict/unrestrict accounts.
**FRs covered:** FR31, FR32, FR33, FR34, FR35, FR36, FR37, FR38

## Epic 1: User Authentication & Profile Onboarding

**Priority:** High (Core Foundation)
**Dependencies:** None

Enable all system roles to securely sign up, log in (using local accounts or Google Single-Sign-On), manage their personal/fitness profiles, and configure default shipping/billing addresses.

### Story 1.1: Local User Registration

As a visitor,
I want to sign up with my email, fullName, username, password, phone, and chosen role,
So that I can create a secure account on the platform.

**Acceptance Criteria:**

**Given** a visitor accesses the registration page on the client and submits registration data
**When** the backend validates inputs using the `@pumpo/shared` register validation schema (enforcing email unique constraints, password strength, and correct camelCase properties)
**Then** the database inserts a new user record with role (defaults to `"Customer"`), status `"ACTIVE"`, and `isEmailVerified` set to `false`, returning a standardized successful response
**And** if validation fails or email/username already exists, the server throws an `ApiError` with a standard format and error details

### Story 1.2: Email Token Verification

As a newly registered user,
I want to verify my email address via an activation link,
So that my account status is validated.

**Acceptance Criteria:**

**Given** a user has received an activation token link at their registered email
**When** they request `GET /api/v1/auth/verify-email/:token`
**Then** the backend matches the token, marks `isEmailVerified: true` in the DB, and returns a success response
**And** if the token is invalid or expired, the backend returns an `ApiError` with a 400 status

### Story 1.3: Secure Local Login, Logout, and Token Refresh

As a registered user,
I want to log in using my username or email and password, refresh my session automatically, and log out securely,
So that I can access my dashboard features without credentials leaking.

**Acceptance Criteria:**

**Given** a user provides valid login credentials
**When** the `POST /api/v1/auth/login` endpoint is called
**Then** the backend returns a 200 response with user info and issues secure, `httpOnly`, sameSite JWT cookies for `accessToken` and `refreshToken`
**And** a request to `POST /api/v1/auth/refresh-token` with a valid refresh token generates a new access token and updates cookies
**And** calling `POST /api/v1/auth/logout` invalidates the active refresh token in the DB and clears cookies on the browser

### Story 1.4: Google OAuth 2.0 Integration

As a user,
I want to register and log in using my Google account,
So that I do not have to create and memorize another local password.

**Acceptance Criteria:**

**Given** a user selects "Sign in with Google" on the login screen
**When** they successfully authenticate on Google's authentication page
**Then** Passport.js handles the callback at `/api/v1/auth/google/callback`, creates a database record matching `googleId` if new, and redirects the browser to `/auth-success?token=...`
**And** the user session cookies are set correctly, allowing the user to retrieve their profile

### Story 1.5: Profile Customization & Address Configuration

As an authenticated user,
I want to view/update my profile particulars and manage my address list,
So that the platform displays customized data and defaults to my correct shipping/billing address.

**Acceptance Criteria:**

**Given** a user is logged in with a valid JWT token
**When** they send `GET /api/v1/users/profile`
**Then** the service returns their details including roles, stats, and address array
**And** a `PATCH /api/v1/users/update-profile` call updates their fullName and phoneNumber, validating format via shared schemas
**And** `POST /api/v1/users/address` adds/updates an address, correctly setting `isDefault` flags across the address array

---

## Epic 2: 1-on-1 Coaching Linkages & Rosters

**Priority:** High (Core Coach Workflows)
**Dependencies:** Epic 1 (User Profiles and Authentication must exist to create client connections)

Provide the core linkage system between Coaches and Customers, allowing customers to request a coach, coaches to link/unlink customers, manually create accounts, view recent cross-client activity feeds, and manage client profiles.

### Story 2.1: Customer Requests/Links Coach

As a Customer,
I want to assign/link a Coach to my profile by submitting their `coachId`,
So that they can begin reviewing my activity.

**Acceptance Criteria:**

**Given** an authenticated Customer is logged in
**When** they make a `POST /api/v1/users/request-coach` request with a valid `coachId`
**Then** the backend links the Coach to the user record by updating `coachId`, and returns the updated user record
**And** if the `coachId` is invalid or refers to a non-coach user, an `ApiError` is returned

### Story 2.2: Coach Manually Creates Client Account

As a Coach,
I want to manually register a new client profile,
So that they are pre-linked to my roster and can access the platform under my supervision.

**Acceptance Criteria:**

**Given** an authenticated Coach is logged in
**When** they send a `POST /api/v1/coach/create-customer` with client details (email, fullName, planType, age, gender, goals)
**Then** the backend validates the fields (checking if email is unique), inserts a new user record with role `"Customer"`, sets the user's `coachId` to the Coach's ID, and returns the newly created client object
**And** if the email is already in use, the backend returns an error

### Story 2.3: Link Existing Client by Email

As a Coach,
I want to link an existing customer account (that does not yet have a coach) to myself using their email address,
So that I can manage their profile and track their logs.

**Acceptance Criteria:**

**Given** an authenticated Coach is logged in
**When** they submit `POST /api/v1/coach/link-customer` with a customer's email
**Then** the backend finds the user record, verifies they are a Customer without an active `coachId`, updates their `coachId` to the Coach's ID, and returns the customer object
**And** if the customer already has a coach or does not exist, it throws an appropriate `ApiError`

### Story 2.4: Coach Client Roster Pagination & Details View

As a Coach,
I want to view a paginated, filterable, and searchable list of my clients and access their full profiles,
So that I can monitor their plan types, active statuses, and fitness objectives.

**Acceptance Criteria:**

**Given** an authenticated Coach is logged in
**When** they request `GET /api/v1/coach/my-customers` with page, limit, search, status, or planType query params
**Then** the backend returns a paginated list of customers assigned to that coach matching the filters
**And** calling `GET /api/v1/coach/customer-details/:id` returns the full profile (including weight, height, age, medical conditions) of that specific client, enforcing coach-client ownership check

### Story 2.5: Update and Unlink/Remove Customer

As a Coach,
I want to edit my clients' fitness details and remove (unlink) them from my roster when coaching ends,
So that my client records remain accurate.

**Acceptance Criteria:**

**Given** an authenticated Coach is logged in
**When** they call `PATCH /api/v1/coach/customer-profile/:id` with updated profile data
**Then** the backend updates the client details in the DB and returns the updated client record, validating ownership
**And** requesting `DELETE /api/v1/coach/unlink-customer/:id` removes the `coachId` link (archives the relationship) and returns a success status

### Story 2.6: Coach Dashboard Summary & Activity Feed

As a Coach,
I want to see a high-level summary of my roster statistics and a real-time feed of recent customer activities,
So that I can quickly identify who requires attention.

**Acceptance Criteria:**

**Given** an authenticated Coach is logged in
**When** they retrieve `GET /api/v1/coach/dashboard-summary`
**Then** the system aggregates metrics (total customers, new customers last 7 days, inactive customers, pending logs count, revenue, average adherence, unread notifications) and returns it
**And** requesting `GET /api/v1/coach/recent-activity` returns a list of recent activities across all their clients sorted by timestamp

### Story 2.7: Export Clients to CSV

As a Coach,
I want to download my active client roster as a CSV file,
So that I can view and analyze client records offline.

**Acceptance Criteria:**

**Given** an authenticated Coach is logged in
**When** they trigger `GET /api/v1/coach/export-customers`
**Then** the server generates and returns a CSV payload (`customers.csv`) listing assigned client names, emails, statuses, planTypes, and registration dates

---

## Epic 3: Daily Activity Logging & Review

**Priority:** High (Core User Activity Logging)
**Dependencies:** Epic 2 (Coach/Customer connection must exist for coaches to view/review logs)

Enable customers to track their fitness progress via daily workout logs (exercises, sets, reps, weight) and nutrition logs (meals, foods, calories, macronutrients), and allow coaches to view, comment on, and mark these logs as reviewed.

### Story 3.1: Submit and Retrieve Daily Workout Logs

As a Customer,
I want to record my training sessions with exercises, sets, reps, weight, and notes,
So that my coach can monitor my training volume and execution.

**Acceptance Criteria:**

**Given** an authenticated Customer is logged in
**When** they send `POST /api/v1/workout/logs` with date, exercises array (exerciseName, sets, reps, weight, notes), and overallNotes
**Then** the backend validates fields using the shared Zod schema, saves a new `WorkoutLog` record with status `"pending"`, automatically populates the user's `coachId`, and returns the created log object
**And** calling `GET /api/v1/workout/logs` returns their workout history

### Story 3.2: Submit and Retrieve Daily Nutrition Logs

As a Customer,
I want to log my meals, calorie intakes, and macronutrients,
So that my coach can verify my dietary compliance.

**Acceptance Criteria:**

**Given** an authenticated Customer is logged in
**When** they request `POST /api/v1/nutrition/logs` with date, meals array (mealName, foods, calories, protein, carbs, fat), and totalDailyCalories
**Then** the backend validates fields, saves a new `NutritionLog` with status `"pending"`, links the current user's `coachId`, and returns the created nutrition log
**And** calling `GET /api/v1/nutrition/logs` lists their nutrition history

### Story 3.3: Coach Views Client Activity Logs

As a Coach,
I want to view a client's workout and nutrition logs,
So that I can evaluate their progress.

**Acceptance Criteria:**

**Given** an authenticated Coach is logged in
**When** they make a `GET /api/v1/coach/customer-logs/:id` request with `type` (workout/nutrition), page, and limit query params
**Then** the backend verifies the Coach is assigned to that customer ID, retrieves the customer's logs from the database, and returns them in a paginated list

### Story 3.4: Coach Reviews and Annotates Logs

As a Coach,
I want to review my clients' logs, update their status to reviewed, and add feedback notes,
So that my clients receive guidance on their execution and nutrition.

**Acceptance Criteria:**

**Given** an authenticated Coach is logged in
**When** they request `PATCH /api/v1/workout/logs/:id` or `PATCH /api/v1/nutrition/logs/:id` with `status: "reviewed"` and `overallNotes: "..."` (or partial updates)
**Then** the backend verifies ownership, updates the database log, and returns the modified object
**And** a real-time event notification is pushed to the client using Socket.io to alert the customer that their log has been reviewed

### Story 3.5: Delete Activity Log

As an authorized user (Customer or assigned Coach),
I want to delete a workout or nutrition log entry,
So that I can clean up incorrect submissions.

**Acceptance Criteria:**

**Given** an authenticated user is logged in
**When** they send `DELETE /api/v1/workout/logs/:id` or `DELETE /api/v1/nutrition/logs/:id`
**Then** the backend verifies ownership (is the owner customer or their assigned coach) and deletes the log document

---

## Epic 4: Weekly Performance Adherence & AI Feedback

**Priority:** Medium (Business Value & AI Automation)
**Dependencies:** Epic 3 (Daily workout/nutrition logs are needed to compute weekly adherence and generate RAG-based AI feedback)

Provide coaches with tools to submit weekly workout/diet compliance scores and generate automated AI performance feedback grounded in PDF reference documents (Knowledge Base RAG), plus client progress analytics.

### Story 4.1: Upload and Manage PDF Knowledge Items

As a Coach or Admin,
I want to upload PDF reference documents under a category and update/delete them,
So that they are stored in Supabase storage and recorded in the database as references for AI.

**Acceptance Criteria:**

**Given** a Coach or Admin is logged in
**When** they make a `POST /api/v1/knowledge/` request with `multipart/form-data` containing title, category, and a pdf file
**Then** the backend uploads the file to Supabase storage, creates a `KnowledgeBase` record containing the public URL, and returns the object
**And** calling `PATCH /api/v1/knowledge/:id` updates the title/category, while `DELETE /api/v1/knowledge/:id` deletes the database entry and Supabase file

### Story 4.2: Retrieve Knowledge Base Items

As an authenticated user,
I want to query the library of knowledge base items,
So that I can access educational materials.

**Acceptance Criteria:**

**Given** a logged-in user
**When** they call `GET /api/v1/knowledge/` (optionally filterable by `category`)
**Then** the backend returns a list of knowledge base records matching the filters
**And** calling `GET /api/v1/knowledge/:id` returns the specific record details

### Story 4.3: Submit Adherence Score & Generate AI Feedback (RAG)

As a Coach,
I want to submit a weekly compliance score for a customer and generate automated AI feedback grounded in my uploaded knowledge files,
So that my clients get personalized, data-backed weekly reviews.

**Acceptance Criteria:**

**Given** an authenticated Coach is logged in
**When** they submit `POST /api/v1/coach/adherence-score` (or `POST /api/v1/scores/`) with `userId`, `weekStartDate`, `workoutAdherence`, and `nutritionAdherence`
**Then** the backend validates the inputs (adherence bounds 0-100), calls the AI service to run a RAG query matching the user's weekly logs against the coach's uploaded PDFs in the `KnowledgeBase`, generates `aiFeedback`, saves the `AdherenceScore` record, and returns it
**And** if the score is updated via `PATCH /api/v1/scores/:id`, the updated score and AI feedback are returned

### Story 4.4: Get Adherence Scores History

As an authenticated user (Customer or assigned Coach),
I want to view the history of weekly adherence scores and AI reviews,
So that I can track compliance trends.

**Acceptance Criteria:**

**Given** an authenticated user
**When** they send `GET /api/v1/scores/` (optionally query by `userId` for coaches)
**Then** the backend retrieves the history of weekly adherence scores, verifying coach-client relationship if requested by a coach, and returns the array of scores

### Story 4.5: Customer Progress Analytics

As a Coach,
I want to view analytical trend charts showing daily/weekly/monthly weight, nutrition calories, and performance changes for a client,
So that I can adjust their plans based on long-term data trends.

**Acceptance Criteria:**

**Given** a Coach is logged in
**When** they call `GET /api/v1/coach/customer-progress/:id` with `period` (daily/weekly/monthly)
**Then** the system aggregates the customer's weight logs and calorie intakes from daily nutrition logs, returning an array of trend points sorted by date

---

## Epic 5: Premium Billing & Platform Administration

**Priority:** Medium (Monetization & Security Management)
**Dependencies:** Epic 1, Epic 2 (User profiles and coaching linkages are required to select a coach and upgrade plan levels)

Enable customers to purchase premium coaching upgrades via Stripe checkout sessions, receive real-time webhook events, track payment logs, and allow admins to view global revenue metrics and restrict/unrestrict accounts.

### Story 5.1: Create Stripe Checkout Session

As a Customer,
I want to upgrade to a premium plan by creating a Stripe Checkout Session for a specific coach upgrade amount,
So that I can securely enter my credit card information.

**Acceptance Criteria:**

**Given** an authenticated Customer is logged in
**When** they make a `POST /api/v1/payments/create-checkout-session` request specifying `coachId` and `amount`
**Then** the backend generates a Stripe Checkout Session, creates a local `Payment` record with status `"pending"`, and returns the Stripe checkout session ID and redirect URL
**And** if the request is invalid or missing fields, an `ApiError` is thrown

### Story 5.2: Stripe Webhook Processing

As a Stripe payment gateway,
I want to send checkout success events to the webhook URL,
So that the platform can verify payment and upgrade the customer's plan automatically.

**Acceptance Criteria:**

**Given** Stripe executes a webhook event callback at `POST /api/v1/payments/webhook`
**When** the server captures the raw request payload in `req.rawBody` and validates the signature using the Stripe webhook secret
**Then** the webhook service decodes the event, updates the corresponding `Payment` record status to `"paid"` (matching `transactionId`), updates the upgraded Customer's `planType` to `"PREMIUM"`, and fires a WebSocket notification `paymentReceived` to the coach
**And** if signature verification fails, it returns a 400 Bad Request status

### Story 5.3: Verify Checkout Session & Success Page Redirect

As a Customer,
I want to be redirected to a beautiful premium success landing page after a successful checkout,
So that I can verify my upgrade status immediately.

**Acceptance Criteria:**

**Given** a user is redirected from Stripe to `GET /api/v1/payments/success?session_id=...`
**When** the server verifies the payment session status with Stripe
**Then** it updates the database payment record, upgrades the user's plan to premium if not done yet, and returns a high-end, premium HTML success page
**And** calling `GET /api/v1/payments/verify-session/:id` programmatically verifies the session and returns detailed transaction properties (status, amount, date, email)

### Story 5.4: Payment Records History & Manual Entry

As an Admin or authorized user,
I want to record payments manually and query payment transaction logs,
So that I can manage financial records.

**Acceptance Criteria:**

**Given** an Admin makes a `POST /api/v1/payments/create` request
**When** they provide transaction info
**Then** the system inserts a manual `Payment` object
**And** calling `GET /api/v1/payments/all` (or `GET /api/v1/payments/:id`) returns the list or detail of payment records, checking role-based access control (Admins see all, coaches see client payments, customers see their own)

### Story 5.5: Admin User Restriction & System Summary

As an Admin,
I want to view global system stats (users, coaches, revenue) and restrict/delete accounts,
So that I can moderate the platform and analyze revenue.

**Acceptance Criteria:**

**Given** an authenticated Admin is logged in
**When** they send `GET /api/v1/admin/summary`
**Then** the backend returns global statistics (total users, total coaches, total customers, total revenue) and recent system activity logs
**And** calling `PATCH /api/v1/admin/user-status/:userId` with `isRestricted: true` or `isDeleted: true` restricts/deletes the account and logs the restrictionReason in the DB
