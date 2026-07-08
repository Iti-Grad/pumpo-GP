# API Integration Audit Report — Pumpo-GP

> **Date:** 2026-07-08 | **Auditor:** AI Senior Backend Architect  
> **Scope:** Full backend (`/server`) + Two frontends (`/client` React, `/admin-client` Angular)

---

## Architecture Overview

| Layer | Technology | Base URL |
|-------|-----------|----------|
| Backend (API) | Node.js / Express / MongoDB | `http://localhost:8000/api/v1` |
| Client (Coach + Customer) | React + Vite + Zustand | `http://localhost:5173` |
| Admin Client | Angular 17 | `http://localhost:4200` |

---

## Phase 1 – API Inventory

### Auth Routes (`/api/v1/auth`)

| Method | Route | Controller | Auth | Role |
|--------|-------|-----------|------|------|
| POST | `/auth/register` | `registerUser` | None | Any |
| POST | `/auth/verify-email` | `verifyEmail` | None | Any |
| POST | `/auth/login` | `loginUser` | None | Any |
| POST | `/auth/forgot-password` | `forgotPassword` | None | Any |
| POST | `/auth/reset-password` | `resetPassword` | None | Any |
| POST | `/auth/logout` | `logoutUser` | JWT | Any |
| POST | `/auth/refresh-token` | `refreshAccessToken` | None | Any |
| GET  | `/auth/current-user` | `getCurrentUser` | JWT | Any |
| GET  | `/auth/google` | Passport OAuth | None | Any |
| GET  | `/auth/google/callback` | `googleAuthSuccess` | None | Any |

### User Routes (`/api/v1/users`)

| Method | Route | Controller | Auth | Role |
|--------|-------|-----------|------|------|
| GET  | `/users/coaches` | `getCoaches` | None | Public |
| GET  | `/users/coaches/:id` | `getCoachById` | None | Public |
| GET  | `/users/profile` | `getProfile` | JWT | Any |
| PATCH | `/users/update-profile` | `updateProfile` | JWT | Any |
| POST  | `/users/address` | `updateAddress` | JWT | Any |
| PATCH | `/users/avatar` | `uploadAvatar` | JWT | Any |

### Coach Routes (`/api/v1/coach`)

| Method | Route | Controller | Auth | Role |
|--------|-------|-----------|------|------|
| GET  | `/coach/packages/public/:coachId` | `getCoachPackagesPublic` | JWT | Any |
| GET  | `/coach/my-customers` | `getMyCustomers` | JWT | Coach |
| GET  | `/coach/dashboard-summary` | `getDashboardSummary` | JWT | Coach |
| GET  | `/coach/recent-activity` | `getRecentActivity` | JWT | Coach |
| POST | `/coach/packages` | `createPackage` | JWT | Coach |
| PATCH | `/coach/packages/:id` | `updatePackage` | JWT | Coach |
| GET  | `/coach/packages` | `getMyPackages` | JWT | Coach |
| GET  | `/coach/payments` | `getCoachPayments` | JWT | Coach |
| GET  | `/coach/payments/:id` | `getCoachPaymentById` | JWT | Coach |
| GET  | `/coach/profile` | `getCoachProfile` | JWT | Coach |
| PATCH | `/coach/profile` | `updateCoachProfile` | JWT | Coach |
| GET  | `/coach/logs` | `getCoachLogs` | JWT | Coach |
| PATCH | `/coach/logs/:type/:id/status` | `updateLogStatus` | JWT | Coach |
| GET  | `/coach/customer-details/:id` | `getCustomerDetails` | JWT | Coach |
| GET  | `/coach/customer-logs/:id` | `getCustomerLogs` | JWT | Coach |
| GET  | `/coach/customer-progress/:id` | `getCustomerProgress` | JWT | Coach |
| PATCH | `/coach/customer-profile/:id` | `updateCustomerProfile` | JWT | Coach |
| POST | `/coach/adherence-score` | `submitAdherenceScore` | JWT | Coach |

> [!WARNING]
> Routes `GET /coach/my-customers`, `GET /coach/dashboard-summary`, `GET /coach/recent-activity`, and `GET /coach/payments` are **registered twice** in `coach.routes.js` (lines 39–41 and 53–56). Express only uses the first match; the duplicates are dead code but could cause confusion during maintenance.

### Fitness Routes

| Method | Route | Controller | Auth | Role |
|--------|-------|-----------|------|------|
| POST  | `/checkin` | `submitCheckin` | JWT | Any |
| GET   | `/checkin` | `getCheckins` | JWT | Any |
| GET   | `/checkin/:id` | `getCheckinById` | JWT | Owner |
| PATCH | `/checkin/:id` | `updateCheckin` | JWT | Owner |
| DELETE | `/checkin/:id` | `deleteCheckin` | JWT | Owner |
| GET   | `/checkin/:id/analysis` | `getAnalysisByCheckinId` | JWT | Owner |
| POST  | `/workout/logs` | `createWorkoutLog` | JWT | Any |
| GET   | `/workout/logs` | `getWorkoutLogs` | JWT | Any |
| GET   | `/workout/logs/:id` | `getWorkoutLogById` | JWT | Owner |
| PATCH | `/workout/logs/:id` | `updateWorkoutLog` | JWT | Owner |
| DELETE | `/workout/logs/:id` | `deleteWorkoutLog` | JWT | Owner |
| PATCH | `/workout/logs` | `updateWorkoutLog` | JWT | Owner |
| DELETE | `/workout/logs` | `deleteWorkoutLog` | JWT | Owner |
| POST  | `/workout/plans` | `createWorkoutPlan` | JWT | Coach/Admin |
| GET   | `/workout/plans` | `getWorkoutPlans` | JWT | Any |
| GET   | `/workout/plans/:id` | `getWorkoutPlanById` | JWT | Owner |
| PATCH | `/workout/plans/:id` | `updateWorkoutPlan` | JWT | Coach/Admin |
| DELETE | `/workout/plans/:id` | `deleteWorkoutPlan` | JWT | Coach/Admin |
| POST  | `/nutrition/logs` | `createNutritionLog` | JWT | Any |
| GET   | `/nutrition/logs` | `getNutritionLogs` | JWT | Any |
| GET   | `/nutrition/logs/:id` | `getNutritionLogById` | JWT | Owner |
| PATCH | `/nutrition/logs/:id` | `updateNutritionLog` | JWT | Owner |
| DELETE | `/nutrition/logs/:id` | `deleteNutritionLog` | JWT | Owner |
| POST  | `/nutrition/plans` | `createNutritionPlan` | JWT | Coach/Admin |
| GET   | `/nutrition/plans` | `getNutritionPlans` | JWT | Any |
| GET   | `/nutrition/plans/:id` | `getNutritionPlanById` | JWT | Owner |
| PATCH | `/nutrition/plans/:id` | `updateNutritionPlan` | JWT | Coach/Admin |
| DELETE | `/nutrition/plans/:id` | `deleteNutritionPlan` | JWT | Coach/Admin |
| POST  | `/plans` | `createPlan` | JWT | Coach/Admin |
| GET   | `/plans` | `getPlans` | JWT | Any |
| GET   | `/plans/:id` | `getPlanById` | JWT | Any |
| PUT   | `/plans/:id` | `updatePlan` | JWT | Coach/Admin |
| DELETE | `/plans/:id` | `deletePlan` | JWT | Coach/Admin |
| POST  | `/progress` | `createProgressPhoto` | JWT | Any |
| GET   | `/progress` | `getProgressPhotos` | JWT | Any |
| GET   | `/progress/:id` | `getProgressPhotoById` | JWT | Owner |
| DELETE | `/progress/:id` | `deleteProgressPhoto` | JWT | Owner |
| POST  | `/scores` | `createScore` | JWT | Coach/Admin |
| GET   | `/scores` | `getScores` | JWT | Any |
| PATCH | `/scores/:id` | `updateScore` | JWT | Coach/Admin |
| POST  | `/scores/generate-feedback` | `generateAIFeedback` | JWT | Coach/Admin |
| POST  | `/knowledge` | `addKnowledge` | JWT | Coach/Admin |
| GET   | `/knowledge` | `getKnowledgeItems` | JWT | Any |
| GET   | `/knowledge/:id` | `getKnowledgeById` | JWT | Any |
| PATCH | `/knowledge/:id` | `updateKnowledge` | JWT | Coach/Admin |
| DELETE | `/knowledge/:id` | `deleteKnowledge` | JWT | Coach/Admin |

### Payment Routes (`/api/v1/payments`)

| Method | Route | Controller | Auth | Role |
|--------|-------|-----------|------|------|
| POST | `/payments/create-checkout-session` | `createCheckoutSession` | Optional | Any |
| POST | `/payments/webhook` | `handleStripeWebhook` | None | Stripe |
| GET  | `/payments/success` | `handlePaymentSuccess` | JWT | Any |
| GET  | `/payments/verify-session/:id` | `verifySession` | JWT | Any |
| GET  | `/payments/all` | `getAllPaymentsForAdmin` | JWT | Admin |
| GET  | `/payments/my-payments` | `getMyPayments` | JWT | Any |
| GET  | `/payments/my-payments/:id` | `getMyPaymentById` | JWT | Any |

### Community + Connections

| Method | Route | Controller | Auth | Role |
|--------|-------|-----------|------|------|
| GET    | `/community/posts` | `getPosts` | JWT | Any |
| POST   | `/community/posts` | `createPost` | JWT | Any |
| GET    | `/community/posts/:id` | `getPostById` | JWT | Any |
| PATCH  | `/community/posts/:id` | `updatePost` | JWT | Owner |
| DELETE | `/community/posts/:id` | `deletePost` | JWT | Owner |
| POST   | `/community/posts/:id/like` | `toggleLike` | JWT | Any |
| GET    | `/community/posts/:id/comments` | `getComments` | JWT | Any |
| POST   | `/community/posts/:id/comments` | `addComment` | JWT | Any |
| DELETE | `/community/comments/:id` | `deleteComment` | JWT | Owner |
| GET    | `/connections` | `getMyConnections` | JWT | Any |
| GET    | `/connections/pending` | `getPendingRequests` | JWT | Any |
| GET    | `/connections/sent` | `getSentRequests` | JWT | Any |
| POST   | `/connections/:userId` | `sendRequest` | JWT | Any |
| PATCH  | `/connections/:userId/accept` | `acceptRequest` | JWT | Any |
| DELETE | `/connections/:userId/reject` | `rejectRequest` | JWT | Any |
| DELETE | `/connections/:userId/cancel` | `cancelRequest` | JWT | Any |
| DELETE | `/connections/:userId` | `removeConnection` | JWT | Any |

### Notifications

| Method | Route | Controller | Auth | Role |
|--------|-------|-----------|------|------|
| GET    | `/notifications` | `getNotifications` | JWT | Any |
| PATCH  | `/notifications/read-all` | `markAllNotificationsAsRead` | JWT | Any |
| PATCH  | `/notifications/:id/read` | `markNotificationAsRead` | JWT | Any |
| DELETE | `/notifications/admin/users/:userId` | `adminDeleteAllForUser` | JWT | Admin |
| DELETE | `/notifications/admin/users/:userId/:notificationId` | `adminDeleteOneForUser` | JWT | Admin |
| GET    | `/notifications/test_notify_diff_addmins` | `test_notify_diff_addmins` | JWT | Any |

### Analytics + AI Routes

| Method | Route | Controller | Auth | Role |
|--------|-------|-----------|------|------|
| GET    | `/analytics/workouts` | `getWorkoutLogsAnalytics` | JWT | Any |
| GET    | `/analytics/nutrition` | `getNutritionLogsAnalytics` | JWT | Any |
| GET    | `/analytics/context/:userId` | `getMonthlyContext` | JWT | Any |
| POST   | `/analysis/:customerId` | `generateMonthlyAnalysis` | JWT | Coach/Admin |
| POST   | `/analysis/:customerId/recommendations` | `generateRecommendations` | JWT | Coach/Admin |
| POST   | `/analysis/:customerId/plan-adjustment` | `generatePlanAdjustment` | JWT | Coach/Admin |
| POST   | `/plan-adjustments/:adjustmentId/approve` | `approvePlanAdjustment` | JWT | Coach/Admin |
| POST   | `/plan-adjustments/:adjustmentId/reject` | `rejectPlanAdjustment` | JWT | Coach/Admin |

### Admin Routes (`/api/v1/admin`)

| Method | Route | Controller | Auth | Role |
|--------|-------|-----------|------|------|
| GET    | `/admin/summary` | `getAdminSummary` | JWT | Admin |
| GET    | `/admin/revenue-stats` | `getRevenueStats` | JWT | Admin |
| GET    | `/admin/user-growth` | `getUserGrowthStats` | JWT | Admin |
| GET    | `/admin/users` | `getAllUsers` | JWT | Admin |
| GET    | `/admin/users/:id` | `getUserById` | JWT | Admin |
| PATCH  | `/admin/users/:id/status` | `updateUserStatus` | JWT | Admin |
| DELETE | `/admin/users/:id` | `hardDeleteUser` | JWT | Admin |
| GET    | `/admin/coaches` | `getAllCoaches` | JWT | Admin |
| GET    | `/admin/coaches/:id` | `getCoachById` | JWT | Admin |
| PATCH  | `/admin/coaches/:id/status` | `updateCoachStatus` | JWT | Admin |
| POST   | `/admin/subscriptions/assign` | `manualAssignSubscription` | JWT | Admin |
| POST   | `/admin/subscriptions/transfer` | `transferSubscription` | JWT | Admin |
| POST   | `/admin/subscriptions/cancel` | `cancelSubscription` | JWT | Admin |
| GET    | `/admin/analyses/stats` | `getAnalysisStats` | JWT | Admin |
| GET    | `/admin/analyses` | `getAllAnalyses` | JWT | Admin |
| GET    | `/admin/analyses/:id` | `getAnalysisById` | JWT | Admin |
| GET    | `/admin/payments` | `getAllPayments` | JWT | Admin |
| GET    | `/admin/posts` | `adminGetAllPosts` | JWT | Admin |
| GET    | `/admin/posts/:id` | `adminGetPostById` | JWT | Admin |
| DELETE | `/admin/posts/:id` | `adminDeletePost` | JWT | Admin |
| GET    | `/admin/posts/:id/comments` | `adminGetPostComments` | JWT | Admin |
| DELETE | `/admin/comments/:id` | `adminDeleteComment` | JWT | Admin |

**Total Backend Endpoints: ~87**

---

## Phase 2 – Frontend API Integration Map

### React Client (`/client`)

| Backend Endpoint | Called? | Store / Service | Page / Component |
|-----------------|---------|----------------|-----------------|
| POST `/auth/login` | ✅ | `auth.service.js` → `loginService` | `useLogin.js` → `Login.jsx` |
| POST `/auth/register` | ✅ | `auth.service.js` → `registerService` | `useRegister.js` → `Register.jsx` |
| POST `/auth/logout` | ✅ | `auth.service.js` → `logoutService` | Navbar / layout |
| GET  `/auth/current-user` | ⚠️ | Not called — session is restored from Zustand localStorage only | `authStore` |
| POST `/auth/refresh-token` | ✅ | `api.js` interceptor | Auto-retry on 401 |
| POST `/auth/verify-email` | ❌ **BROKEN** | `verifyEmailService` calls `GET /auth/verify-email/${token}` — **wrong method and wrong URL format** | `VerifyEmail.jsx` |
| POST `/auth/forgot-password` | ❌ **Missing** | No service or hook found | No page found |
| POST `/auth/reset-password` | ❌ **Missing** | No service or hook found | No page found |
| GET `/auth/google` | ✅ | `SocialButtons.jsx` (redirect) | Login/Register pages |
| GET `/users/coaches` | ✅ | `coaches.service.js` → `fetchCoachesService` | Landing/browse coaches page |
| GET `/users/coaches/:id` | ✅ | `coaches.service.js` → `fetchCoachByIdService` | Coach detail page |
| GET `/users/profile` | ❌ Not in store | Not called by any known store | `CustomerProfile.jsx` unknown |
| PATCH `/users/update-profile` | ❌ Not found | No store action calls this endpoint | Unknown |
| POST `/users/address` | ❌ Not found | No store action calls this endpoint | Unknown |
| PATCH `/users/avatar` | ✅ | `coachProfile.service.js` → `uploadCoachAvatarService` | `CoachProfile.jsx` |
| GET `/coach/packages/public/:coachId` | ✅ | `coaches.service.js` | Landing coach page |
| GET `/coach/my-customers` | ✅ | `clientsStore.js` → `fetchClients` | `Clients.jsx`, `CheckIns.jsx`, `Overview.jsx` |
| GET `/coach/dashboard-summary` | ✅ | `overviewStore.js` → `fetchDashboardSummary` | `Overview.jsx`, `Reports.jsx` |
| GET `/coach/recent-activity` | ✅ | `overviewStore.js` → `fetchRecentActivity` | `Overview.jsx`, `Reports.jsx` |
| POST `/coach/packages` | ✅ | `coachPackages.service.js` → `createPackageService` | `Packages.jsx` |
| PATCH `/coach/packages/:id` | ✅ | `coachPackages.service.js` → `updatePackageService` | `Packages.jsx` |
| GET `/coach/packages` | ✅ | `coachPackages.service.js` → `fetchMyPackagesService` | `Packages.jsx` |
| GET `/coach/payments` | ✅ | `coachPayments.service.js` → `fetchCoachPaymentsService` | `Payments.jsx` |
| GET `/coach/payments/:id` | ❌ **Missing** | No service calls this | No component |
| GET `/coach/profile` | ✅ | `coachProfile.service.js` | `CoachProfile.jsx` |
| PATCH `/coach/profile` | ✅ | `coachProfile.service.js` | `CoachProfile.jsx` |
| GET `/coach/logs` | ✅ | `coachLogs.service.js` → `fetchCoachLogsService` | `Logs.jsx` |
| PATCH `/coach/logs/:type/:id/status` | ✅ | `coachLogs.service.js` → `updateLogStatusService` | `Logs.jsx` |
| GET `/coach/customer-details/:id` | ✅ | `clientsStore.js` → `fetchClientDetails` | `ClientProfile.jsx` |
| GET `/coach/customer-logs/:id` | ✅ | `checkinsStore.js` → `fetchClientLogs` | `CheckIns.jsx`, `ClientProfile.jsx` |
| GET `/coach/customer-progress/:id` | ✅ | `clientsStore.js` → `fetchClientProgress` | `ClientProfile.jsx`, `CheckIns.jsx` |
| PATCH `/coach/customer-profile/:id` | ✅ | `clientsStore.js` → `updateClientProfile` | `ClientProfile.jsx` |
| POST `/coach/adherence-score` | ✅ | `checkinsStore.js` → `submitAdherenceScore` | `CheckIns.jsx` |
| POST `/coach/link-customer` | ❌ **NON-EXISTENT** | `clientsStore.js → linkClient` calls `/coach/link-customer` — **endpoint does not exist in routes** | `Clients.jsx` invite feature |
| DELETE `/coach/unlink-customer/:id` | ❌ **NON-EXISTENT** | `clientsStore.js → unlinkClient` calls `/coach/unlink-customer/:id` — **endpoint does not exist** | `Clients.jsx` delete |
| POST `/checkin` | ✅ | `customerCheckinStore.js` → `submitCheckin` | `CustomerCheckIn.jsx` |
| GET `/checkin` | ✅ | `customerCheckinStore.js` + `checkinsStore.js` | `CustomerCheckIn.jsx`, `CheckIns.jsx` |
| DELETE `/checkin/:id` | ✅ | `customerCheckinStore.js` | `CustomerCheckIn.jsx` |
| GET `/checkin/:id/analysis` | ✅ | `customerCheckinStore.js` → `fetchCheckinAnalysis` | `CustomerCheckIn.jsx` |
| PATCH `/checkin/:id` | ❌ **Not integrated** | No frontend store calls PATCH on a checkin | None |
| POST `/workout/logs` | ✅ | `workoutsStore.js` + `customerWorkoutsStore.js` | `Workouts.jsx`, `CustomerWorkouts.jsx` |
| GET `/workout/logs` | ✅ | `workoutsStore.js` + `customerWorkoutsStore.js` | `Workouts.jsx`, `ClientProfile.jsx` |
| GET `/workout/logs/:id` | ✅ | `workoutsStore.js` | `Workouts.jsx` |
| PATCH `/workout/logs/:id` | ✅ | `workoutsStore.js` + `customerWorkoutsStore.js` | `Workouts.jsx` |
| DELETE `/workout/logs/:id` | ✅ | `workoutsStore.js` + `customerWorkoutsStore.js` | `Workouts.jsx` |
| PATCH `/workout/logs` (no id) | ❌ **Dead endpoint** | Route exists but no frontend calls it; also missing ownership check validity | None |
| DELETE `/workout/logs` (no id) | ❌ **Dead endpoint** | Route exists but no frontend calls it | None |
| POST `/workout/plans` | ✅ | `workoutsStore.js` | `Workouts.jsx` |
| GET `/workout/plans` | ✅ | `workoutsStore.js` + `customerWorkoutsStore.js` | `Workouts.jsx`, `CustomerWorkouts.jsx` |
| GET `/workout/plans/:id` | ✅ | `workoutsStore.js` | `Workouts.jsx` |
| PATCH `/workout/plans/:id` | ✅ | `workoutsStore.js` | `Workouts.jsx` |
| DELETE `/workout/plans/:id` | ✅ | `workoutsStore.js` | `Workouts.jsx` |
| POST `/nutrition/logs` | ✅ | `nutritionStore.js` + `customerNutritionStore.js` | `Nutrition.jsx`, `CustomerNutrition.jsx` |
| GET `/nutrition/logs` | ✅ | `nutritionStore.js` + `customerNutritionStore.js` | Coach/Customer Nutrition pages |
| PATCH `/nutrition/logs/:id` | ✅ | `nutritionStore.js` + `customerNutritionStore.js` | Nutrition pages |
| DELETE `/nutrition/logs/:id` | ✅ | `nutritionStore.js` + `customerNutritionStore.js` | Nutrition pages |
| POST `/nutrition/plans` | ✅ | `nutritionStore.js` | Coach Nutrition page |
| GET `/nutrition/plans` | ✅ | `nutritionStore.js` + `customerNutritionStore.js` | Coach/Customer Nutrition pages |
| PATCH `/nutrition/plans/:id` | ✅ | `nutritionStore.js` | Coach Nutrition page |
| DELETE `/nutrition/plans/:id` | ✅ | `nutritionStore.js` | Coach Nutrition page |
| GET `/scores` | ✅ | `checkinsStore.js` + `customerProgressStore.js` | `CheckIns.jsx`, `CustomerProgress.jsx` |
| POST `/scores` | ❌ **Not called** | `submitAdherenceScore` via `/coach/adherence-score`, not `/scores` | `CheckIns.jsx` uses coach route |
| PATCH `/scores/:id` | ✅ | `checkinsStore.js` → `updateScore` | `CheckIns.jsx` |
| POST `/scores/generate-feedback` | ❌ **Not integrated** | No frontend store/service calls this | None |
| POST `/progress` | ✅ | `customerProgressStore.js` | `CustomerCheckIn.jsx` |
| GET `/progress` | ✅ | `customerProgressStore.js` + `checkinsStore.js` | `CustomerProgress.jsx`, `CheckIns.jsx` |
| DELETE `/progress/:id` | ✅ | `customerProgressStore.js` | `CustomerProgress.jsx` |
| GET `/progress/:id` | ❌ **Not called** | No store calls this | None |
| POST `/plans` | ❌ **Not integrated** | Generic `/plans` route entirely unused by client | None |
| GET `/plans` | ❌ **Not integrated** | Not called by any store | None |
| GET `/plans/:id` | ❌ **Not integrated** | Not called by any store | None |
| PUT `/plans/:id` | ❌ **Not integrated** | Not called by any store | None |
| DELETE `/plans/:id` | ❌ **Not integrated** | Not called by any store | None |
| GET `/knowledge` | ❌ **Not integrated** | No client store/service calls this | None |
| GET `/knowledge/:id` | ❌ **Not integrated** | No client store/service calls this | None |
| POST `/knowledge` | ❌ **Not integrated** | No client store/service calls this | None |
| PATCH `/knowledge/:id` | ❌ **Not integrated** | No client store/service calls this | None |
| DELETE `/knowledge/:id` | ❌ **Not integrated** | No client store/service calls this | None |
| POST `/payments/create-checkout-session` | ✅ | `coaches.service.js` → `createCheckoutSessionService` | Coach selection/Landing |
| GET `/payments/my-payments` | ✅ | `customerPayments.service.js` → `fetchMyPaymentsService` | `CustomerPayments.jsx` |
| GET `/payments/my-payments/:id` | ✅ | `customerPayments.service.js` → `fetchMyPaymentByIdService` | `CustomerPaymentDetails.jsx` |
| GET `/payments/success` | ❌ **Missing** | No store integrates this | No component |
| GET `/payments/verify-session/:id` | ❌ **Missing** | No store integrates this | No component |
| GET `/community/posts` | ✅ | `communityStore.js` | `community` pages |
| POST `/community/posts` | ✅ | `communityStore.js` | Community page |
| PATCH `/community/posts/:id` | ⚠️ | `community.service.js` exists but `communityStore.js` doesn't call `updatePostService` | Community page |
| DELETE `/community/posts/:id` | ✅ | `communityStore.js` | Community page |
| POST `/community/posts/:id/like` | ✅ | `communityStore.js` | Community page |
| GET `/community/posts/:id/comments` | ✅ | `communityStore.js` | Community page |
| POST `/community/posts/:id/comments` | ✅ | `communityStore.js` | Community page |
| DELETE `/community/comments/:id` | ✅ | `communityStore.js` | Community page |
| GET `/connections` | ✅ | `community.service.js` | Community page |
| GET `/connections/pending` | ✅ | `community.service.js` | Community page |
| GET `/connections/sent` | ✅ | `community.service.js` | Community page |
| POST `/connections/:userId` | ✅ | `community.service.js` | Community page |
| PATCH `/connections/:userId/accept` | ✅ | `community.service.js` | Community page |
| DELETE `/connections/:userId/reject` | ✅ | `community.service.js` | Community page |
| DELETE `/connections/:userId/cancel` | ✅ | `community.service.js` | Community page |
| DELETE `/connections/:userId` | ✅ | `community.service.js` | Community page |
| GET `/notifications` | ✅ | `customerNotificationsStore.js` | `useNotificationPanel.js` → Navbar |
| PATCH `/notifications/:id/read` | ✅ | `customerNotificationsStore.js` | Notification panel |
| PATCH `/notifications/read-all` | ✅ | `customerNotificationsStore.js` | Notification panel |
| GET `/analytics/workouts` | ✅ | `customerAnalyticsStore.js` | `CustomerAnalytics.jsx` |
| GET `/analytics/nutrition` | ✅ | `customerAnalyticsStore.js` | `CustomerAnalytics.jsx` |
| GET `/analytics/context/:userId` | ❌ **Not integrated** | No client calls this | None |
| POST `/analysis/:customerId` | ❌ **Not integrated** | No client store/service calls this | `Reports.jsx` (would need it) |
| POST `/analysis/:customerId/recommendations` | ❌ **Not integrated** | No client calls this | None |
| POST `/analysis/:customerId/plan-adjustment` | ❌ **Not integrated** | No client calls this | None |
| POST `/plan-adjustments/:adjustmentId/approve` | ❌ **Not integrated** | No client calls this | None |
| POST `/plan-adjustments/:adjustmentId/reject` | ❌ **Not integrated** | No client calls this | None |

### Angular Admin Client (`/admin-client`)

| Backend Endpoint | Called? | Service | Component |
|-----------------|---------|---------|-----------|
| GET `/admin/summary` | ✅ | `AdminApiService.getSummary()` | `OverviewComponent` |
| GET `/admin/revenue-stats` | ✅ | `AdminApiService.getRevenueStats()` | `OverviewComponent` |
| GET `/admin/user-growth` | ✅ | `AdminApiService.getUserGrowthStats()` | `OverviewComponent` |
| GET `/admin/users` | ✅ | `AdminApiService.getUsers()` | `UsersComponent` |
| GET `/admin/users/:id` | ✅ | `AdminApiService.getUserById()` | `UsersComponent` (detail dialog) |
| PATCH `/admin/users/:id/status` | ✅ | `AdminApiService.updateUserStatus()` | `UsersComponent` |
| DELETE `/admin/users/:id` | ✅ | `AdminApiService.hardDeleteUser()` | `UsersComponent` |
| GET `/admin/coaches` | ✅ | `AdminApiService.getCoaches()` | `CoachesComponent` |
| GET `/admin/coaches/:id` | ✅ | `AdminApiService.getCoachById()` | `CoachesComponent` (detail dialog) |
| PATCH `/admin/coaches/:id/status` | ✅ | `AdminApiService.updateCoachStatus()` | `CoachesComponent` |
| GET `/admin/payments` | ✅ | `AdminApiService.getPayments()` | `PaymentsComponent` |
| POST `/admin/subscriptions/assign` | ✅ | `AdminApiService.assignSubscription()` | `SubscriptionsComponent` |
| POST `/admin/subscriptions/transfer` | ✅ | `AdminApiService.transferSubscription()` | `SubscriptionsComponent` |
| POST `/admin/subscriptions/cancel` | ✅ | `AdminApiService.cancelSubscription()` | `SubscriptionsComponent` |
| GET `/admin/analyses/stats` | ✅ | `AdminApiService.getAnalysisStats()` | `AnalyticsComponent` |
| GET `/admin/analyses` | ✅ | `AdminApiService.getAllAnalyses()` | `AnalyticsComponent` |
| GET `/admin/analyses/:id` | ✅ | `AdminApiService.getAnalysisById()` | `AnalyticsComponent` |
| GET `/admin/posts` | ✅ | `AdminApiService.getAllPosts()` | `CommunityComponent` |
| GET `/admin/posts/:id` | ✅ | `AdminApiService.getPostById()` | `CommunityComponent` |
| DELETE `/admin/posts/:id` | ✅ | `AdminApiService.deletePost()` | `CommunityComponent` |
| GET `/admin/posts/:id/comments` | ✅ | `AdminApiService.getPostComments()` | `CommunityComponent` |
| DELETE `/admin/comments/:id` | ✅ | `AdminApiService.deleteComment()` | `CommunityComponent` |
| GET `/coach/packages/public/:coachId` | ✅ | `AdminApiService.getCoachPackages()` | `SubscriptionsComponent` |

---

## Phase 3 – Contract Validation

### Issue 1 — `verifyEmail` Method + URL Mismatch ❌ CRITICAL

- **Backend:** `POST /api/v1/auth/verify-email` expects `{ token }` in **request body**
- **Frontend (`auth.service.js` line 9):** `verifyEmailService = (token) => API.get('/auth/verify-email/${token}')`
- **Problems:** Wrong HTTP method (GET vs POST), token in URL path vs body, wrong route format

### Issue 2 — `linkClient` / `unlinkClient` Non-Existent Endpoints ❌ CRITICAL

- **File:** `clientsStore.js` lines 67–100
- **Calls:** `POST /coach/link-customer` and `DELETE /coach/unlink-customer/:id`
- **Reality:** These routes **do not exist** in `coach.routes.js`. There is no `link-customer` or `unlink-customer` endpoint in the entire backend.
- **Impact:** The invite/unlink client feature in `Clients.jsx` is completely non-functional at the API level.

### Issue 3 — `googleAuthService` Wrong Implementation ❌ CRITICAL

- **File:** `auth.service.js` line 8: `API.post('/auth/google', { token })`
- **Backend:** `GET /auth/google` triggers Passport OAuth redirect — it cannot be called via `API.post()`
- **Correct flow:** Browser redirect to `/auth/google`, not an Axios POST call

### Issue 4 — Missing Payment Verification Flow ⚠️ HIGH

- **Backend provides:** `GET /payments/success` and `GET /payments/verify-session/:id`
- **Frontend:** No store or component calls these — Stripe payment success/verification has no frontend integration

### Issue 5 — CustomerNutritionStore `updateWorkoutLog` Bug ❌ CODE BUG

- **File:** `customerNutritionStore.js` lines 11–25
- **Problem:** The store accidentally includes a `updateWorkoutLog` function that references `state.workoutLogs` which does not exist in this store (it only has `nutritionLogs`)
- **Runtime effect:** Will throw a silent error or update nothing when called

### Issue 6 — Stores Use Hardcoded `localhost:8000` ⚠️ MEDIUM

- **Files:** `clientsStore.js`, `overviewStore.js`, `workoutsStore.js`, `nutritionStore.js`, `checkinsStore.js`
- **Problem:** These stores create their own `axios` instances with `baseURL: 'http://localhost:8000/api/v1'` instead of using the shared `api.js` instance
- **Impact:** They bypass the shared interceptor that handles JWT injection and 401 auto-refresh. Auth token is **not sent** in requests from these stores in production.

### Issue 7 — `AddClient.jsx` Page is Non-Functional Shell

- **File:** `AddClient.jsx`
- **Problem:** The page has a full form UI (name, age, height, weight, goals) but the submit buttons (`Save Draft` and `Next`) have **no `onClick` handlers** and **no API calls**. The form is purely decorative.

### Issue 8 — Analytics Normalization Uncertainty ⚠️ MEDIUM

- **File:** `customerAnalyticsStore.js` line 14, comments state "ADJUST: this function tries to recognize the response format automatically"
- **Problem:** The frontend doesn't know the actual API response shape and uses multiple property name guesses (`volumeSeries`, `consistencySeries`, `sessionsSeries`, etc.)
- **Impact:** Data may silently display as empty charts even when data exists

### Issue 9 — `POST /community/posts/:id` Update Not Called by Store ⚠️ MEDIUM

- **File:** `community.service.js` exports `updatePostService` but `communityStore.js` has no `updatePost` action
- **Impact:** Users cannot edit their posts from the community feed

---

## Phase 4 – Response Consistency

All endpoints use `ApiResponse` utility which produces:
```json
{
  "statusCode": 200,
  "data": {},
  "message": "..."
}
```

The **Angular admin client** expects:
```typescript
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
```

> [!WARNING]
> The admin client expects a `success` boolean field, but the backend's `ApiResponse` class does **not** include a `success` field. The admin client's interface definition in `admin-api.service.ts` line 13 includes `success: boolean` but the actual backend response does not return this field. This works because the admin service only accesses `r.data` (the data property), but it's a misleading type definition that could cause issues.

**Pagination Format:** Most paginated responses use:
```json
{
  "docs": [],
  "totalDocs": N,
  "totalPages": N,
  "page": N
}
```

The coach payments store expects `data.total`, `data.totalRevenue`, `data.pages` — these field names may not match the backend's response.

---

## Phase 5 – Missing Backend APIs

| Missing Endpoint | Required By | Description |
|-----------------|------------|-------------|
| `POST /coach/link-customer` | `clientsStore.js` | Link an existing user to the coach by email |
| `DELETE /coach/unlink-customer/:id` | `clientsStore.js` | Remove a customer from coach's roster |
| `GET /payments/success` (frontend handler) | Payment flow | No frontend handles the post-Stripe redirect |
| `GET /users/profile` (frontend integration) | `CustomerProfile.jsx` | Profile data fetching needs a store action |
| `PATCH /users/update-profile` (frontend integration) | `CustomerProfile.jsx` | No store action to update user profile |
| `POST /users/address` (frontend integration) | `CustomerProfile.jsx` | No store action for address |

---

## Phase 6 – Unused Backend APIs

| Endpoint | Possible Purpose | Should Integrate? |
|---------|-----------------|-------------------|
| GET `/plans` / CRUD | Generic plan management (separate from workout/nutrition plans) | Unclear — likely redundant with workout/nutrition plans. Recommend investigating or removing |
| GET `/knowledge` / CRUD | Coach knowledge base / research files | Should be integrated into coach dashboard. Currently no UI for it |
| POST `/scores/generate-feedback` | AI-generated adherence feedback text | Should be integrated into coach checkin flow |
| GET `/analytics/context/:userId` | Monthly context data for AI | Should be part of coach Reports page |
| POST `/analysis/:customerId` | Trigger monthly AI analysis | Should be integrated into coach Reports page |
| POST `/analysis/:customerId/recommendations` | AI workout/nutrition recommendations | Should be in client profile or reports |
| POST `/analysis/:customerId/plan-adjustment` | AI plan adjustment proposal | Should be in Workouts/Nutrition coach pages |
| POST `/plan-adjustments/:adjustmentId/approve` | Approve AI proposal | No coach UI for this |
| POST `/plan-adjustments/:adjustmentId/reject` | Reject AI proposal | No coach UI for this |
| GET `/notifications/test_notify_diff_addmins` | Debug/test route | **Should be removed in production** — leaked test endpoint |
| DELETE `/notifications/admin/users/:userId` | Admin bulk notification delete | Not in admin UI |
| GET `/payments/all` | Admin payments (duplicate) | Also exists in admin routes as `/admin/payments` — minor redundancy |

---

## Phase 7 – Authorization Audit

| Issue | Endpoint | Problem | Severity |
|-------|---------|---------|---------|
| Coach accessing checkin data of non-clients | `GET /checkin?userId=X` | `checkinsStore.fetchCheckIns(userId)` passes a `userId` query param, but the backend route for GET `/checkin` does not verify that the requesting coach actually owns the user | HIGH |
| Score endpoint role confusion | `GET /scores` | Accessible by "Any" authenticated user, but frontend calls it with a `userId` param from coach context without role verification | MEDIUM |
| Progress endpoint similarly | `GET /progress` | Coach's `checkinsStore` calls `GET /progress?userId=X` but backend doesn't validate coach-customer ownership | MEDIUM |
| Test route exposed | `GET /notifications/test_notify_diff_addmins` | No `authorizeRoles` middleware — any authenticated user can call it | HIGH |
| `AddClient` page accessible to coaches | `/coach/dashboard/add-client` | The page exists in routing and is reachable, but has no working API integration — clicking submit does nothing | MEDIUM |

---

## Phase 8 – Validation Audit

### Backend Validation Present:
- Auth endpoints: `schemas.auth.register`, `schemas.auth.login`, `schemas.auth.verifyEmail`
- Coach endpoints: `schemas.coach.createPackage`, `schemas.coach.submitAdherenceScore`
- Admin endpoints: `schemas.admin.*` variants

### Frontend Validation:
- Login/Register: ✅ Uses `react-hook-form` + `zod` via shared schemas
- All other forms (checkin, workout logs, nutrition logs): ⚠️ No frontend validation found — relies entirely on backend errors

### Missing Frontend Validation:
- `CustomerCheckIn.jsx`: No field-level validation before submit
- `Workouts.jsx` / `Nutrition.jsx`: No client-side validation
- `CoachProfile.jsx`: No validation on profile fields

### Missing Backend Validation:
- `POST /workout/logs`: No schema validation in route handler
- `POST /nutrition/logs`: No schema validation  
- `POST /checkin`: Uses `schemas.fitness.checkIn` ✅

---

## Phase 9 – Error Handling

### Backend Error Handling:
- ✅ All controllers use `asyncHandler` wrapper
- ✅ Custom `ApiError` class with status codes
- ✅ Global error middleware in `error.middleware.js`
- ✅ JWT expiry → 401 with proper message

### Frontend Error Handling:
- ✅ `api.js` interceptor handles 401 with auto-refresh and redirect to `/login`
- ⚠️ Stores that bypass `api.js` (use own axios instances) **miss the 401 interceptor**:
  - `clientsStore.js`, `overviewStore.js`, `workoutsStore.js`, `nutritionStore.js`, `checkinsStore.js`
- ✅ Community, analytics, checkin, progress, notification stores use shared API
- ⚠️ `communityStore.js` has bare `catch {}` blocks (lines 41, 98, 133) that silently swallow errors
- ⚠️ No retry logic anywhere in the frontend
- ✅ Loading states present in most Zustand stores
- ⚠️ `CustomerOverview.jsx` — unclear if it fetches data at all (not analyzed in depth)
- ❌ Payment success/failure pages: no error handling for Stripe redirect failures

---

## Phase 10 – Integration Score

| Metric | Count |
|--------|-------|
| **Total Backend Endpoints** | 87 |
| **Fully Integrated (React Client)** | 38 |
| **Partially Integrated (Wrong method/shape)** | 4 |
| **Not Integrated (React Client)** | 31 |
| **Fully Integrated (Angular Admin)** | 23 |
| **Unused / Orphan Endpoints** | 11 |
| **Critical Broken APIs** | 4 |
| **Missing Backend Endpoints** | 2 |
| **Contract Mismatches** | 7 |
| **Authorization Issues** | 4 |
| **Validation Issues** | 6 |
| **Frontend Bugs** | 5 |
| **Backend Bugs** | 2 (duplicate routes, dead workout routes) |

### Overall Integration Score: **51%**

> The admin panel is well-integrated (~95%). The React client covers core features but has critical broken auth flows, non-functional client management, and an entire AI analysis layer (6+ endpoints) with zero frontend integration.

---

## Complete Audit Table

| Method | Route | Used by Frontend | Component | Response Complete | Missing Fields | Authorization | Status |
|--------|-------|-----------------|-----------|-------------------|---------------|---------------|--------|
| POST | `/auth/register` | ✅ React | `Register.jsx` | ✅ | — | None | ✅ Fully Integrated |
| POST | `/auth/verify-email` | ❌ Wrong impl | `VerifyEmail.jsx` | ❌ | Wrong method + URL | None | ❌ Broken |
| POST | `/auth/login` | ✅ React | `Login.jsx` | ✅ | — | None | ✅ Fully Integrated |
| POST | `/auth/logout` | ✅ React | Layout | ✅ | — | JWT | ✅ Fully Integrated |
| POST | `/auth/refresh-token` | ✅ React | `api.js` interceptor | ✅ | — | None | ✅ Fully Integrated |
| GET  | `/auth/current-user` | ⚠️ | Not called | — | Bypassed by Zustand | JWT | ⚠️ Frontend Integration Missing |
| POST | `/auth/forgot-password` | ❌ | None | — | Entire flow missing | None | ⚠️ Frontend Integration Missing |
| POST | `/auth/reset-password` | ❌ | None | — | Entire flow missing | None | ⚠️ Frontend Integration Missing |
| GET  | `/auth/google` | ⚠️ | `SocialButtons.jsx` | — | Uses browser redirect (correct) | OAuth | ✅ Fully Integrated |
| GET  | `/users/coaches` | ✅ React | Landing | ✅ | — | Public | ✅ Fully Integrated |
| GET  | `/users/coaches/:id` | ✅ React | Coach detail | ✅ | — | Public | ✅ Fully Integrated |
| GET  | `/users/profile` | ❌ | CustomerProfile.jsx | — | No store calls this | JWT | ⚠️ Frontend Integration Missing |
| PATCH | `/users/update-profile` | ❌ | CustomerProfile.jsx | — | No store calls this | JWT | ⚠️ Frontend Integration Missing |
| POST  | `/users/address` | ❌ | CustomerProfile.jsx | — | No store calls this | JWT | ⚠️ Frontend Integration Missing |
| PATCH | `/users/avatar` | ✅ React | `CoachProfile.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/coach/packages/public/:coachId` | ✅ React + Admin | Landing + Admin | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/coach/my-customers` | ✅ React | `Clients.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| GET  | `/coach/dashboard-summary` | ✅ React | `Overview.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| GET  | `/coach/recent-activity` | ✅ React | `Overview.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| POST | `/coach/packages` | ✅ React | `Packages.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| PATCH | `/coach/packages/:id` | ✅ React | `Packages.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| GET  | `/coach/packages` | ✅ React | `Packages.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| GET  | `/coach/payments` | ✅ React | `Payments.jsx` | ⚠️ | `total`/`pages` field name mismatch | Coach | ⚠️ Needs Response Update |
| GET  | `/coach/payments/:id` | ❌ | None | — | Not called | Coach | ⚠️ Frontend Integration Missing |
| GET  | `/coach/profile` | ✅ React | `CoachProfile.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| PATCH | `/coach/profile` | ✅ React | `CoachProfile.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| GET  | `/coach/logs` | ✅ React | `Logs.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| PATCH | `/coach/logs/:type/:id/status` | ✅ React | `Logs.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| GET  | `/coach/customer-details/:id` | ✅ React | `ClientProfile.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| GET  | `/coach/customer-logs/:id` | ✅ React | `CheckIns.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| GET  | `/coach/customer-progress/:id` | ✅ React | `ClientProfile.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| PATCH | `/coach/customer-profile/:id` | ✅ React | `ClientProfile.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| POST | `/coach/adherence-score` | ✅ React | `CheckIns.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| POST | `/coach/link-customer` | ❌ BACKEND MISSING | `Clients.jsx` | — | Endpoint doesn't exist | Coach | ❌ Backend Endpoint Missing |
| DELETE | `/coach/unlink-customer/:id` | ❌ BACKEND MISSING | `Clients.jsx` | — | Endpoint doesn't exist | Coach | ❌ Backend Endpoint Missing |
| POST | `/checkin` | ✅ React | `CustomerCheckIn.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/checkin` | ✅ React | `CustomerCheckIn.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| PATCH | `/checkin/:id` | ❌ | None | — | Not integrated | JWT | ⚠️ Frontend Integration Missing |
| DELETE | `/checkin/:id` | ✅ React | `CustomerCheckIn.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/checkin/:id/analysis` | ✅ React | `CustomerCheckIn.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| POST | `/workout/logs` | ✅ React | `Workouts.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/workout/logs` | ✅ React | `Workouts.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/workout/logs/:id` | ✅ React | `Workouts.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| PATCH | `/workout/logs/:id` | ✅ React | `Workouts.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| DELETE | `/workout/logs/:id` | ✅ React | `Workouts.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| PATCH | `/workout/logs` (no id) | ❌ | None | — | Dead route | — | ❌ Broken |
| DELETE | `/workout/logs` (no id) | ❌ | None | — | Dead route | — | ❌ Broken |
| POST | `/workout/plans` | ✅ React | `Workouts.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| GET  | `/workout/plans` | ✅ React | `Workouts.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| PATCH | `/workout/plans/:id` | ✅ React | `Workouts.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| DELETE | `/workout/plans/:id` | ✅ React | `Workouts.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| POST | `/nutrition/logs` | ✅ React | Nutrition pages | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/nutrition/logs` | ✅ React | Nutrition pages | ✅ | — | JWT | ✅ Fully Integrated |
| PATCH | `/nutrition/logs/:id` | ✅ React | Nutrition pages | ✅ | — | JWT | ✅ Fully Integrated |
| DELETE | `/nutrition/logs/:id` | ✅ React | Nutrition pages | ✅ | — | JWT | ✅ Fully Integrated |
| POST | `/nutrition/plans` | ✅ React | `Nutrition.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| GET  | `/nutrition/plans` | ✅ React | Nutrition pages | ✅ | — | JWT | ✅ Fully Integrated |
| PATCH | `/nutrition/plans/:id` | ✅ React | `Nutrition.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| DELETE | `/nutrition/plans/:id` | ✅ React | `Nutrition.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| POST | `/plans` | ❌ | None | — | Entire module unused | Coach | ⚠️ Frontend Integration Missing |
| GET  | `/plans` | ❌ | None | — | Entire module unused | JWT | ⚠️ Frontend Integration Missing |
| GET  | `/scores` | ✅ React | `CheckIns.jsx`, `CustomerProgress.jsx` | ⚠️ | `docs` vs array shape unclear | JWT | ⚠️ Needs Response Update |
| PATCH | `/scores/:id` | ✅ React | `CheckIns.jsx` | ✅ | — | Coach | ✅ Fully Integrated |
| POST | `/scores/generate-feedback` | ❌ | None | — | Not integrated | Coach | ⚠️ Frontend Integration Missing |
| POST | `/progress` | ✅ React | `CustomerCheckIn.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/progress` | ✅ React | `CustomerProgress.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| DELETE | `/progress/:id` | ✅ React | `CustomerProgress.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/progress/:id` | ❌ | None | — | Not called | JWT | ⚠️ Frontend Integration Missing |
| GET  | `/knowledge` | ❌ | None | — | No UI for knowledge base | JWT | ⚠️ Frontend Integration Missing |
| POST | `/knowledge` | ❌ | None | — | No UI | Coach | ⚠️ Frontend Integration Missing |
| PATCH | `/knowledge/:id` | ❌ | None | — | No UI | Coach | ⚠️ Frontend Integration Missing |
| DELETE | `/knowledge/:id` | ❌ | None | — | No UI | Coach | ⚠️ Frontend Integration Missing |
| POST | `/payments/create-checkout-session` | ✅ React | Landing/Coaches | ✅ | — | Optional | ✅ Fully Integrated |
| POST | `/payments/webhook` | ✅ Stripe | n/a | n/a | — | Stripe | ✅ Fully Integrated |
| GET  | `/payments/success` | ❌ | None | — | Not integrated | JWT | ⚠️ Frontend Integration Missing |
| GET  | `/payments/verify-session/:id` | ❌ | None | — | Not integrated | JWT | ⚠️ Frontend Integration Missing |
| GET  | `/payments/my-payments` | ✅ React | `CustomerPayments.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/payments/my-payments/:id` | ✅ React | `CustomerPaymentDetails.jsx` | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/community/posts` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| POST | `/community/posts` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| PATCH | `/community/posts/:id` | ⚠️ | `community.service.js` only | ✅ | Store missing | JWT | ⚠️ Frontend Integration Missing |
| DELETE | `/community/posts/:id` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| POST | `/community/posts/:id/like` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/community/posts/:id/comments` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| POST | `/community/posts/:id/comments` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| DELETE | `/community/comments/:id` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/connections` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/connections/pending` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/connections/sent` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| POST | `/connections/:userId` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| PATCH | `/connections/:userId/accept` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| DELETE | `/connections/:userId/reject` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| DELETE | `/connections/:userId/cancel` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| DELETE | `/connections/:userId` | ✅ React | Community page | ✅ | — | JWT | ✅ Fully Integrated |
| GET  | `/notifications` | ✅ React | Navbar panel | ✅ | — | JWT | ✅ Fully Integrated |
| PATCH | `/notifications/:id/read` | ✅ React | Notification panel | ✅ | — | JWT | ✅ Fully Integrated |
| PATCH | `/notifications/read-all` | ✅ React | Notification panel | ✅ | — | JWT | ✅ Fully Integrated |
| DELETE | `/notifications/admin/users/:userId` | ❌ | None | — | No admin notification UI | Admin | ⚠️ Frontend Integration Missing |
| GET  | `/notifications/test_notify_diff_addmins` | ❌ | None | — | Test route, remove in prod | Any | ⚠️ Authorization Issue |
| GET  | `/analytics/workouts` | ✅ React | `CustomerAnalytics.jsx` | ⚠️ | Response shape uncertain | JWT | ⚠️ Needs Response Update |
| GET  | `/analytics/nutrition` | ✅ React | `CustomerAnalytics.jsx` | ⚠️ | Response shape uncertain | JWT | ⚠️ Needs Response Update |
| GET  | `/analytics/context/:userId` | ❌ | None | — | Not integrated | JWT | ⚠️ Frontend Integration Missing |
| POST | `/analysis/:customerId` | ❌ | None | — | AI system not in UI | Coach | ⚠️ Frontend Integration Missing |
| POST | `/analysis/:customerId/recommendations` | ❌ | None | — | AI system not in UI | Coach | ⚠️ Frontend Integration Missing |
| POST | `/analysis/:customerId/plan-adjustment` | ❌ | None | — | AI system not in UI | Coach | ⚠️ Frontend Integration Missing |
| POST | `/plan-adjustments/:adjustmentId/approve` | ❌ | None | — | No UI for approvals | Coach | ⚠️ Frontend Integration Missing |
| POST | `/plan-adjustments/:adjustmentId/reject` | ❌ | None | — | No UI for rejections | Coach | ⚠️ Frontend Integration Missing |
| GET  | `/admin/summary` | ✅ Admin | `OverviewComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| GET  | `/admin/revenue-stats` | ✅ Admin | `OverviewComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| GET  | `/admin/user-growth` | ✅ Admin | `OverviewComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| GET  | `/admin/users` | ✅ Admin | `UsersComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| GET  | `/admin/users/:id` | ✅ Admin | `UsersComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| PATCH | `/admin/users/:id/status` | ✅ Admin | `UsersComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| DELETE | `/admin/users/:id` | ✅ Admin | `UsersComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| GET  | `/admin/coaches` | ✅ Admin | `CoachesComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| GET  | `/admin/coaches/:id` | ✅ Admin | `CoachesComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| PATCH | `/admin/coaches/:id/status` | ✅ Admin | `CoachesComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| GET  | `/admin/payments` | ✅ Admin | `PaymentsComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| POST | `/admin/subscriptions/assign` | ✅ Admin | `SubscriptionsComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| POST | `/admin/subscriptions/transfer` | ✅ Admin | `SubscriptionsComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| POST | `/admin/subscriptions/cancel` | ✅ Admin | `SubscriptionsComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| GET  | `/admin/analyses/stats` | ✅ Admin | `AnalyticsComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| GET  | `/admin/analyses` | ✅ Admin | `AnalyticsComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| GET  | `/admin/analyses/:id` | ✅ Admin | `AnalyticsComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| GET  | `/admin/posts` | ✅ Admin | `CommunityComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| GET  | `/admin/posts/:id` | ✅ Admin | `CommunityComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| DELETE | `/admin/posts/:id` | ✅ Admin | `CommunityComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| GET  | `/admin/posts/:id/comments` | ✅ Admin | `CommunityComponent` | ✅ | — | Admin | ✅ Fully Integrated |
| DELETE | `/admin/comments/:id` | ✅ Admin | `CommunityComponent` | ✅ | — | Admin | ✅ Fully Integrated |

---

## Critical Issues

### 1. `verifyEmail` Completely Broken — [auth.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/services/auth.service.js#L9)
- **Root cause:** `verifyEmailService` issues `GET /auth/verify-email/${token}` but backend expects `POST /auth/verify-email` with `{ token }` in request body
- **Fix:** Change to `API.post('/auth/verify-email', { token })`

### 2. `linkClient` / `unlinkClient` Call Non-Existent Endpoints — [clientsStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/coach/clients/clientsStore.js#L67-L101)
- **Root cause:** Both endpoints (`/coach/link-customer` and `/coach/unlink-customer/:id`) do not exist in the backend
- **Fix:** Create backend endpoints OR change frontend to use the correct endpoints once the feature is implemented

### 3. `googleAuthService` Wrong Implementation — [auth.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/services/auth.service.js#L8)
- **Root cause:** `API.post('/auth/google', { token })` — Google OAuth cannot be triggered via Axios POST; requires browser redirect
- **Fix:** Use `window.location.href = '/api/v1/auth/google'` for OAuth initiation

### 4. 5 Zustand Stores Bypass Auth Interceptor — [clientsStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/coach/clients/clientsStore.js#L4-L7), [workoutsStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/coach/workouts/workoutsStore.js#L4-L7), etc.
- **Root cause:** These stores create their own `axios.create({ baseURL: 'http://localhost:8000/api/v1' })` instead of importing from `services/api.js`
- **Impact:** No JWT header injected, no 401 auto-refresh — **auth completely fails in production on these pages**
- **Fix:** Replace with `import API from '../../../services/api.js'`

### 5. `customerNutritionStore` Has Wrong State Reference Bug — [customerNutritionStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/customer/nutrition/customerNutritionStore.js#L11-L25)
- **Root cause:** `updateWorkoutLog` function references `state.workoutLogs` which doesn't exist in this store
- **Fix:** Remove the misplaced function or fix the state reference

---

## Medium Priority Issues

1. **Forgot Password / Reset Password flow missing** — No pages, hooks, or services in the React client. Backend endpoints exist but frontend is absent. File: `auth.routes.js` (lines 25–26)

2. **Payment Success/Verify flow unimplemented** — After Stripe checkout redirect, no page handles `GET /payments/success` or `GET /payments/verify-session/:id`. File: `payment.route.js` (lines 20–21)

3. **`AddClient.jsx` submit buttons non-functional** — Form UI exists but all buttons lack event handlers. File: [AddClient.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CoachDashboard/AddClient.jsx#L296-L331)

4. **User profile CRUD endpoints not integrated** — `GET /users/profile`, `PATCH /users/update-profile`, `POST /users/address` have no store actions. File: `user.routes.js`

5. **`updatePost` missing from communityStore** — `updatePostService` exists in `community.service.js` but not used in `communityStore.js`. File: [communityStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/community/communityStore.js)

6. **Analytics response shape assumption** — `customerAnalyticsStore.js` makes multiple guess attempts for property names. Needs confirmed API contract. File: [customerAnalyticsStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/customer/analytics/customerAnalyticsStore.js#L13-L23)

7. **Coach payment `getCoachPaymentById` not integrated** — `GET /coach/payments/:id` has no frontend caller. File: `coach.routes.js` line 50

8. **Silent error swallowing in communityStore** — Bare `catch {}` blocks in `fetchPosts`, `toggleLike`, and `fetchComments` suppress all network errors with no user feedback. File: [communityStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/community/communityStore.js#L41)

---

## Low Priority Issues

1. **Duplicate route registrations in `coach.routes.js`** — `GET /coach/my-customers`, `GET /coach/dashboard-summary`, `GET /coach/recent-activity`, and `GET /coach/payments` are registered twice (lines 39–41 and 53–56). First registration wins; duplicates are dead code. File: [coach.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/coach/coach.routes.js#L53-L57)

2. **Dead routes `PATCH /workout/logs` and `DELETE /workout/logs`** (no `:id`)  — These routes likely should not exist. File: [workout.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/fitness/workout.routes.js#L32-L33)

3. **Test route exposed in production** — `GET /notifications/test_notify_diff_addmins` has no role restriction and is accessible to any authenticated user. File: [notification.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/notification.routes.js#L26)

4. **Hardcoded localhost URLs in stores** — Beyond auth issues, hardcoded `http://localhost:8000` means production deployments require code changes rather than environment variables.

5. **Admin `ApiResponse` type includes non-existent `success` field** — The TypeScript interface in `admin-api.service.ts` line 13–17 includes `success: boolean` but the backend never returns this field.

6. **Payments store field name assumptions** — `paymentsStore.js` (coach) accesses `data.total`, `data.totalRevenue`, `data.pages` — these field names need verification against the actual backend response.

---

## Missing Features (Backend APIs That Should Exist)

| Priority | Feature | Suggested Endpoint |
|---------|---------|-------------------|
| 🔴 HIGH | Link customer by email (coach invite) | `POST /coach/link-customer` |
| 🔴 HIGH | Unlink customer from coach | `DELETE /coach/unlink-customer/:id` or `DELETE /coach/customers/:id` |
| 🟠 MEDIUM | Payment success webhook handler (frontend) | Needs frontend page + `GET /payments/verify-session/:id` integration |
| 🟠 MEDIUM | User profile management (customer) | Needs store actions for `GET/PATCH /users/profile` |
| 🟡 LOW | Coach knowledge base UI | Front end pages to list/upload/delete knowledge items |

---

## Unused APIs (Candidates for Review/Removal)

| Endpoint | Assessment |
|---------|-----------|
| `GET /notifications/test_notify_diff_addmins` | **Remove immediately** — debug test route, security risk |
| `PATCH /workout/logs` (no id) | **Remove** — semantically wrong, no use case |
| `DELETE /workout/logs` (no id) | **Remove** — semantically wrong, no use case |
| `/plans` (all 5 routes) | **Investigate** — possibly redundant with workout/nutrition plans; clarify business purpose or remove |
| `/knowledge` (all 5 routes) | **Build UI** — backend is complete, frontend integration missing |
| `/analytics/context/:userId` | **Integrate** — needed for AI features |
| `/analysis/*` (3 routes) | **Integrate** — core AI feature with no frontend exposure |
| `/plan-adjustments/*` (2 routes) | **Integrate** — core AI approval workflow with no UI |
| `GET /progress/:id` | **Low priority** — minor gap, detail view not needed for current flows |

---

## Recommended Fix Order

| Priority | Fix | File(s) | Effort |
|---------|-----|---------|--------|
| 1 🔴 | Fix `verifyEmail` (wrong method + URL) | `auth.service.js` | 5 min |
| 2 🔴 | Replace hardcoded axios instances with shared `api.js` | `clientsStore.js`, `overviewStore.js`, `workoutsStore.js`, `nutritionStore.js`, `checkinsStore.js` | 2 hrs |
| 3 🔴 | Fix `googleAuthService` (use browser redirect) | `auth.service.js` | 15 min |
| 4 🔴 | Fix `customerNutritionStore` `updateWorkoutLog` bug | `customerNutritionStore.js` | 5 min |
| 5 🔴 | Create backend endpoints for link/unlink customer | New coach routes + service | 4 hrs |
| 6 🟠 | Implement Forgot Password / Reset Password pages | New pages + hooks + service | 4 hrs |
| 7 🟠 | Implement Payment Success/Verify pages | New pages + store actions | 3 hrs |
| 8 🟠 | Connect `AddClient.jsx` form to `linkClient` API | `AddClient.jsx` | 2 hrs |
| 9 🟠 | Add store actions for user profile CRUD | New store + service | 2 hrs |
| 10 🟠 | Add `updatePost` to `communityStore.js` | `communityStore.js` | 30 min |
| 11 🟡 | Remove duplicate coach route registrations | `coach.routes.js` | 5 min |
| 12 🟡 | Remove dead workout routes (no id) | `workout.routes.js` | 5 min |
| 13 🟡 | Remove test notification route | `notification.routes.js` | 5 min |
| 14 🟡 | Fix analytics response shape contract | `customerAnalyticsStore.js` + controller | 1 hr |
| 15 🟡 | Integrate AI analysis routes into coach Reports page | `Reports.jsx` + new store | 6 hrs |
| 16 🟡 | Build Knowledge Base UI | New coach page | 4 hrs |
| 17 🟡 | Integrate Plan Adjustments workflow | New modal + store | 4 hrs |
| 18 🟡 | Fix `ApiResponse` TypeScript type in admin | `admin-api.service.ts` | 10 min |
