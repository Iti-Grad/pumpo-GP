# Module Documentation

This document provides a detailed breakdown of the functional modules comprising the **Pumpo** platform.

---

## 1. Authentication & Security Module

*   **File References:**
    *   [auth.routes.js](file:///e:/pumpo-GP/server/routes/user/auth.routes.js)
    *   [auth.controller.js](file:///e:/pumpo-GP/server/controllers/auth.controller.js)
    *   [auth.service.js](file:///e:/pumpo-GP/server/services/auth.service.js)
    *   [auth.middleware.js](file:///e:/pumpo-GP/server/middleware/auth.middleware.js)
*   **Key Operations:**
    1.  **Registration Flow:** Registers standard logins, hashes password using `bcrypt` (10 rounds), generates a cryptographically secure verification token (`crypto.randomBytes`), sends a localized verification mail using Nodemailer, and blocks account access (`isEmailVerified = false`) until the verification token is processed.
    2.  **JWT Authentication Loop:** Validates login credentials. Issues short-lived Access Tokens (loaded in memory or headers) and long-lived Refresh Tokens (stored in the database and HTTP-Only cookies). When the Access Token expires, the client calls `/refresh-token` with the Refresh Token to get a new pair without re-entering credentials.
    3.  **Google OAuth:** Utilizes `passport-google-oauth20` to verify identities with Google. On success, creates a sparse user account mapped to the user's `googleId`, generates standard JWT tokens, and redirects the client to the `/auth-success?token=...` landing page.
    4.  **Administrative Restrictions:** Prevents blocked users (`isDeleted = true`) or restricted users (`isRestricted = true`) from accessing secured routes.

---

## 2. User & Address Management Module

*   **File References:**
    *   [user.routes.js](file:///e:/pumpo-GP/server/routes/user/user.routes.js)
    *   [user.controller.js](file:///e:/pumpo-GP/server/controllers/user.controller.js)
    *   [user.service.js](file:///e:/pumpo-GP/server/services/user.service.js)
*   **Key Operations:**
    1.  **Decoupled Profile Tracking:** Manages user health and physical details (age, weight, height, gender, medical conditions, and fitness goals) inside a dedicated `UserProfile` collection, separated from the authentication credentials model.
    2.  **Sub-Document Addresses:** Handles address lists inside the `UserProfile` document as embedded sub-documents, including default toggles (`isDefault = true`) to easily identify primary billing/shipping targets.
    3.  **Coach Linking Initiation:** Allows customers to select a coach by passing a `coachId` via `/request-coach`, stored in the customer's profile.

---

## 3. Fitness Logging (Workouts & Nutrition) Module

*   **File References:**
    *   [workout.routes.js](file:///e:/pumpo-GP/server/routes/fitness/workout.routes.js) & [nutrition.routes.js](file:///e:/pumpo-GP/server/routes/fitness/nutrition.routes.js)
    *   [workout.controller.js](file:///e:/pumpo-GP/server/controllers/workout.controller.js) & [nutrition.controller.js](file:///e:/pumpo-GP/server/controllers/nutrition.controller.js)
    *   [workout.service.js](file:///e:/pumpo-GP/server/services/workout.service.js) & [nutrition.service.js](file:///e:/pumpo-GP/server/services/nutrition.service.js)
*   **Key Operations:**
    1.  **Workout Entry:** Customers log exercises specifying `exerciseName`, `sets`, `reps`, `weight`, and custom notes. Logs default to a `pending` status.
    2.  **Nutrition Entry:** Customers record daily logs, including a `meals` array containing `mealName`, a `foods` array, and macro metrics (calories, protein, carbs, fat). Calculates total daily calories automatically.
    3.  **Review Loop:** Assigned coaches review their clients' logs, append coaching comments, and update the status from `pending` to `reviewed`.

---

## 4. Coach Console & Client Analytics Module

*   **File References:**
    *   [coach.routes.js](file:///e:/pumpo-GP/server/routes/coach/coach.routes.js)
    *   [coach.controller.js](file:///e:/pumpo-GP/server/controllers/coach.controller.js)
    *   [coach.service.js](file:///e:/pumpo-GP/server/services/coach.service.js)
*   **Key Operations:**
    1.  **Roster Management:** Coaches query assigned customers using search parameters, pagination, and restriction status. They can link a customer directly via `/link-customer` by providing the client's email, or unlink them via `/unlink-customer/:id`.
    2.  **Weekly Scoring:** Coaches track client compliance by logging weekly workout and diet scores (0–100%). It stores the score and triggers optional AI-generated feedback.
    3.  **Progress Analytics:** Aggregates calories and weight tracking logs using MongoDB aggregation framework (`$dateToString` and `$group`). Merges results based on chronological parameters (`daily`, `weekly`, `monthly`) to return formatted data arrays for frontend progress charts.
    4.  **Dashboard Summary:** Gathers performance indicators, including total linked clients, new clients added in the last 7 days, inactive counts (no log activity in the last 3 days), pending review counts, monthly revenue, revenue growth percentages, and unread client notifications.

---

## 5. Payments & Webhooks Module

*   **File References:**
    *   [payment.route.js](file:///e:/pumpo-GP/server/routes/payment/payment.route.js)
    *   [payment.controller.js](file:///e:/pumpo-GP/server/controllers/payment.controller.js)
    *   [stripe.service.js](file:///e:/pumpo-GP/server/services/stripe.service.js)
*   **Key Operations:**
    1.  **Checkout Session Creation:** Translates product subscription prices into cents, registers `coachId` and `userId` metadata, and calls Stripe's Checkout API to obtain payment redirect links.
    2.  **competing Sync Handlers:** Supports twin routes for status updates:
        *   *Client-Side success Redirect:* When redirected to `/success`, the page triggers a session check API to immediately update the payment status to "completed" in the database.
        *   *Stripe Webhook:* Receives direct notifications from Stripe (`checkout.session.completed`). The raw JSON signature is verified, database records are updated via `findOneAndUpdate` upserts, and notifications are sent to the coach.
    3.  **Manual Ledger:** Provides fallback pathways for admins/coaches to record manual cash or bank payments.

---

## 6. RAG & Knowledge Sharing Module

*   **File References:**
    *   [knowledge.routes.js](file:///e:/pumpo-GP/server/routes/fitness/knowledge.routes.js)
    *   [knowledge.controller.js](file:///e:/pumpo-GP/server/controllers/knowledge.controller.js)
    *   [knowledge.service.js](file:///e:/pumpo-GP/server/services/knowledge.service.js)
*   **Key Operations:**
    1.  **Supabase Storage Upload:** Processes PDF uploads via `multer` memory storage. Sanitizes filenames, prepends unique timestamps, uploads the buffer to the `pdf-library` bucket, and saves the file URL in the database.
    2.  **Metadata Indexing:** Maps uploaded PDFs to categories like `Nutrition`, `Training`, or `General`. Clients can search files by category.
    3.  **Resource Cleanup:** When a knowledge item is deleted, the file is automatically removed from the Supabase storage bucket before deleting the index record from MongoDB.

---

## 7. Localization & i18n Module

*   **File References:**
    *   [i18n.js](file:///e:/pumpo-GP/server/i18n.js)
    *   [locales/](file:///e:/pumpo-GP/server/locales)
    *   [LanguageContext.jsx](file:///e:/pumpo-GP/client/src/context/LanguageContext.jsx)
*   **Key Operations:**
    1.  **Backend Translation Middleware:** Detects client language headers, loads JSON dictionaries dynamically from `/server/locales`, and appends translation helpers (`req.t`) to incoming requests.
    2.  **Frontend Localization Provider:** A React context provider managing language states. Synchronizes client views with current locales and updates global component layouts dynamically.
