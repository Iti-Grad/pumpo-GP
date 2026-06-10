# Frontend-Backend Integration Progress Report

This progress report evaluates the integration state of the **Pumpo-GP** codebase against the findings outlined in the [frontend-backend-integration-audit.md](./frontend-backend-integration-audit.md) report.

---

## Executive Summary

* **Total Integration Tasks:** 13
* **Completed Tasks:** 4
* **In Progress Tasks:** 1
* **Not Started Tasks:** 8
* **Estimated Completion Percentage:** 35%

---

## Progress Dashboard

| Area | Status | Completion % | Notes / Blockers |
| :--- | :---: | :---: | :--- |
| **Axios Configuration** | 🟢 Completed | 100% | Single unified Axios instance configured with auto bearer injection and refresh interceptor. |
| **Authentication Integration** | 🟡 In Progress | 80% | Email/login and Google Auth token state synchronization are fully resolved. Register forms need username alignment. |
| **Role-Based Access** | 🟡 In Progress | 60% | Correct sidebar items now load dynamically for Customers, Coaches, and Admins. Customer screens remain placeholder mockups. |
| **API Services Integration** | 🔴 Not Started | 40% | Services/stores exist for workouts and nutrition, but UI page actions are bypass stubs. |
| **Dashboard Data Integration** | 🔴 Not Started | 30% | Overview reads live stats, but client details, profile progress logs, and AI feedback are hardcoded. |
| **Forms & Validation** | 🔴 Not Started | 40% | Login/register resolve validation, but the client onboarding forms have no input state bindings or submission handlers. |
| **File Uploads** | 🔴 Not Started | 0% | Multer storage for knowledge files is backend-only. The profile photo onboarding button is a mockup. |
| **Payments Integration** | 🔴 Not Started | 0% | Stripe sessions and webhook controls exist on the server but have no corresponding frontend interfaces. |
| **Admin Features** | 🔴 Not Started | 0% | Administration dashboard screens, coaches list activation, and user restrict portals are unmapped in UI. |

---

## Completed Items

### 1. Unified Axios Instance Configuration
* **Code Evidence:** The file [api.js](../../client/src/services/api.js) was created containing a centralized Axios wrapper. It incorporates a request interceptor that dynamically injects bearer headers (`Authorization: Bearer <token>`) and a response interceptor to rotate access tokens using `/auth/refresh-token` or redirect to `/login` upon authorization failure.
* **Refactored Stores:** The coach dashboard stores ([clientsStore.js](../../client/src/store/coach/clients/clientsStore.js), [overviewStore.js](../../client/src/store/coach/overview/overviewStore.js), [nutritionStore.js](../../client/src/store/coach/nutrition/nutritionStore.js), [workoutsStore.js](../../client/src/store/coach/workouts/workoutsStore.js), [checkinsStore.js](../../client/src/store/coach/checkins/checkinsStore.js)) and the core auth functions ([auth.service.js](../../client/src/services/auth.service.js)) were refactored to import and share this central API client.

### 2. Google OAuth Token State Synchronization
* **Code Evidence:** [AuthSuccess.jsx](../../client/src/pages/Auth/AuthSuccess.jsx) was updated to extract the token, update the Zustand credentials state temporarily, fetch the fully populated user object from the backend database using `getProfileService` (hitting `GET /users/profile`), commit the final state, and route the user based on their specific role.

### 3. Dynamic Sidebar Layout Role Resolution
* **Code Evidence:** In [MainLayout.jsx](../../client/src/components/layout/MainLayout.jsx), we replaced the hardcoded `role="coach"` default value. The layout now reads the user's role from the Zustand auth store, resolving to `'customer'` or `'coach'` automatically, ensuring that Customers receive the correct sidebar items instead of seeing coach links.

### 4. Added Profile Sync Endpoint
* **Code Evidence:** Added `getProfileService` to [auth.service.js](../../client/src/services/auth.service.js), correctly mapping to `/users/profile` on the backend.

---

## In Progress Items

### 1. Registration Schema Field Mapping
* **Current State:** The client uses Zod validation for `name` and password confirmations, while the backend validation (Joi) demands a structured `fullName` and `username`. The frontend hook [useRegister.js](../../client/src/hooks/auth/useRegister.js) programmatically generates a random username:
  ```javascript
  username: data.email.split('@')[0] + Math.floor(Math.random() * 1000)
  ```
* **Remaining Work:** This is prone to length checks and character constraint violations. We need to add an explicit `username` field to [Register.jsx](../../client/src/pages/Auth/Register.jsx) and sync it with the Zod schema.

---

## Remaining Work

### 🔴 Critical Priority
* *None* (Unified Axios config and Google Auth sync are successfully resolved).

### 🟡 High Priority
* **Connect Coach Roster UI Actions:** Wire up `handleDeleteClient` (calling `unlinkClient`) and `handleUpdateClient` (calling `updateClientProfile`) inside [Clients.jsx](../../client/src/pages/CoachDashboard/Clients.jsx).
* **Connect Coach Workouts UI Actions:** Bind the edit modals, templates, and "Publish Plan" buttons in [Workouts.jsx](../../client/src/pages/CoachDashboard/Workouts.jsx) to make API updates.
* **Connect Coach Nutrition UI Actions:** Bind targets and macro adjustments in [Nutrition.jsx](../../client/src/pages/CoachDashboard/Nutrition.jsx) to call `updateNutritionLog` instead of writing to local state.
* **Implement Customer Dashboards:** Register customer workspace endpoints and screens so customers can log training sets and daily meals.

### 🔵 Medium Priority
* **Stripe Checkout Integration:** Wire up checkout session triggers and payment success/verification screens.
* **Knowledge Base uploads:** Implement the Multer PDF file upload screen and document listings.
* **AI Feedback Generation:** Expose a button to call `/scores/generate-feedback` within the reviews view.
* **Admin Dashboard Panels:** Create administration analytics pages.

---

## Recommended Next Actions

1. **Wire Roster Actions:** Connect the stubs in [Clients.jsx](../../client/src/pages/CoachDashboard/Clients.jsx) to `clientsStore.js` (unlinking and updating profiles).
2. **Align Registration Forms:** Add a `username` field to the signup form to prevent format collisions.
3. **Wire Workouts & Nutrition Write Endpoints:** Connect saving drafts, deploying templates, and publishing calendars to databases.
4. **Implement Customer Modules:** Expose basic screens for Customer role users.

---

## Development Roadmap

```mermaid
gantt
    title Development Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1 (Completed)
    Unified Axios Config & OAuth Sync :active, 2026-06-08, 2026-06-10
    section Phase 2 (Stabilization)
    Align Registration Schemas & Usernames : 2026-06-11, 2026-06-12
    section Phase 3 (Dashboards)
    Connect Coach Clients Roster stubs : 2026-06-13, 2026-06-14
    Connect Coach Workouts & Plan editors : 2026-06-15, 2026-06-17
    Connect Coach Nutrition & Target editors : 2026-06-18, 2026-06-20
    section Phase 4 (Uploads & Billing)
    Stripe Checkout & Billing Portals : 2026-06-21, 2026-06-24
    PDF Knowledge Base uploads : 2026-06-25, 2026-06-27
    section Phase 5 (Admin & Analytics)
    Admin Panel and User Suspend controls : 2026-06-28, 2026-07-02
```

---

## Final Assessment

* **Overall Frontend-Backend Integration Completion %:** 35%
* **Production Readiness %:** 30%
* **Biggest Risks Remaining:**
  1. Core plan creators (Workouts/Nutrition dashboards) are mockups and do not persist data to the database on save.
  2. Complete lack of user portal views for the `Customer` role.
  3. Registration form lacks a username input, relying on programmatic string-splitting that can trigger unique validation collisions.
* **Estimated Effort Remaining:** 8 - 10 working days of development.
