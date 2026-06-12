# Coach Dashboard Backend Gap Analysis

This document provides a gap analysis of the **Coach Dashboard** backend implementation, evaluating routes, controllers, services, database models, and validation schemas against production compliance requirements.

---

## Existing Backend Infrastructure

### 1. Existing Routes
* [coach.routes.js](../../server/routes/coach/coach.routes.js) - Handles coach features, customer rosters, logs fetch, linking actions, and performance tracking.
* [workout.routes.js](../../server/routes/fitness/workout.routes.js) - Exposes workout logging APIs with fine-grained ownership guards.
* [nutrition.routes.js](../../server/routes/fitness/nutrition.routes.js) - Exposes food logging APIs.
* [score.routes.js](../../server/routes/fitness/score.routes.js) - Stores weekly compliance scores and triggers AI adherence feedback summaries.

### 2. Existing Controllers
* **Coach Controller:** [coach.controller.js](../../server/controllers/coach.controller.js) - Formulates responses for summary statistics, link/unlink actions, progress logs, and adherence reviews.
* **Workout Controller:** [workout.controller.js](../../server/controllers/workout.controller.js) - Handles CRUD operations for workout logs.
* **Nutrition Controller:** [nutrition.controller.js](../../server/controllers/nutrition.controller.js) - Handles CRUD operations for food logs.
* **Score Controller:** [score.controller.js](../../server/controllers/score.controller.js) - Triggers score creation, retrieves historical scores, and calls AI feedback.

### 3. Existing Services
* **Coach Service:** [coach.service.js](../../server/services/coach.service.js) - Houses queries for roster counts, inactive client checks, revenue stats, and log aggregations.
* **Notification Service:** [notification.service.js](../../server/services/notification.service.js) - Houses methods to dispatch alerts to database collections.

### 4. Existing Models
* [User.model.js](../../server/models/User.model.js) - Manages credentials, tokens, account restrictions, and roles.
* [Profile.model.js](../../server/models/Profile.model.js) - Holds physical parameters (height, weight, age) and links the assigned `coachId`.
* [WorkoutLog.model.js](../../server/models/WorkoutLog.model.js) - Stores daily exercise entries.
* [NutritionLog.model.js](../../server/models/NutritionLog.model.js) - Stores daily meal logs.
* [Score.model.js](../../server/models/Score.model.js) - Stores weekly adherence scores.
* [Notification.model.js](../../server/models/Notification.model.js) - Stores notification logs.
* [Payment.model.js](../../server/models/Payment.model.js) - Stores transaction records.

---

## Gap Analysis & Missing Features

### 1. Missing Route-Level Validation (Joi Schemas)
* **Status:** **Critical Gap**
* **Finding:** While other modules utilize the `validate()` middleware (configured in [validation.schema.js](../../server/validations/validation.schema.js)), the coach routes completely lack Joi schema validation.
* **Consequence:** 
  * `POST /link-customer` has no Joi validation schema. It checks `if (!email)` in the controller, but doesn't validate email syntax before hitting Mongoose.
  * `PATCH /customer-profile/:id` receives `req.body` directly in the service. The service updates age, goals, and weight metrics without enforcing ranges or boundary limits, making it vulnerable to database pollution.
  * `POST /adherence-score` only verifies required presence but does not validate adherence score bounds (e.g. 0-100 values).

### 2. Missing Notification Management Endpoints
* **Status:** **High Gap**
* **Finding:** While the server features the `Notification` model and service to create records, it defines no routes to manage them.
* **Consequence:** There are no endpoints to fetch notifications (`GET /notifications`) or mark alerts as read (`PATCH /notifications/:id`). The dashboard summary returns `unreadNotificationsCount`, but coaches cannot view or clear notifications.

### 3. Incomplete Controllers (Error Boundaries)
* **Status:** **Medium Gap**
* **Finding:** The coach controllers lack catch blocks or request body filtering. They rely on global async handlers but do not sanitize inputs before sending them to services (e.g., passing raw `req.body` inside `updateCustomerProfile`).

### 4. Missing Coach-Wide Analytics Endpoints
* **Status:** **Medium Gap**
* **Finding:** Analytics endpoints like `/customer-progress/:id` only aggregate logs for a single client. There are no coach-wide analytics endpoints to aggregate overall roster metrics (e.g. total calorie trends, collective volume increases, or customer retention).

### 5. Missing File Upload Endpoints for Avatars/Images
* **Status:** **Medium Gap**
* **Finding:** PDF uploads are supported under `/api/v1/knowledge`. However, the backend lacks image upload endpoints for profile avatars or check-in progress photos, relying on external string URLs instead.

### 6. Missing Customer Portal Summaries
* **Status:** **Low Gap**
* **Finding:** While customer logging endpoints exist, there is no dashboard aggregator route (`/api/v1/users/dashboard-summary`) to return a customer's active plan metadata, coach info, or latest adherence charts in a single payload.

---

## Recommended Action Plan

### Phase 1: Input Validation Coverage
* **Action:** Define Joi validation schemas for Coach routes in [validation.schema.js](../../server/validations/validation.schema.js) and register them in the router:
  * For `/link-customer`: validate email format.
  * For `/customer-profile/:id`: validate physical metrics ranges (e.g., height, weight, age limits).
  * For `/adherence-score`: validate adherence scores (0-100 ranges).

### Phase 2: Notifications API Integration
* **Action:** Create `notification.routes.js` and implement controller endpoints to fetch, count, and dismiss notification items:
  * `GET /api/v1/notifications` (retrieves coach notifications).
  * `PATCH /api/v1/notifications/:id/read` (marks an alert as read).

### Phase 3: Avatar & Image Upload API
* **Action:** Set up a Multer image storage middleware inside coach/profile routes to support direct image uploads for client profiles and progress photos.

---

## Technical Scores

* **Backend Completion Percentage:** 80% (Core logic is complete, but missing validations and notification endpoints).
* **Production Readiness Score:** 75% (Security middleware, DB transactions, Helmet, and CORS are configured, but lack of input sanitizers and incomplete endpoints block full readiness).
