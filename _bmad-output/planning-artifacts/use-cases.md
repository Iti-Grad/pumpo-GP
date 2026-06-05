# Pumpo Use Cases Specification

This document details the functional use cases of the Pumpo platform. It defines the primary actors, system boundaries, and step-by-step interaction flows for each core capability.

---

## 1. Actor Definitions

The system defines three primary actors:

| Actor | Description |
| :--- | :--- |
| **Customer** | A client seeking coaching. They log workouts, log nutrition, pay subscription fees, access knowledge resources, and view progress dashboards. |
| **Coach** | A fitness professional managing a roster of Customers. They review progress logs, upload PDFs to the Knowledge Base, grade weekly adherence, and provide AI-generated or custom feedback. |
| **Admin** | A platform operator responsible for auditing system-wide financial transactions, moderating accounts (suspending/restricting users), and viewing system health metrics. |

---

## 2. Use Cases Map

```mermaid
left_to_right_direction
actor Customer
actor Coach
actor Admin

rectangle "Pumpo Platform" {
    %% Auth
    Customer --> (UC-01: Register Account)
    Customer --> (UC-02: Verify Email)
    Customer --> (UC-03: Authenticate)
    Coach --> (UC-01: Register Account)
    Coach --> (UC-02: Verify Email)
    Coach --> (UC-03: Authenticate)
    Admin --> (UC-03: Authenticate)

    %% Profile & Linkage
    Customer --> (UC-04: Manage Health Metrics)
    Customer --> (UC-05: Manage Address Book)
    Customer --> (UC-06: Request/Link Coach)
    Coach --> (UC-06: Request/Link Coach)
    Coach --> (UC-07: Unlink Customer)
    Customer --> (UC-07: Unlink Customer)

    %% Logging & Adherence
    Customer --> (UC-08: Submit Workout Log)
    Customer --> (UC-09: Submit Nutrition Log)
    Coach --> (UC-10: Review Logs)
    Coach --> (UC-11: Submit Adherence & Feedback)
    Customer --> (UC-12: Read Knowledge Base)
    Coach --> (UC-13: Upload Knowledge Asset)

    %% Payments
    Customer --> (UC-14: Purchase Subscription)

    %% Admin Governance
    Admin --> (UC-15: Restrict User Account)
    Admin --> (UC-16: Audit System Transactions)
    Admin --> (UC-17: Monitor System Metrics)
}
```

---

## 3. Use Case Specifications

### UC-01: Register Account (Standard Registration)
*   **Primary Actor:** Customer, Coach
*   **Preconditions:** Visitor is not registered on the platform.
*   **Postconditions:** User account is created with status `isEmailVerified: false` and a verification email is dispatched.
*   **Main Success Flow:**
    1. The visitor submits registration details (username, email, fullName, phoneNumber, password, role) on the frontend.
    2. The system validates the inputs using the registration schema.
    3. The system hashes the password using `bcrypt` (10 salt rounds).
    4. The system generates a verification token and sets an expiration timestamp (24 hours).
    5. The system saves the user record in the database.
    6. The system dispatches a verification link via email using `Nodemailer`.
    7. The system returns HTTP 201 Created and directs the user to check their inbox.
*   **Alternative / Exception Flows:**
    *   *400 Bad Request:* Input fails validation (e.g., password < 6 characters). User is prompted to correct inputs.
    *   *409 Conflict:* Email or username is already taken. System displays a localized error.

### UC-02: Verify Email Address
*   **Primary Actor:** Customer, Coach
*   **Preconditions:** User has registered and has a pending email verification token.
*   **Postconditions:** User account is verified (`isEmailVerified: true`), allowing access to restricted features.
*   **Main Success Flow:**
    1. User clicks the verification link in their email.
    2. The frontend routes to `/verify-email/:token` and issues a `GET` request to the backend.
    3. The backend hashes the token and matches it against the database.
    4. The backend verifies the token has not expired.
    5. The backend updates the user's `isEmailVerified` field to `true`, unsets the token/expiry fields, and returns HTTP 200 OK.
    6. The user is redirected to a success screen and prompted to log in.
*   **Alternative / Exception Flows:**
    *   *400 Bad Request (Invalid/Expired Token):* The token does not match or is past expiration. The system shows an "Expired or invalid verification link" page with an option to resend verification.

### UC-03: Authenticate User (Standard & Google OAuth)
*   **Primary Actor:** Customer, Coach, Admin
*   **Preconditions:** User has a registered and verified account.
*   **Postconditions:** Tokens (Access & Refresh) are issued and stored, granting access to authorized routes.
*   **Main Success Flow (Standard Login):**
    1. User enters email (or username) and password.
    2. Backend validates credentials, fetches user, and compares password hashes.
    3. Backend generates short-lived Access Token and long-lived Refresh Token.
    4. Backend sets tokens in secure, HttpOnly, SameSite=Strict cookies, and returns user data (HTTP 200 OK).
*   **Main Success Flow (Google OAuth):**
    1. User clicks "Sign in with Google".
    2. System redirects to the Google login portal.
    3. User authorizes Google credentials.
    4. Google redirects to the callback route.
    5. System verifies the payload, binds or creates the user in the database, and issues tokens via redirect to the frontend with query parameters.
*   **Alternative / Exception Flows:**
    *   *401 Unauthorized (Invalid credentials):* Incorrect password/email. Prompt user to re-enter.
    *   *403 Forbidden (Unverified email):* System detects `isEmailVerified` is false. Displays verification screen.
    *   *403 Forbidden (Restricted account):* User has been suspended by Admin. Displays account suspension details.

### UC-04: Manage Health & Biometric Profile
*   **Primary Actor:** Customer
*   **Preconditions:** Customer is logged in and email-verified.
*   **Postconditions:** Biometrics are saved and visible to their linked coach.
*   **Main Success Flow:**
    1. Customer navigates to profile settings page.
    2. Customer inputs biometrics (age, weight in kg, height in cm, gender, goals, medicalConditions) and submits.
    3. System validates parameters and saves updates to the database.
    4. System returns HTTP 200 OK and updates local React Context.
*   **Alternative / Exception Flows:**
    *   *400 Bad Request:* Negative numbers or unsupported enum values. Profile update is blocked with a validation message.

### UC-05: Manage Address Book
*   **Primary Actor:** Customer
*   **Preconditions:** Customer is logged in and email-verified.
*   **Postconditions:** Address records are created or updated, maintaining a single default address.
*   **Main Success Flow:**
    1. Customer submits a new address (addressLine1, city, state, postalCode, country, isDefault).
    2. If `isDefault` is checked, the system sets all other user addresses' `isDefault` field to `false`.
    3. System appends the new address to the user's `addresses` subdocument array.
    4. System saves user document and returns updated address array.

### UC-06: Connect Customer to Coach
*   **Primary Actor:** Customer, Coach
*   **Preconditions:** Both accounts are registered and verified.
*   **Postconditions:** Customer's `coachId` is updated in the database, enabling workout/nutrition sharing.
*   **Main Success Flow (Customer-Initiated):**
    1. Customer enters a Coach's unique ID and clicks "Request Coach".
    2. System verifies Coach exists and is verified.
    3. System assigns `coachId` to the Customer's model.
    4. System creates a `NEW_MESSAGE` type Notification for the Coach.
    5. System returns HTTP 200 OK.
*   **Main Success Flow (Coach-Initiated):**
    1. Coach inputs Customer email in their dashboard and clicks "Link Customer".
    2. System verifies Customer exists and has a verified email.
    3. System updates the Customer's `coachId` to the Coach's ID.
    4. System triggers a linkage notification to the Customer.
    5. System returns HTTP 200 OK.

### UC-07: Unlink Customer
*   **Primary Actor:** Customer, Coach, Admin
*   **Preconditions:** Customer is currently linked to a Coach.
*   **Postconditions:** `coachId` is removed, severing access to logs and progress analytics.
*   **Main Success Flow:**
    1. Coach (or Customer) clicks "Unlink" in the dashboard.
    2. System removes the `coachId` reference on the Customer user record.
    3. System sends an unlinking notification to the opposite party.
    4. System returns HTTP 200 OK.

### UC-08: Submit Daily Workout Log
*   **Primary Actor:** Customer
*   **Preconditions:** Customer is linked to a Coach.
*   **Postconditions:** A workout log is saved with status `pending`. Linked Coach is notified.
*   **Main Success Flow:**
    1. Customer selects a date and inputs exercises (exerciseName, sets, reps, weight, notes) along with overall notes.
    2. System binds logged-in user as `userId` and their coach's ID as `coachId`.
    3. System saves the `WorkoutLog` document with `status: "pending"`.
    4. System creates a `WORKOUT_LOG_SUBMITTED` notification for the Coach.
    5. System returns HTTP 201 Created.

### UC-09: Submit Daily Nutrition Log
*   **Primary Actor:** Customer
*   **Preconditions:** Customer is linked to a Coach.
*   **Postconditions:** A nutrition log is saved with status `pending`. Linked Coach is notified.
*   **Main Success Flow:**
    1. Customer inputs meals (mealName, foods, calories, protein, carbs, fat) and total daily calories.
    2. System binds logged-in user as `userId` and their coach's ID as `coachId`.
    3. System saves the `NutritionLog` document with `status: "pending"`.
    4. System creates a `NUTRITION_LOG_SUBMITTED` notification for the Coach.
    5. System returns HTTP 201 Created.

### UC-10: Review Logs (Workout or Nutrition)
*   **Primary Actor:** Coach
*   **Preconditions:** Coach is linked to the Customer who submitted the log.
*   **Postconditions:** Log status is updated to `reviewed` and notes are saved.
*   **Main Success Flow:**
    1. Coach views a pending log on their dashboard.
    2. Coach enters feedback/notes and clicks "Mark as Reviewed".
    3. System updates the status of the log to `"reviewed"` and commits the updated notes.
    4. System creates a notification for the Customer: `WORKOUT_COMPLETED` (or similar log-reviewed alert).
    5. System returns HTTP 200 OK.
*   **Alternative / Exception Flows:**
    *   *403 Forbidden (Ownership failure):* Coach is not linked to this Customer. Review request is rejected.

### UC-11: Submit Weekly Adherence Score & Feedback
*   **Primary Actor:** Coach
*   **Preconditions:** Coach is linked to the Customer.
*   **Postconditions:** An `AdherenceScore` document is created, and Customer is notified.
*   **Main Success Flow:**
    1. Coach initiates weekly check-in.
    2. System aggregates Customer's logged workouts and nutrition for the selected week.
    3. System generates a draft `aiFeedback` string summarizing compliance.
    4. Coach reviews the AI feedback draft, modifies it if needed, inputs adherence scores (0-100), and clicks "Save Check-In".
    5. System validates the scores and saves the `AdherenceScore` document.
    6. System dispatches a `CHECKIN_SUBMITTED` notification to the Customer.
    7. System returns HTTP 201 Created.

### UC-12: Read Knowledge Base Resources
*   **Primary Actor:** Customer
*   **Preconditions:** Customer is logged in and linked to a Coach.
*   **Postconditions:** Customer can retrieve and download PDFs uploaded by their Coach or Admins.
*   **Main Success Flow:**
    1. Customer opens the Knowledge Base tab.
    2. Frontend sends request to `GET /api/v1/knowledge` with optional category filter.
    3. System queries `KnowledgeBase` records matching the Coach's ID or category, sorting by date.
    4. System returns the list of matching resource items (titles, public URLs, categories, dates).
    5. Customer clicks on a resource to open the PDF.

### UC-13: Upload Knowledge Asset
*   **Primary Actor:** Coach, Admin
*   **Preconditions:** Coach or Admin is logged in.
*   **Postconditions:** PDF is stored in Supabase Storage, and metadata is saved in MongoDB.
*   **Main Success Flow:**
    1. Coach/Admin selects a PDF file, fills in a title, selects a category (`Nutrition`, `Training`, or `General`), and clicks "Upload".
    2. Backend receives file via `multipart/form-data`.
    3. System uploads the file buffer to the Supabase Storage bucket.
    4. Supabase returns a public file URL.
    5. System inserts a `KnowledgeBase` document containing the metadata and file URL.
    6. System returns HTTP 201 Created.
*   **Alternative / Exception Flows:**
    *   *400 Bad Request:* File is not a PDF, or exceeds file size limit. Upload is rejected.

### UC-14: Purchase Coaching Subscription
*   **Primary Actor:** Customer
*   **Preconditions:** Customer is verified and has a linked Coach.
*   **Postconditions:** Checkout session is initialized on Stripe, and payments are validated upon success redirect/webhook.
*   **Main Success Flow:**
    1. Customer clicks "Pay Coach Subscription" on the dashboard.
    2. Frontend requests `POST /api/v1/payments/create-checkout-session` passing `coachId` and payment amount.
    3. Backend initiates a Stripe checkout session, registers a pending `Payment` document, and returns the redirect URL.
    4. Customer is redirected to Stripe Checkout, enters payment details, and completes transaction.
    5. Stripe redirects Customer to `/payments/success?session_id=...`.
    6. Frontend calls `GET /api/v1/payments/verify-session/:id`.
    7. Backend verifies session status with Stripe, marks database `Payment` as `"completed"`, sets subscription status to active, and returns premium success page.
*   **Alternative / Exception Flows:**
    *   *Stripe Webhook Fallback:* If Customer closes the browser before redirecting to `/success`, Stripe sends a `checkout.session.completed` event to `POST /api/v1/payments/webhook`. The backend validates the signature, performs an upsert on the transaction record, and marks the payment as `"completed"`.
    *   *Payment Failure:* Customer cancels checkout or card is declined. The payment status remains `"pending"` or updates to `"failed"`. Customer is redirected to a payment recovery screen, and billing remains inactive.

### UC-15: Restrict User Account
*   **Primary Actor:** Admin
*   **Preconditions:** Admin is logged in.
*   **Postconditions:** Target user is restricted, their current session is invalidated, and they are blocked from APIs.
*   **Main Success Flow:**
    1. Admin navigates to the user directory, selects a user, and inputs a restriction reason.
    2. Admin submits the suspension request.
    3. Backend updates `isRestricted: true` and writes `restrictionReason` to the user's database document.
    4. System invalidates the user's session.
    5. On the next API request from the suspended user, the authentication middleware checks the database, identifies the restriction, and blocks access (returns HTTP 403 Forbidden).
    6. Customer's frontend intercepts the 403 error, logs the user out, and shows a suspension notification modal.

### UC-16: Audit System Transactions
*   **Primary Actor:** Admin
*   **Preconditions:** Admin is logged in.
*   **Postconditions:** Paginated financial records are fetched for analysis.
*   **Main Success Flow:**
    1. Admin navigates to the transactions panel.
    2. Frontend requests `GET /api/v1/admin/payments` with pagination parameters (`page`, `limit`).
    3. Backend queries payments collection, populating customer and coach usernames, and returns records along with pagination metadata (HTTP 200 OK).

### UC-17: Monitor System Metrics
*   **Primary Actor:** Admin
*   **Preconditions:** Admin is logged in.
*   **Postconditions:** Dashboard displays aggregated platform activity and revenue data.
*   **Main Success Flow:**
    1. Admin loads the dashboard.
    2. Frontend calls `GET /api/v1/admin/summary`.
    3. Backend performs aggregations (Total active Coaches, Customers, monthly signups, and total sum of Stripe transactions).
    4. Backend returns summaries and recent activities.
    5. Admin views graphs and summaries on the dashboard.
