# Pumpo Backend Notification System Audit & Integration Test Report

This document contains a comprehensive audit, technical breakdown, real-time testing analysis, and structural analysis of the Pumpo backend Notification System. It details every notification flow, database persistence check, room routing mechanism, socket authentication flow, and identifies failure points with exact code fixes.

---

## 1. Codebase Scan & Architecture Overview

The backend Notification System is composed of the following key components:

### 1.1 Notification Model
- **File Path:** [Notification.model.js](../../server/models/Notification.model.js)
- **Role:** Defines schema structure, indexing on `recipientId`, and the strict notification type enum.
- **Enum Values defined in code (17 types):**
  `'USER_REGISTERED'`, `'PAYMENT_SUCCESS'`, `'COACH_LINK_REQUEST'`, `'COACH_ASSIGNED'`, `'WORKOUT_PLAN_ASSIGNED'`, `'NUTRITION_PLAN_ASSIGNED'`, `'PLAN_UPDATED'`, `'WORKOUT_LOG_SUBMITTED'`, `'NUTRITION_LOG_SUBMITTED'`, `'ADHERENCE_SCORE_SUBMITTED'`, `'PLAN_REMINDER'`, `'USER_RESTRICTED'`, `'USER_DEACTIVATED'`, `'CLIENT_UNLINKED'`, `'CLIENT_PROFILE_UPDATED'`, `'LOG_UPDATED_BY_CLIENT'`, `'PLAN_DELETED'`.

### 1.2 Notification Service
- **File Path:** [notification.service.js](../../server/services/notification.service.js)
- **Role:** Handles database storage, resolves recipient rooms based on user role, fetches/populates sender details, and emits the real-time Socket.IO event payload (`notification_received`).
- **Core Method:** `sendNotification(recipientId, senderId, type, title, message, metadata)`

### 1.3 Socket.IO Configuration
- **File Path:** [socket.js](../../server/config/socket.js)
- **Role:** Initializes the socket server with CORS, verifies incoming JSON Web Tokens (JWT) in a middleware, blocks restricted/deactivated users, maps socket connections to dynamic rooms, and exports `disconnectUser(userId)`.

### 1.4 Global Entry Initialization
- **File Path:** [index.js](../../server/index.js)
- **Role:** Wraps Express with an HTTP Server to attach Socket.IO (`initSocket(httpServer)`) and boots the background cron scheduler (`startScheduler()`).

---

## 2. Notification Event Matrix

| Event Name | Trigger Location (File & Function) | Sender Role | Recipient Role | DB Stored? | Socket Emitted? | Target Room | Required Conditions |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **USER_REGISTERED** | [auth.service.js](../../server/services/auth.service.js) <br> `registerUser()` | Public / Guest | Admin | Yes (for all admins) | Yes | `admin_global` | Successful guest sign-up |
| **USER_RESTRICTED** | [admin.service.js](../../server/services/admin.service.js) <br> `updateUserStatus()` & `updateCoachStatus()` | Admin | Customer / Coach | Yes | Yes | `customer_<id>` <br> `coach_<id>` | `isRestricted` changes `false -> true` |
| **USER_DEACTIVATED** | [admin.service.js](../../server/services/admin.service.js) <br> `updateUserStatus()` & `updateCoachStatus()` | Admin | Customer / Coach | Yes | Yes | `customer_<id>` <br> `coach_<id>` | `isDeleted` changes `false -> true` |
| **CLIENT_UNLINKED** | [coach.service.js](../../server/services/coach.service.js) <br> `unlinkCustomer()` | Coach | Customer | Yes | Yes | `customer_<id>` | Coaching relation ended by coach |
| **CLIENT_PROFILE_UPDATED** | [coach.service.js](../../server/services/coach.service.js) <br> `updateCustomerProfile()` | Coach | Customer | Yes | Yes | `customer_<id>` | Coach updates client fitness profile |
| **COACH_ASSIGNED** | [coach.service.js](../../server/services/coach.service.js) <br> `linkCustomer()` | Coach | Customer | Yes | Yes | `customer_<id>` | Coach links client via email |
| **COACH_LINK_REQUEST** | [user.service.js](../../server/services/user.service.js) <br> `requestCoach()` | Customer | Coach | Yes | Yes | `coach_<id>` | Client submits coaching request |
| **PAYMENT_SUCCESS** | [payment.controller.js](../../server/controllers/payment.controller.js) <br> `createPayment()` | Customer | Coach & Admins | Yes | Yes | `coach_<id>` & `admin_global` | Successful card checkout or manual log |
| **PAYMENT_RECEIVED** | *None* | N/A | N/A | No | No | N/A | **Non-existent / Broken** (Replaced by `PAYMENT_SUCCESS`) |
| **WORKOUT_LOG_SUBMITTED** | [workout.controller.js](../../server/controllers/workout.controller.js) <br> `createWorkoutLog()` | Customer | Coach | Yes | Yes | `coach_<id>` | Log submitted by Customer |
| **WORKOUT_LOG_PRESCRIBED** | *None* | N/A | N/A | No | No | N/A | **Non-existent / Broken** (Replaced by `WORKOUT_PLAN_ASSIGNED`) |
| **NUTRITION_LOG_SUBMITTED** | [nutrition.controller.js](../../server/controllers/nutrition.controller.js) <br> `createNutritionLog()` | Customer | Coach | Yes | Yes | `coach_<id>` | Log submitted by Customer |
| **ADHERENCE_SCORE_SUBMITTED** | [coach.service.js](../../server/services/coach.service.js) <br> `submitAdherenceScore()` | Coach | Customer | Yes | Yes | `customer_<id>` | Coach submits weekly adherence score |
| **LOG_UPDATED_BY_CLIENT** | [workout.controller.js](../../server/controllers/workout.controller.js) <br> `updateWorkoutLog()` | Customer | Coach | Yes | Yes | `coach_<id>` | Customer edits a workout log |
| **PLAN_DELETED** | [workout.controller.js](../../server/controllers/workout.controller.js) <br> `deleteWorkoutLog()` | Coach | Customer | Yes | Yes | `customer_<id>` | Plan deleted by coach |
| **PLAN_REMINDER** | [scheduler.js](../../server/utils/scheduler.js) <br> `runDailyTasks()` | Coach | Customer | Yes | Yes | `customer_<id>` | Linked client misses daily workout/nutrition logs |

---

## 3. Detailed API Endpoints & Payloads

### 3.1 USER_REGISTERED
- **Endpoint:** `POST /api/v1/auth/register`
- **HTTP Method:** `POST`
- **Required Role:** Public / Guest
- **Sample Request Body:**
  ```json
  {
    "fullName": "John Doe",
    "email": "johndoe@example.com",
    "username": "johndoe",
    "password": "Password123!",
    "phoneNumber": "1234567890",
    "role": "Customer"
  }
  ```
- **Expected DB Notification:**
  ```json
  {
    "recipientId": "6a2eaa256eb758c26c29d3d4", // Admin ID
    "senderId": "6a2eaa266eb758c26c29d3dc",    // Customer ID
    "type": "USER_REGISTERED",
    "title": "New User Registration",
    "message": "John Doe joined the platform.",
    "metadata": { "userId": "6a2eaa266eb758c26c29d3dc", "role": "Customer" }
  }
  ```
- **Socket Payload emitted to `admin_global`:**
  ```json
  {
    "_id": "6a2eaad76eb758c26c29d3e8",
    "type": "USER_REGISTERED",
    "title": "New User Registration",
    "message": "John Doe joined the platform.",
    "senderId": {
      "_id": "6a2eaa266eb758c26c29d3dc",
      "username": "johndoe",
      "fullName": "John Doe"
    },
    "metadata": { "userId": "6a2eaa266eb758c26c29d3dc", "role": "Customer" }
  }
  ```

### 3.2 USER_RESTRICTED
- **Endpoint:** `PATCH /api/v1/admin/users/:id/status` (or `coaches/:id/status`)
- **HTTP Method:** `PATCH`
- **Required Role:** Admin
- **Sample Request Body:**
  ```json
  {
    "isRestricted": true,
    "restrictionReason": "Spam behavior"
  }
  ```
- **Expected DB Notification:**
  ```json
  {
    "recipientId": "6a2eaa266eb758c26c29d3dc", // User ID
    "senderId": "6a2eaa256eb758c26c29d3d4",    // Admin ID
    "type": "USER_RESTRICTED",
    "title": "Account Restricted",
    "message": "Your account has been restricted by an administrator. Reason: Spam behavior"
  }
  ```
- **Socket Payload emitted to `customer_<id>` / `coach_<id>`:**
  ```json
  {
    "_id": "6a2eaad86eb758c26c29d3f0",
    "type": "USER_RESTRICTED",
    "title": "Account Restricted",
    "message": "Your account has been restricted by an administrator. Reason: Spam behavior",
    "senderId": { "_id": "6a2eaa256eb758c26c29d3d4", "username": "audit_admin" }
  }
  ```

### 3.3 COACH_LINK_REQUEST
- **Endpoint:** `POST /api/v1/users/request-coach`
- **HTTP Method:** `POST`
- **Required Role:** Customer
- **Sample Request Body:**
  ```json
  {
    "coachId": "6a2eaa266eb758c26c29d3d8"
  }
  ```
- **Expected DB Notification:**
  ```json
  {
    "recipientId": "6a2eaa266eb758c26c29d3d8", // Coach ID
    "senderId": "6a2eaa266eb758c26c29d3dc",    // Customer ID
    "type": "COACH_LINK_REQUEST",
    "title": "Coaching Request",
    "message": "Audit Customer User requested coaching.",
    "metadata": { "customerId": "6a2eaa266eb758c26c29d3dc" }
  }
  ```
- **Socket Payload emitted to `coach_<id>`:**
  ```json
  {
    "_id": "6a2eaada6eb758c26c29d3fb",
    "type": "COACH_LINK_REQUEST",
    "title": "Coaching Request",
    "message": "Audit Customer User requested coaching.",
    "senderId": { "_id": "6a2eaa266eb758c26c29d3dc", "username": "audit_customer", "fullName": "Audit Customer User" },
    "metadata": { "customerId": "6a2eaa266eb758c26c29d3dc" }
  }
  ```

---

## 4. Final System Categorization Report

Based on the static codebase analysis and runtime execution logs of the test suite, here is the audit classification:

### A. Working Events (PASS Status)
These events successfully save in the MongoDB database, map to the correct room, and emit to the real-time Socket client:
1.  **`USER_REGISTERED`**: Triggered on user register. Recipient: Admin. Emits to `admin_global`.
2.  **`USER_RESTRICTED`**: Triggered on admin status update. Recipient: User. Emits to `customer_<id>` / `coach_<id>`.
3.  **`USER_DEACTIVATED`**: Triggered on admin status update. Recipient: User. Emits to `customer_<id>` / `coach_<id>`.
4.  **`CLIENT_UNLINKED`**: Triggered when a coach unlinks a customer. Recipient: Customer. Emits to `customer_<id>`.
5.  **`CLIENT_PROFILE_UPDATED`**: Triggered when a coach updates a client profile. Recipient: Customer. Emits to `customer_<id>`.
6.  **`COACH_ASSIGNED`**: Triggered on customer-coach link. Recipient: Customer. Emits to `customer_<id>`.
7.  **`COACH_LINK_REQUEST`**: Triggered when a customer requests a coach. Recipient: Coach. Emits to `coach_<id>`.
8.  **`PAYMENT_SUCCESS`**: Triggered on manual payment or Stripe callback. Recipient: Coach AND Admins. Emits to `coach_<id>` and `admin_global`.
9.  **`WORKOUT_LOG_SUBMITTED`**: Triggered when client submits a workout log. Recipient: Coach. Emits to `coach_<id>`.
10. **`NUTRITION_LOG_SUBMITTED`**: Triggered when client submits a nutrition log. Recipient: Coach. Emits to `coach_<id>`.
11. **`ADHERENCE_SCORE_SUBMITTED`**: Triggered when coach records weekly score. Recipient: Customer. Emits to `customer_<id>`.
12. **`LOG_UPDATED_BY_CLIENT`**: Triggered when client edits a log. Recipient: Coach. Emits to `coach_<id>`.
13. **`PLAN_DELETED`**: Triggered when coach deletes a plan. Recipient: Customer. Emits to `customer_<id>`.
14. **`PLAN_REMINDER`**: Triggered by system scheduler. Recipient: Customer. Emits to `customer_<id>`.

### B. Broken Events (FAIL Status)
These events fail to execute because they are not implemented or defined in the codebase:
1.  **`PAYMENT_RECEIVED`**: Not defined in the schema enum (`Notification.model.js`) and not triggered by any file. Replaced by `PAYMENT_SUCCESS`.
2.  **`WORKOUT_LOG_PRESCRIBED`**: Not defined in the schema enum (`Notification.model.js`) and not triggered by any file. Replaced by `WORKOUT_PLAN_ASSIGNED`.

### C. Events that Create DB Records Only
1.  **Specific User notifications where recipient user doesn't exist in DB:** If the `recipientId` is a valid MongoDB ObjectId but the user does not exist in the database:
    - Mongoose saves the notification record since the ID conforms to format validation.
    - `User.findById(recipientId)` resolves to `null`.
    - No room name is resolved, so no Socket emit occurs. The record is permanently orphaned in DB.
2.  **Offline User notifications:** If the user is offline, the DB record is created, and the socket emit is dispatched to their room. Since no socket client is in the room, the socket server discards it. (This is normal behavior).

### D. Events that Emit Socket Only
- **None**: Database insertion is always evaluated first (`Notification.create()` / `Notification.insertMany()`) before socket emit operations are executed.

### E. Events that Do Nothing
1.  **`PAYMENT_RECEIVED`** (non-existent).
2.  **`WORKOUT_LOG_PRESCRIBED`** (non-existent).

### F. Missing Notification Triggers
1.  **`POST /api/v1/scores` (Adherence Score Submit):** When a coach submits an adherence score via `/api/v1/scores`, the controller calls `ScoreService.createScore()` which does **not** trigger any notifications. To trigger notifications, the coach must use the `/api/v1/coach/adherence-score` endpoint which maps to `CoachService.submitAdherenceScore()`.
2.  **Payment notification to Customer:** When a customer completes checkout successfully, a notification is sent to the Coach (and Admins), but the Customer themselves receives no notification acknowledging their successful payment; they only receive a `COACH_ASSIGNED` notification.

### G. Room Routing Issues
- **Socket room caching:** If a user's role is updated in the database (e.g. from Customer to Coach), their online socket connection remains bound to their previous room (`customer_<id>`). When `NotificationService` queries the database for subsequent events, it resolves their new role and emits to the new room (`coach_<id>`), leaving the active socket client without notifications until they reconnect.

### H. Authentication Issues
- JWT socket middleware operates correctly. Restricted and deactivated users are blocked on socket connect.
- However, if a user is deleted/restricted via direct database query instead of the admin REST routes, their live socket is not disconnected until their connection times out or they reconnect.

---

## 5. Failure Points & Silent Failures Analysis

The system contains several architectural flaws where notifications fail silently:

### 5.1 Mismatched Enum Schema Validation Crash
If any client or service triggers `PAYMENT_RECEIVED` or `WORKOUT_LOG_PRESCRIBED`, the call to `Notification.create()` fails immediately due to Mongoose Schema Enum validation. This results in the entire REST request crashing (500 Error) rather than just dropping the notification.

### 5.2 Database Persistence Blocking by Socket Server
In `notification.service.js` line 11, the Socket.IO instance `const io = getIO();` is retrieved at the absolute start of `sendNotification()`. If the socket server fails to initialize or experiences a temporary issue, `getIO()` throws an error immediately:
```javascript
export const getIO = () => {
    if (!io) {
        throw new Error("Socket.io not initialized!");
    }
    return io;
};
```
This error prevents the code from reaching step 2 (`Notification.create()`). Consequently, a socket server failure **blocks all database notification records from being created**.

### 5.3 Blocked REST Transactions on Notification Failure
In endpoints like `createWorkoutLog` (in `workout.controller.js`), the code uses `await NotificationService.sendNotification(...)` without a try-catch block. If the notification service throws a database validation or network timeout error, the user's workout log submission fails (returning a 500 error), even though their workout log record was already successfully saved to MongoDB. The notification failure shouldn't fail the primary REST transaction.

---

## 6. Exact Fixes Required

To resolve these architectural flaws, apply the following fixes:

### Fix 6.1: Decouple Socket Server from DB Persistence
Modify `notification.service.js` to get the Socket.IO instance inside a try-catch block during emit execution, preventing initialization issues from blocking DB storage.

```javascript
// In notification.service.js
static async sendNotification(recipientId, senderId, type, title, message, metadata = {}) {
    let io = null;
    try {
        io = getIO();
    } catch (err) {
        console.warn("⚠️ Socket.IO server is not initialized. Notifications will be stored in DB only.");
    }
    ...
```

### Fix 6.2: Wrap REST Controllers in Safe Asynchronous Calls
Instead of `await`ing notifications in the main thread (which block and crash requests), make them non-blocking by using a background catch handler.

```javascript
// In workout.controller.js (Inside createWorkoutLog)
NotificationService.sendNotification(
    coachId,
    finalUserId,
    'WORKOUT_LOG_SUBMITTED',
    'Workout Log Submitted',
    `${displayName} submitted today's workout log.`,
    { workoutLogId: log._id }
).catch(err => console.error("⚠️ Background notification failed:", err.message));
```

### Fix 6.3: Add Missing Enum Types to Model
Add `WORKOUT_LOG_PRESCRIBED` and `PAYMENT_RECEIVED` to `Notification.model.js` to prevent enum validation crashes when documentation/client-side event definitions are invoked.

```javascript
// In Notification.model.js
type: { 
    type: String, 
    enum: [
        'USER_REGISTERED', 
        'PAYMENT_SUCCESS', 
        'PAYMENT_RECEIVED',
        'COACH_LINK_REQUEST', 
        'COACH_ASSIGNED', 
        'WORKOUT_PLAN_ASSIGNED', 
        'WORKOUT_LOG_PRESCRIBED',
        'NUTRITION_PLAN_ASSIGNED', 
        ...
```

### Fix 6.4: Object Validation in NotificationService
Ensure inputs are validated before calling Mongoose actions.

```javascript
// In notification.service.js
static async sendNotification(recipientId, senderId, type, title, message, metadata = {}) {
    if (recipientId !== 'admins' && !mongoose.Types.ObjectId.isValid(recipientId)) {
        console.warn("⚠️ Invalid recipientId shape:", recipientId);
        return null;
    }
    ...
```
