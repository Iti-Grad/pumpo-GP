# API Integration Audit — Verified Against Current Code

> **Verified:** 2026-07-09 on branch `upd/some-fixes`
> **Basis:** The "API Integration Audit Report" dated 2026-07-08 was generated against an **older snapshot** of this repo on a different machine (`c:/Users/Hosopa/Desktop/pumpo-GP`). Every named finding in that report was re-checked against the current code. Each claim below carries a verdict and current `file:line` evidence.
>
> **Verdict legend:**
> ✅ **Confirmed** — the issue exists as described (sometimes worse)
> ⚠️ **Partial** — the claim is directionally right but mischaracterized
> ❌ **Stale** — was true, already fixed on this branch
> ❌ **Incorrect** — the claim was never true of this code

---

## Verdict Summary

| Verdict | Count | Findings |
|---|---|---|
| ✅ Confirmed | 14 | verifyEmail broken, link/unlink missing, payment success flow missing, nutrition-store bug, 5 stores bypass shared API, duplicate coach routes, dead workout routes, exposed test route, AddClient shell, analytics shape mismatch, updatePost not wired, no validation on workout/nutrition log creation, `/coach/payments/:id` + `PATCH /checkin/:id` unused, AI/knowledge/plans modules unintegrated |
| ⚠️ Partial | 3 | googleAuthService (dead code, not broken flow), communityStore catch blocks, `current-user` usage |
| ❌ Stale | 2 | forgot/reset-password (implemented), users profile/update-profile integration (implemented) |
| ❌ Incorrect | 5 | ApiResponse `success` field, coach-payments field mismatch, and all three coach-data authorization claims (checkins / scores / progress) |

The original report's headline numbers were also internally inconsistent: it stated "~87 total endpoints" while its own tables list ~140. The actual count is **146 route registrations** across `server/routes/**` (including 4 duplicate coach routes and 2 dead workout routes → **~140 unique endpoints**). The "51% integration score" was computed from the wrong denominator and should be disregarded.

---

## 1. Critical Issues — Re-verified

### 1.1 Email verification is broken — ✅ Confirmed, and worse than reported

The original report found a method/URL mismatch. Verification shows a **three-way mismatch**, so the flow fails even before the wrong HTTP method matters:

1. The backend email sends a **query-string** link: `` `${CLIENT_URL}/verify-email?token=${verificationToken}` `` — `server/services/auth.service.js:81`
2. The React route expects a **path param**: `/verify-email/:token` — `client/src/App.jsx:64`, read via `useParams()` in `client/src/pages/Auth/VerifyEmail.jsx:8`. A user clicking the email link never matches this route with a token.
3. The frontend service calls `GET /auth/verify-email/${token}` — `client/src/services/auth.service.js:9` — while the backend registers `POST /verify-email` expecting `{ token }` in the body — `server/routes/user/auth.routes.js:21`, `server/controllers/auth.controller.js:51-52`.

**Fix (deferred):** align all three — send `/verify-email/${token}` in the email (or read the query param), and change the service to `API.post('/auth/verify-email', { token })`.

### 1.2 `link-customer` / `unlink-customer` endpoints do not exist — ✅ Confirmed

- Called from `client/src/store/coach/clients/clientsStore.js:69` (`POST /coach/link-customer`) and `:92` (`DELETE /coach/unlink-customer/:id`).
- No such routes in `server/routes/coach/coach.routes.js`; no `linkCustomer`/`unlinkCustomer` controller exists anywhere in `server/controllers` (grep: 0 hits). They appear only in planning docs (`docs/api.md`, `_bmad-output/planning-artifacts/*`) — designed, never built.

**Decision (user, 2026-07-09):** do **not** build the backend endpoints. Instead, **remove the frontend feature**: delete `linkClient`/`unlinkClient` from `clientsStore.js` and hide the invite/remove UI in the Clients page (and the orphaned `AddClientModal.jsx`) until the feature is properly designed.

### 1.3 `googleAuthService` — ⚠️ Reclassified: dead code, not a broken flow

- The export `API.post('/auth/google', { token })` at `client/src/services/auth.service.js:8` is **never imported** anywhere — it is dead code, not a live broken call.
- The real OAuth flow is correct: `client/src/components/ui/GoogleButton.jsx:9` does a browser redirect, and `client/src/pages/Auth/AuthSuccess.jsx:31` completes the session via `GET /auth/current-user`.
- **New finding:** `GoogleButton.jsx:9` hardcodes `http://localhost:8000/api/v1/auth/google` — same production-breaking class as §1.5.

### 1.4 Stripe post-payment flow has no frontend — ✅ Confirmed

Backend provides `GET /payments/success` and `GET /payments/verify-session/:id` (`server/routes/payment/payment.route.js:20-21`), but nothing in `client/src` references either (grep `verify-session|payments/success`: 0 hits). There is no page handling the post-Stripe redirect.

### 1.5 Five coach stores bypass the shared API client — ✅ Confirmed

Each creates its own axios instance with a hardcoded base URL, skipping the shared instance in `client/src/services/api.js:5` (which honors `VITE_API_URL` and carries the 401 auto-refresh interceptor):

- `client/src/store/coach/clients/clientsStore.js:5`
- `client/src/store/coach/checkins/checkinsStore.js:5`
- `client/src/store/coach/nutrition/nutritionStore.js:5`
- `client/src/store/coach/workouts/workoutsStore.js:5`
- `client/src/store/coach/overview/overviewStore.js:5`

All five hardcode `baseURL: 'http://localhost:8000/api/v1'` — broken in any non-local deployment, and no token refresh on 401. (Customer-side stores correctly import the shared instance via `services/auth.service.js`.)

### 1.6 Stray `updateWorkoutLog` in customerNutritionStore — ✅ Confirmed

`client/src/store/customer/nutrition/customerNutritionStore.js:11-25` defines `updateWorkoutLog` that maps over `state.workoutLogs`, which does not exist in this store (state holds only `nutritionLogs`, line 5). If called, the `set` produces `workoutLogs: []`-style garbage state. Copy-paste leftover; should be deleted.

### 1.7 AddClient page is a non-functional shell — ✅ Confirmed

`client/src/pages/CoachDashboard/AddClient.jsx` renders the full onboarding form, but the "Save Draft" (`:298-312`) and "Next" (`:313-330`) buttons have **no `onClick` and no API integration**; no store is imported. The only working handler is the goal-card selector (`:264`). Related: `AddClientModal.jsx` exists but is orphaned.

---

## 2. Backend Route Hygiene — Re-verified

| Claim | Verdict | Evidence |
|---|---|---|
| 4 coach routes registered twice | ✅ Confirmed | `server/routes/coach/coach.routes.js:39-41,49` (first, with validation) vs `:53-56` (duplicates, **without** validation middleware — dead because Express matches the first, but a trap if anyone reorders) |
| Dead `PATCH /workout/logs` and `DELETE /workout/logs` (no `:id`) | ✅ Confirmed | `server/routes/fitness/workout.routes.js:32-33` — `checkOwnership("WorkoutLog")` with no `:id` param can never resolve a document; no frontend calls them |
| Test route exposed to any authenticated user | ✅ Confirmed | `server/routes/notification.routes.js:26` `GET /test_notify_diff_addmins`, controller at `server/controllers/notification.controller.js:66` — no `authorizeRoles`; should be removed |
| `GET /payments/all` duplicates `GET /admin/payments` | ✅ Confirmed | `server/routes/payment/payment.route.js:24` (also note commented-out route stubs at `:23,25`) |

---

## 3. Claims That Were WRONG in the Original Report

### 3.1 "Backend `ApiResponse` does not include a `success` field" — ❌ Incorrect

`server/utils/ApiResponse.js:6` sets `this.success = statusCode < 400`, and `server/utils/ApiError.js:12` sets `this.success = false`. The Angular interface (`admin-client/src/app/core/services/admin-api.service.ts:14`, `success: boolean`) **matches the actual wire format**. No mismatch exists.

### 3.2 "Coach payments store expects `total`/`totalRevenue`/`pages` which may not match" — ❌ Incorrect

`getCoachPayments` returns exactly `{ docs, total, page, pages, totalRevenue }` — `server/controllers/coach.controller.js:266-274` — precisely what `client/src/store/coach/payments/paymentsStore.js:19-23` reads. Contract is correct.

### 3.3 Authorization claims on `/checkin`, `/scores`, `/progress` — ❌ Incorrect (all three)

The report claimed a coach could pass `userId=X` and read data for users who are not their clients. In fact, all three controllers force the coach's own ID into the filter, so a foreign `userId` yields an empty result set, not a leak:

- `GET /checkin` — `server/controllers/checkin.controller.js:47-49`: `filter = { coachId: req.user._id }; if (userId) filter.userId = userId;`
- `GET /scores` — `server/controllers/score.controller.js:42-44`: same pattern
- `GET /progress` — `server/controllers/progress.controller.js:42-44`: same pattern

Additionally `GET /analytics/*` explicitly authorizes via `verifyCoachOrClientAccess` (`server/controllers/analytics.controller.js:18,37`). The only genuine authorization issue that survives verification is the test route (§2).

---

## 4. Claims That Are STALE (already fixed on this branch)

### 4.1 Forgot/Reset password "entirely missing" — ❌ Stale

Implemented in commit `2efe65b`:
- Pages: `client/src/pages/Auth/ForgotPassword.jsx`, `ResetPassword.jsx`; routes at `client/src/App.jsx:65-66`
- Services: `forgotPasswordService` / `resetPasswordService` at `client/src/services/auth.service.js:10-11`

### 4.2 `GET /users/profile` and `PATCH /users/update-profile` "not called by any store" — ❌ Stale

`client/src/store/customer/overview/customerOverviewStore.js` now integrates both: `fetchProfile` → `GET /users/profile` (`:20`), `updateProfile` → `PATCH /users/update-profile` (`:76`), plus avatar upload → `PATCH /users/avatar` (`:123`).

Still true: **`POST /users/address` has no frontend caller** (grep `/address` in `client/src`: 0 hits).

### 4.3 `GET /auth/current-user` "not called" — ⚠️ Partial

It **is** called in the OAuth completion page (`client/src/pages/Auth/AuthSuccess.jsx:31`). The remaining (accurate) part of the claim: normal session restore still trusts Zustand-persisted localStorage instead of revalidating with the server.

---

## 5. Medium Issues — Re-verified

### 5.1 Analytics charts can never show data — ✅ Confirmed, sharpened

The original report called the response shape "uncertain." It is not uncertain — it is a definite mismatch:

- Backend `GET /analytics/workouts` returns a **summary object only**: `{ completedSessions, totalVolumeKg, totalSets, totalReps, averageVolumePerSession, sessionDates }` — `server/services/aggregations/workout.aggregation.js:59-72`. There is no time series.
- Frontend `normalizeSeries` (`client/src/store/customer/analytics/customerAnalyticsStore.js:14-23`) looks for `series/daily/points/data` arrays with `day/date/label` + `volume/value/calories` keys — none of which exist.

Result: any chart driven by `normalizeSeries` renders empty regardless of data. Either the backend must add a per-day series or the frontend must chart from `sessionDates`/totals.

### 5.2 Post editing not wired — ✅ Confirmed

`updatePostService` exists (`client/src/services/community.service.js:16`) but `communityStore.js` neither imports it nor exposes an `updatePost` action (imports at `communityStore.js:2-10`). Users cannot edit posts.

### 5.3 communityStore "bare catch blocks silently swallow errors" — ⚠️ Partial

Catches at `client/src/store/community/communityStore.js:41` and `:133` reset loading flags but surface no error to the user (accurate). However `:98-111` is not a silent swallow — it correctly reverts the optimistic like. Fair summary: fetch failures are invisible to users; the like flow is handled.

### 5.4 Unused-but-live endpoints — ✅ Confirmed (grep of `client/src`: 0 hits for each)

- `PATCH /checkin/:id` (`server/routes/fitness/checkin.routes.js:21`)
- `GET /coach/payments/:id` (`server/routes/coach/coach.routes.js:50`)
- `GET /progress/:id`
- Entire generic `/plans` module (`server/routes/fitness/plan.routes.js`, 5 routes)
- Entire `/knowledge` module (`server/routes/fitness/knowledge.routes.js`, 5 routes)
- `POST /scores/generate-feedback`
- `GET /analytics/context/:userId`, all `/analysis/*` and `/plan-adjustments/*` routes — the AI analysis layer (~8 endpoints) has zero frontend integration
- `DELETE /notifications/admin/users/...` admin notification cleanup (no admin UI)

---

## 6. Validation Claims — Re-verified

| Claim | Verdict | Evidence |
|---|---|---|
| `POST /checkin` is validated | ✅ Confirmed | `server/routes/fitness/checkin.routes.js:18` uses `schemas.fitness.checkIn` |
| `POST /workout/logs` has no schema validation | ✅ Confirmed | `server/routes/fitness/workout.routes.js:27` — bare handler |
| `POST /nutrition/logs` has no schema validation | ✅ Confirmed | `server/routes/fitness/nutrition.routes.js:26` — bare handler |
| Plan creation is validated | ✅ Confirmed | `workout.routes.js:38`, `nutrition.routes.js:35` use plan schemas |

---

## 7. Corrected Inventory & Score

- **Route registrations:** 146 across `server/routes/**` (`grep -rE 'router\.(get|post|patch|put|delete)\('` + `router.route()` chains). Largest files: coach 22, admin 22, workout 12, auth 10, nutrition 10.
- **Unique endpoints:** ~140 after removing 4 duplicate coach registrations and 2 dead workout routes.
- The original "87 total endpoints" and the derived "51% integration score" are unreliable; the report's own endpoint tables enumerate ~140. A defensible restatement: the **Angular admin client is essentially fully integrated** (~23/23 of its endpoints), the **React client covers the core coach/customer flows**, and roughly **35–40 endpoints are live but unreached** — dominated by the AI analysis layer, `/plans`, `/knowledge`, and the post-payment verification flow.

---

## 8. Recommendations (all deferred — no code changed in this verification)

**Fix first (broken user flows):**
1. Repair email verification end-to-end (§1.1) — three coordinated one-line changes.
2. Remove `linkClient`/`unlinkClient` from `clientsStore.js` and hide the invite/remove UI (§1.2 — per user decision 2026-07-09).
3. Point the 5 coach stores (§1.5) and `GoogleButton.jsx` at the shared `api.js` instance / `VITE_API_URL`.
4. Build the post-Stripe success page against `GET /payments/verify-session/:id` (§1.4).

**Cleanup (low risk):**
5. Delete the stray `updateWorkoutLog` (§1.6), duplicate coach routes, dead workout routes, the `test_notify_diff_addmins` route, and the dead `googleAuthService` export.
6. Add validation schemas for `POST /workout/logs` and `POST /nutrition/logs` (§6).

**Product decisions needed:**
7. Analytics: add a per-day series to the aggregation or redesign the charts around the summary object (§5.1).
8. Decide the fate of the unintegrated AI analysis layer, `/plans`, and `/knowledge` modules (§5.4) — integrate or retire.
9. Wire `AddClient.jsx` to a real flow or remove it from routing (§1.7).
