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
  "phoneNumber": "+1234567890",
  "role": "Customer"
}
```
> `role` is optional. Accepted values: `"Customer"`, `"Coach"`, `"Admin"`. Defaults to `"Customer"`.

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

---

### 2. Verify Email
**Route:** `GET /verify-email/:token`
**Response Data:** `{}`

---

### 3. Login User
**Route:** `POST /login`
**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
> Either `email` or `username` can be used.

**Response Data:**
```json
{
  "user": {
    "_id": "645a...",
    "email": "john@example.com",
    "username": "johndoe",
    "role": "Customer",
    "fullName": "John Doe"
  },
  "accessToken": "ey...",
  "refreshToken": "ey..."
}
```

---

### 4. Logout
**Route:** `POST /logout` *(Requires JWT)*
**Body:** `{}`
**Response Data:** `{}`

---

### 5. Refresh Token
**Route:** `POST /refresh-token`
**Body:**
```json
{
  "refreshToken": "ey..."
}
```
> Also accepted via cookie.

**Response Data:**
```json
{
  "accessToken": "ey...",
  "refreshToken": "ey..."
}
```

---

### 6. Google OAuth
**Route:** `GET /google`
Redirects to Google login page.

**Route:** `GET /google/callback`
Handles Google callback. On success, redirects to `/auth-success?token=<accessToken>`.

---

## 👤 User Routes (`/api/v1/users`)
*All routes require JWT.*

### 1. Get Profile
**Route:** `GET /profile`
**Response Data:**
```json
{
  "_id": "645a...",
  "email": "john@example.com",
  "username": "johndoe",
  "role": "Customer",
  "isEmailVerified": true,
  "fullName": "John Doe",
  "phoneNumber": "+1234567890",
  "avatar": "https://...",
  "coachId": "645b...",
  "age": 28,
  "weight": 85,
  "height": 180,
  "gender": "Male",
  "medicalConditions": "None",
  "goals": "Muscle Gain",
  "addresses": []
}
```

---

### 2. Update Profile
**Route:** `PATCH /update-profile`
**Body:**
```json
{
  "fullName": "John Updated",
  "phoneNumber": "+0987654321"
}
```
**Response Data:** Updated profile object (same shape as Get Profile).

---

### 3. Update Address
**Route:** `POST /address`
**Body:**
```json
{
  "addressLine1": "123 Main St",
  "addressLine2": "Apt 4B",
  "city": "New York",
  "state": "NY",
  "postalCode": "10001",
  "country": "USA",
  "isDefault": true
}
```
> To update an existing address, include its `_id` in the body. To add a new one, omit `_id`.

**Response Data:** Array of address objects.
```json
[
  {
    "_id": "...",
    "addressLine1": "123 Main St",
    "city": "New York",
    "state": "NY",
    "postalCode": "10001",
    "country": "USA",
    "isDefault": true
  }
]
```

---

### 4. Request / Link Coach
**Route:** `POST /request-coach` *(Customer only)*
**Body:**
```json
{
  "coachId": "645b..."
}
```
**Response Data:** Updated profile object with `coachId` set.

---

## 💳 Payment Routes (`/api/v1/payments`)

### 1. Create Checkout Session
**Route:** `POST /create-checkout-session` *(Requires JWT)*
**Body:**
```json
{
  "coachId": "645b...",
  "amount": 50.00
}
```
**Response Data:**
```json
{
  "id": "cs_test...",
  "url": "https://checkout.stripe.com/pay/..."
}
```

---

### 2. Payment Success Redirect
**Route:** `GET /success`
**Query Params:** `session_id={CHECKOUT_SESSION_ID}`
> Requires the user to be logged in. Verifies the Stripe session and returns an HTML success page.

**Response:** HTML page.

---

### 3. Verify Checkout Session
**Route:** `GET /verify-session/:id`
Verifies a Stripe session by ID and updates the payment record.

**Response Data:**
```json
{
  "paymentId": "645a...",
  "transactionId": "pi_...",
  "status": "paid",
  "customer_email": "customer@example.com",
  "amount_total": 50.00,
  "currency": "usd",
  "createdAt": "11 May 2026, 12:22 PM",
  "updatedAt": "11 May 2026, 12:22 PM",
  "metadata": {}
}
```

---

### 4. Stripe Webhook
**Route:** `POST /webhook`
**Body:** Raw Stripe event JSON.

To forward events locally:
```bash
stripe login
stripe listen --forward-to http://localhost:8000/api/v1/payments/webhook
```

---

### 5. Create Payment (Manual)
**Route:** `POST /create`
**Response Data:** Created Payment object.

---

### 6. Get All Payments
**Route:** `GET /all`
**Response Data:** Array of Payment objects.

---

### 7. Get Payment by ID
**Route:** `GET /:id`
**Response Data:** Payment object.

---

## 🛡 Admin Routes (`/api/v1/admin`)
*All routes require a valid JWT and the `Admin` role.*

### 1. Get Summary
**Route:** `GET /summary`

**Response Data:**
```json
{
  "stats": {
    "totalUsers": 120,
    "totalCoaches": 15,
    "totalCustomers": 105,
    "totalRevenue": 45000
  },
  "recentActivity": {
    "payments": [
      {
        "_id": "664a...",
        "amount": 300,
        "status": "completed",
        "userId": { "_id": "645a...", "fullName": "John Doe", "email": "john@example.com" },
        "createdAt": "2024-05-10T12:00:00.000Z"
      }
    ],
    "users": [
      {
        "_id": "645a...",
        "fullName": "Jane Smith",
        "email": "jane@example.com",
        "role": "Customer",
        "createdAt": "2024-05-09T10:30:00.000Z"
      }
    ]
  }
}
```

---

### 2. Get Revenue Stats
**Route:** `GET /revenue-stats`

**Query Params:**
| Param | Type | Required | Values |
|---|---|---|---|
| `period` | string | No | `daily`, `weekly`, `monthly` (default: `monthly`) |

**Response Data:**
```json
[
  { "period": "2024-05", "revenue": 12500, "transactions": 42 },
  { "period": "2024-04", "revenue": 9800, "transactions": 35 }
]
```

---

### 3. Get User Growth Stats
**Route:** `GET /user-growth`

**Query Params:**
| Param | Type | Required | Values |
|---|---|---|---|
| `period` | string | No | `daily`, `weekly`, `monthly` (default: `monthly`) |

**Response Data:**
```json
[
  { "period": "2024-05", "customers": 18, "coaches": 3, "total": 21 },
  { "period": "2024-04", "customers": 14, "coaches": 2, "total": 16 }
]
```

---

### 4. Get All Users
**Route:** `GET /users`

**Query Params:**
| Param | Type | Required | Description |
|---|---|---|---|
| `page` | number | No | Page number (default: `1`) |
| `limit` | number | No | Items per page (default: `10`) |
| `role` | string | No | Filter by role: `Customer`, `Coach`, `Admin` |
| `search` | string | No | Search by `fullName`, `email`, or `username` |

**Response Data:**
```json
{
  "docs": [
    {
      "_id": "645a...",
      "fullName": "John Doe",
      "email": "john@example.com",
      "username": "johndoe",
      "role": "Customer",
      "isDeleted": false,
      "isRestricted": false,
      "coachId": { "_id": "645b...", "fullName": "Coach Name", "email": "coach@example.com" },
      "createdAt": "2024-05-01T08:00:00.000Z"
    }
  ],
  "totalDocs": 105,
  "page": 1,
  "limit": 10,
  "totalPages": 11
}
```

---

### 5. Get User by ID
**Route:** `GET /users/:id`

**Response Data:**
```json
{
  "_id": "645a...",
  "fullName": "John Doe",
  "email": "john@example.com",
  "username": "johndoe",
  "role": "Customer",
  "phoneNumber": "+1234567890",
  "avatar": "https://...",
  "age": 28,
  "weight": 85,
  "height": 180,
  "gender": "Male",
  "goals": "Muscle Gain",
  "medicalConditions": "None",
  "addresses": [],
  "isDeleted": false,
  "isRestricted": false,
  "restrictionReason": "",
  "coachId": { "_id": "645b...", "fullName": "Coach Name", "email": "coach@example.com", "username": "coachuser" },
  "createdAt": "2024-05-01T08:00:00.000Z"
}
```

---

### 6. Delete User
**Route:** `DELETE /users/:id`

Permanently deletes the user and their profile. This action is irreversible. Use `PATCH /users/:id/status` with `isDeleted: true` for a recoverable soft-delete instead.

**Response Data:** `{}`

---

### 7. Update User Status
**Route:** `PATCH /users/:id/status`

At least one field is required.

**Body:**
```json
{
  "isDeleted": false,
  "isRestricted": true,
  "restrictionReason": "Violation of community guidelines"
}
```

**Validation:**
| Field | Type | Required | Notes |
|---|---|---|---|
| `isDeleted` | boolean | At least one required | Soft-deletes the user |
| `isRestricted` | boolean | At least one required | Restricts user access |
| `restrictionReason` | string | At least one required | Max 300 characters, can be empty string |

**Response Data:**
```json
{
  "_id": "645a...",
  "email": "john@example.com",
  "isDeleted": false,
  "isRestricted": true,
  "restrictionReason": "Violation of community guidelines"
}
```

---

### 8. Get All Coaches
**Route:** `GET /coaches`

**Query Params:**
| Param | Type | Required | Description |
|---|---|---|---|
| `page` | number | No | Page number (default: `1`) |
| `limit` | number | No | Items per page (default: `10`) |
| `search` | string | No | Search by `fullName`, `email`, or `username` |

**Response Data:**
```json
{
  "docs": [
    {
      "_id": "645b...",
      "fullName": "Coach Name",
      "email": "coach@example.com",
      "username": "coachuser",
      "role": "Coach",
      "phoneNumber": "+1234567890",
      "avatar": "https://...",
      "isDeleted": false,
      "isRestricted": false,
      "clientCount": 12,
      "totalRevenue": 5400,
      "createdAt": "2024-04-15T09:00:00.000Z"
    }
  ],
  "totalDocs": 15,
  "page": 1,
  "limit": 10,
  "totalPages": 2
}
```

---

### 9. Get Coach by ID
**Route:** `GET /coaches/:id`

**Response Data:**
```json
{
  "_id": "645b...",
  "fullName": "Coach Name",
  "email": "coach@example.com",
  "username": "coachuser",
  "role": "Coach",
  "phoneNumber": "+1234567890",
  "avatar": "https://...",
  "isDeleted": false,
  "isRestricted": false,
  "clientCount": 12,
  "totalRevenue": 5400,
  "averageAdherence": 78.5,
  "createdAt": "2024-04-15T09:00:00.000Z"
}
```

---

### 10. Update Coach Status
**Route:** `PATCH /coaches/:id/status`

At least one field is required.

**Body:**
```json
{
  "isDeleted": false,
  "isRestricted": true,
  "restrictionReason": "Pending review"
}
```

**Validation:**
| Field | Type | Required | Notes |
|---|---|---|---|
| `isDeleted` | boolean | At least one required | Soft-deletes the coach |
| `isRestricted` | boolean | At least one required | Restricts coach access |
| `restrictionReason` | string | At least one required | Max 300 characters, can be empty string |

**Response Data:**
```json
{
  "_id": "645b...",
  "email": "coach@example.com",
  "isDeleted": false,
  "isRestricted": true,
  "restrictionReason": "Pending review"
}
```

---

### 11. Get All Payments
**Route:** `GET /payments`

**Query Params:**
| Param | Type | Required | Description |
|---|---|---|---|
| `page` | number | No | Page number (default: `1`) |
| `limit` | number | No | Items per page (default: `10`) |
| `status` | string | No | Filter by status: `completed`, `pending`, `failed` |

**Response Data:**
```json
{
  "payments": [
    {
      "_id": "664a...",
      "amount": 300,
      "status": "completed",
      "userId": { "_id": "645a...", "fullName": "John Doe", "email": "john@example.com" },
      "coachId": { "_id": "645b...", "fullName": "Coach Name", "email": "coach@example.com" },
      "createdAt": "2024-05-10T12:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 87,
    "page": 1,
    "limit": 10,
    "pages": 9
  }
}
```

---

### Error Responses

| Status | Meaning |
|---|---|
| `401` | Missing or invalid JWT |
| `403` | Authenticated but not an Admin |
| `404` | Resource not found |
| `400` | Validation failed (e.g. missing required field) |

---

## 📋 Coach Routes (`/api/v1/coach`)
*All routes require Coach role.*

### 1. Get Dashboard Summary
**Route:** `GET /dashboard-summary`
**Response Data:**
```json
{
  "totalCustomers": 25,
  "newCustomersLast7Days": 4,
  "inactiveCustomers": 2,
  "pendingLogs": 12,
  "totalRevenue": 1500.00,
  "revenueChangePercentage": 12.5,
  "activePlansCount": 18,
  "averageAdherence": 87.5,
  "unreadNotificationsCount": 3
}
```

---

### 2. Get My Customers
**Route:** `GET /my-customers`
**Query Params:** `search`, `status` (`active` | `restricted`), `page`, `limit`
**Response Data:** Paginated list of customer User objects.

---

### 3. Get Recent Activity
**Route:** `GET /recent-activity`
**Response Data:**
```json
[
  {
    "userName": "Marcus Chen",
    "type": "workout",
    "content": "Completed workout session with 6 exercises.",
    "timestamp": "2026-06-10T10:00:00Z",
    "status": "pending"
  },
  {
    "userName": "Sarah Jenkins",
    "type": "nutrition",
    "content": "Logged daily macros: 2200 kcal.",
    "timestamp": "2026-06-10T09:30:00Z",
    "status": "reviewed"
  },
  {
    "userName": "Marcus Chen",
    "type": "payment",
    "content": "Received payment of $50.",
    "timestamp": "2026-06-09T15:00:00Z",
    "status": "completed"
  }
]
```

---

### 4. Link Customer
**Route:** `POST /link-customer`
**Body:** `{ "email": "customer@example.com" }`
**Response Data:** Linked customer User object.

---

### 5. Get Customer Details
**Route:** `GET /customer-details/:id` *(Requires ownership)*
**Response Data:**
```json
{
  "_id": "645a...",
  "email": "marcus@example.com",
  "username": "marcus",
  "fullName": "Marcus Chen",
  "age": 29,
  "weight": 78,
  "height": 175,
  "gender": "Male",
  "medicalConditions": "None",
  "goals": "Fat Loss",
  "createdAt": "2024-01-15"
}
```

---

### 6. Get Customer Logs
**Route:** `GET /customer-logs/:id` *(Requires ownership)*
**Query Params:** `type` (`workout` | `nutrition`), `page`, `limit`
**Response Data:**
```json
{
  "workouts": { "docs": [ ... ], "totalDocs": 10, "page": 1 },
  "nutrition": { "docs": [ ... ], "totalDocs": 8, "page": 1 }
}
```
> Omit `type` to get both. Pass `type=workout` or `type=nutrition` to filter.

---

### 7. Get Customer Progress
**Route:** `GET /customer-progress/:id` *(Requires ownership)*
**Query Params:** `period` — `daily` | `weekly` | `monthly` (default: `weekly`)
**Response Data:**
```json
[
  { "label": "2026-W22", "avgCalories": 2200, "avgWeight": 85 },
  { "label": "2026-W23", "avgCalories": 2350, "avgWeight": 84 }
]
```

---

### 8. Update Customer Profile
**Route:** `PATCH /customer-profile/:id` *(Requires ownership)*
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
**Response Data:** Updated profile object.

---

### 9. Submit Adherence Score
**Route:** `POST /adherence-score` *(Requires ownership)*
**Body:**
```json
{
  "userId": "645a...",
  "weekStartDate": "2024-05-01",
  "workoutAdherence": 90,
  "nutritionAdherence": 85,
  "aiFeedback": "Great job!"
}
```
**Response Data:** Created or updated AdherenceScore object.

---

### 10. Unlink Customer
**Route:** `DELETE /unlink-customer/:id` *(Requires ownership)*
**Response Data:** `{}`

---

## 🏋️ Workout Routes (`/api/v1/workout`)
*All routes require JWT.*

### 1. Create Workout Log
**Route:** `POST /logs` *(Customer only)*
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

---

### 2. Get All Logs
**Route:** `GET /logs`
**Query Params:** `userId` (optional, coaches only)
**Response Data:** Array of WorkoutLog objects.

---

### 3. Get Log by ID
**Route:** `GET /logs/:id`
**Response Data:** WorkoutLog object.

---

### 4. Update Log
**Route:** `PATCH /logs/:id` *(Coach only)*
**Body:**
```json
{
  "overallNotes": "Felt a bit tired but finished all sets.",
  "status": "reviewed"
}
```
**Response Data:** Updated WorkoutLog object.

---

### 5. Delete Log
**Route:** `DELETE /logs/:id`
**Response Data:** `{}`

---

## 🍎 Nutrition Routes (`/api/v1/nutrition`)
*All routes require JWT.*

### 1. Create Nutrition Log
**Route:** `POST /logs` *(Customer only)*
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

---

### 2. Get All Logs
**Route:** `GET /logs`
**Query Params:** `userId` (optional)
**Response Data:** Array of NutritionLog objects.

---

### 3. Get Log by ID
**Route:** `GET /logs/:id`
**Response Data:** NutritionLog object.

---

### 4. Update Log
**Route:** `PATCH /logs/:id`
**Body:**
```json
{
  "totalDailyCalories": 2400,
  "status": "reviewed"
}
```
**Response Data:** Updated NutritionLog object.

---

### 5. Delete Log
**Route:** `DELETE /logs/:id`
**Response Data:** `{}`

---

## 🧠 Knowledge Base Routes (`/api/v1/knowledge`)
*All routes require JWT. Write operations require Coach or Admin role.*

### 1. Add Knowledge Item
**Route:** `POST /`
**Content-Type:** `multipart/form-data`
**Body:**
- `title`: "Optimal Protein Intake"
- `category`: "Nutrition"
- `pdf`: PDF file upload

**Response Data:**
```json
{
  "_id": "945e...",
  "title": "Optimal Protein Intake",
  "category": "Nutrition",
  "fileUrl": "https://supabase.co/storage/v1/object/public/pdfs/protein.pdf",
  "createdAt": "2024-05-11"
}
```

---

### 2. Get Knowledge Items
**Route:** `GET /`
**Query Params:** `category` (optional)
**Response Data:** Array of KnowledgeBase objects.

---

### 3. Get Knowledge Item by ID
**Route:** `GET /:id`
**Response Data:** KnowledgeBase object.

---

### 4. Update Knowledge Item
**Route:** `PATCH /:id`
**Body:**
```json
{
  "title": "New Title",
  "category": "Training"
}
```
**Response Data:** Updated KnowledgeBase object.

---

### 5. Delete Knowledge Item
**Route:** `DELETE /:id`
**Response Data:** `{}`

---

## 📈 Adherence Score Routes (`/api/v1/scores`)
*Requires Coach or Admin role for write operations.*

### 1. Record Adherence Score
**Route:** `POST /`
**Body:**
```json
{
  "userId": "645a...",
  "weekStartDate": "2024-05-01",
  "workoutAdherence": 90,
  "nutritionAdherence": 85,
  "aiFeedback": "Excellent consistency!"
}
```
**Response Data:**
```json
{
  "_id": "545f...",
  "userId": "645a...",
  "weekStartDate": "2024-05-01",
  "workoutAdherence": 90,
  "nutritionAdherence": 85,
  "aiFeedback": "Excellent consistency!"
}
```

---

### 2. Get Scores
**Route:** `GET /`
**Query Params:** `userId` (optional)
**Response Data:** Array of AdherenceScore objects.

---

### 3. Update Score
**Route:** `PATCH /:id`
**Body:**
```json
{
  "workoutAdherence": 95,
  "aiFeedback": "Improved consistency in the second half of the week."
}
```
**Response Data:** Updated AdherenceScore object.
