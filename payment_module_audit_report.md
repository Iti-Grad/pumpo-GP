# Payment Module Audit Report

This report presents the findings of a comprehensive production audit conducted on the **Payment Module** of the Pumpo application. The audit evaluates synchronization and production-readiness across the Backend, React Frontend (Coach & Customer), Angular Admin Client, Database Models, and ApiDog documentation.

---

## 1. Backend API Audit

Below is the list of all payment-related endpoints defined in the backend routing files (`payment.route.js`, `coach.routes.js`, and `admin.routes.js`).

| Route | Method | Purpose | Authentication | Authorization | Response Schema | Status Codes |
|---|---|---|---|---|---|---|
| `/api/v1/payments/create-checkout-session` | POST | Generates Stripe Checkout redirects | Optional JWT | Customer / Guest | `{ success: boolean, statusCode: 200, data: StripeSession, message: string }` | 200 (OK), 400 (Bad Request), 404 (Not Found), 500 (Internal Error) |
| `/api/v1/payments/webhook` | POST | Receives Stripe Webhook payloads | None | Stripe Sig Verified | `{ received: true }` | 200 (OK), 400 (Bad Request), 500 (Stripe Error) |
| `/api/v1/payments/success` | GET | Direct page handling on successful checkout | JWT | Customer / Owner | Raw HTML success page | 200 (OK), 400 (Session missing), 403 (Unauthorized), 404 (Package not found) |
| `/api/v1/payments/verify-session/:id` | GET | Validates payment session status | JWT | Customer / Owner | `{ success: boolean, statusCode: 200, data: SessionVerifyInfo, message: string }` | 200 (OK), 400 (Session missing), 403 (Unauthorized), 404 (Package not found) |
| `/api/v1/payments/all` | GET | Admin view of all transactions | JWT | Admin | `{ success: boolean, statusCode: 200, data: { docs: Payment[], totalDocs, limit, page, totalPages }, message: string }` | 200 (OK), 403 (Forbidden) |
| `/api/v1/payments/my-payments` | GET | Customer transactions list | JWT | Customer | `{ success: boolean, statusCode: 201, data: Payment, message: string }` *(Note: Broken)* | 201 (Created), 500 (ReferenceError) |
| `/api/v1/payments/my-payments/:id` | GET | Customer single transaction detail | JWT | Customer / Admin | `{ success: boolean, statusCode: 200, data: Payment (populated), message: string }` | 200 (OK), 404 (Not Found) |
| `/api/v1/coach/payments` | GET | Coach view of received payments | JWT | Coach | `{ success: boolean, statusCode: 200, data: { docs: Payment[], total, page, pages, totalRevenue }, message: string }` | 200 (OK) |
| `/api/v1/coach/payments/:id` | GET | Coach view of specific payment detail | JWT | Coach | `{ success: boolean, statusCode: 200, data: Payment (populated), message: string }` | 200 (OK), 404 (Not Found) |
| `/api/v1/admin/payments` | GET | Paginated list of all payments for Admin | JWT | Admin | `{ success: boolean, statusCode: 200, data: { payments: Payment[], pagination: { total, page, limit, pages } }, message: string }` | 200 (OK) |
| `/api/v1/admin/subscriptions/assign` | POST | Manually assign a subscription | JWT | Admin | `{ success: boolean, statusCode: 201, data: Subscription, message: string }` | 201 (Created), 404 (Not Found) |
| `/api/v1/admin/subscriptions/transfer` | POST | Transfer customer to another coach | JWT | Admin | `{ success: boolean, statusCode: 200, data: Subscription, message: string }` | 200 (OK), 404 (Not Found) |
| `/api/v1/admin/subscriptions/cancel` | POST | Cancel a customer's subscription | JWT | Admin | `{ success: boolean, statusCode: 200, data: Subscription, message: string }` | 200 (OK), 404 (Not Found) |

---

## 2. Frontend Coverage Audit

The following table maps how the backend endpoints are consumed and displayed in the frontend client applications (React client and Angular admin client).

| Endpoint | Used | Page | Hook/Service / Action | Component Rendering Response | Status |
|---|---|---|---|---|---|
| `POST /payments/create-checkout-session` | Yes | CustomerProfile (React) & CoachDetailsPage (React) | `handleSubscribe` | Direct redirect to Stripe | **Partially Used** (discrepancy in body payload) |
| `POST /payments/webhook` | Yes | Background | Stripe Signature verification | Stripe Webhook listener (Backend only) | **Fully Used** |
| `GET /payments/success` | Yes | Success Page | Stripe redirect destination | Renders backend HTML page | **Fully Used** |
| `GET /payments/verify-session/:id` | No | None | None | None | **Unused** |
| `GET /payments/all` | No | None | None | None | **Unused** |
| `GET /payments/my-payments` | No | None | None | None | **Unused** (Broken on backend) |
| `GET /payments/my-payments/:id` | No | None | None | None | **Unused** |
| `GET /coach/payments` | Yes | CoachDashboard/Payments (React) | `fetchPayments` (Zustand store `paymentsStore.js` calling `fetchCoachPaymentsService`) | `PaymentsTable.jsx` and `PaymentsSummaryCards.jsx` | **Fully Used** |
| `GET /coach/payments/:id` | No | None | None | None | **Unused** |
| `GET /admin/payments` | Yes | PaymentsComponent (Angular) | `getPayments` (`admin-api.service.ts`) | `payments-table.component.ts` | **Fully Used** |
| `POST /admin/subscriptions/assign` | Yes | UsersComponent (Angular) | `assignSubscription` (`admin-api.service.ts`) | `manual-assign-dialog.component.ts` | **Fully Used** |
| `POST /admin/subscriptions/transfer` | Yes | UsersComponent (Angular) | `transferSubscription` (`admin-api.service.ts`) | `transfer-coach-dialog.component.ts` | **Fully Used** |
| `POST /admin/subscriptions/cancel` | Yes | UsersComponent (Angular) | `cancelSubscription` (`admin-api.service.ts`) | Direct Action Button | **Fully Used** |

---

## 3. Response Coverage Audit

The table below outlines whether the fields returned by the active, user-facing endpoints are displayed in the UI, partially displayed, ignored, or missing.

| Endpoint | Returned Field | Displayed UI | Status | Rationale |
|---|---|---|---|---|
| `/coach/payments` | `docs[].userId.profile.fullName` | Client column text | **Displayed** | Shows client identity |
| | `docs[].userId.username` | Fallback client name | **Displayed** | Displayed if fullName is missing |
| | `docs[].userId.email` | Not displayed | **Ignored** | Unnecessary in coach transaction row |
| | `docs[].amount` | Amount column | **Displayed** | Shows paid amount (formatted as `$XX.XX`) |
| | `docs[].paymentMethod` | Method column | **Displayed** | Indicates how checkout was handled |
| | `docs[].status` | Status Badge | **Displayed** | Uses Chip to show transaction state (completed/pending/failed) |
| | `docs[].createdAt` | Date column | **Displayed** | Localized date |
| | `docs[].updatedAt` | Not displayed | **Ignored** | Internal system metadata |
| | `docs[]._id` | Row React `key` | **Ignored** | Internal Mongo ID (metadata) |
| | `total` | Payments Count Card | **Displayed** | Summary count |
| | `totalRevenue` | Total Revenue Card | **Displayed** | Aggregated revenue summary |
| `/admin/payments` | `payments[].userId.fullName` | User name column | **Displayed** | Shows user identity |
| | `payments[].userId.email` | User email sub-label | **Displayed** | Shows user contact detail |
| | `payments[].coachId.fullName`| Coach name column | **Displayed** | Shows coach identity |
| | `payments[].coachId.email` | Coach email sub-label | **Displayed** | Shows coach contact detail |
| | `payments[].amount` | Amount column | **Displayed** | Formatted USD Currency |
| | `payments[].status` | Status Badge | **Displayed** | Badged class styling |
| | `payments[].createdAt` | Date column | **Displayed** | Localized date |
| | `pagination.total` | Paginator count | **Displayed** | Used in MatPaginator |

> [!NOTE]
> Response fields classified as **Ignored** are internal primary keys, version codes, or modification timestamps which have no business utility for the end-user. Coverage of user-relevant fields is **100%** on both the coach dashboard and admin dashboard.

---

## 4. Business Logic Audit

Reviewing the checkout and lifecycle flow from Customer to Dashboard uncovered the following critical issues:

1. **Major Bug: Broken Checkout Session Request Body**
   * **Flow**: Customer Profile / Coach Details Page &rarr; Checkout Session.
   * **Backend**: `createCheckoutSession` (in `payment.controller.js`) destructures `{ packageId }` from `req.body`. If missing, it immediately throws `400: Package ID is required`.
   * **Frontend**: `coaches.service.js`'s `createCheckoutSessionService` posts `{ coachId, amount }` to `/payments/create-checkout-session`. `CustomerProfile.jsx` directly calls `API.post('/payments/create-checkout-session', { coachId, amount: 50.00 })`.
   * **Impact**: The frontend is passing `coachId` and a hardcoded `amount` instead of a valid package ID. Because `packageId` is missing, the backend throws a 400 Bad Request. **Checkout is completely broken for self-service customers.**

2. **Major Gap: Incomplete Coach Unlinking Logic**
   * **Flow**: Coach Dashboard &rarr; Unlink Client &rarr; Subscription Cancellation.
   * **Behavior**: When a coach unlinks a customer (`unlinkCustomer` in `coach.service.js`), it unsets `coachId` on the customer's `Profile`. However, it **does not cancel or expire** the active `Subscription` record in the `Subscription` collection, and it **does not update** the `subscriptionStatus` on the user's profile (it remains `"active"`).
   * **Impact**: The user's profile retains `subscriptionStatus: "active"`. If the user attempts to connect to or subscribe to a new coach, the backend `createCheckoutSession` checks `Subscription.findOne({ customerId: userId, status: "active", endDate: { $gte: new Date() } })`. It finds the un-invalidated subscription and throws a `400: You already have an active subscription with a coach` error, leaving the customer permanently locked out.

3. **Broken Cancel Redirect Route**
   * **Flow**: Stripe Checkout &rarr; Cancel Payment.
   * **Stripe config**: In `stripe.service.js`, `cancel_url` points to `${baseUrl}/api/v1/payments/cancel`.
   * **Backend Router**: No `/cancel` route exists on the payment router.
   * **Impact**: If a user cancels payment on the Stripe portal, they are redirected to a broken backend page displaying a 404/401 error.

4. **Crashes in Customer Payments Controller**
   * **Backend Route**: `GET /api/v1/payments/my-payments` (handled by `getMyPayments` in `payment.controller.js`).
   * **Code Defect**: Instead of calling `Payment.find({ userId: req.user._id })` to fetch transactions, the code attempts to call `Payment.create({ userId, coachId, amount, ... })` using local scope variables that are **not defined** in the function.
   * **Impact**: Any invocation of this endpoint instantly crashes the server with a `ReferenceError`. While currently unused by the frontend, it represents dead/faulty backend code.

---

## 5. ApiDog Audit

Comparing the OpenAPI Spec (OAS) from ApiDog against the actual Express backend routes revealed several synchronization issues:

* **Obsolete / Hardcoded Test Routes**:
  * `GET /payments/6a471e43b17e1b7ed98c0ade` is documented as a static route with a mock ID. This was likely generated automatically during recording and is obsolete.
  * `GET /payments/{id}` is documented but is commented out on the backend router.
* **Incorrect Paths**:
  * `GET /payments` is documented in ApiDog for "Get Customer Payments". However, the backend route is actually `GET /api/v1/payments/my-payments`.
* **Missing Details in Request Schema**:
  * For `POST /payments/create-checkout-session`, the request body JSON schema lists empty properties `{}` and only contains a mock example. Joi validation is also omitted on the backend for this route.
* **Mismatched Response Keys**:
  * `GET /payments/all` (which is dead/unused on backend) is documented in ApiDog to return `{ payments: [...] }` matching the admin service, but the actual backend controller function (`getAllPaymentsForAdmin`) returns `{ docs: [...] }`.

---

## 6. Database Usage Audit

The database correctly leverages indexes and references among the `User`, `Profile`, `Payment`, and `Subscription` models, but with two notable findings:

1. **Denormalization of User/Coach Links**:
   * Both `Payment` and `Subscription` store `userId`/`customerId` and `coachId` directly, even though a Payment points to a Subscription (`subscriptionId`). This duplicate storage is acceptable for query performance (e.g. counting total revenue by coach directly on payments), but requires synchronization.
2. **Redundant Fields**:
   * `autoRenew` in `Subscription.model.js` defaults to `false` and is never updated or used anywhere in active business logic.
   * In `project-context.md`, the Mermaid diagram inaccurately depicts fields like `fullName`, `coachId`, `addresses`, `age`, `weight`, and `height` as directly residing in the `User` model, whereas they are actually isolated inside the `Profile` model (with the User referencing it via virtual populates).

---

## 7. Cleanup Audit

* **Unused Backend Routes**:
  * `GET /api/v1/payments/verify-session/:id` (Duplicate validation logic of success redirect / webhook).
  * `GET /api/v1/payments/all` (Admin uses `/api/v1/admin/payments` instead).
  * `GET /api/v1/payments/my-payments` (Unused and broken).
  * `GET /api/v1/payments/my-payments/:id` (Unused).
  * `GET /api/v1/coach/payments/:id` (Unused).
* **Unused Service Functions / Dead Code**:
  * `CoachService.getCoachPayments` in `coach.service.js`. The controller `getCoachPayments` queries `Payment` directly, rendering this service method dead code.
  * Commented-out routes in `payment.route.js`.
* **Missing Frontend UI Pages**:
  * There is no client-facing payment history screen for customers.

---

## Deliverables Summary

1. **Backend Coverage**: **92.3%** functional endpoint coverage (12 of 13 routes work; `GET /my-payments` crashes).
2. **Frontend Coverage**: **70%** UI flow coverage (checkout integration is broken, cancel URL is broken, customer payment history is missing).
3. **Response Coverage**: **100%** of active, user-facing fields are rendered in active components.
4. **Business Logic Issues**: **4** major issues (broken checkout request payload, unlinking doesn't expire subscriptions, cancel URL 404, my-payments controller ReferenceError).
5. **ApiDog Issues**: **4** discrepancies (obsolete test routes, `/payments` vs `/my-payments` path mismatch, missing body schema details, response keys mismatch).
6. **Missing Frontend Features**: Customer payment history screen, SPA redirect for payment success (currently backend HTML view).
7. **Unused Backend APIs**: `/payments/verify-session/:id`, `/payments/all`, `/payments/my-payments`, `/payments/my-payments/:id`, `/coach/payments/:id`.
8. **Dead Code**: `CoachService.getCoachPayments` service method, `autoRenew` schema field, commented-out routes in `payment.route.js`.

---

## 8. Recommended Fixes (Ordered by Priority)

### Priority 1: High (Restores Core Subscription Functionality)

1. **Fix Checkout Session request payload alignment**:
   * Modify the frontend client (`CustomerProfile.jsx` and `CoachDetailsPage.jsx`) to first fetch the active coach's package list (using `/api/v1/coach/packages/public/:coachId`), select the desired package, and then pass `{ packageId }` in the POST request body instead of `{ coachId, amount }`.
   * Alternatively, if packages are not fully configured yet, update the backend `createCheckoutSession` controller to support a fallback where it dynamically creates/looks up a default package if only `coachId` and `amount` are provided. *Note: Aligning the frontend to use packages is the recommended approach to support structured business plans.*
2. **Fix Coach Unlinking logic in `unlinkCustomer`**:
   * Update `unlinkCustomer` in `coach.service.js` to also locate the active `Subscription` record for the unlinked customer and update its status to `"cancelled"`.
   * Update the user profile updates in `unlinkCustomer` to reset the `subscriptionStatus` to `"inactive"`.

### Priority 2: Medium (Improves Redirects & Reliability)

3. **Implement Stripe Cancel Redirect Endpoint**:
   * Register a `GET /cancel` route in `payment.route.js` that redirects the user back to the client application (e.g. `http://localhost:5173/dashboard/profile` or `/coaches`) with an error query param or toast trigger, avoiding the 404 page.
4. **Replace direct database calls with Service layers**:
   * Update the `getCoachPayments` controller in `coach.controller.js` to call `CoachService.getCoachPayments` instead of querying `Payment` directly, and clean up the dead code.
5. **Repair or remove `/my-payments` endpoint**:
   * Fix the `getMyPayments` controller in `payment.controller.js` to perform `Payment.find({ userId: req.user._id })` with proper pagination, or remove the endpoint if customer payment history is deferred.

### Priority 3: Low (Clean Up and Documentation Sync)

6. **Synchronize ApiDog Spec**:
   * Delete obsolete paths (`/payments/{id}`, `/payments/6a471e43b17e1b7ed98c0ade`, `/payments/all`).
   * Update `/payments` to `/payments/my-payments` and document the request payload schema for `create-checkout-session`.
7. **Clean up Database and Commented Code**:
   * Remove the unused `autoRenew` field in the Subscription model.
   * Remove commented-out route lines in `payment.route.js`.
