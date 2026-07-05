# Production Readiness Audit Report: Plans Module

This audit report evaluates the production-readiness of the **Plans** module (incorporating the new Macro Plan and AI-based Plan Adjustment features) following the backend refactor. 

---

## Executive Summary

> [!WARNING]
> **Status: NOT Production-Ready**
>
> The Plans module is currently **unfit for production deployment**. While the core database schemas and AI services are well-modeled, the module suffers from:
> 1. **Critical Security Vulnerabilities**: Complete lack of Broken Object Level Authorization (BOLA/IDOR) checks on all individual Plan routes, allowing users to read, update, or delete any plan.
> 2. **Breaking Authorization Bugs**: A permission mismatch between route middleware and service logic that locks Administrators out of the AI approval pipeline.
> 3. **Critical Business Logic Flaws**: Out-of-sync active plan flags that can lock customers permanently out of receiving new plans when an existing one is completed.
> 4. **API Drift**: Significant mismatches between the documented ApiDog specification and actual backend implementation payloads.
> 5. **Zero Frontend Integration**: The frontend is completely unaware of the new macro `Plan` and AI `PlanAdjustment` models, continuing to call old decoupled fitness endpoints.

---

## Detailed Audit Findings

### 1. Security & Backend Audit

#### Finding 1: Broken Object Level Authorization (BOLA/IDOR) on Plan CRUD
* **Severity**: `Critical`
* **Problem**: The routes `GET /api/v1/plans/:id`, `PUT /api/v1/plans/:id`, and `DELETE /api/v1/plans/:id` in `plan.routes.js` do not utilize any ownership verification middleware (such as `checkOwnership`). The controller endpoints directly invoke service methods without validating if the authenticated user is the owner coach of the plan or the customer assigned to it.
* **Business Impact**: Any authenticated user can read, update, or delete any plan in the database. A customer can view other customers' macro plans. A coach can edit or delete plans belonging to clients coached by competitors.
* **Recommended Fix**: Update `checkOwnership` in `permission.middleware.js` to support the `"Plan"` model and apply it to all parameterized `/plans/:id` endpoints in `plan.routes.js`.
* **Breaking / Non-breaking**: Non-breaking.

#### Finding 2: Missing Path Parameter Validation (ObjectId Cast Failures)
* **Severity**: `Medium`
* **Problem**: The routes in `plan.routes.js` (e.g., `GET /:id`, `PUT /:id`, `DELETE /:id`) do not validate that the `:id` parameter matches a valid MongoDB ObjectId format.
* **Business Impact**: Sending an invalid ObjectId format (e.g., `/api/v1/plans/123`) causes Mongoose to throw a `CastError`, leading to unhandled 500 Internal Server Errors instead of clean 400 Bad Request responses.
* **Recommended Fix**: Apply the `validate(schemas.params.objectId, "params")` validator to all routes containing `:id` path parameters in `plan.routes.js`.
* **Breaking / Non-breaking**: Non-breaking.

#### Finding 3: Missing Validation on Linked Plans (Orphan / Cross-User References)
* **Severity**: `High`
* **Problem**: When a plan is created via `POST /api/v1/plans` or updated via `PUT /api/v1/plans/:id`, the backend accepts `workoutPlanId` and `nutritionPlanId` without verifying if they exist or if they actually belong to the target `customerId`.
* **Business Impact**: Coaches can assign workout or nutrition plans belonging to Customer A to Customer B, resulting in cross-user data leakage. If non-existent IDs are supplied, the database will save dead references, causing `populate()` to fail and return null records on the client.
* **Recommended Fix**: Add a check in `PlanService.createPlan` and `updatePlan` to verify the existence of the referenced plans and assert that their `customerId` values match the parent plan's `customerId`.
* **Breaking / Non-breaking**: Non-breaking.

#### Finding 4: Inconsistent Status and Activation Logic
* **Severity**: `High`
* **Problem**: The `status` enum (`"active"`, `"completed"`, `"cancelled"`) and the `isActive` boolean flag on the `Plan` model are decoupled. Marking a plan as `"completed"` or `"cancelled"` in the update payload does not automatically toggle `isActive` to `false`.
* **Business Impact**: If a coach completes a plan but does not manually set `isActive: false`, the customer remains locked from receiving any new active plans because the system checks the `isActive` flag to enforce the single-active-plan-per-customer constraint.
* **Recommended Fix**: Add a Mongoose pre-save hook on the `PlanSchema` or enforce in `PlanService` that whenever the plan `status` changes to `"completed"` or `"cancelled"`, the `isActive` property is forced to `false`.
* **Breaking / Non-breaking**: Non-breaking.

#### Finding 5: Administrator Authorization Defect in AI Approvals
* **Severity**: `High`
* **Problem**: The route middleware `checkCoachAdjustmentAccess` allows Administrators to pass through to the approve/reject endpoints. However, inside `PlanAdjustmentService.approvePlanAdjustment` and `rejectPlanAdjustment`, the service checks `if (activePlan.coachId.toString() !== coachId.toString())` where `coachId` is the Admin's user ID.
* **Business Impact**: When an Admin attempts to approve or reject a pending AI plan adjustment proposal on behalf of a coach, the request crashes with a `403 Forbidden` error ("You are not authorized to approve updates..."). Admins are locked out of the flow.
* **Recommended Fix**: Modify the ownership check inside `PlanAdjustmentService` to allow the action to proceed if the calling user holds the role of `"Admin"`.
* **Breaking / Non-breaking**: Non-breaking.

#### Finding 6: Massive Code Duplication in PlanAdjustmentService
* **Severity**: `Medium`
* **Problem**: The code responsible for cloning exercises, saving a new `WorkoutPlan` document, cloning nutrition plan targets, saving a new `NutritionPlan` document, updating the active `Plan` version, and updating the proposal status is duplicated verbatim inside the `PlanAdjustmentService.approvePlanAdjustment` function. Once in the `if (hasTxSupport)` block, and once in the `if (!hasTxSupport)` fallback block.
* **Business Impact**: Introduces a high maintenance overhead and potential for bugs. Any change to the plan cloning logic (e.g. adding new fields or updating version names) must be maintained in two places.
* **Recommended Fix**: Extract the plan cloning and application logic into a helper method (e.g., `_applyCloningAndUpdates(activePlan, proposal, coachId, coachNotes, session)`) and call it from both blocks.
* **Breaking / Non-breaking**: Non-breaking.

---

### 2. API Drift Audit (ApiDog vs. Backend)

We compared the actual routes, payloads, and parameters of the backend codebase against the ApiDog OpenAPI definition. The following discrepancies were identified:

| Endpoint | Method | ApiDog Spec | Actual Backend | Status | Recommendation |
| :--- | :---: | :--- | :--- | :---: | :--- |
| `/plans` | `GET` | Returns empty object `{}`. Query parameters are not defined. | Returns a paginated list of `Plan` records. Accepts `userId`, `page`, and `limit` query parameters. | **Mismatch** | Update ApiDog to document pagination params and response array of plans. |
| `/plans` | `POST` | Request body only has `{ title: string }`. Returns `200` with `{}`. | Request body requires `customerId`, `workoutPlanId`, `nutritionPlanId`, `title`, `goal`, `plannedSessions`, `startDate`, `endDate`. Returns `201` with created `Plan` object. | **Mismatch** | Update ApiDog to match Joi validation schema. Update response code to `201`. |
| `/plans/{id}` | `GET` | Returns empty object `{}`. | Returns the populated `Plan` object with workout and nutrition plans nested. | **Mismatch** | Update ApiDog response schema. |
| `/plans/{id}` | `PUT` | Request body is empty `{}`. Returns `{}`. | Request body must contain complete validation fields. Returns updated plan. | **Mismatch** | Update ApiDog request/response schemas. |
| `/analysis/{customerId}/plan-adjustment` | `POST` | Returns an `AIAnalysis` document (which represents the adherence score summary). | Generates and returns a `PlanAdjustment` proposal document (containing pending changes and status). | **Mismatch** | Correct the ApiDog response schema to match the `PlanAdjustment` model. |
| `/plan-adjustments/{id}/approve` | `POST` | Returns an `AIAnalysis` document. No request body schema. | Body accepts `{ coachNotes: string }`. Returns the fully populated, updated active `Plan` document. | **Mismatch** | Document `coachNotes` body param and update response schema to `Plan`. |
| `/plan-adjustments/{id}/reject` | `POST` | Returns an `AIAnalysis` document. No request body schema. | Body accepts `{ coachNotes: string }`. Returns the updated `PlanAdjustment` proposal with `status: "rejected"`. | **Mismatch** | Document `coachNotes` body param and update response schema to `PlanAdjustment`. |

---

### 3. Frontend Integration Audit

#### Finding 7: Zero Integration of Overarching Macro Plans
* **Severity**: `High`
* **Problem**: The frontend does not make calls to any `/api/v1/plans` routes. It is entirely unaware of the overarching `Plan` model that aggregates workout plans and nutrition plans.
* **Business Impact**: The backend refactor's database normalization is useless to the end user because the frontend continues to treat workout plans (`/workout/plans`) and nutrition plans (`/nutrition/plans`) as completely disjointed, independent modules.
* **Recommended Fix**: Create a state store for macro plans on the frontend and design UI views allowing coaches to package workouts and nutrition together, and clients to view them as a unified program.
* **Breaking / Non-breaking**: Non-breaking.

#### Finding 8: Zero Integration of AI Plan Adjustments
* **Severity**: `High`
* **Problem**: The frontend lacks any code calling:
  - `/api/v1/analysis/:customerId/plan-adjustment` (Generation)
  - `/api/v1/plan-adjustments/:adjustmentId/approve` (Approval)
  - `/api/v1/plan-adjustments/:adjustmentId/reject` (Rejection)
* **Business Impact**: The entire AI-driven automatic target-adjustment pipeline is dormant. Coaches have no UI to view suggested calorie/workout adaptations, and they cannot approve or reject them.
* **Recommended Fix**: Add an "AI Recommendations" tab or card on the Coach's client detail view displaying pending proposals, featuring "Approve" and "Reject" buttons with a notes textbox.
* **Breaking / Non-breaking**: Non-breaking.

#### Finding 9: Misleading Dashboard Card (Active Plans Metric)
* **Severity**: `Low`
* **Problem**: The Coach Dashboard displays a card labeled **"Active Plans"** (bound to `summary?.activePlansCount`). However, the backend calculation in `CoachService.getDashboardSummary` aggregates the `Payment` collection, returning the count of unique clients who made a payment in the last 30 days.
* **Business Impact**: The UI displays misleading information to the coach. A coach seeing "Active Plans: 5" is actually seeing "Clients who paid in the last 30 days: 5", which may not correspond to active workout/nutrition/macro plans.
* **Recommended Fix**: Either rename the dashboard card to "Paying Clients (L30)" or correct the backend calculation to aggregate the count of `Plan` documents where `coachId` matches and `isActive: true`.
* **Breaking / Non-breaking**: Non-breaking.

---

### 4. End-to-End Flow Audit

Below is a breakdown of failure points along each complete user workflow:

```mermaid
flowchart TD
    subgraph Create Flow
    A[Coach assigns Workout/Nutrition Plans] --> B[Assign Macro Plan]
    B -->|IDOR: No validation| C(Plan Saved with mismatched client IDs)
    B -->|No frontend UI| D(Blocked - manual API request only)
    end

    subgraph AI Adjustment Flow
    E[Adherence Score Submitted] --> F[Generate AI Proposal]
    F -->|ApiDog Schema Mismatch| G(Frontend parser crashes)
    F --> H[Coach Reviews Proposal]
    H -->|Admin Approves| I{Auth Check}
    I -->|Admin ID !== Coach ID| J(Crash - 403 Forbidden)
    I -->|Coach ID == Coach ID| K[Clone Plans & Apply Updates]
    K -->|No transaction support fallback| L(Duplicated Code Executed)
    end
```

* **Create / Update / Delete Plan**:
  * **Critical Security Risk**: Anyone can fetch or overwrite plan parameters due to missing authorization checks in parameterized route handlers.
  * **Orphan Records**: Deleting a macro plan does not clean up the underlying workout/nutrition plans, leaving orphaned files.
* **Active Plan Enforcement**:
  * **Deadlock Risk**: Complete decoupling of `isActive` and `status` variables leaves clients stuck in a state where they cannot receive new active plans because their last completed plan was never deactivated.
* **AI Plan Adaptation**:
  * **Administrator Failure**: Admins are structurally blocked from resolving adjustments due to the hardcoded `coachId` check.

---

## Action Plan

To transition the Plans module to a production-ready state, the following implementation roadmap is proposed:

### Phase 1: Security and Authorization (Immediate)
1. **Implement BOLA protection**: 
   * Update `checkOwnership` in [permission.middleware.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/middleware/permission.middleware.js) to resolve ownership of `Plan` records (matching `req.user._id` to `coachId` for coaches, and `customerId` for customers).
   * Register `checkOwnership("Plan")` on the `GET /:id`, `PUT /:id`, and `DELETE /:id` routes in [plan.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/fitness/plan.routes.js).
2. **Fix parameter validations**:
   * Add `validate(schemas.params.objectId, "params")` to all parameterized routes in [plan.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/fitness/plan.routes.js).

### Phase 2: Bug Fixes and Logic Alignment
1. **Fix Administrator approvals**:
   * Update [planAdjustment.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/planAdjustment.service.js#L111) to bypass the coach ownership validation check if the caller's role is `"Admin"` (passed down from `req.user.role`).
2. **Synchronize Active Plan flag**:
   * Add middleware or a service-level assertion that toggles `isActive: false` when a plan's `status` changes to `"completed"` or `"cancelled"`.
3. **Verify referenced object integrity**:
   * Ensure that the `workoutPlanId` and `nutritionPlanId` passed in the request body actually belong to the targeted `customerId`.
4. **Deduplicate code**:
   * Refactor [planAdjustment.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/planAdjustment.service.js) to merge transaction and non-transaction cloning operations into a unified internal handler.

### Phase 3: API Specification Alignment
1. **Update ApiDog specs**:
   * Synchronize body structures, query parameters, status codes, and response schemas for `/plans` and `/plan-adjustments` endpoints in ApiDog.

### Phase 4: Frontend Development
1. **Implement Macro Plan views**:
   * Create UI pages for coaches to build and manage overarching plans.
2. **Implement AI Proposal Approval center**:
   * Integrate adjustment proposals, including approval and rejection interfaces, on the coach dashboard.
3. **Fix dashboard metrics**:
   * Correct the "Active Plans" card metric to track active plans instead of 30-day paying clients.
