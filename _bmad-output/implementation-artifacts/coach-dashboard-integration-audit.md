# Coach Dashboard Frontend-Backend Integration Audit

This audit examines the integration status of the **Coach Dashboard** module in the **Pumpo-GP** project, comparing user interface page elements, React stores, and API clients with backend Express routes, schema controls, and database controllers.

---

## Existing Frontend Pages

* **Overview:** [Overview.jsx](../../client/src/pages/CoachDashboard/Overview.jsx)
  * **Integration Status:** *Partially Integrated*. It retrieves summary counts and recent activities via the overview store. Chart details, calendar cards, and sub-elements use local mock data.
* **Clients Roster:** [Clients.jsx](../../client/src/pages/CoachDashboard/Clients.jsx)
  * **Integration Status:** *Partially Integrated*. Fetches list of active and inactive athletes via the store, allowing CSV exports and client searches. Roster modifications like unlinking and status changes are stubbed in UI callbacks.
* **Add Client Onboarding:** [AddClient.jsx](../../client/src/pages/CoachDashboard/AddClient.jsx)
  * **Integration Status:** *Mockup Only*. Form fields have no state bindings or hook registrations, and saving templates or linking customers is unmapped.
* **Client Profile Detail:** [ClientProfile.jsx](../../client/src/pages/CoachDashboard/ClientProfile.jsx)
  * **Integration Status:** *Partially Integrated*. Pulls the general athlete list and resolves details locally. It bypasses store actions for detailed metrics and trends, rendering placeholder workouts, food macros, and weight progressions.
* **Workouts periodic planner:** [Workouts.jsx](../../client/src/pages/CoachDashboard/Workouts.jsx)
  * **Integration Status:** *Partially Integrated*. Renders log list arrays from the database. Save templates, day rescheduling, and workout edits use mockup console stubs.
* **Nutrition periodic planner:** [Nutrition.jsx](../../client/src/pages/CoachDashboard/Nutrition.jsx)
  * **Integration Status:** *Partially Integrated*. Pulls calorie allocations from the server. Target changes and meal builder deployments mutate local state only and do not write to the backend database.
* **Check-ins Review Console:** [CheckIns.jsx](../../client/src/pages/CoachDashboard/CheckIns.jsx)
  * **Integration Status:** *Integrated*. Loads daily logs, weekly scores, and weight charts. The review response triggers `submitAdherenceScore` on the backend successfully. No option exists to call the AI response generator.

---

## Existing Frontend Services

The Coach Dashboard makes API calls using centralized Zustand stores. Each store communicates with the backend using the unified `api.js` client wrapper:

* **Clients Store:** [clientsStore.js](../../client/src/store/coach/clients/clientsStore.js)
  * `fetchClients` -> `GET /coach/my-customers`
  * `fetchClientDetails` -> `GET /coach/customer-details/:id`
  * `fetchClientProgress` -> `GET /coach/customer-progress/:id`
  * `linkClient` -> `POST /coach/link-customer`
  * `updateClientProfile` -> `PATCH /coach/customer-profile/:id`
  * `unlinkClient` -> `DELETE /coach/unlink-customer/:id`
* **Overview Store:** [overviewStore.js](../../client/src/store/coach/overview/overviewStore.js)
  * `fetchDashboardSummary` -> `GET /coach/dashboard-summary`
  * `fetchRecentActivity` -> `GET /coach/recent-activity`
* **Nutrition Store:** [nutritionStore.js](../../client/src/store/coach/nutrition/nutritionStore.js)
  * `fetchNutritionLogs` -> `GET /nutrition/logs`
  * `fetchNutritionLogById` -> `GET /nutrition/logs/:id`
  * `createNutritionLog` -> `POST /nutrition/logs`
  * `updateNutritionLog` -> `PATCH /nutrition/logs/:id`
  * `deleteNutritionLog` -> `DELETE /nutrition/logs/:id`
* **Workouts Store:** [workoutsStore.js](../../client/src/store/coach/workouts/workoutsStore.js)
  * `fetchWorkoutLogs` -> `GET /workout/logs`
  * `fetchWorkoutLogById` -> `GET /workout/logs/:id`
  * `createWorkoutLog` -> `POST /workout/logs`
  * `updateWorkoutLog` -> `PATCH /workout/logs/:id`
  * `deleteWorkoutLog` -> `DELETE /workout/logs/:id`
* **Checkins Store:** [checkinsStore.js](../../client/src/store/coach/checkins/checkinsStore.js)
  * `fetchClientLogs` -> `GET /coach/customer-logs/:id`
  * `fetchScores` -> `GET /scores`
  * `submitAdherenceScore` -> `POST /coach/adherence-score`
  * `updateScore` -> `PATCH /scores/:id`

---

## Existing Backend Routes

All coach endpoints require authentication (`verifyJWT`) and authorization (`authorizeRoles("Coach")`). They are configured in:
* [coach.routes.js](../../server/routes/coach/coach.routes.js)
* [workout.routes.js](../../server/routes/fitness/workout.routes.js)
* [nutrition.routes.js](../../server/routes/fitness/nutrition.routes.js)
* [score.routes.js](../../server/routes/fitness/score.routes.js)

### Endpoint to Controller Mappings:
* `GET /api/v1/coach/my-customers` -> `getMyCustomers`
* `GET /api/v1/coach/dashboard-summary` -> `getDashboardSummary`
* `GET /api/v1/coach/recent-activity` -> `getRecentActivity`
* `POST /api/v1/coach/link-customer` -> `linkCustomer`
* `GET /api/v1/coach/customer-details/:id` -> `getCustomerDetails` (ownership protected)
* `GET /api/v1/coach/customer-logs/:id` -> `getCustomerLogs` (ownership protected)
* `GET /api/v1/coach/customer-progress/:id` -> `getCustomerProgress` (ownership protected)
* `PATCH /api/v1/coach/customer-profile/:id` -> `updateCustomerProfile` (ownership protected)
* `DELETE /api/v1/coach/unlink-customer/:id` -> `unlinkCustomer` (ownership protected)
* `POST /api/v1/coach/adherence-score` -> `submitAdherenceScore` (ownership protected)
* `GET /api/v1/scores` -> `getScores`
* `PATCH /api/v1/scores/:id` -> `updateScore` (requires Coach/Admin)
* `POST /api/v1/scores/generate-feedback` -> `generateAIFeedback` (requires Coach/Admin)

---

## Integration Matrix

| Feature | Frontend | Backend | Status |
| :--- | :---: | :---: | :--- |
| **Dashboard Overview** | ✓ | ✓ | **Partial** (summary lists synced; charts are mockups) |
| **Clients Management** | ✓ | ✓ | **Partial** (lists loaded; profile edit/remove are UI stubs) |
| **Workouts** | ✓ | ✓ | **Partial** (logs viewable; planner actions are mock stubs) |
| **Nutrition Plans** | ✓ | ✓ | **Partial** (macros display; targets update and meal builds are stubs) |
| **Check-ins** | ✓ | ✓ | **Complete** (logs pulled and review feedback submits to database) |
| **Notifications** | ✗ | ✗ | **Missing** (no API routes/stores; static UI icons only) |

---

## Missing Frontend Implementations

1. **Coach Roster Mutations:**
   * Linking new clients from the UI via email (`clientsStore.js` implements `linkClient`, but there is no modal trigger connected to it).
   * Unlinking athletes from the list (`unlinkClient` store trigger is unused by `ClientTable.jsx` delete callbacks).
2. **Workouts & Nutrition modifications:**
   * Triggering plan deployments, saving templates, editing techniques, or updating macro allocations.
3. **AI feedback generator:**
   * Triggering the automated AI adherence response from the check-in console.
4. **Notification feed page:**
   * An activity notifications dropdown or listing view.

---

## Missing Backend Integrations

1. **Stripe payments summary on dashboard:**
   * The coach summary controller does not fetch or list payment status summaries.
2. **Notification management endpoints:**
   * Although the backend models and triggers internal notifications, there are no endpoints to query notifications or dismiss them.

---

## API Contract Mismatches

1. **Score Update Endpoint:**
   * The check-in store updates scores via `PATCH /scores/:id`, but the backend route expects Coach/Admin privileges and validation that is not leveraged in standard reviews.
2. **Workout Log Schema differences:**
   * In [workoutsStore.js](../../client/src/store/coach/workouts/workoutsStore.js), workouts are initialized with details like `sets` and `reps` formatted as standard strings (`"—"`). The backend Joi schema expects strict numeric values for metrics validation, potentially triggering schema errors on submit.

---

## Authentication Issues

* **Axios configuration:** Resolved. All coach dashboard stores now use the centralized API client, resolving authorization header injection issues.

---

## Authorization Issues

* **Fine-Grained Ownership (ABAC):** Backend route handler [permission.middleware.js](../../server/middleware/permission.middleware.js) applies `checkOwnership("User")` on client profile endpoints. If a coach attempts to call client-profile update routes for an athlete who is not assigned to them in the database, the server returns a 403 Forbidden.
* **Role Check Mismatch:** Since `MainLayout.jsx` dynamically pulls the active role from the store, role propagation issues for dashboard routing are resolved.

---

## Validation Issues

* Onboarding and profile updates validate data format (e.g. strict age/height ranges) on the server, but frontend fields lack form schema validation (e.g. AddClient fields have no react-hook-form bindings).

---

## File Upload Issues

* **Profile Onboarding Image uploads:** On [AddClient.jsx](../../client/src/pages/CoachDashboard/AddClient.jsx), there is a mockup upload button for client images. However, the backend does not provide any profile photo upload endpoint, limiting Multer uploads to PDF documents under `/knowledge`.

---

## Recommended Fixes

### 🔴 Critical Priority Fixes
* *None* (Unified Axios config and layout role routing resolved).

### 🟡 High Priority Fixes
1. **Connect clients roster actions:**
   * Wire `handleDeleteConfirm` in `ClientTable.jsx` to call `unlinkClient(id)` from the store.
   * Wire the "Add Client" modal in `Clients.jsx` to trigger `linkClient(email)`.
2. **Connect Workouts & Nutrition Plan Deployments:**
   * Bind the save and deploy buttons in `Workouts.jsx` and `Nutrition.jsx` to update client protocol models in the database.
3. **Add error handling validation to forms:**
   * Bind onboarding fields to state validation schemas to prevent server rejects.

### 🔵 Medium Priority Fixes
1. **Implement AI feedback triggers:**
   * Add a "Generate AI Feedback" click event in `CheckIns.jsx` targeting `/api/v1/scores/generate-feedback`.
2. **Implement Notification Endpoints:**
   * Create notification routes (`GET /notifications`, `PATCH /notifications/:id`) to wire up the header alert panel.

---

## Coach Dashboard Completion Score

* **Overall Completion:** 61.6%
* **Frontend Completion:** 50%
* **Backend Completion:** 90%
* **Integration Completion:** 45%

---

## Implementation Roadmap

```mermaid
graph TD
    P1[Phase 1: Critical Fixes<br>Resolved] --> P2[Phase 2: Auth & Authorization<br>Resolved]
    P2 --> P3[Phase 3: Core Dashboard Features<br>Wire Roster Delete/Edit<br>Wire Workouts/Nutrition updates]
    P3 --> P4[Phase 4: Advanced Features<br>Wire AI feedback generator<br>PDF KnowledgeBase upload]
    P4 --> P5[Phase 5: Production Readiness<br>Notification endpoints<br>Form validation schemas]
```
