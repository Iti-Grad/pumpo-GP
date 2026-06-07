# Pumpo-GP User Stories Document

This document lists the user stories and detailed acceptance criteria for all ten platform epics, guiding both the development process and quality assurance checks.

---

## Epic 1: Authentication & Session Management

### Story 1.1: Standard Registration
* **Description**: As a prospective user (Customer or Coach), I want to register a new account, so that I can access my designated platform dashboard.
* **Acceptance Criteria**:
  * Must accept: `username`, `email`, `fullName`, `phoneNumber`, `password`, and `role`.
  * Must validate inputs via Zod schema:
    * `username`: String, lowercase, unique, trimmed, min 3 chars.
    * `email`: Valid email format, unique, lowercase, trimmed.
    * `fullName`: String, min 1 char, trimmed.
    * `password`: Minimum 6 characters.
    * `role`: Enum selector matching `"Customer"` or `"Coach"`. Defaults to `"Customer"`.
  * Upon validation success:
    * Saves user to database with `isEmailVerified: false`.
    * Hashes password via `bcrypt` (10 salt rounds).
    * Generates a random email verification token, hashes it, and stores it with a 24-hour expiration time.
    * Sends verification link to customer email.
    * Returns HTTP 201 Created with user details (excluding password/tokens).
  * Upon failure: Returns HTTP 400 Bad Request or HTTP 409 Conflict (duplicate email/username).

### Story 1.2: Email Token Verification
* **Description**: As a newly registered user, I want to verify my email address via the link sent to me, so that I can unlock dashboard access.
* **Acceptance Criteria**:
  * Triggered by `GET /api/v1/auth/verify-email/:token`.
  * Hashed token parameter must match the token stored in MongoDB.
  * Must verify that `emailVerificationExpiry` is greater than the current date/time.
  * If valid:
    * Set `isEmailVerified = true`.
    * Unset verification token and expiry fields.
    * Return HTTP 200 OK with success message.
  * If invalid or expired:
    * Return HTTP 400 Bad Request with error message.

### Story 1.3: Google OAuth Integration
* **Description**: As a user, I want to authenticate using my Google credentials, so that I can log in quickly without remembering a password.
* **Acceptance Criteria**:
  * Triggered by `GET /api/v1/auth/google` redirecting to Google.
  * Google OAuth callback parses the payload:
    * Matches user by Google profile email.
    * If first-time login: Creates user document, sets `isEmailVerified = true`, auto-generates username, and saves Google ID.
    * If returning user: Binds Google ID if missing, logs in.
  * Generates short-lived Access Token and long-lived Refresh Token.
  * Sets tokens in secure HttpOnly cookies.
  * Redirects to `${CLIENT_URL}/auth-success?token=${accessToken}`.

### Story 1.4: Hybrid Token Refreshing & Rotation
* **Description**: As an active user, I want the client app to automatically renew my access token using a refresh token, so that my user experience is not interrupted.
* **Acceptance Criteria**:
  * Triggered by `POST /api/v1/auth/refresh-token`.
  * Middleware reads the `refreshToken` from the secure HttpOnly cookie (or fallback body).
  * Validates the refresh token against the secret and checks if it matches the token stored on the User document in MongoDB.
  * If matched:
    * Rotates the token: Generates a brand new Access Token and a brand new Refresh Token.
    * Overwrites the old `refreshToken` on the database with the new one.
    * Updates cookie headers and returns HTTP 200 OK.
  * If unmatched or expired:
    * Unsets the database token reference (revocation).
    * Clears cookies and returns HTTP 401 Unauthorized.

---

## Epic 2: Profiles & Customization

### Story 2.1: Customer Health Characteristics Setup
* **Description**: As a Customer, I want to input and update my biometric and health details, so that my linked coach has the proper training context.
* **Acceptance Criteria**:
  * Restricted strictly to users with role `"Customer"`.
  * API accepts `PATCH /api/v1/users/update-profile`.
  * Inputs supported:
    * `age`: Number, must be positive.
    * `weight`: Number (kg), must be positive.
    * `height`: Number (cm), must be positive.
    * `gender`: Enum (`"Male"`, `"Female"`, `"Other"`).
    * `medicalConditions`: String.
    * `goals`: String.
  * Saves changes to user document. Returns HTTP 200 OK.

### Story 2.2: Address Book Management
* **Description**: As a Customer, I want to maintain multiple billing and shipping addresses, so that my invoicing and checkout processes are streamlined.
* **Acceptance Criteria**:
  * Triggered by `POST /api/v1/users/address`.
  * Accepts `addressLine1`, `addressLine2`, `city`, `state`, `postalCode`, `country`, and `isDefault` (Boolean).
  * If `isDefault` is checked as `true`, the system must query all user's existing address records and set their `isDefault` to `false` before saving the new default address.
  * Returns updated address list.

---

## Epic 3: Relationship & Coaching Linkages

### Story 3.1: Client Coach Request
* **Description**: As a Customer, I want to link to my coach by specifying their Coach ID, so that they can see my progress logs.
* **Acceptance Criteria**:
  * Triggered by `POST /api/v1/users/request-coach`.
  * Accepts `coachId`. Checks if the target coach exists and has role `"Coach"`.
  * Sets Customer's `coachId` field to the Coach's ID.
  * Triggers notification of type `NEW_MESSAGE` or custom linkage alert to the Coach.
  * Returns HTTP 200 OK.

### Story 3.2: Coach-Driven Email Client Linkage
* **Description**: As a Coach, I want to link a client to my roster by entering their email address, so that I don't have to wait for them to enter my coach ID.
* **Acceptance Criteria**:
  * Triggered by `POST /api/v1/coach/link-customer`.
  * Restricted to role `"Coach"`.
  * Accepts client `email`. Validates if the customer exists.
  * Updates the client's `coachId` field to the coach's user ID.
  * Returns HTTP 200 OK.

### Story 3.3: Coach-Client Unlinking
* **Description**: As a Customer or a Coach, I want to sever our coaching link, so that our logs are no longer shared.
* **Acceptance Criteria**:
  * Triggered by `DELETE /api/v1/coach/unlink-customer/:id` (where `:id` is client ID).
  * Only the client, the linked coach, or an Admin can trigger this.
  * Clears the `coachId` reference on the Customer user record.
  * Returns HTTP 200 OK.

---

## Epic 4: Workout Tracking

### Story 4.1: Daily Workout Log Submission
* **Description**: As a Customer, I want to submit my daily workout log, so that my trainer can review the exercises I performed.
* **Acceptance Criteria**:
  * Triggered by `POST /api/v1/workout/logs`.
  * Accepts `date` (defaults to current date), `overallNotes` (optional), and `exercises` array.
  * Each exercise entry must contain: `exerciseName`, `sets` (Number), `reps` (Number), `weight` (Number, kg), `notes` (optional).
  * Automatically binds the logged-in customer's ID to `userId` and their linked coach's ID to `coachId`.
  * Saves workout document with status default `"pending"`.
  * Creates an automated notification for the coach: `WORKOUT_LOG_SUBMITTED`.
  * Returns HTTP 201 Created.

### Story 4.2: Coach Workout Log Review & Annotation
* **Description**: As a Coach, I want to review my client's workout logs and change their status to reviewed, so that they know I've analyzed their work.
* **Acceptance Criteria**:
  * Triggered by `PATCH /api/v1/workout/logs/:id`.
  * Restricted to the linked Coach.
  * Accepts `status` (must be `"reviewed"`) and `overallNotes` / comments modification.
  * Updates log status and commits comments.
  * Returns HTTP 200 OK.

---

## Epic 5: Nutrition Tracking

### Story 5.1: Daily Meal Log Submission
* **Description**: As a Customer, I want to submit my daily food intake and macronutrients, so that I can track my compliance against my target calories.
* **Acceptance Criteria**:
  * Triggered by `POST /api/v1/nutrition/logs`.
  * Accepts `date` (defaults to current date), `meals` array, and `totalDailyCalories` (calculated on frontend or verified on backend).
  * Each meal entry contains: `mealName`, `foods` (array of strings), `calories`, `protein`, `carbs`, `fat`.
  * Saves document with status default `"pending"`.
  * Creates notification for coach: `NUTRITION_LOG_SUBMITTED`.
  * Returns HTTP 201 Created.

### Story 5.2: Coach Nutrition Log Review
* **Description**: As a Coach, I want to review and mark my client's nutrition log as reviewed, so that they stay accountable.
* **Acceptance Criteria**:
  * Triggered by `PATCH /api/v1/nutrition/logs/:id`.
  * Access restricted to the linked Coach.
  * Updates status to `"reviewed"`.
  * Returns HTTP 200 OK.

---

## Epic 6: Adherence Scoring & AI Feedback

### Story 6.1: Weekly Compliance Scoring
* **Description**: As a Coach, I want to log a weekly performance check-in score for my client, so that we have a record of their consistency.
* **Acceptance Criteria**:
  * Triggered by `POST /api/v1/coach/adherence-score` or `POST /api/v1/scores`.
  * Accepts `userId`, `weekStartDate`, `workoutAdherence` (Number 0-100), and `nutritionAdherence` (Number 0-100).
  * Checks if the target user is actively linked to the coach.
  * Saves an `AdherenceScore` document.
  * Triggers notification for client: `CHECKIN_SUBMITTED`.
  * Returns HTTP 201 Created.

### Story 6.2: AI-Assisted Feedback Generation
* **Description**: As a Coach, I want the system to generate automatic text summaries of my client's weekly stats, so that I can quickly review and modify feedback before saving.
* **Acceptance Criteria**:
  * Integrates with checking workflows.
  * Aggregates the client's total logged workouts and total calories consumed during the selected week.
  * Populates a pre-filled `aiFeedback` string draft summarizing the weekly status (e.g. *"Client completed 4/5 planned workouts. Nutrition was within 10% of targets."*).
  * Allows the coach to edit this string before saving.

---

## Epic 7: Knowledge Base (Resource Distribution)

### Story 7.1: Resource Uploader
* **Description**: As a Coach, I want to upload PDF guides (workout routines or meal recipes) to the library, so that my clients can download them.
* **Acceptance Criteria**:
  * Triggered by `POST /api/v1/knowledge` using `multipart/form-data`.
  * Uploads file to Supabase Storage bucket.
  * Obtains the public URL and saves a `KnowledgeBase` document containing `title`, `fileUrl`, and `category` (`"Nutrition"`, `"Training"`, `"General"`).
  * Returns HTTP 201 Created.

### Story 7.2: Category-Based Resource Browsing
* **Description**: As a Customer, I want to view educational assets uploaded by my coach sorted by category, so that I can easily find recipes or training guidelines.
* **Acceptance Criteria**:
  * Triggered by `GET /api/v1/knowledge`.
  * Standard customers can fetch assets. Results filtered automatically by the coach they are linked to.
  * Returns array of resource items containing titles and download links.

---

## Epic 8: Payments & Billing

### Story 8.1: Stripe Checkout Redirect
* **Description**: As a Customer, I want to pay for my coaching subscription using a secure payment screen, so that my account remains active.
* **Acceptance Criteria**:
  * Triggered by `POST /api/v1/payments/create-checkout-session`.
  * Checks if Customer is logged in and verified.
  * Invokes Stripe API creating a checkout session, passing pricing details.
  * Creates a database `Payment` document with status `"pending"`.
  * Returns Stripe checkout URL.

### Story 8.2: Webhook Processing & Fulfillment
* **Description**: As the payment system, I want Stripe webhook events to automatically update the database, so that client premium access is granted instantly.
* **Acceptance Criteria**:
  * Triggered by `POST /api/v1/payments/webhook`.
  * Must parse the raw request body to verify the Stripe signature secret (`stripe-signature` header).
  * If signature invalid: Return HTTP 400 Bad Request.
  * If signature valid and event is `checkout.session.completed`:
    * Look up corresponding `Payment` record via checkout session ID (`transactionId`).
    * Set payment status to `"completed"`.
    * Update customer subscription status in database to active.
    * Trigger notification: `PAYMENT_RECEIVED`.
    * Return HTTP 200 OK.

---

## Epic 9: Admin Dashboard & Governance

### Story 9.1: Financial Audits and User List
* **Description**: As an Admin, I want to view paginated lists of registered users and payments, so that I can audit system transactions.
* **Acceptance Criteria**:
  * Triggered by `GET /api/v1/admin/users` and `GET /api/v1/admin/payments`.
  * Access restricted to role `"Admin"`.
  * Response must support offset-based pagination metrics.

### Story 9.2: User Account Restriction
* **Description**: As an Admin, I want to suspend a user with a recorded reason, so that I can maintain community standards.
* **Acceptance Criteria**:
  * Triggered by `PATCH /api/v1/admin/user-status/:userId`.
  * Accepts `isRestricted` (Boolean) and `restrictionReason` (String).
  * Updates MongoDB. If restricted, invalidates user's session token instantly.
  * Returns HTTP 200 OK.

---

## Epic 10: Notifications & Alerts

### Story 10.1: Real-Time Activity Alerts
* **Description**: As a user, I want to view system notifications when important actions occur, so that I remain aligned with my coach/client.
* **Acceptance Criteria**:
  * Triggered by in-app operations (logs submitted, scores check-ins, payments received).
  * Saves `Notification` record in MongoDB.
  * Fetching `GET /api/v1/users/notifications` returns list of unread notification documents.
  * Accessing notifications sets `isRead = true`.
