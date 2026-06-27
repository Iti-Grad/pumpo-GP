# Notification Event Map

This document establishes the event-driven notification architecture for the **Pumpo-GP** platform, mapping out the triggers, database persistence, and real-time Socket.IO paths.

---

## Event Architecture Summary

Every notification follows a hybrid lifecycle:
1. **MongoDB Persistence:** Stored in the `Notification` collection with a type, content description, read status, and links to the sender and recipient.
2. **Real-time Broadcast:** Dispatched immediately over the appropriate Socket.IO namespace/room so users receive instant UI notifications and toasts without page refreshes.

---

## Event Mapping Table

| Event Name | Trigger Source | Recipient | Notification Message | DB Save | Socket.IO Namespace / Room |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `USER_REGISTERED` | `AuthService.registerUser()` | **Admin** | `"A new user [FullName] ([Email]) has registered as a [Role]."` | Yes | `/admin` -> `admin_global` |
| `PAYMENT_RECEIVED` | `verifySession()` / `handlePaymentSuccess()` | **Coach** | `"Payment of $[Amount] received from [ClientName]."` | Yes | `/coach` -> `coach_[CoachId]` |
| `COACH_LINK_REQUEST` | `UserService.requestCoach()` | **Coach** | `"[ClientName] has requested to link with you as their coach."` | Yes | `/coach` -> `coach_[CoachId]` |
| `COACH_ASSIGNED` | `CoachService.linkCustomer()` | **Customer** | `"Coach [CoachName] has linked you to their roster."` | Yes | `/customer` -> `customer_[CustomerId]` |
| `WORKOUT_LOG_SUBMITTED` | `WorkoutService.createWorkoutLog()` (by Client) | **Coach** | `"[ClientName] completed a workout: [WorkoutName]."` | Yes | `/coach` -> `coach_[CoachId]` |
| `WORKOUT_LOG_PRESCRIBED` | `WorkoutService.createWorkoutLog()` (by Coach) | **Customer** | `"Coach [CoachName] prescribed a new workout: [WorkoutName]."` | Yes | `/customer` -> `customer_[CustomerId]` |
| `NUTRITION_LOG_SUBMITTED` | `NutritionService.createNutritionLog()` | **Coach** | `"[ClientName] submitted their daily nutrition log."` | Yes | `/coach` -> `coach_[CoachId]` |
| `ADHERENCE_SCORE_SUBMITTED` | `CoachService.submitAdherenceScore()` | **Customer** | `"Coach [CoachName] submitted your weekly adherence score: Workouts ([WorkoutAdherence]%), Nutrition ([NutritionAdherence]%)."` | Yes | `/customer` -> `customer_[CustomerId]` |

---

## Technical Specifications

### 1. Updated Notification Schema Enum
To accommodate these events, the `type` enum in [Notification.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Notification.model.js) must be updated to:
```javascript
type: { 
    type: String, 
    enum: [
        'USER_REGISTERED', 
        'PAYMENT_RECEIVED', 
        'COACH_LINK_REQUEST', 
        'COACH_ASSIGNED', 
        'WORKOUT_LOG_SUBMITTED', 
        'WORKOUT_LOG_PRESCRIBED', 
        'NUTRITION_LOG_SUBMITTED', 
        'ADHERENCE_SCORE_SUBMITTED'
    ],
    required: true 
}
```

### 2. Socket.IO Namespaces
* **`/admin` Namespace:** Dedicated to platform administrators for system-wide alerts, user registration flags, and server analytics.
* **`/coach` Namespace:** Dedicated to coaches for client activities (log submissions, link requests, payments).
* **`/customer` Namespace:** Dedicated to clients (customers) for coach assignments, assigned workouts, and graded adherence scores.
