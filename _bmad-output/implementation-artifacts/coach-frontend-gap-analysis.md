# Coach Dashboard Frontend Gap Analysis

This document provides a gap analysis of the **Coach Dashboard** frontend implementation, evaluating user interface pages, components, Zustand stores, authentication lifecycle, form validations, file uploads, and user experience patterns against current backend API routes and business requirements.

---

## Existing Frontend Pages

* **Overview Page:** [Overview.jsx](../../client/src/pages/CoachDashboard/Overview.jsx)
  * **Route:** `/coach/dashboard/overview`
  * **Purpose:** Displays the coach dashboard overview with active client count, pending check-ins, recent notifications count, live activity feed, top weekly performers, quick action triggers, and priority athlete focus insights.
  * **APIs Used:** `GET /coach/dashboard-summary`, `GET /coach/recent-activity` via the overview store [overviewStore.js](../../client/src/store/coach/overview/overviewStore.js).
  * **Status:** *Partially Integrated*. Summary indicators and the activity feed are fetched from the server. However, the Top Performers list, Quick Actions, and Priority Target detail card display hardcoded static data.
* **Clients Page:** [Clients.jsx](../../client/src/pages/CoachDashboard/Clients.jsx)
  * **Route:** `/coach/dashboard/clients`
  * **Purpose:** Lists all linked customer profiles in a tabular layout, filters active/inactive status, exports rosters as CSV, searches clients, and selects a client to display insights.
  * **APIs Used:** `GET /coach/my-customers` via the clients store [clientsStore.js](../../client/src/store/coach/clients/clientsStore.js).
  * **Status:** *Partially Integrated*. The roster list is fetched, filtered, and searched, but inline status changes, profile unlinking, and new client linking are UI console stubs that do not call the store's action triggers.
* **Add Client Page:** [AddClient.jsx](../../client/src/pages/CoachDashboard/AddClient.jsx)
  * **Route:** `/coach/dashboard/clients/add`
  * **Purpose:** Onboarding wizard to link and configure physical goals, body metrics (weight, height, age, body fat), and plan templates for a new client.
  * **APIs Used:** *None*
  * **Status:** *Mockup Only*. Input elements have no state bindings, form validation schemas, or API store connections. The page acts as a static layout.
* **Client Profile Page:** [ClientProfile.jsx](../../client/src/pages/CoachDashboard/ClientProfile.jsx)
  * **Route:** `/coach/dashboard/clients/:id`
  * **Purpose:** Shows an individual athlete's physical profile, plan tier, contacts, recent workout logs, nutrition progression, and weekly weight trends.
  * **APIs Used:** Bypasses direct detail fetches. Loops through the cached roster from `GET /coach/my-customers` to resolve details locally.
  * **Status:** *Partially Integrated*. Retrieves basic attributes (name/email) from the local memory search, but lacks direct server fetch for client metrics, rendering mock entries for workouts, macronutrients, and progress weight history.
* **Workouts Page:** [Workouts.jsx](../../client/src/pages/CoachDashboard/Workouts.jsx)
  * **Route:** `/coach/dashboard/workouts`
  * **Purpose:** Renders a periodization planner where coaches can review workout logs of the selected client, drag-and-drop exercises from a library, build daily routines, edit reps/sets/notes, and publish schedules.
  * **APIs Used:** `GET /workout/logs`, `DELETE /workout/logs/:id` via the workouts store [workoutsStore.js](../../client/src/store/coach/workouts/workoutsStore.js).
  * **Status:** *Partially Integrated*. Logs list is read from the backend, but the exercise library is static, and planner edits, new day additions, template saving, and plan publishing are mockup console stubs.
* **Nutrition Page:** [Nutrition.jsx](../../client/src/pages/CoachDashboard/Nutrition.jsx)
  * **Route:** `/coach/dashboard/nutrition`
  * **Purpose:** Exposes nutritional plan adjustments where coaches set calorie, protein, carbohydrate, fat, sodium, and water targets, configure custom meals, and write notes.
  * **APIs Used:** `GET /nutrition/logs` via the nutrition store [nutritionStore.js](../../client/src/store/coach/nutrition/nutritionStore.js).
  * **Status:** *Partially Integrated*. Retrieves macro allocations from the server. Target changes and meal builder deployments mutate local state only and do not write to the backend database.
* **Check-ins Page:** [CheckIns.jsx](../../client/src/pages/CoachDashboard/CheckIns.jsx)
  * **Route:** `/coach/dashboard/check-ins`
  * **Purpose:** Reviews a client's weekly check-in logs, weight trend graphs, progress photos, and energy stats, and sends text feedback responses.
  * **APIs Used:** `GET /coach/customer-logs/:id`, `GET /scores`, `POST /coach/adherence-score` via the checkins store [checkinsStore.js](../../client/src/store/coach/checkins/checkinsStore.js).
  * **Status:** *Integrated*. Loads daily logs, weekly scores, and weight histories. The review response triggers `submitAdherenceScore` on the backend successfully.

---

## Existing Components

* **AddClientModal:** [AddClientModal.jsx](../../client/src/components/coach/AddClientModal.jsx)
  * **Purpose:** Dialog modal to link a customer to the coach by entering their email address.
  * **Parent Page:** *Unused* (defined under components/coach/ but never imported or called by `Clients.jsx` or other components).
  * **Integration Status:** *Orphaned Component*. Fully programmed to call the backend route, but not connected to the user interface.
* **ClientTable:** [ClientTable.jsx](../../client/src/components/dashboard/ClientTable.jsx)
  * **Purpose:** Formats client profiles in a list with search, active status indicators, pagination, and action menus.
  * **Parent Page:** [Clients.jsx](../../client/src/pages/CoachDashboard/Clients.jsx)
  * **Integration Status:** *Partially Integrated*. Displays roster correctly, but actions like edit profile and delete are local console stubs.
* **ActivityList:** [ActivityList.jsx](../../client/src/components/dashboard/ActivityList.jsx)
  * **Purpose:** Lists recent client logs, completed sessions, and message prompts.
  * **Parent Page:** [Overview.jsx](../../client/src/pages/CoachDashboard/Overview.jsx)
  * **Integration Status:** *Integrated*. Consumes feed data from `recentActivity` store state.
* **StatCard:** [StatCard.jsx](../../client/src/components/dashboard/StatCard.jsx)
  * **Purpose:** Displays quick metrics (active clients, pending check-ins, notifications) with trend indicators.
  * **Parent Page:** [Overview.jsx](../../client/src/pages/CoachDashboard/Overview.jsx), [ClientProfile.jsx](../../client/src/pages/CoachDashboard/ClientProfile.jsx)
  * **Integration Status:** *Integrated*.
* **QuickActions:** [QuickActions.jsx](../../client/src/components/dashboard/QuickActions.jsx)
  * **Purpose:** Renders buttons to add clients, schedule workouts, or run reports.
  * **Parent Page:** [Overview.jsx](../../client/src/pages/CoachDashboard/Overview.jsx)
  * **Integration Status:** *Partial* (onboard button redirects; other buttons are static).
* **Sidebar:** [Sidebar.jsx](../../client/src/components/layout/Sidebar.jsx)
  * **Purpose:** Navigates between overview, clients, workouts, nutrition, and check-ins pages.
  * **Parent Page:** [MainLayout.jsx](../../client/src/components/layout/MainLayout.jsx)
  * **Integration Status:** *Integrated*.

---

## API Integration Matrix

| Feature | Frontend Trigger | Backend Endpoint | Integration Status |
| :--- | :--- | :--- | :--- |
| **Active Client Roster** | `fetchClients` | `GET /coach/my-customers` | **Complete** |
| **Client Details** | `fetchClientDetails` (Unused) | `GET /coach/customer-details/:id` | **Missing** (bypassed by detail page in favor of search) |
| **Client Progress** | `fetchClientProgress` (Unused) | `GET /coach/customer-progress/:id` | **Missing** (bypassed by detail page in favor of mock weight data) |
| **Link Customer** | `linkClient` (Unused) | `POST /coach/link-customer` | **Missing** (AddClient page is static; AddClientModal is unused) |
| **Unlink Customer** | `unlinkClient` (Unused) | `DELETE /coach/unlink-customer/:id` | **Missing** (Clients roster delete triggers mock console log) |
| **Update Client Profile** | `updateClientProfile` (Unused) | `PATCH /coach/customer-profile/:id` | **Missing** (ClientProfile and Clients pages use local console stubs) |
| **Dashboard Summary** | `fetchDashboardSummary` | `GET /coach/dashboard-summary` | **Complete** |
| **Recent Activity Feed** | `fetchRecentActivity` | `GET /coach/recent-activity` | **Complete** |
| **Read Client Log List** | `fetchWorkoutLogs` | `GET /workout/logs` | **Complete** (read logs) |
| **Create Workout Log** | `createWorkoutLog` (Unused) | `POST /workout/logs` | **Missing** (Workouts page planner templates are not saved) |
| **Update Workout Log** | `updateWorkoutLog` (Unused) | `PATCH /workout/logs/:id` | **Missing** (Planner item edits use console log stubs) |
| **Delete Workout Log** | `deleteWorkoutLog` | `DELETE /workout/logs/:id` | **Complete** |
| **Read Nutrition Log** | `fetchNutritionLogs` | `GET /nutrition/logs` | **Complete** (read logs) |
| **Create Nutrition Log** | `createNutritionLog` (Unused) | `POST /nutrition/logs` | **Missing** (Meal builder add meal button is static) |
| **Update Nutrition Log** | `updateNutritionLog` (Unused) | `PATCH /nutrition/logs/:id` | **Missing** (Macro target updates are local state overrides only) |
| **Client Weekly Logs** | `fetchClientLogs` | `GET /coach/customer-logs/:id` | **Complete** |
| **Client Weekly Scores** | `fetchScores` | `GET /scores` | **Complete** |
| **Submit Adherence** | `submitAdherenceScore` | `POST /coach/adherence-score` | **Complete** |
| **Generate AI Feedback** | None | `POST /scores/generate-feedback` | **Missing** (No UI button to trigger automated AI reviews) |
| **Update Weekly Score** | `updateScore` (Unused) | `PATCH /scores/:id` | **Missing** (Reviews only submit new scores) |
| **Notifications List** | None | None | **Missing** (No notification API or routes exist) |

---

## Unused Backend Endpoints

These endpoints are exposed by the server controllers and routes but are not called by any active frontend view:
1. `GET /api/v1/coach/customer-details/:id` (Defined in clients store but bypassed in [ClientProfile.jsx](../../client/src/pages/CoachDashboard/ClientProfile.jsx))
2. `GET /api/v1/coach/customer-progress/:id` (Defined in clients store but bypassed in [ClientProfile.jsx](../../client/src/pages/CoachDashboard/ClientProfile.jsx))
3. `PATCH /api/v1/coach/customer-profile/:id` (Defined in clients store but not connected to client profile edit triggers)
4. `DELETE /api/v1/coach/unlink-customer/:id` (Defined in clients store but not hooked to clients roster table confirm actions)
5. `POST /api/v1/coach/link-customer` (Defined in clients store but not called from the onboarding page; `AddClientModal` is orphaned)
6. `POST /api/v1/workout/logs` (Workout creation by coach is not integrated)
7. `PATCH /api/v1/workout/logs/:id` (Workout editing/updating by coach is not integrated)
8. `POST /api/v1/nutrition/logs` (Nutrition creation by coach is not integrated)
9. `PATCH /api/v1/nutrition/logs/:id` (Nutrition log editing/updating by coach is not integrated)
10. `PATCH /api/v1/scores/:id` (Checkin score update is not integrated)
11. `POST /api/v1/scores/generate-feedback` (AI-powered review feedback generator has no frontend hook)

---

## Missing Frontend Features

### 🔴 Critical
* **Add Client Onboarding Form Integration:** Bind inputs to state, apply validation, and connect submit buttons to users creation in [AddClient.jsx](../../client/src/pages/CoachDashboard/AddClient.jsx).
* **Clients Roster Link Trigger:** Hook up [AddClientModal.jsx](../../client/src/components/coach/AddClientModal.jsx) to open when clicking the "Add Client" button in [Clients.jsx](../../client/src/pages/CoachDashboard/Clients.jsx) to enable user searches.
* **Roster Mutation Hooks:** Wire confirm dialogs in [ClientTable.jsx](../../client/src/components/dashboard/ClientTable.jsx) to trigger `unlinkClient(id)` and `updateClientProfile(id, updates)` in [clientsStore.js](../../client/src/store/coach/clients/clientsStore.js).

### 🟡 High
* **Workout Prescriptions Save/Publish:** Bind the "Save Template" and "Publish Plan" buttons in [Workouts.jsx](../../client/src/pages/CoachDashboard/Workouts.jsx) to write to the backend using `createWorkoutLog`/`updateWorkoutLog`.
* **Nutrition Target Save/Publish:** Hook macro target changes and meal layouts in [Nutrition.jsx](../../client/src/pages/CoachDashboard/Nutrition.jsx) to write back to the backend using `createNutritionLog`/`updateNutritionLog` store actions.
* **Athlete Details API fetch:** Call `fetchClientDetails(id)` and `fetchClientProgress(id)` on [ClientProfile.jsx](../../client/src/pages/CoachDashboard/ClientProfile.jsx) mount to pull profile metrics instead of searching the roster list cache.

### 🔵 Medium
* **AI-Generated Check-in Feedback:** Hook up an "AI Feedback" button in [CheckIns.jsx](../../client/src/pages/CoachDashboard/CheckIns.jsx) targeting `/api/v1/scores/generate-feedback` to auto-fill the feedback box.
* **Upload Client Avatar:** Support upload logic for client profiles inside [AddClient.jsx](../../client/src/pages/CoachDashboard/AddClient.jsx).
* **Recent Notifications Feed:** Retrieve actual notification feeds from the database and show them in a list/dropdown in the navigation bar.

### 🟢 Low
* **Progress Photos View Toggles:** Change views (front/side/back) dynamically by fetching matching file URLs instead of showing static Unsplash placeholders.
* **Export CSV Columns Filter:** Add settings to filter rows/columns in the exported CSV.

---

## Authentication Issues

* **Login Flow:** [Login.jsx](../../client/src/pages/Auth/Login.jsx) validates inputs, dispatches request to `POST /auth/login` (via authService), sets response credentials in Zustand `authStore`, and routes to respective role endpoints. Works correctly.
* **Google OAuth Flow:** Redirects to Google authentication screens. Upon callback, [AuthSuccess.jsx](../../client/src/pages/Auth/AuthSuccess.jsx) processes the token parameter, saves it in `authStore`, loads details via `getProfileService`, and routes to `/coach/dashboard` or `/dashboard`. Works correctly.
* **Refresh Token Flow:** Handled globally inside the Axios interceptor in [api.js](../../client/src/services/api.js). When a request encounters a 401 error, the interceptor rotates tokens using `POST /auth/refresh-token`. Works correctly.
* **Logout Flow:** `clearAuth` is triggered in the Sidebar menu or on 401 failures, erasing tokens and user profiles and forcing navigation to `/login`. Works correctly.
* **Protected Routes:** [ProtectedRoute.jsx](../../client/src/components/auth/ProtectedRoute.jsx) validates `isAuthenticated` and checks `allowedRoles`. Since the layout role loop bug was resolved, routing prevents cross-role layout leakage.

---

## Authorization Issues

* **Coach Role Protection:** Protected on both ends. The frontend protects dashboard routes using `<ProtectedRoute allowedRoles={['Coach']}>`. The backend validates coach access using the `authorizeRoles("Coach")` middleware.
* **Customer Access Protection:** Customers are strictly prohibited from entering the `/coach/dashboard` sub-tree (redirected to `/unauthorized` or `/login`). The backend blocks them from querying coach statistics.
* **Admin Access Protection:** Admins possess global authorization, bypassing role rules inside `ProtectedRoute.jsx` and `authorizeRoles`.

---

## Validation Issues

* **Frontend Validation:**
  * Form pages like `AddClient.jsx` have no validation (inputs accept empty entries and submit without constraints).
  * Inline macro target edits check for numeric strings using `parseFloat` in [Nutrition.jsx](../../client/src/pages/CoachDashboard/Nutrition.jsx), ignoring boundary values (a coach can set water target to negative numbers or millions of liters).
* **Backend Joi Validation:**
  * Backend has schemas for registration (`register`), login (`login`), profile updates (`updateProfile`), address registration, and admin status updates.
  * **Major Gap:** The backend does NOT validate coach/fitness requests. Endpoints like `POST /link-customer`, `POST /adherence-score`, `PATCH /customer-profile/:id`, `POST /workout/logs`, and `POST /nutrition/logs` receive payloads directly without passing through a Joi validation middleware.

---

## File Upload Integration Issues

* **Profile Images:** The "Add Client" onboarding wizard features an upload avatar layout, but it lacks file selectors or upload APIs (only a mockup button).
* **Progress Photos:** Check-ins show static side-by-side Unsplash photos. There is no route or store action to handle file uploads for progress images.
* **Documents:** Upload is supported on the backend for PDF files under the Knowledge base (`/knowledge`), but there is no integration on the coach dashboard to attach files to reviews.

---

## UX Gaps

* **Loading States:** Covered partially in `Overview.jsx` and `Clients.jsx` using MUI Skeleton animations. However, `Workouts.jsx`, `Nutrition.jsx`, and `ClientProfile.jsx` lack loading templates during data fetch, creating flashes of empty dashboards.
* **Error States:** Zustand stores capture network errors in `state.error` properties, but pages rarely render clear fallback screens, displaying generic alert messages or crashing silently when parameters are missing.
* **Empty States:** If a coach has no clients or a client has no workout logs, tables display blank structures instead of user-friendly empty illustrations with "Link Client" shortcuts.
* **Success Notifications:** Handled locally using `react-hot-toast` on successful actions (like Auth login), but missing on core page actions since plan creations and target edits are unimplemented.

---

## Dashboard Completeness Analysis

* **Dashboard Summary:** **75%** (Overview card values and recent logs are fetched, but Top Performers lists are static).
* **Customer Management:** **45%** (Roster list works, but Add Client page is a static mockup, and unlink/edit profile actions are unimplemented).
* **Workout Management:** **35%** (Reads historical logs, but template builder is a static mockup with no save/publish capabilities).
* **Nutrition Management:** **30%** (Reads target macros, but inline edits do not persist, and meal builder buttons are static).
* **Adherence Scores:** **90%** (Pulls log metrics and submits weekly feedback to the database successfully).
* **Notifications:** **0%** (No database endpoints or API routes; navigation indicators are static icons).
* **Analytics:** **15%** (Displays static BMI and trend changes; lacks actual data aggregation charts).
* **Reports:** **0%** (CSV export is a client-side conversion of the current page's roster; no server-side report generator exists).

---

## Frontend Completion Score

* **Coach Dashboard Completion %:** 40%
* **API Integration %:** 45%
* **Authentication %:** 95%
* **Authorization %:** 90%
* **UX Completion %:** 45%
* **Overall Frontend Completion %:** **63%**

---

## Recommended Implementation Order

### Phase 1: Critical Missing Integrations
* **Hook Roster Actions:** Connect "Delete Client" confirm in [ClientTable.jsx](../../client/src/components/dashboard/ClientTable.jsx) to call `unlinkClient(id)` from the store.
* **Hook Invitation Portal:** Replace [AddClient.jsx](../../client/src/pages/CoachDashboard/AddClient.jsx) route target or bind it to import and open [AddClientModal.jsx](../../client/src/components/coach/AddClientModal.jsx) to let coaches link active clients.
* **Setup State Bindings:** Bind athlete metrics and goals fields to local state variables.

### Phase 2: Authentication & Authorization Fixes
* **Input Validation Schema:** Enforce Joi validations on the backend for linked emails, profile target numbers, and progress updates.

### Phase 3: Core Coach Features
* **Wire Workout Log Saves:** Allow saving planned workouts as database logs via `createWorkoutLog`/`updateWorkoutLog`.
* **Wire Nutrition Plan Saves:** Integrate target macro changes and custom meal setups to write back to the database.
* **Connect Client Details Fetch:** Integrate `fetchClientDetails` to populate [ClientProfile.jsx](../../client/src/pages/CoachDashboard/ClientProfile.jsx) dynamically.

### Phase 4: Analytics & Reporting
* **Implement AI Feedback Generator:** Wire a click event in [CheckIns.jsx](../../client/src/pages/CoachDashboard/CheckIns.jsx) targeting `/api/v1/scores/generate-feedback`.
* **Replace Mock Progress Visuals:** Connect dynamic data feeds to weight and body fat trends charts.

### Phase 5: UX Improvements
* **Add Loading Skeletons:** Integrate loading states in [Workouts.jsx](../../client/src/pages/CoachDashboard/Workouts.jsx), [Nutrition.jsx](../../client/src/pages/CoachDashboard/Nutrition.jsx), and [ClientProfile.jsx](../../client/src/pages/CoachDashboard/ClientProfile.jsx).
* **Add Empty State illustrations:** Handle empty roster or no log cases gracefully with custom cards.
