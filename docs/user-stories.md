# User Stories Document

This document lists the Agile Epics, User Stories, and Acceptance Criteria for the **Pumpo** platform.

---

## Epic 1: User Authentication & Security

### User Story US-1.1: Local Account Registration
*   **User Story:** As an unregistered visitor, I want to create a Pumpo account with my personal information and roles, so that I can access roles-specific features.
*   **Acceptance Criteria:**
    *   **AC 1:** System must collect user's Full Name, Email, Username, Password, Phone Number, and Role.
    *   **AC 2:** System must block duplicate emails or usernames (return `409 Conflict`).
    *   **AC 3:** Password must be hashed using `bcrypt` (10 rounds) before being saved.
    *   **AC 4:** Registering must dispatch a verification email using Nodemailer containing a unique activation token.
    *   **AC 5:** User must not be able to log in until they click the email verification link (default `isEmailVerified = false`).

### User Story US-1.2: Google OAuth Login
*   **User Story:** As a visitor, I want to sign up or sign in using my Google account, so that I don't have to enter passwords or manage a new local credential.
*   **Acceptance Criteria:**
    *   **AC 1:** Clicking the "Login with Google" button must redirect to the Google login page.
    *   **AC 2:** If the user doesn't exist, a new account must be created dynamically with `isEmailVerified = true` and `googleId` associated.
    *   **AC 3:** Successful logins must redirect the user to `/auth-success?token=<token>`.

### User Story US-1.3: Secure Sessions & Token Refresh
*   **User Story:** As a logged-in user, I want my active session to rotate security tokens automatically, so that my account remains secure without disrupting my experience.
*   **Acceptance Criteria:**
    *   **AC 1:** Successful logins must return a short-lived `accessToken` and a long-lived `refreshToken`.
    *   **AC 2:** The `refreshToken` must be stored as an HTTP-Only, Secure cookie.
    *   **AC 3:** Calling `/refresh-token` must validate the refresh token in the cookie, verify it in the DB, delete it, and issue a fresh pair.

---

## Epic 2: Customer Fitness Logging

### User Story US-2.1: Log Workouts
*   **User Story:** As a Customer, I want to log my exercises with sets, reps, and weights, so that I and my coach can track my strength progression.
*   **Acceptance Criteria:**
    *   **AC 1:** Customers must be able to log multiple exercises in a single workout log.
    *   **AC 2:** Each exercise entry must contain `exerciseName`, `sets`, `reps`, and `weight` fields.
    *   **AC 3:** Newly created workout logs must default to a `pending` review status.
    *   **AC 4:** Customers must only be able to view or edit their own logs.

### User Story US-2.2: Log Nutrition & Calories
*   **User Story:** As a Customer, I want to log my daily meals and macros, so that I can verify if I am hitting my calorie targets.
*   **Acceptance Criteria:**
    *   **AC 1:** Customers must be able to add breakfast, lunch, dinner, or snacks containing food names and macronutrient attributes (protein, carbs, fat).
    *   **AC 2:** System must compute and display `totalDailyCalories` automatically.
    *   **AC 3:** Log status must remain `pending` until reviewed by the coach.

---

## Epic 3: Coach Console & Client Management

### User Story US-3.1: Client roster
*   **User Story:** As a Coach, I want to view my linked clients in a search-enabled directory, so that I can quickly monitor my roster.
*   **Acceptance Criteria:**
    *   **AC 1:** Roster list must support server-side pagination.
    *   **AC 2:** Search inputs must filter clients by full name, username, or email.
    *   **AC 3:** Roster must list only customers assigned to the querying coach (`coachId === coach._id`).

### User Story US-3.2: Log Reviews
*   **User Story:** As a Coach, I want to review my clients' workout and nutrition logs and add comments, so that I can guide their training and diet.
*   **Acceptance Criteria:**
    *   **AC 1:** Coaches must see a list of logs marked as `pending` from their clients.
    *   **AC 2:** Coaches must be able to edit notes and update logs status to `reviewed`.
    *   **AC 3:** Access must be blocked if the log belongs to a customer not assigned to the coach (returns `403 Forbidden`).

### User Story US-3.3: Weekly Compliance & AI Feedback
*   **User Story:** As a Coach, I want to record weekly adherence scores and receive AI feedback, so that I can speed up my weekly review process.
*   **Acceptance Criteria:**
    *   **AC 1:** System must allow coaches to log score values (0–100) for workout and nutrition compliance.
    *   **AC 2:** System must generate AI-based compliance comments based on the recorded score values.
    *   **AC 3:** Coaches must be able to review, overwrite, and save the AI-generated feedback.

### User Story US-3.4: Client Progress Analytics
*   **User Story:** As a Coach, I want to view charts tracking client weight changes alongside calorie intake over time, so that I can make data-driven adjustments to their plans.
*   **Acceptance Criteria:**
    *   **AC 1:** System must aggregate daily nutrition calories and workout weights into structured labels.
    *   **AC 2:** The progress data must support grouping by `daily`, `weekly`, or `monthly` periods.

---

## Epic 4: Payment Subscriptions

### User Story US-4.1: Subscribe to Coach
*   **User Story:** As a Customer, I want to purchase coaching subscriptions via credit card, so that I can unlock premium plans and active coaching.
*   **Acceptance Criteria:**
    *   **AC 1:** The system must generate a Stripe Checkout redirect session when a payment is requested.
    *   **AC 2:** The redirect link must handle checkout transactions on Stripe.
    *   **AC 3:** On completion, the checkout session must forward parameters to `/payments/success?session_id={CHECKOUT_SESSION_ID}`.

### User Story US-4.2: Payment Reconciliation
*   **User Story:** As the System, I want payment updates to process reliably through webhooks, so that subscription status remains correct even if the user exits the browser.
*   **Acceptance Criteria:**
    *   **AC 1:** The backend must handle Stripe `checkout.session.completed` events.
    *   **AC 2:** The webhook parser must decode raw signature headers to verify payload integrity.
    *   **AC 3:** Payment states must be recorded in MongoDB using upsert queries to prevent duplicate entries from redirects and webhook calls.

---

## Epic 5: Educational Library (Knowledge Base)

### User Story US-5.1: File Sharing
*   **User Story:** As a Coach, I want to upload PDF guides to a shared library, so that my clients can learn about fitness and nutrition.
*   **Acceptance Criteria:**
    *   **AC 1:** System must support multi-part PDF file uploads.
    *   **AC 2:** Uploaded files must be stored in the `pdf-library` bucket on Supabase.
    *   **AC 3:** Files must be tagged under `Nutrition`, `Training`, or `General` categories.
    *   **AC 4:** Deleting a file must clean up both the database reference and the file in Supabase Storage.

---

## Epic 6: System Administration

### User Story US-6.1: Account Suspensions
*   **User Story:** As an Admin, I want to restrict or deactivate user accounts, so that I can maintain platform safety and enforce terms of service.
*   **Acceptance Criteria:**
    *   **AC 1:** Admins must be able to change user status flags: `isDeleted` and `isRestricted`.
    *   **AC 2:** Admins must provide and save a text description for `restrictionReason`.
    *   **AC 3:** Flagged accounts must be blocked immediately from accessing secured routes.

### User Story US-6.2: Global Metrics Overview
*   **User Story:** As an Admin, I want to view registration counts and total platform revenue, so that I can track platform growth.
*   **Acceptance Criteria:**
    *   **AC 1:** Admin dashboard must query and display active count tallies (total users, total coaches, total customers).
    *   **AC 2:** Admin dashboard must compute global revenue totals across all completed payment entries.
