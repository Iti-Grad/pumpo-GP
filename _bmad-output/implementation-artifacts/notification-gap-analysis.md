# Notification Integration Gap Report

This report presents a comprehensive gap analysis of the real-time notification system in the Pumpo codebase. The analysis covers the database models, notification services, socket authentication, workout/nutrition log controllers, payment handlers, and coach-client services.

---

## 1. Missing Events

Several critical user actions and lifecycle events do not trigger database or socket notifications, leading to a disconnected user experience.

| Component | Missing Event | Trigger Context | Description |
| :--- | :--- | :--- | :--- |
| **Admin Service** | `USER_RESTRICTED` / `USER_DEACTIVATED` | [admin.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/admin.service.js#L154-L164) | When an admin restricts or deactivates a user/coach, no notification is dispatched to explain why or to alert them. |
| **Coach Service** | `CLIENT_UNLINKED` | [coach.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/coach.service.js#L92-L101) | When a coach unlinks a customer, the customer is not notified. |
| **Coach Service** | `CLIENT_PROFILE_UPDATED` | [coach.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/coach.service.js#L69-L87) | When a coach updates a client's fitness profile (weight, height, goals), the customer is not notified. |
| **Workout / Nutrition** | `LOG_UPDATED_BY_CLIENT` | [workout.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/workout.controller.js#L113-L130) | When a customer updates their logged workouts or nutrition details, the assigned coach is not notified. |
| **Workout / Nutrition** | `PLAN_DELETED` | [workout.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/workout.controller.js#L135-L139) | When a coach deletes a workout or nutrition plan, the customer is not notified. |
| **System Scheduler** | `PLAN_REMINDER` | [Notification.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Notification.model.js#L20) | While `PLAN_REMINDER` is defined in the Mongoose schema enum, there is no job/logic in the application that actually triggers reminders. |

---

## 2. Duplicate Events

Multiple pathways for verifying successful payments lead to redundant notifications being stored in the database and broadcasted in real-time.

> [!WARNING]
> A single successful purchase can trigger the exact same notifications up to **three times** because the payment completion logic is duplicated across multiple handlers.

### The Payment Notification Triplication Loop
When a customer purchases a premium plan:
1. **Webhook Handler**: [stripe.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/stripe.service.js#L91-L139) listens for Stripe's `checkout.session.completed` event and fires:
   - `PAYMENT_SUCCESS` (sent to coach, which cascades to admins)
   - `COACH_ASSIGNED` (sent to customer)
2. **Success Redirect Handler**: [payment.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/payment.controller.js#L117-L170) is hit when the client is redirected to the `/success` page. It also verifies the session and fires:
   - `PAYMENT_SUCCESS`
   - `COACH_ASSIGNED`
3. **Session Verification Handler**: [payment.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/payment.controller.js#L38-L111) is called via GET `/verify-session/:id` by the frontend on mount. It also fires:
   - `PAYMENT_SUCCESS`
   - `COACH_ASSIGNED`

This results in identical database records and multiple duplicate socket messages hitting the clients simultaneously.

---

## 3. Room Naming & Routing Issues

A critical room-routing bug exists in the private notification dispatch flow for administrator accounts.

### Individual Admin Notifications Broadcasted Globally
* **Socket Room Join**: In [socket.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/config/socket.js#L55-L63), Admins join a global room called `admin_global` (and their personal coach room `coach_${_id}`):
  ```javascript
  const adminRoom = "admin_global";
  socket.join(adminRoom);
  ```
* **Notification Dispatch Routing**: In [notification.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/notification.service.js#L69-L72), when sending a singular notification, the code routes all notifications for users with the `"Admin"` role to `"admin_global"`:
  ```javascript
  } else if (recipientUser.role === "Admin") {
      roomName = "admin_global";
  }
  ```

> [!CAUTION]
> If a notification is intended for a **specific** Admin (e.g., direct feedback, specific approval request, or account alert), the database records it only for that admin, but the Socket.io server broadcasts the message to `admin_global`. Consequently, **every admin** currently online will receive that private message in real-time.

---

## 4. Authorization & Security Gaps

Active WebSocket connections are not synchronized with the database's administrative restriction state.

### Bypassing Account Restrictions via WebSocket
* In [socket.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/config/socket.js#L17-L37), the Socket.io JWT authentication middleware retrieves the user document using `User.findById(decoded?._id)`.
* Unlike HTTP auth middleware, it **never checks** if `user.isDeleted` or `user.isRestricted` is set.
* **Impact**:
  1. A suspended, restricted, or deleted user can still establish a WebSocket connection and listen to real-time events.
  2. If an admin restricts an active user, their existing socket connection remains open, allowing them to receive notifications until they manually refresh or disconnect.

---

## 5. Scalability Concerns

As the platform scales to support more users and concurrent traffic, the current architecture will experience database and socket connection bottlenecks.

### N-Database Writes for Admin Broadcasts
In [notification.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/notification.service.js#L14-L27), when sending a notification to all admins (`recipientId === 'admins'`), the service queries all admins and writes a separate database document for each:
```javascript
const admins = await User.find({ role: "Admin" });
const records = await Promise.all(admins.map(admin => 
    Notification.create({ recipientId: admin._id, ... })
));
```
* **Scale Impact**: If the platform has 100 admins, every user registration or transaction will trigger 100 separate Mongoose database writes, causing write amplification and database latency spikes.

### Missing Data Retention / Cleanup Policies
* Sockets and notification records are stored indefinitely. There is no automated job (like a cron task) or TTL index to purge old read notifications (e.g., older than 30 days), which will cause the `notifications` collection to grow indefinitely and degrade lookup speeds.

### Monolithic Socket Clustering
* The [socket.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/config/socket.js) configuration utilizes an in-memory client tracker. If the backend is horizontally scaled across multiple server instances (e.g., Docker containers or PM2 instances), socket events sent via `getIO().to(...)` will only reach clients connected to that specific node. A Redis adapter (such as `@socket.io/redis-adapter`) is missing.

---

## 6. Frontend Integration Impact

The current notification payloads present challenges for frontend parsing, page routing, and display states.

### Raw vs. Populated Socket Payloads
* When notifications are fetched via the HTTP endpoint (`GET /api/v1/notifications`), the sender's profile details are populated:
  ```javascript
  .populate("senderId", "fullName username avatar");
  ```
* However, when a real-time notification is sent via Socket.io in [notification.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/notification.service.js#L75-L83), the payload only includes the raw `senderId` string.
* **Impact**: The frontend cannot show the sender's name or avatar in the real-time notification toast/UI unless it makes an additional HTTP request or the server populates the sender's profile before emitting.

### Inconsistent Metadata Schemas
The `metadata` field of the notification contains unstructured keys, which varies based on the trigger:
* Workout submit: `{ workoutLogId }`
* Workout assigned: `{ workoutPlanId, coachId, customerId }`
* Score submitted: `{ scoreId }`
* Payment success: `{ amount, transactionId }`

* **Impact**: The frontend is forced to inspect the dynamic keys or write complex conditional routing blocks. The system should standardize the metadata structure, for example:
  ```json
  {
    "entityType": "workout_log",
    "entityId": "64c8c...",
    "extra": { "coachId": "64c8a..." }
  }
  ```
