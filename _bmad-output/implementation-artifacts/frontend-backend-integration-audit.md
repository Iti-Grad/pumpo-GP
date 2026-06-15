# Frontend-Backend Integration Audit Report

This report presents a comprehensive audit of the frontend integration against the backend implementation for the **Pumpo-GP** project. It details structural, logical, and data-level discrepancies between the React client and the Express server, classifying each finding with a priority level and recommending actionable fixes.

---

## 1. Existing System Architecture Overview

### Existing Frontend Pages
* **Landing Page:** [Landing.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/Landing.jsx) - Public marketing screen.
* **Authentication Pages:**
  * [Login.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/Auth/Login.jsx) - Email/Password credentials form + Google OAuth redirect.
  * [Register.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/Auth/Register.jsx) - Client signup form.
  * [VerifyEmail.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/Auth/VerifyEmail.jsx) - Token-based verification landing.
  * [AuthSuccess.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/Auth/AuthSuccess.jsx) - Post-redirection page parsing Google Auth query token.
* **Coach Dashboard Pages:**
  * [Overview.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/Overview.jsx) - Main coach workspace displaying summary analytics.
  * [Clients.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/Clients.jsx) - Roster listing active and inactive clients.
  * [AddClient.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/AddClient.jsx) - Personal metrics onboarding form (currently mockup only).
  * [ClientProfile.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/ClientProfile.jsx) - Athlete-centric details, recent workouts, and macros.
  * [Workouts.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/Workouts.jsx) - Exercise library & workout scheduler.
  * [Nutrition.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/Nutrition.jsx) - Daily macro targets and meal builders.
  * [CheckIns.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/CheckIns.jsx) - Athlete qualitative check-in and weight log reviews.
* **General Pages:**
  * [Unauthorized.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/Unauthorized.jsx) - Bouncer screen for restricted actions.

### Existing Frontend Services & Stores
* **Authentication Service:** [auth.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/services/auth.service.js) - Encapsulates token lifecycle and Axios instance interceptors.
* **Zustand Auth Store:** [authStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/auth/authStore.js) - Persists token, user object, and authentication state.
* **Zustand Coach Stores:**
  * [clientsStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/coach/clients/clientsStore.js) - Actions for retrieving, linking, updating, and unlinking athletes.
  * [overviewStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/coach/overview/overviewStore.js) - Fetches coach dashboard quick summary metrics.
  * [nutritionStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/coach/nutrition/nutritionStore.js) - Pulls and pushes meal details and dietary logs.
  * [workoutsStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/coach/workouts/workoutsStore.js) - Pulls and pushes exercise logs.
  * [checkinsStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/coach/checkins/checkinsStore.js) - Submits weekly adherence scoring and reviews logs.

### Existing Backend Routes
* **Auth Controller Routes:** [auth.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/user/auth.routes.js) - Handles `/register`, `/login`, `/logout`, `/verify-email/:token`, `/refresh-token`, and `/google` / `/google/callback`.
* **User Controller Routes:** [user.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/user/user.routes.js) - Controls `/profile`, `/update-profile`, `/address`, and `/request-coach`.
* **Coach Controller Routes:** [coach.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/coach/coach.routes.js) - Handles `/my-customers`, `/dashboard-summary`, `/recent-activity`, `/link-customer`, `/customer-details/:id`, `/customer-logs/:id`, `/customer-progress/:id`, `/customer-profile/:id`, `/unlink-customer/:id`, and `/adherence-score`.
* **Payment/Stripe Routes:** [payment.route.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/payment/payment.route.js) - Stripe checkout sessions, verification, webhooks, and manual lists.
* **Workout Routes:** [workout.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/fitness/workout.routes.js) - Controls `/logs` (CRUD actions with fine-grained ownership).
* **Nutrition Routes:** [nutrition.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/fitness/nutrition.routes.js) - Controls meal logs (CRUD actions).
* **Score/Adherence Routes:** [score.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/fitness/score.routes.js) - Records weekly compliance scores and invokes AI adherence feedback.
* **Knowledge Base Routes:** [knowledge.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/fitness/knowledge.routes.js) - Multer-powered file uploads for research PDF documentation.
* **Admin Routes:** [admin.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/admin/admin.routes.js) - Analytics and user/coach activation controls.

---

## 2. API Mapping & Integration Matrix

Below is a detailed matrix correlating the backend route definitions with the frontend integrations.

| Backend Endpoint | Method | Required Role | Frontend Service / Store Trigger | UI Page / Component | Status / Integration Gap |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `/api/v1/auth/register` | `POST` | Public | `registerService` | `Register.jsx` | Fully integrated. |
| `/api/v1/auth/login` | `POST` | Public | `loginService` | `Login.jsx` | Fully integrated. |
| `/api/v1/auth/logout` | `POST` | User | `logoutService` | `App.jsx` / Dashboard | Fully integrated. |
| `/api/v1/auth/verify-email/:token` | `GET` | Public | `verifyEmailService` | `VerifyEmail.jsx` | Fully integrated. |
| `/api/v1/auth/refresh-token` | `POST` | Public | Response Interceptor (retry logic) | Shared Instance | Interceptor only active in `auth.service.js` (see Mismatches). |
| `/api/v1/auth/google` | `GET` | Public | *None* | `Login.jsx` (Link button) | Redirect trigger. Frontend tries to use `POST /auth/google` (broken). |
| `/api/v1/auth/google/callback` | `GET` | Public | *None* (Backend Redirect) | `AuthSuccess.jsx` | Redirects to `/auth-success?token=...`. UI has token sync issues. |
| `/api/v1/users/profile` | `GET` | User | *None* | *None* | **Missing Integration** |
| `/api/v1/users/update-profile` | `PATCH` | User | *None* | *None* | **Missing Integration** |
| `/api/v1/users/address` | `POST` | User | *None* | *None* | **Missing Integration** |
| `/api/v1/users/request-coach` | `POST` | Customer | *None* | *None* | **Missing Integration** |
| `/api/v1/payments/create-checkout-session` | `POST` | User | *None* | *None* | **Missing Integration** |
| `/api/v1/payments/verify-session/:id` | `GET` | User | *None* | *None* | **Missing Integration** |
| `/api/v1/payments/success` | `GET` | User | *None* | *None* | **Missing Integration** |
| `/api/v1/payments/webhook` | `POST` | Stripe | *None* (Stripe CLI forward) | *None* | Server-side Stripe Webhook integration. |
| `/api/v1/coach/my-customers` | `GET` | Coach | `fetchClients` | `Clients.jsx` | Integrated, but table actions are stubbed. |
| `/api/v1/coach/dashboard-summary` | `GET` | Coach | `fetchDashboardSummary` | `Overview.jsx` | Fully integrated. |
| `/api/v1/coach/recent-activity` | `GET` | Coach | `fetchRecentActivity` | `Overview.jsx` | Fully integrated. |
| `/api/v1/coach/link-customer` | `POST` | Coach | `linkClient` | Modal in Roster | Store integrated, UI stubbed. |
| `/api/v1/coach/customer-details/:id` | `GET` | Coach | `fetchClientDetails` | `ClientProfile.jsx` | Store integrated, UI bypasses it (read-only). |
| `/api/v1/coach/customer-logs/:id` | `GET` | Coach | `fetchClientLogs` | `CheckIns.jsx` | Fully integrated. |
| `/api/v1/coach/customer-progress/:id` | `GET` | Coach | `fetchClientProgress` | `ClientProfile.jsx` | Store integrated, UI bypasses it (mock data). |
| `/api/v1/coach/customer-profile/:id` | `PATCH` | Coach | `updateClientProfile` | `AddClient.jsx` / Edit Profile | Store integrated, UI stubbed. |
| `/api/v1/coach/unlink-customer/:id` | `DELETE` | Coach | `unlinkClient` | `ClientTable.jsx` | Store integrated, UI stubbed (no action). |
| `/api/v1/coach/adherence-score` | `POST` | Coach | `submitAdherenceScore` | `CheckIns.jsx` | Fully integrated. |
| `/api/v1/workout/logs` | `POST` | Customer | `createWorkoutLog` | *None* (No Customer view) | Store integrated, UI missing. |
| `/api/v1/workout/logs` | `GET` | User | `fetchWorkoutLogs` | `Workouts.jsx` | Fully integrated. |
| `/api/v1/workout/logs/:id` | `PATCH` | Coach | `updateWorkoutLog` | `Workouts.jsx` | Store integrated, UI stubbed. |
| `/api/v1/workout/logs/:id` | `DELETE` | User | `deleteWorkoutLog` | `Workouts.jsx` | Integrated. |
| `/api/v1/nutrition/logs` | `POST` | Customer | `createNutritionLog` | *None* | Store integrated, UI missing. |
| `/api/v1/nutrition/logs` | `GET` | User | `fetchNutritionLogs` | `Nutrition.jsx` | Fully integrated. |
| `/api/v1/nutrition/logs/:id` | `PATCH` | User | `updateNutritionLog` | `Nutrition.jsx` | Store integrated, UI stubbed. |
| `/api/v1/scores` | `GET` | User | `fetchScores` | `CheckIns.jsx` | Fully integrated. |
| `/api/v1/scores/:id` | `PATCH` | Coach/Admin | `updateScore` | *None* | Store integrated, UI missing. |
| `/api/v1/scores/generate-feedback` | `POST` | Coach/Admin | *None* | *None* | **Missing Integration** |
| `/api/v1/knowledge` | `POST`/`GET` | Coach/Admin | *None* | *None* | **Missing Integration** (Multer PDF upload). |
| `/api/v1/admin/*` | `ANY` | Admin | *None* | *None* | **Missing Integration** (No Admin routes/layout). |

---

## 3. Integration Audit Findings

### A. Broken Endpoint Connections & API Contract Mismatches

#### 1. Isolated Axios Instantiations and Broken Authorization Interceptor
> [!CRITICAL]
> **Priority: Critical**
> 
> Only `auth.service.js` configures Axios interceptors to inject `Authorization: Bearer <token>` and auto-refresh expired access tokens. However, the files [clientsStore.js](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\store\coach\clients\clientsStore.js), [overviewStore.js](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\store\coach\overview\overviewStore.js), [nutritionStore.js](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\store\coach\nutrition\nutritionStore.js), [workoutsStore.js](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\store\coach\workouts\workoutsStore.js), and [checkinsStore.js](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\store\coach\checkins\checkinsStore.js) create their own independent Axios instances via `axios.create()`.
> 
> * **Consequence:** Requests made by these stores fail to transmit the `Authorization` header. If browser cookies are restricted or domain configurations differ, all dashboards throw `401 Unauthorized` errors. Furthermore, token-expiration events triggered inside these stores fail to trigger the automatic token-refresh interceptor.

#### 2. Disconnected Google OAuth Callback State Update
> [!CRITICAL]
> **Priority: Critical**
> 
> After Google redirects successful authentications back to [AuthSuccess.jsx](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\pages\Auth\AuthSuccess.jsx) with a token query parameter, the UI only performs a generic browser-level `localStorage.setItem('token', token)` assignment.
> 
> * **Consequence:** It fails to call `setAuth(token, user)` on the global Zustand state store. The client state `isAuthenticated` remains `false`, and `user` remains `null`. As soon as the page redirects to `/dashboard`, the router's `ProtectedRoute` redirects the user right back to `/login` because they appear unauthenticated to the selectors.

#### 3. Broken Google OAuth Service Configuration
> [!HIGH]
> **Priority: High**
> 
> The authentication service defines `googleAuthService` as a post request: `(token) => API.post('/auth/google', { token })`.
> 
> * **Consequence:** The backend does not implement `POST /api/v1/auth/google`. It only supports `GET /auth/google` to trigger passport redirection. This endpoint signature is broken and mismatched.

#### 4. Disconnected UI Actions (Stubbed Handlers)
> [!HIGH]
> **Priority: High**
> 
> Multiple screens declare placeholder mock triggers instead of wiring up existing store functions:
> * **Clients & Roster:** In [Clients.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/Clients.jsx), `handleDeleteClient` and `handleUpdateClient` are empty callback structures that write to console logs. They do not trigger the `clientsStore`'s `unlinkClient` and `updateClientProfile` methods.
> * **Workouts Dashboard:** In [Workouts.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/Workouts.jsx), modifying day cards or saving edits logs a `TODO: call backend update endpoint when ready` comment. The "Save Template" and "Publish Plan" buttons contain no handler logic.
> * **Nutrition Dashboard:** In [Nutrition.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/Nutrition.jsx), the `updateTarget` function adjusts local React state overrides and fails to call `updateNutritionLog`. The "Deploy Plan" button is stubbed and writes nothing to the database.
> * **Add Client Form:** In [AddClient.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/AddClient.jsx), form fields have no value bindings or input handlers, and there are no onSubmit callbacks. The page acts as a pure mockup.

### B. Missing Frontend Implementations

#### 1. Complete Absence of Customer-Role Modules
> [!HIGH]
> **Priority: High**
> 
> While the backend provides endpoints for clients to review their fitness calendars and submit daily training logs (`POST /api/v1/workout/logs`, `POST /api/v1/nutrition/logs`), the client code has no customer portal interface. The route `/dashboard` in [App.jsx](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\App.jsx) is a simple placeholder page displaying "Welcome to your Pumpo dashboard."

#### 2. Stripe checkout flows and user portals
> [!HIGH]
> **Priority: High**
> 
> Backend includes Stripe checkout initialization, success handlers, and webhook verification routes (`/api/v1/payments/...`). The frontend has no Stripe SDK components, product billing configurations, or purchase gateways.

#### 3. Administrative Portal Mismatch
> [!MEDIUM]
> **Priority: Medium**
> 
> The backend features a secure suite of `/api/v1/admin` routes to list coaches, inspect global revenues, growth metrics, and suspend profiles. The frontend does not expose any admin panel. In [App.jsx](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\App.jsx) and the login hook, administrators are redirected to the standard coach layout.

#### 4. Multer File Upload and Knowledge Base
> [!MEDIUM]
> **Priority: Medium**
> 
> The backend features a comprehensive PDF storage setup under `/api/v1/knowledge`. The frontend has no upload screens or listings to view knowledge base documents.

#### 5. AI adherence scores and feedbacks
> [!MEDIUM]
> **Priority: Medium**
> 
> The backend features an endpoint `/api/v1/scores/generate-feedback` that invokes an AI model to analyze nutrition/workout records and suggest corrective actions. The coach check-in page in [CheckIns.jsx](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\pages\CoachDashboard\CheckIns.jsx) has a static text response field and doesn't connect to this AI generation endpoint.

---

## 4. Role-Based Access Control (RBAC) & Authentication Flow

### Token Storage and Verification
The backend verifies access tokens via the standard header pattern `Authorization: Bearer <token>` or by extracting `req.cookies.accessToken`.
* **Frontend Setup:** While credentials logins successfully store the payload, the separate Axios client configurations prevent coach features from sending authorization headers.

### Allowed Roles & Client Bypasses
* Admin bypass in `ProtectedRoute` correctly permits administrators to view coach dashboards:
```javascript
if (role === 'Admin') {
  return children;
}
```
* **Mismatch:** If a user with the `Customer` role logs in, they are redirected to `/dashboard` (which is a generic page). The client application lacks visual routes and components tailored to customers.

---

## 5. Form Validation & Payload Schema Compatibility

### Registration Form payload differences
* **Backend validation schema:** Expects `{ fullName, email, username, password, phoneNumber, role }` using **Joi** schemas.
* **Frontend validation schema:** Expects `{ name, email, password, confirmPassword }` using **Zod** resolver constraints.
* **Compatibility Analysis:**
  * To bridge this gap, [useRegister.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/hooks/auth/useRegister.js) programmatically splits the email to fill in a random `username`:
    ```javascript
    username: data.email.split('@')[0] + Math.floor(Math.random() * 1000)
    ```
  * **Risk:** This approach can violate username format and character limits on the backend. If a username collision occurs on database insert, the backend throws a `409 Conflict` error reporting that the email/username is taken. The frontend maps this generically to the `email` input field, which can confuse users.

### Validation Strength Discrepancy
* The frontend Zod schemas enforce password length restrictions and strict regex requirements (e.g. mandatory uppercase characters, digits, and special symbols).
* The backend Joi schema only validates `Joi.string().required().min(8)`.
* **Outcome:** This discrepancy is safe, since the frontend acts as a stricter filter. However, standard API requests (like postman tests) can bypass these rules, resulting in weak passwords in the database that are rejected by the frontend form on subsequent updates.

---

## 6. Error Handling & File Upload Compatibility

### Error Body Discrepancies
* **Backend Error Format:** The global error middleware formats outputs via the `ApiError` class:
  ```json
  {
    "success": false,
    "message": "Error details here",
    "errors": [ ... ]
  }
  ```
* **Frontend Interpretation:** The client catches these errors and extracts `error.response?.data?.message` to display in toast alerts.
* **Defect:** If Joi throws multiple validation errors, the backend concatenates details into a single string. The frontend doesn't parse the `errors` array, displaying long, unformatted error text in toast messages instead.

### File Upload Filters
* The backend limits PDF uploads to `10MB` and filters by mimetype `application/pdf` via Multer.
* **Defect:** The mockup onboarding screen in [AddClient.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/AddClient.jsx) provides a profile photo upload button. The backend `/knowledge` endpoint only allows PDF files, meaning there is no backend route for profile image uploads.

---

## 7. Recommended Action Plan & Priorities

### 🔴 Critical Priority Fixes

1. **Unify Axios client instances:**
   * **Action:** Delete `axios.create()` calls inside all stores. Create a single, shared Axios client file (e.g., `client/src/services/api.js`) that exports a pre-configured instance with request/response interceptors.
   * **Target Files:** [clientsStore.js](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\store\coach\clients\clientsStore.js), [overviewStore.js](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\store\coach\overview\overviewStore.js), [nutritionStore.js](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\store\coach\nutrition\nutritionStore.js), [workoutsStore.js](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\store\coach\workouts\workoutsStore.js), and [checkinsStore.js](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\store\coach\checkins\checkinsStore.js).

2. **Fix Google Auth State Sync in AuthSuccess:**
   * **Action:** Update [AuthSuccess.jsx](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\pages\Auth\AuthSuccess.jsx) to decode the returned token, extract the user object, and invoke the Zustand store's `setAuth(token, user)` action before navigating to the dashboard.

---

### 🟡 High Priority Fixes

1. **Connect Stubbed Coach Roster and Calendar UI Actions:**
   * **Action:** Update `handleDeleteClient` and `handleUpdateClient` inside [Clients.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/Clients.jsx) to call `unlinkClient` and `updateClientProfile` from `clientsStore`.
   * **Action:** Update the save handlers in [Workouts.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/Workouts.jsx) and [Nutrition.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/Nutrition.jsx) to dispatch changes to the backend rather than mutating state variables in memory.

2. **Align Registration Form Signatures:**
   * **Action:** Add a `username` input field to the frontend registration form, matching the backend's validation rules instead of using email-splitting workarounds.

3. **Implement Customer Dashboard Layout:**
   * **Action:** Build dedicated customer screens allowing athletes to view workout cards, log sets, and submit daily food logs.

---

### 🔵 Medium Priority Fixes

1. **Integrate Stripe Checkout and Portal:**
   * **Action:** Integrate Stripe's client-side library to load checkout sessions returned by `/api/v1/payments/create-checkout-session` and redirect users to payment screens.

2. **Wire Up Admin Dashboard Views:**
   * **Action:** Build an administrative panel layout using the `/api/v1/admin/summary` metrics and coaches list for accounts with the `Admin` role.

3. **Add AI Feedback Option to Check-Ins:**
   * **Action:** Add a "Generate AI Feedback" button next to the qualitative review notes field in [CheckIns.jsx](file:///c:/Users/Hosopa\Desktop\pumpo-GP\client\src\pages\CoachDashboard\CheckIns.jsx) to pull compliance responses from the backend AI service.
