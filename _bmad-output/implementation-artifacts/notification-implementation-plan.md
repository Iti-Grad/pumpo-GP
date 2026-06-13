# Notification Implementation Plan

This document outlines the step-by-step roadmap to build and deploy the complete, event-driven hybrid notification system for **Pumpo-GP**.

---

## 🛠️ Step-by-Step Implementation Roadmap

### Phase 1: Model Update & Emitter Service Upgrade (High Priority)
* **Goal:** Extend the notification schema and build a robust, role-aware database persistence and Socket.IO dispatcher.
* **Actions:**
  1. Modify the `type` enum in [Notification.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Notification.model.js) to support the full range of system events.
  2. Refactor `NotificationService` in [notification.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/notification.service.js):
     * Create a generalized `sendNotification(recipientId, senderId, type, content)` method.
     * Based on the recipient's role (Admin, Coach, Customer), save the record in MongoDB and broadcast to the matching Socket.IO namespace/room (`/admin`, `/coach`, or `/customer`).

---

### Phase 2: Add Socket.IO Namespaces & Auth guards (High Priority)
* **Goal:** Securely manage real-time connections for all user roles.
* **Actions:**
  1. Update [socket.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/config/socket.js) to instantiate three namespaces:
     * `/admin`: Requires role `Admin` during JWT token handshake verification. Sets up a global `admin_global` room.
     * `/coach`: (Existing) Requires role `Coach`. Binds sockets to `coach_[CoachId]`.
     * `/customer`: Requires role `Customer`. Binds sockets to `customer_[CustomerId]`.
  2. Ensure graceful socket closures and error-handling limits are defined across all connection types.

---

### Phase 3: Implement Missing Backend Triggers (High Priority)
* **Goal:** Automate notification creations during database state changes.
* **Actions:**
  1. **New User Registration:** Hook into `AuthService.registerUser()` to create a `USER_REGISTERED` notification for all Admin users.
  2. **Coach Linking Request:** Hook into `UserService.requestCoach()` to trigger a `COACH_LINK_REQUEST` notification to the coach.
  3. **Coach Assignment:** Hook into `CoachService.linkCustomer()` to trigger a `COACH_ASSIGNED` notification to the customer.
  4. **Workout Log Prescription:** Modify the workout log controller to check who created the log. If created by a Coach, trigger `WORKOUT_LOG_PRESCRIBED` to notify the Customer. If created by a Customer, trigger `WORKOUT_LOG_SUBMITTED` to notify the Coach.
  5. **Weekly Adherence score:** Hook into `CoachService.submitAdherenceScore()` to trigger an `ADHERENCE_SCORE_SUBMITTED` notification to the customer.

---

### Phase 4: Frontend Customer Dashboard Sockets (Medium Priority)
* **Goal:** Give clients real-time feedback when coaches update schedules or scores.
* **Actions:**
  1. Create a customer-centric Zustand store `useCustomerNotificationStore.js` to connect to `ws://localhost:8000/customer` using the client's JWT token.
  2. Register event listeners for `notification_received` to handle:
     * Coach assignments.
     * New workout prescriptions.
     * New weekly adherence score reviews.
  3. Wire the unread badge and dropdown elements to the Customer's navbar component.

---

### Phase 5: Admin Alert Center Integration (Low Priority)
* **Goal:** Alert administrators when new profiles are created.
* **Actions:**
  1. Create a socket listener connection in the Admin Panel routing.
  2. Display a snackbar alert when the `USER_REGISTERED` socket emit fires.
