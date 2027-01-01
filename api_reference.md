# Pumpo API Data Reference

This document provides a clear mapping of each route to the data expected in the request body and the structure of the response.

## Standard Response Format
All API responses follow this consistent structure:
```json
{
  "statusCode": 200,
  "data": { ... },
  "message": "Success message",
  "success": true
}
```

---

## 🔐 Auth Routes (`/api/v1/auth`)

### 1. Register User
**Route:** `POST /register`
**Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "username": "johndoe",
  "password": "password123",
  "phoneNumber": "+1234567890"
}
```
**Response Data:**
```json
{
  "_id": "645a...",
  "fullName": "John Doe",
  "email": "john@example.com",
  "username": "johndoe",
  "role": "Customer",
  "isEmailVerified": false
}
```

### 2. Verify Email
**Route:** `GET /verify-email/:token`
**Response Data:** Verification result.

### 3. Login User
**Route:** `POST /login`
**Body:**
```json
{
  "email": "john@example.com", // Or username or phoneNumber
  "password": "password123"
}
```
**Response Data:**
```json
{
  "user": {
    "_id": "645a...",
    "fullName": "John Doe",
    "email": "john@example.com",
    "username": "johndoe",
    "role": "Customer"
  },
  "accessToken": "ey...",
  "refreshToken": "ey..."
}
```

### 4. Logout
**Route:** `POST /logout` (Requires JWT)
**Body:** `{}`
**Response Data:** `{}`

### 5. Refresh Token
**Route:** `POST /refresh-token`
**Body:** 
```json
{
  "refreshToken": "ey..." // Also checked in cookies
}
```
**Response Data:**
```json
{
  "accessToken": "ey...",
  "refreshToken": "ey..."
}
```

### 6. Get Current User
**Route:** `GET /current-user` (Requires JWT)
**Response Data:**
```json
{
  "user": { ... },
  "accessToken": "ey..."
}
```

### 7. Google OAuth
**Route:** `GET /google`
**Description:** Redirects to Google login page.

**Route:** `GET /google/callback`
**Description:** Handle Google callback. Redirects to `/auth-success?token=...` on success.

---

## 👤 User Routes (`/api/v1/users`)

### 1. Get the Coach (Public)
**Route:** `GET /coach`
**Auth:** None required
**Response Data:** `fullName`, `avatar`, `bio`, `experience`, `certifications`, `specializations` and `socialLinks` of the one coach, or `null` before that account exists.

### 3. Get Profile
**Route:** `GET /profile` (Requires JWT)
**Response Data:**
```json
{
  "_id": "645a...",
  "fullName": "John Doe",
  "email": "john@example.com",
  "username": "johndoe",
  "role": "Customer",
  "age": 28,
  "weight": 85,
  "height": 180,
  "gender": "Male",
  "medicalConditions": "None",
  "goals": "Muscle Gain",
  "addresses": []
}
```

### 4. Update Profile
**Route:** `PATCH /update-profile` (Requires JWT)
**Body:**
```json
{
  "fullName": "John Updated",
  "phoneNumber": "+0987654321"
}
```
**Response Data:**
```json
{
  "_id": "645a...",
  "fullName": "John Updated",
  "email": "john@example.com",
  "phoneNumber": "+0987654321",
  "updatedAt": "2024-05-11"
}
```

### 5. Update Address
**Route:** `POST /address` (Requires JWT)
**Body:**
```json
{
  "addressLine1": "123 Main St",
  "addressLine2": "Apt 4B",
  "city": "New York",
  "state": "NY",
  "postalCode": "10001",
  "country": "USA",
  "isDefault": true,
  "_id": "optional-existing-address-id"
}
```
**Response Data:**
```json
[
  {
    "addressLine1": "123 Main St",
    "city": "New York",
    "isDefault": true
  }
]
```

### 6. Upload Avatar
**Route:** `PATCH /avatar` (Requires JWT)
**Content-Type:** `multipart/form-data`
**Body:**
- `avatar`: [File Upload — JPEG, PNG, or WebP, max 5MB]

**Response Data:** Updated user object with new avatar URL.

### 7. Request/Link Coach
**Route:** `POST /request-coach` (Requires Customer JWT)
**Body:** `{"coachId": "645b..."}`
**Response Data:**
```json
{
  "_id": "645a...",
  "fullName": "John Doe",
  "coachId": "645b...",
  "role": "Customer"
}
```

---

## 💳 Payment Routes (`/api/v1/payments`)
There is no online payment yet: the client pays the coach directly and the coach activates the subscription.

### 1. Get My Payments
**Route:** `GET /my-payments` (Requires JWT)
**Query Params:** `page`, `limit`, `status`

### 2. Get One of My Payments
**Route:** `GET /my-payments/:id` (Requires JWT)

The coach's routes are under `/api/v1/coach`: `GET /payments`, `GET /payments/:id`, `POST /payments/:id/void`, `POST /clients/:id/activate` and `POST /clients/:id/end-subscription`.

---

## 📋 Coach Dashboard Routes (`/api/v1/coach`)
*All routes require Coach role.*

### 1. Get My Customers
**Route:** `GET /my-customers`
**Query Params:** `search`, `status`, `page`, `limit`
**Response Data:**
```json
[
  {
    "_id": "645a...",
    "fullName": "Marcus Chen",
    "email": "marcus@example.com",
    "status": "Active",
    "lastLogDate": "2024-05-10"
  },
  {
    "_id": "645b...",
    "fullName": "Sarah Jenkins",
    "email": "sarah@example.com",
    "status": "Pending",
    "lastLogDate": "N/A"
  }
]
```

### 2. Get Dashboard Summary
**Route:** `GET /dashboard-summary`
**Response Data:**
```json
{
  "totalCustomers": 25,
  "newCustomersLast7Days": 4,
  "inactiveCustomers": 2,
  "pendingLogs": 12,
  "totalRevenue": 1500,
  "activePlansCount": 18
}
```

### 3. Get Recent Activity
**Route:** `GET /recent-activity`
**Description:** Returns a unified feed of recent client actions (logs, check-ins, etc.).
**Response Data:** Array of recent activity objects.

### 4. Get Customer Details
**Route:** `GET /customer-details/:id` (Requires Ownership)
**Response Data:**
```json
{
  "_id": "645a...",
  "fullName": "Marcus Chen",
  "email": "marcus@example.com",
  "age": 29,
  "weight": 78,
  "height": 175,
  "medicalConditions": "None",
  "goals": "Fat Loss",
  "createdAt": "2024-01-15"
}
```

### 5. Get Customer Logs
**Route:** `GET /customer-logs/:id` (Requires Ownership)
**Query Params:** `type` (workout/nutrition), `page`, `limit`
**Response Data:**
```json
[
  {
    "_id": "745c...",
    "date": "2024-05-10",
    "type": "workout",
    "summary": "Lower Body Power - 8 exercises",
    "status": "completed"
  }
]
```

### 6. Get Customer Progress
**Route:** `GET /customer-progress/:id`
**Query Params:** `from` and `to` as `YYYY-MM-DD` in Cairo time, both included: send both or neither (then the last 30 days). At most three years.
**Response Data:** calculated from the records of these days only. A score is `null` when there was no plan to follow. `points` has one entry for each day, or for each week when the period is longer than 31 days.
```json
{
  "from": "2026-12-03", "to": "2027-01-01", "days": 30, "unit": "day",
  "adherence": { "workout": 89, "nutrition": 52, "overall": 71, "trained": 8, "sessions": 9, "followed": 15, "mealDays": 29, "weeks": [] },
  "workouts": { "total": 10, "volume": 41704 },
  "nutrition": { "days": 22, "calories": 2093, "protein": 130 },
  "weight": { "points": [{ "day": "2026-12-06", "weight": 79.9 }], "latest": 77.5, "change": -2.4 },
  "points": [{ "day": "2026-12-03", "workouts": 1, "volume": 3960, "calories": 1950 }]
}
```

### 7. Update Customer Profile
**Route:** `PATCH /customer-profile/:id` (Requires Ownership)
**Body:**
```json
{
  "age": 30,
  "weight": 80,
  "height": 175,
  "gender": "Male",
  "goals": "Fat Loss",
  "medicalConditions": "Knee injury"
}
```
**Response Data:** Updated User Object.

### 8. Send Feedback
**Route:** `POST /adherence-score`
**Body:** `{ "userId": "645a...", "feedback": "Great job!", "checkInId": "optional" }`
**Response Data:** The saved feedback with the calculated score of the last 7 days. Scores that are sent are ignored.

---

### Exercise Library (Coach)

- `GET /exercises`: the whole library, archived exercises included.
- `POST /exercises`: `name`, `muscleGroup` and `category` are required; `nameAr` and `mediaUrl` (an http or https link) are optional. 409 `EXERCISE_EXISTS` when the name is already used.
- `PATCH /exercises/:id`: the same fields, and `isArchived`.
- `POST /exercises/starter`: adds the common exercises that are missing.

### 9. Delete a Client Permanently
**Route:** `DELETE /clients/:id` (Requires Coach JWT)
**Body:** `{ "email": "client@example.com" }`, which must be the client's own email.
**Description:** Deletes the account and everything that belongs to it, payments included. It cannot be undone.

---

## 🏋️ Workout Routes (`/api/v1/workout`)

### Workout Logs

#### 1. Create Workout Log
**Route:** `POST /logs` (Requires JWT)
**Body:**
```json
{
  "date": "2024-05-05",
  "exercises": [
    {
      "exerciseName": "Bench Press",
      "sets": 3,
      "reps": 10,
      "weight": 80,
      "notes": "Feeling strong"
    }
  ],
  "overallNotes": "Good session"
}
```
**Response Data:**
```json
{
  "_id": "745c...",
  "userId": "645a...",
  "coachId": "645b...",
  "date": "2024-05-05",
  "exercises": [ ... ],
  "status": "pending",
  "createdAt": "2024-05-05T10:00:00Z"
}
```

#### 2. Get All Logs
**Route:** `GET /logs` (Requires JWT)
**Query Params:** `userId` (Optional, for Coaches), `page`, `limit`
**Response Data:** Array of WorkoutLog objects.

#### 3. Get Log by ID
**Route:** `GET /logs/:id` (Requires JWT)
**Response Data:** WorkoutLog Object.

#### 4. Update Log
**Route:** `PATCH /logs/:id` (Requires JWT)
**Body:**
```json
{
  "overallNotes": "Updated notes: Felt a bit tired but finished all sets.",
  "status": "reviewed"
}
```
**Response Data:** Updated WorkoutLog Object.

#### 5. Delete Log
**Route:** `DELETE /logs/:id` (Requires JWT)
**Response Data:** `{}`

---

### Workout Plans

A client has at most one `draft` and one `active` plan; older ones are `archived`. A published plan never changes: a change is a new version. Clients never receive drafts.

#### 6. Save the Draft
**Route:** `PUT /plans/draft` (Coach)
Creates the client's draft or replaces all its content. Allowed for waiting and expired clients too.
**Body:**
```json
{
  "customerId": "645a...",
  "title": "Strength Phase 1",
  "description": "Rest two minutes between sets",
  "exercises": [
    { "exerciseId": "645b...", "exerciseName": "Back Squat", "day": "Monday", "sets": 4, "reps": "8-10", "targetWeight": 100, "rpe": 8, "notes": "" }
  ]
}
```
**Response Data:** the draft.

#### 7. Publish
**Route:** `POST /plans/:id/publish` (Coach)
**Body:** `{ "weeks": 4 }` (1 to 52, default 4)
Makes the draft the active plan and archives the one before. The client must be active, and the plan needs at least one exercise. Repeating the request publishes once.
**Response Data:** the plan, with its `version`, `startDate` and `endDate`.

#### 8. Withdraw the Active Plan
**Route:** `POST /plans/:id/withdraw` (Coach)

#### 9. Delete a Draft
**Route:** `DELETE /plans/:id` (Coach). Published plans cannot be deleted (409).

#### 10. Read Plans
**Route:** `GET /plans` and `GET /plans/:id` (Requires JWT)
**Query Params:** `status` (draft, active, archived), `page`, `limit`, and for the coach `userId`
**Response Data:** the draft first, then the newest version, in `docs`.

---

## 🍎 Nutrition Routes (`/api/v1/nutrition`)

### Nutrition Logs

#### 1. Create Nutrition Log
**Route:** `POST /logs` (Requires JWT)
**Body:**
```json
{
  "date": "2024-05-05",
  "meals": [
    {
      "mealName": "Breakfast",
      "foods": ["Oats", "Banana"],
      "calories": 400,
      "protein": 15,
      "carbs": 60,
      "fat": 10
    }
  ],
  "totalDailyCalories": 2200
}
```
**Response Data:**
```json
{
  "_id": "845d...",
  "userId": "645a...",
  "date": "2024-05-05",
  "meals": [ ... ],
  "totalDailyCalories": 2200,
  "status": "pending"
}
```

#### 2. Get All Logs
**Route:** `GET /logs` (Requires JWT)
**Query Params:** `userId` (Optional), `page`, `limit`
**Response Data:** Array of NutritionLog objects.

#### 3. Get Log by ID
**Route:** `GET /logs/:id` (Requires JWT)
**Response Data:** NutritionLog Object.

#### 4. Update Log
**Route:** `PATCH /logs/:id` (Requires JWT)
**Body:**
```json
{
  "totalDailyCalories": 2400,
  "status": "reviewed"
}
```
**Response Data:** Updated NutritionLog Object.

#### 5. Delete Log
**Route:** `DELETE /logs/:id` (Requires JWT)
**Response Data:** `{}`

---

### Nutrition Plans

A client has at most one `draft` and one `active` plan; older ones are `archived`. A published plan never changes: a change is a new version. Clients never receive drafts.

#### 6. Save the Draft
**Route:** `PUT /plans/draft` (Coach)
Creates the client's draft or replaces all its content. Allowed for waiting and expired clients too.
**Body:**
```json
{
  "customerId": "645a...",
  "title": "Cutting Plan",
  "description": "",
  "targetCalories": 2000, "targetProtein": 160, "targetCarbs": 200, "targetFats": 60, "targetWater": 3,
  "meals": [
    { "mealName": "Breakfast", "time": "08:00", "foods": ["Eggs", "Oats"], "calories": 500, "protein": 30, "carbs": 45, "fat": 20 }
  ]
}
```
**Response Data:** the draft.

#### 7. Publish
**Route:** `POST /plans/:id/publish` (Coach)
**Body:** `{ "weeks": 4 }` (1 to 52, default 4)
Makes the draft the active plan and archives the one before. The client must be active, and the plan needs a calorie target. Water is in litres. Repeating the request publishes once.
**Response Data:** the plan, with its `version`, `startDate` and `endDate`.

#### 8. Withdraw the Active Plan
**Route:** `POST /plans/:id/withdraw` (Coach)

#### 9. Delete a Draft
**Route:** `DELETE /plans/:id` (Coach). Published plans cannot be deleted (409).

#### 10. Read Plans
**Route:** `GET /plans` and `GET /plans/:id` (Requires JWT)
**Query Params:** `status` (draft, active, archived), `page`, `limit`, and for the coach `userId`
**Response Data:** the draft first, then the newest version, in `docs`.

---

## 📈 Adherence Score Routes (`/api/v1/scores`)

Scores are calculated from the plans and logs. They cannot be typed in or changed.

### 1. Generate AI Feedback
**Route:** `POST /generate-feedback` (Requires Coach JWT)
**Body:**
```json
{
  "userId": "645a...",
  "weekStartDate": "2024-05-01"
}
```
**Response Data:** AI-generated feedback string or object.

### 2. Get Scores
**Route:** `GET /` (Requires JWT)
**Query Params:** `userId` (Optional)
**Response Data:** Array of AdherenceScore objects.

---

## 🔔 Notification Routes (`/api/v1/notifications`)
*All routes require JWT.*

### 1. Get Notifications
**Route:** `GET /`
**Query Params:** `page`, `limit`
**Response Data:**
```json
{
  "docs": [
    {
      "_id": "...",
      "type": "CHECKIN_SUBMITTED",
      "title": "Weekly Check-In Submitted",
      "message": "Marcus Chen submitted their weekly check-in.",
      "isRead": false,
      "createdAt": "2026-06-10T14:00:00Z"
    }
  ],
  "totalDocs": 5,
  "page": 1,
  "limit": 20,
  "totalPages": 1
}
```

### 2. Mark Notification as Read
**Route:** `PATCH /:id/read`
**Body:** *(empty)*
**Response Data:** Updated notification object with `isRead: true`.

### 3. Mark All Notifications as Read
**Route:** `PATCH /read-all`
**Body:** *(empty)*
**Response Data:** Result of bulk update operation.

---

## 📸 Progress Photo Routes (`/api/v1/progress`)
*All routes require JWT. Customers can only upload/view their own; coaches see their clients'.*

### 1. Upload Progress Photo
**Route:** `POST /` (Requires an active client)
**Body:** `multipart/form-data` with the files `front`, `side` and `back`. JPEG, PNG or WebP, at most 5 MB each.
**Response Data:** `_id`, `userId`, `date`, and `frontImage`, `sideImage`, `backImage`: links that work for one hour.

### 2. Get Progress Photos
**Route:** `GET /`
**Query Params:** `userId` (Optional, for Coach), `page`, `limit`, and `from` with `to` (`YYYY-MM-DD`). `/workout/logs`, `/nutrition/logs` and `/checkin` accept the same days.
**Response Data:** Paginated list of progress photo objects.

### 3. Get Progress Photo by ID
**Route:** `GET /:id`
**Response Data:** Progress photo object.

### 4. Delete Progress Photo
**Route:** `DELETE /:id`
**Response Data:** `{}`

---

## ✅ Check-In Routes (`/api/v1/checkin`)
*All routes require JWT. Customers submit their own; coaches see their clients'.*

### 1. Submit Check-In
**Route:** `POST /` (Requires Customer JWT)
**Body:**
```json
{
  "weight": 82.5,
  "energyLevel": 8,
  "mood": "Good",
  "notes": "Feeling great this week, sleep was good.",
  "progressPhotoId": "photo_id..."
}
```
**Response Data:**
```json
{
  "_id": "...",
  "userId": "645a...",
  "coachId": "645b...",
  "weight": 82.5,
  "energyLevel": 8,
  "mood": "Good",
  "notes": "Feeling great this week, sleep was good.",
  "progressPhotoId": "photo_id...",
  "createdAt": "2026-06-10T14:00:00Z"
}
```

### 2. Get Check-Ins
**Route:** `GET /`
**Query Params:** `userId` (Optional, for Coach), `page`, `limit`
**Response Data:** Paginated list of check-in objects.

### 3. Get Check-In by ID
**Route:** `GET /:id`
**Response Data:** Check-in object.

### 4. Update Check-In
**Route:** `PATCH /:id`
**Body:** Any subset of check-in fields to update.
**Response Data:** Updated check-in object.

### 5. Delete Check-In
**Route:** `DELETE /:id`
**Response Data:** `{}`

### 6. Get AI Analysis for Check-In
**Route:** `GET /:id/analysis`
**Description:** Returns the AI-generated analysis associated with this check-in.
**Response Data:** AI analysis object.
