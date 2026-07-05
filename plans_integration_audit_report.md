# Plans Module Integration Audit Report

This report presents the findings of a comprehensive audit conducted on the **Frontend-Backend Integration** for the **Plans** and **Fitness** modules of the Pumpo application. The audit evaluates flow completeness, API compatibility, payload alignment, and UI consumption across the React Frontend (Coach & Customer dashboards), Angular Admin Client, and Node.js Express Backend.

---

## 1. Backend API Audit

Below is the list of all plans and fitness-related endpoints defined in the backend routing files.

| Route | Method | Purpose | Authentication | Authorization | Response Schema | Status Codes |
|---|---|---|---|---|---|---|
| `/api/v1/plans` | POST | Creates a unified Macro Plan | JWT | Coach / Admin | `{ success: true, statusCode: 201, data: Plan }` | 201 (Created), 400, 403, 500 |
| `/api/v1/plans` | GET | Lists paginated Macro Plans | JWT | Client / Coach / Admin | `{ success: true, statusCode: 200, data: { docs: Plan[], totalDocs, page, totalPages } }` | 200 (OK), 403, 500 |
| `/api/v1/plans/:id` | GET | Gets single Macro Plan details | JWT | Client / Coach / Admin (checkOwnership) | `{ success: true, statusCode: 200, data: Plan (populated) }` | 200 (OK), 403, 404, 500 |
| `/api/v1/plans/:id` | PUT | Updates Macro Plan metadata | JWT | Coach / Admin (checkOwnership) | `{ success: true, statusCode: 200, data: Plan }` | 200 (OK), 400, 403, 404, 500 |
| `/api/v1/plans/:id` | DELETE | Deletes a Macro Plan | JWT | Coach / Admin (checkOwnership) | `{ success: true, statusCode: 200, data: Plan }` | 200 (OK), 403, 404, 500 |
| `/api/v1/workout/plans` | POST | Creates a Workout Plan | JWT | Coach / Admin | `{ success: true, statusCode: 201, data: WorkoutPlan }` | 201 (Created), 400, 403 |
| `/api/v1/workout/plans` | GET | Lists Workout Plans | JWT | Client / Coach / Admin | `{ success: true, statusCode: 200, data: { docs: WorkoutPlan[] } }` | 200 (OK), 500 |
| `/api/v1/workout/plans/:id` | GET | Gets Workout Plan details | JWT | Client / Coach / Admin (checkOwnership) | `{ success: true, statusCode: 200, data: WorkoutPlan }` | 200 (OK), 404 |
| `/api/v1/workout/plans/:id` | PATCH | Updates Workout Plan exercises | JWT | Coach / Admin (checkOwnership) | `{ success: true, statusCode: 200, data: WorkoutPlan }` | 200 (OK), 404 |
| `/api/v1/workout/plans/:id` | DELETE | Deletes a Workout Plan | JWT | Coach / Admin (checkOwnership) | `{ success: true, statusCode: 200, data: {} }` | 200 (OK), 404 |
| `/api/v1/nutrition/plans` | POST | Creates a Nutrition Plan | JWT | Coach / Admin | `{ success: true, statusCode: 201, data: NutritionPlan }` | 201 (Created), 400, 403 |
| `/api/v1/nutrition/plans` | GET | Lists Nutrition Plans | JWT | Client / Coach / Admin | `{ success: true, statusCode: 200, data: { docs: NutritionPlan[] } }` | 200 (OK), 500 |
| `/api/v1/nutrition/plans/:id` | GET | Gets Nutrition Plan details | JWT | Client / Coach / Admin (checkOwnership) | `{ success: true, statusCode: 200, data: NutritionPlan }` | 200 (OK), 404 |
| `/api/v1/nutrition/plans/:id` | PATCH | Updates Nutrition Plan targets | JWT | Coach / Admin (checkOwnership) | `{ success: true, statusCode: 200, data: NutritionPlan }` | 200 (OK), 404 |
| `/api/v1/nutrition/plans/:id` | DELETE | Deletes a Nutrition Plan | JWT | Coach / Admin (checkOwnership) | `{ success: true, statusCode: 200, data: {} }` | 200 (OK), 404 |
| `/api/v1/analysis/:customerId/plan-adjustment` | POST | Generates AI adjustment proposal | JWT | Coach / Admin (checkCoachCustomerAccess) | `{ success: true, statusCode: 200, data: PlanAdjustment }` | 200 (OK), 403, 500 |
| `/api/v1/plan-adjustments/:adjustmentId/approve` | POST | Approves AI adjustment proposal | JWT | Coach / Admin (checkCoachAdjustmentAccess) | `{ success: true, statusCode: 200, data: Plan }` | 200 (OK), 403, 404, 500 |
| `/api/v1/plan-adjustments/:adjustmentId/reject` | POST | Rejects AI adjustment proposal | JWT | Coach / Admin (checkCoachAdjustmentAccess) | `{ success: true, statusCode: 200, data: PlanAdjustment }` | 200 (OK), 403, 404, 500 |
| `/api/v1/analysis/:customerId` | POST | Triggers monthly AI analysis | JWT | Coach / Admin (checkCoachCustomerAccess) | `{ success: true, statusCode: 200, data: AIAnalysis }` | 200 (OK), 403, 500 |
| `/api/v1/analysis/:customerId/recommendations` | POST | Generates AI recommendations | JWT | Coach / Admin (checkCoachCustomerAccess) | `{ success: true, statusCode: 200, data: AIAnalysis }` | 200 (OK), 403, 500 |

---

## 2. Frontend Coverage Audit

The following table maps how the backend endpoints are consumed and displayed in the frontend client applications.

| Endpoint | Used | Page | Hook/Service / Action | Component Rendering Response | Status |
|---|---|---|---|---|---|
| `POST /plans` | No | None | None | None | **Unused** |
| `GET /plans` | No | None | None | None | **Unused** |
| `GET /plans/:id` | No | None | None | None | **Unused** |
| `PUT /plans/:id` | No | None | None | None | **Unused** |
| `DELETE /plans/:id` | No | None | None | None | **Unused** |
| `POST /workout/plans` | Yes | Workouts (Coach) | `createWorkoutPlan` (Zustand `useWorkoutsStore`) | Appends created plan to local store state | **Fully Used** |
| `GET /workout/plans` | Yes | Workouts (Coach), CustomerWorkouts (Client) | `fetchWorkoutPlans` (Zustand `useWorkoutsStore` / `useCustomerWorkoutsStore`) | Renders planner grid / customer workout plan summary | **Fully Used** |
| `GET /workout/plans/:id` | No | None | `fetchWorkoutPlanById` (Zustand `useWorkoutsStore`) | Never invoked in components | **Unused in UI** |
| `PATCH /workout/plans/:id` | Yes | Workouts (Coach) | `updateWorkoutPlan` (Zustand `useWorkoutsStore`) | Merges updated plan to local store state | **Fully Used** |
| `DELETE /workout/plans/:id` | No | None | `deleteWorkoutPlan` (Zustand `useWorkoutsStore`) | Never invoked in components | **Unused in UI** |
| `POST /nutrition/plans` | Yes | Nutrition (Coach) | `createNutritionPlan` (Zustand `useNutritionStore`) | Appends created plan to local store state | **Fully Used** |
| `GET /nutrition/plans` | Yes | Nutrition (Coach), CustomerNutrition (Client) | `fetchNutritionPlans` (Zustand `useNutritionStore` / `useCustomerNutritionStore`) | Renders coach meal fields / client target dials | **Fully Used** |
| `GET /nutrition/plans/:id` | No | None | `fetchNutritionPlanById` (Zustand `useNutritionStore`) | Never invoked in components | **Unused in UI** |
| `PATCH /nutrition/plans/:id` | Yes | Nutrition (Coach) | `updateNutritionPlan` (Zustand `useNutritionStore`) | Merges updated plan targets to state | **Fully Used** |
| `DELETE /nutrition/plans/:id` | No | None | `deleteNutritionPlan` (Zustand `useNutritionStore`) | Never invoked in components | **Unused in UI** |
| `POST /analysis/:customerId/plan-adjustment` | No | None | None | None | **Unused** |
| `POST /plan-adjustments/:adjustmentId/approve` | No | None | None | None | **Unused** |
| `POST /plan-adjustments/:adjustmentId/reject` | No | None | None | None | **Unused** |
| `POST /analysis/:customerId` | No | None | None | None | **Unused** |
| `POST /analysis/:customerId/recommendations` | No | None | None | None | **Unused** |

---

## 3. Response Coverage Audit

The table below outlines whether the fields returned by active, user-facing endpoints are displayed in the UI, partially displayed, ignored, or missing.

| Endpoint | Returned Field | Displayed UI | Status | Rationale |
|---|---|---|---|---|
| `GET /workout/plans` | `docs[].title` | Plan Title text | **Displayed** | Identifies the workout routine name |
| | `docs[].exercises[].exerciseName` | Exercise title in planner | **Displayed** | Shows name of exercise |
| | `docs[].exercises[].day` | Column placement (Monday-Sunday) | **Partially Displayed** | Groups columns in Coach UI; **ignored and flat-listed** in Client UI (Broke calendar context) |
| | `docs[].exercises[].sets` | Sets count box | **Displayed** | Prescribed sets |
| | `docs[].exercises[].reps` | Repetitions subtext | **Displayed** | Prescribed reps (supports numeric or text values) |
| | `docs[].exercises[].targetWeight` | Weight target indicator | **Displayed** | Prescribed target weights in kg |
| | `docs[].exercises[].notes` | Technique/tempo guidelines | **Displayed** | Safety or form instructions |
| | `docs[].startDate` / `endDate` | Duration dates sub-header | **Displayed** | Visualizes client plan active duration (Client-only) |
| | `docs[].status` | Status badge | **Displayed** | Chip indicating whether plan is active |
| `GET /nutrition/plans` | `docs[].title` | Plan Title text | **Displayed** | Nutrition outline label |
| | `docs[].targetCalories` | Calorie dial goal | **Displayed** | Primary energy allowance target |
| | `docs[].targetProtein` | Protein macro progress goal | **Displayed** | Daily protein requirement in grams |
| | `docs[].targetCarbs` | Carb macro progress goal | **Displayed** | Daily carbohydrate requirement in grams |
| | `docs[].targetFats` | Fat macro progress goal | **Displayed** | Daily fat requirement in grams |
| | `docs[].targetWater` | Hydration target bar | **Displayed** | Daily water requirement in liters |
| | `docs[].meals` | Individual meal cards | **Partially Displayed** | Renders in Coach edit list; **completely omitted** in Client UI (Clients cannot see what meals to eat) |
| | `docs[].status` | Status badge | **Displayed** | Visual active indicator |

---

## 4. Integration Mismatches & Audit Findings

### Integration Mismatches
1. **Critical Mismatch: Broken Check-in Coach Feedback Display** (Priority: `Critical`)
   * **Flow**: Customer Dashboard &rarr; Check-in History &rarr; Feedback card.
   * **Frontend**: `CustomerCheckIn.jsx` attempts to render the coach's feedback message using `{checkin.aiFeedback}`.
   * **Backend**: The `CheckIn` model schema does not have an `aiFeedback` field. Instead, coach feedback is saved in a separate collection `AdherenceScore` under the field `feedback`. The backend `GET /api/v1/checkin` endpoint returns raw check-in documents without fetching or merging the corresponding `AdherenceScore` or `AIAnalysis` documents.
   * **Impact**: The UI always reads `checkin.aiFeedback` as `undefined`. Customers can **never view the feedback or scores** left by their coach, breaking the core client-coaching response cycle.

2. **Major UI Gap: Omitted Prescribed Meals on Customer Nutrition Page** (Priority: `High`)
   * **Flow**: Customer Dashboard &rarr; Nutrition Hub.
   * **Issue**: The frontend page `CustomerNutrition.jsx` fetches and parses `nutritionPlan` targets (calories, macros, water) but **completely ignores the `meals` array**. There is no UI rendering the individual meals, times, or ingredient/food lists assigned by the coach.
   * **Impact**: Customers can see that they need 2,500 kcal, but they have no way to see *what meals* they are supposed to eat. The client app is reduced to a generic calorie tracker.

3. **UX / Design Mismatch: Workout Days Flattened on Customer Workout Page** (Priority: `High`)
   * **Flow**: Customer Dashboard &rarr; Workout Hub.
   * **Issue**: The Coach UI assigns exercises to specific days of the week (e.g. `ex.day = "Monday"`). However, `CustomerWorkouts.jsx` iterates over the `workoutPlan.exercises` array in a flat grid list, completely ignoring the `day` field.
   * **Impact**: Customers see a list of 15 exercises but have no idea which ones are scheduled for Monday, Wednesday, or Friday.

4. **Missing UI: Overarching Macro Plans (Unified Plans Screen)** (Priority: `Medium`)
   * **Issue**: The frontend is completely unaware of the unified `Plan` model (`/api/v1/plans`). Coaches must configure workouts and nutrition separately, and clients cannot see them consolidated.
   * **Impact**: Advanced backend business rules (e.g., active macro plan locks, unified status management) are bypassed or run blindly in the background.

5. **Missing UI: AI Adjustments Review Dashboard (Adaptation Hub)** (Priority: `High`)
   * **Issue**: The entire AI proposal generation (`POST /analysis/:customerId/plan-adjustment`) and approval pipeline (`POST /plan-adjustments/:id/approve` or `reject`) is unused on the frontend. There are no screens for coaches to review suggested adjustments.
   * **Impact**: The AI target-adjustment pipeline is dormant.

6. **System Defect: Silent API Request Failures (Ignored Store Errors)** (Priority: `Medium`)
   * **Issue**: Zustand stores capture errors in an `error` state. However, none of the dashboard views (Coach `Workouts.jsx` / `Nutrition.jsx` or Client `CustomerWorkouts.jsx` / `CustomerNutrition.jsx`) consume or render these error states.
   * **Impact**: If an API call fails (e.g., due to expired token, IDOR blocks, network issue), the UI remains stuck in a perpetual loading skeleton or fails silently without showing error messages.

7. **Missing UI: Angular Admin Plans Management Component** (Priority: `Low`)
   * **Issue**: The Angular admin client has no interface to audit, view, delete, or re-assign workout/nutrition plans.

8. **Unused Backend Endpoint: `GET /workout/plans/:id` & `GET /nutrition/plans/:id`** (Priority: `Low`)
   * **Issue**: Individual plan getters are declared in stores but never used by the UI, as the frontend works strictly with list arrays or the most recent active plan.

---

## 5. Recommended Implementation Roadmap

### Phase 1: Critical Fixes (Core Flow & Data Alignment)
1. **Fix Customer Check-in Feedback Integration**:
   * Modify the backend `GET /api/v1/checkin` controller (or `CheckInService.getCheckins`) to perform a virtual populate or query matching the `AdherenceScore` model for each check-in, merging the coach's `feedback` and the calculated `adherenceScore` into the response payload (as `coachFeedback` or `aiFeedback`).
   * Alternatively, define a mongoose virtual link in `CheckIn.model.js` to automatically populate the feedback.
2. **Expose and Render Prescribed Meals on Customer Nutrition Page**:
   * Update `CustomerNutrition.jsx` to render a structured "Prescribed Meal Plan" section below the calorie dial, mapping `nutritionPlan.meals` to clean food items lists.
3. **Group Exercises by Day on Customer Workouts Page**:
   * Refactor `CustomerWorkouts.jsx` to group the exercises by their `day` property (using a utility similar to the coach's `buildSessionsFromPlans`) and display them grouped under day cards.
4. **Implement Global Error Banners**:
   * Add a component-level error alert box in the dashboard views that renders when the store's `error` state is populated.

### Phase 2: AI Adaptations & Unified UI Integration
5. **Develop the Coach AI Adjustments Dashboard**:
   * Create an "AI Adjustments" panel inside the Coach Client Profile page.
   * Fetch pending adjustments using a new service store hook.
   * Provide "Approve" and "Reject" actions that submit body parameters (like `coachNotes`) to the backend.
6. **Integrate Unified Macro Plans**:
   * Transition the Coach dashboard to create overarching plans (`POST /plans`) that reference the saved workout and nutrition plan IDs, packaging them as a unified plan package.
