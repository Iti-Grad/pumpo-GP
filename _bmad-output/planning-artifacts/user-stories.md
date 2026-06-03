---
project_name: 'pumpo-GP'
user_name: 'Active'
date: '2026-06-03'
status: 'complete'
version: '1.0.0'
---

# User Stories Document - pumpo-GP

This document outlines the detailed user stories and acceptance criteria (Given-When-Then format) mapped directly to the Functional Requirements (FR) defined in the PRD and Epic Breakdown.

---

## Epic 1: User Authentication & Onboarding

### US1.1: Local User Registration (FR1)
* **As a** Visitor,
* **I want to** register an account by providing my full name, email, username, password, phone, and role (Customer, Coach, Admin),
* **So that** I can access my personalized space on the platform.
* **Acceptance Criteria**:
  * **Given** a visitor accesses the registration page on the client and submits registration data.
  * **When** the backend validates inputs using the `@pumpo/shared` register validation schema (enforcing email uniqueness, password strength, and correct camelCase properties).
  * **Then** the database inserts a new user record with role (default `"Customer"`), status `"ACTIVE"`, and `isEmailVerified: false`, returning a 201 standardized response.
  * **And** if validation fails or email/username already exists, the server throws an `ApiError` with a standard 400 or 409 status code.

### US1.2: Email Token Verification (FR2)
* **As a** Newly registered user,
* **I want to** verify my email address via an activation link,
* **So that** my account status is verified and active.
* **Acceptance Criteria**:
  * **Given** a user has received an activation token link at their registered email.
  * **When** they request `GET /api/v1/auth/verify-email/:token`.
  * **Then** the backend matches the token, marks `isEmailVerified: true` in the DB, and returns a success response.
  * **And** if the token is invalid or expired, the backend returns an `ApiError` with a 400 status.

### US1.3: Secure Local Login, Logout, and Token Refresh (FR3, FR4, FR5)
* **As a** Registered user,
* **I want to** log in with my username/email and password, automatically refresh my session, and log out securely,
* **So that** I can access the app features without my credentials leaking.
* **Acceptance Criteria**:
  * **Given** a user provides valid login credentials.
  * **When** they call `POST /api/v1/auth/login`.
  * **Then** the backend returns a 200 response with user info and issues secure, `httpOnly`, sameSite JWT cookies for `accessToken` and `refreshToken`.
  * **And** a request to `POST /api/v1/auth/refresh-token` with a valid refresh token generates a new access token and updates cookies.
  * **And** calling `POST /api/v1/auth/logout` invalidates the active refresh token in the DB and clears cookies on the browser.

### US1.4: Google OAuth 2.0 Integration (FR6)
* **As a** User,
* **I want to** log in or sign up using my Google account,
* **So that** I don't have to create and memorize another password.
* **Acceptance Criteria**:
  * **Given** a user selects "Sign in with Google" on the login screen.
  * **When** they successfully authenticate on Google's authentication page.
  * **Then** Passport.js handles the callback at `/api/v1/auth/google/callback`, creates a database record matching `googleId` if new, and redirects the browser to `/auth-success?token=...` with cookies set.

### US1.5: Profile Customization & Address Configuration (FR7, FR8, FR9)
* **As an** Authenticated user,
* **I want to** view/update my profile particulars and manage my address list,
* **So that** the platform displays customized data and defaults to my correct shipping/billing address.
* **Acceptance Criteria**:
  * **Given** a user is logged in with a valid JWT token.
  * **When** they send `GET /api/v1/users/profile`.
  * **Then** the service returns their details including roles, stats, and address array.
  * **And** a `PATCH /api/v1/users/update-profile` call updates their `fullName` and `phoneNumber`, validating format via shared schemas.
  * **And** `POST /api/v1/users/address` adds/updates an address, correctly setting `isDefault` flags across the address array.

---

## Epic 2: 1-on-1 Coaching Connections & Rosters

### US2.1: Customer Link/Assign Coach (FR10)
* **As a** Customer,
* **I want to** link a Coach to my profile by submitting their `coachId`,
* **So that** they can begin reviewing my activity.
* **Acceptance Criteria**:
  * **Given** an authenticated Customer is logged in.
  * **When** they submit `POST /api/v1/users/request-coach` with a valid `coachId`.
  * **Then** the backend updates the user's `coachId` reference in the database and returns the updated user record.

### US2.2: Coach client Roster Pagination & Details View (FR11, FR12, FR16, FR17)
* **As a** Coach,
* **I want to** view a paginated, filterable list of my clients and access their full profiles and dashboards,
* **So that** I can monitor their plan types, active statuses, and fitness objectives.
* **Acceptance Criteria**:
  * **Given** an authenticated Coach is logged in.
  * **When** they request `GET /api/v1/coach/my-customers` with page, limit, search, status, or planType.
  * **Then** the backend returns a paginated list of customers assigned to that coach.
  * **And** calling `GET /api/v1/coach/customer-details/:id` returns the full profile (including weight, height, age, medical conditions) of that client, enforcing coach-client ownership checks.

### US2.3: Coach Manually Creates Client Account (FR13)
* **As a** Coach,
* **I want to** manually register a new client profile,
* **So that** they are pre-linked to my roster and can access the platform under my supervision.
* **Acceptance Criteria**:
  * **Given** an authenticated Coach is logged in.
  * **When** they send a `POST /api/v1/coach/create-customer` with client details (email, fullName, planType, age, gender, goals).
  * **Then** the backend validates the fields (checking if email is unique), inserts a new user record with role `"Customer"`, sets the user's `coachId` to the Coach's ID, and returns the newly created client object.

### US2.4: Link Existing Client by Email (FR14)
* **As a** Coach,
* **I want to** link an existing customer account (that does not yet have a coach) to myself using their email address,
* **So that** I can manage their profile and track their logs.
* **Acceptance Criteria**:
  * **Given** an authenticated Coach is logged in.
  * **When** they submit `POST /api/v1/coach/link-customer` with a customer's email.
  * **Then** the backend finds the user record, verifies they are a Customer without an active `coachId`, updates their `coachId` to the Coach's ID, and returns the customer object.

### US2.5: Update and Unlink/Remove Customer (FR15)
* **As a** Coach,
* **I want to** edit my clients' details or remove (unlink) them from my active roster when coaching ends,
* **So that** my active client list remains accurate.
* **Acceptance Criteria**:
  * **Given** an authenticated Coach is logged in.
  * **When** they call `PATCH /api/v1/coach/customer-profile/:id` with updated profile data.
  * **Then** the backend updates the client details in the DB and returns the updated client record, validating ownership.
  * **And** requesting `DELETE /api/v1/coach/unlink-customer/:id` removes the `coachId` link (archives the relationship) and returns a success status.

### US2.6: Export Clients to CSV (FR18)
* **As a** Coach,
* **I want to** download my active client roster as a CSV file,
* **So that** I can view and analyze client records offline.
* **Acceptance Criteria**:
  * **Given** an authenticated Coach is logged in.
  * **When** they trigger `GET /api/v1/coach/export-customers`.
  * **Then** the server generates and returns a CSV payload (`customers.csv`) listing assigned client names, emails, statuses, planTypes, and registration dates.

---

## Epic 3: Daily Activity Logging & Review

### US3.1: Submit and Retrieve Daily Workout Logs (FR19, FR21)
* **As a** Customer,
* **I want to** record my training sessions with exercises, sets, reps, weight, and notes,
* **So that** my coach can monitor my training volume and execution.
* **Acceptance Criteria**:
  * **Given** an authenticated Customer is logged in.
  * **When** they send `POST /api/v1/workout/logs` with date, exercises array (exerciseName, sets, reps, weight, notes), and overallNotes.
  * **Then** the backend validates fields using the shared Zod schema, saves a new `WorkoutLog` record with status `"pending"`, automatically populates the user's `coachId`, and returns the created log object.
  * **And** calling `GET /api/v1/workout/logs` returns their workout history.

### US3.2: Submit and Retrieve Daily Nutrition Logs (FR20, FR21)
* **As a** Customer,
* **I want to** log my meals, calorie intakes, and macronutrients,
* **So that** my coach can verify my dietary compliance.
* **Acceptance Criteria**:
  * **Given** an authenticated Customer is logged in.
  * **When** they request `POST /api/v1/nutrition/logs` with date, meals array (mealName, foods, calories, protein, carbs, fat), and totalDailyCalories.
  * **Then** the backend validates fields, saves a new `NutritionLog` with status `"pending"`, links the current user's `coachId`, and returns the created nutrition log.
  * **And** calling `GET /api/v1/nutrition/logs` lists their nutrition history.

### US3.3: Coach Reviews and Annotates Logs (FR22)
* **As a** Coach,
* **I want to** review my clients' logs, update their status to reviewed, and add feedback notes,
* **So that** my clients receive guidance on their execution and nutrition.
* **Acceptance Criteria**:
  * **Given** an authenticated Coach is logged in.
  * **When** they request `PATCH /api/v1/workout/logs/:id` or `PATCH /api/v1/nutrition/logs/:id` with `status: "reviewed"` and `overallNotes: "..."`.
  * **Then** the backend verifies ownership, updates the database log, and returns the modified object.
  * **And** a real-time event notification is pushed to the client using Socket.io to alert the customer that their log has been reviewed.

### US3.4: Delete Activity Log (FR23)
* **As an** Authorized user (Customer or assigned Coach),
* **I want to** delete a workout or nutrition log entry,
* **So that** I can clean up incorrect submissions.
* **Acceptance Criteria**:
  * **Given** an authenticated user is logged in.
  * **When** they send `DELETE /api/v1/workout/logs/:id` or `DELETE /api/v1/nutrition/logs/:id`.
  * **Then** the backend verifies ownership (is the owner customer or their assigned coach) and deletes the log document.

---

## Epic 4: Weekly Performance Adherence & AI Feedback (RAG)

### US4.1: Upload and Manage PDF Knowledge Items (FR24)
* **As a** Coach or Admin,
* **I want to** upload PDF reference documents under a category and update/delete them,
* **So that** they are stored in Supabase storage and recorded in the database as references for AI.
* **Acceptance Criteria**:
  * **Given** a Coach or Admin is logged in.
  * **When** they make a `POST /api/v1/knowledge/` request with `multipart/form-data` containing title, category, and a pdf file.
  * **Then** the backend uploads the file to Supabase storage, creates a `KnowledgeBase` record containing the public URL, and returns the object.

### US4.2: Retrieve Knowledge Base Items (FR25)
* **As a** Logged-in user,
* **I want to** query the library of knowledge base items,
* **So that** I can access educational materials.
* **Acceptance Criteria**:
  * **Given** a logged-in user.
  * **When** they call `GET /api/v1/knowledge/` (optionally filterable by `category`).
  * **Then** the backend returns a list of knowledge base records matching the filters.

### US4.3: Submit Adherence Score & Generate AI Feedback (RAG) (FR26, FR27)
* **As a** Coach,
* **I want to** submit a weekly compliance score for a customer and generate automated AI feedback grounded in my uploaded knowledge files,
* **So that** my clients get personalized, data-backed weekly reviews.
* **Acceptance Criteria**:
  * **Given** an authenticated Coach is logged in.
  * **When** they submit `POST /api/v1/coach/adherence-score` (or `POST /api/v1/scores/`) with `userId`, `weekStartDate`, `workoutAdherence`, and `nutritionAdherence`.
  * **Then** the backend validates inputs, calls the AI service to run a RAG query matching the user's weekly logs against the coach's uploaded PDFs in the `KnowledgeBase`, generates `aiFeedback`, saves the `AdherenceScore` record, and returns it.

### US4.4: Customer Progress Analytics (FR28)
* **As a** Coach,
* **I want to** view analytical trend charts showing daily/weekly/monthly weight, nutrition calories, and performance changes for a client,
* **So that** I can adjust their plans based on long-term data trends.
* **Acceptance Criteria**:
  * **Given** a Coach is logged in.
  * **When** they call `GET /api/v1/coach/customer-progress/:id` with `period` (daily/weekly/monthly).
  * **Then** the system aggregates the customer's weight logs and calorie intakes from daily nutrition logs, returning an array of trend points sorted by date.

---

## Epic 5: Premium Billing & Platform Administration

### US5.1: Create Stripe Checkout Session (FR29)
* **As a** Customer,
* **I want to** upgrade to a premium plan by creating a Stripe Checkout Session for a specific coach upgrade amount,
* **So that** I can securely enter my credit card information.
* **Acceptance Criteria**:
  * **Given** an authenticated Customer is logged in.
  * **When** they make a `POST /api/v1/payments/create-checkout-session` request specifying `coachId` and `amount`.
  * **Then** the backend generates a Stripe Checkout Session, creates a local `Payment` record with status `"pending"`, and returns the Stripe checkout session ID and redirect URL.

### US5.2: Stripe Webhook Processing (FR30, FR32)
* **As the** Stripe payment gateway,
* **I want to** send checkout success events to the webhook URL,
* **So that** the platform can verify payment and upgrade the customer's plan automatically.
* **Acceptance Criteria**:
  * **Given** Stripe executes a webhook event callback at `POST /api/v1/payments/webhook`.
  * **When** the server captures the raw request payload in `req.rawBody` and validates the signature using the Stripe webhook secret.
  * **Then** the webhook service decodes the event, updates the corresponding `Payment` record status to `"paid"`, updates the upgraded Customer's `planType` to `"PREMIUM"`, and fires a WebSocket notification `paymentReceived` to the coach.

### US5.3: Verify Checkout Session & Success Page Redirect (FR31)
* **As a** Customer,
* **I want to** be redirected to a premium success landing page after a successful checkout,
* **So that** I can verify my upgrade status immediately.
* **Acceptance Criteria**:
  * **Given** a user is redirected from Stripe to `GET /api/v1/payments/success?session_id=...`.
  * **When** the server verifies the payment session status with Stripe.
  * **Then** it updates the database payment record, upgrades the user's plan to premium if not done yet, and returns a high-end, premium HTML success page.

### US5.4: Admin User Restriction & System Summary (FR33, FR34)
* **As an** Admin,
* **I want to** view global system stats (users, coaches, revenue) and restrict/delete accounts,
* **So that** I can moderate the platform and analyze revenue.
* **Acceptance Criteria**:
  * **Given** an authenticated Admin is logged in.
  * **When** they send `GET /api/v1/admin/summary`.
  * **Then** the backend returns global statistics (total users, total coaches, total customers, total revenue) and recent system activity logs.
  * **And** calling `PATCH /api/v1/admin/user-status/:userId` with `isRestricted: true` or `isDeleted: true` restricts/deletes the account and logs the restrictionReason in the DB.
