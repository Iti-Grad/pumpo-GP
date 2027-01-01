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
  "role": "Customer" // Optional: "Customer", "Coach", "Admin"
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

### 1. Get All Coaches (Public)
**Route:** `GET /coaches`
**Query Params:** `page`, `limit`, `search`
**Auth:** None required
**Response Data:** Array of coach profile objects.

### 2. Get Coach by ID (Public)
**Route:** `GET /coaches/:id`
**Auth:** None required
**Response Data:** Single coach profile object.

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

### 1. Create Checkout Session
**Route:** `POST /create-checkout-session` (Requires JWT)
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

### 2. Payment Success Redirect
**Route:** `GET /success` (Also available at `/payment/success`)
**Query Params:** `session_id={CHECKOUT_SESSION_ID}`

**Note:** Must be logged in to redirect to success page.

**Description:** Handle Stripe success redirect. Verifies the session and returns a premium HTML success page.
**Response:** HTML Page (Aesthetic UI)

### 3. Verify Checkout Session
**Route:** `GET /verify-session/:id`
**Description:** Verify a Stripe session status by ID and update the database record.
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
  "metadata": { ... }
}
```

### 4. Stripe Webhook
**Route:** `POST /webhook`
**Body:** Raw Stripe Event JSON
**Response Data:** Processing result
**Required in new terminal:** install webhook and run in terminal

```bash
stripe login
stripe listen --forward-to http://localhost:8000/api/v1/payments/webhook
```

### 5. Create Payment (Manual)
**Route:** `POST /create` (Requires JWT)
**Body:**
```json
{
  "userId": "645a...",
  "coachId": "645b...",
  "amount": 50.00,
  "paymentMethod": "stripe",
  "status": "paid",
  "transactionId": "pi_..."
}
```
**Response Data:** Created Payment Object.

### 6. Get All Payments
**Route:** `GET /all` (Requires JWT + Admin)
**Response Data:** Array of Payment objects.

### 7. Get Payment by ID
**Route:** `GET /:id` (Requires JWT)
**Response Data:** Payment Object.

---

## 🛡 Admin Dashboard Routes (`/api/v1/admin`)
*All routes require Admin role.*

### 1. Get Admin Summary
**Route:** `GET /summary`
**Description:** Get global statistics (total users, revenue, etc.) and recent activity.
**Response Data:**
```json
{
  "stats": {
    "totalUsers": 150,
    "totalCoaches": 12,
    "totalCustomers": 138,
    "totalRevenue": 4500.50
  },
  "recentActivity": {
    "payments": [ ... ],
    "users": [ ... ]
  }
}
```

### 2. Get Revenue Stats
**Route:** `GET /revenue-stats`
**Query Params:** `period` (`daily` | `weekly` | `monthly`)
**Response Data:** Array of revenue data points grouped by the selected period.

### 3. Get User Growth Stats
**Route:** `GET /user-growth`
**Query Params:** `period` (`daily` | `weekly` | `monthly`)
**Response Data:** Array of registration count data points grouped by the selected period.

### 4. Get All Users
**Route:** `GET /users`
**Query Params:** `page`, `limit`, `role`, `search`
**Response Data:** Paginated list of user objects.

### 5. Get User by ID
**Route:** `GET /users/:id`
**Response Data:** Full user object with details.

### 6. Update User Status
**Route:** `PATCH /users/:id/status`
**Body:**
```json
{
  "isDeleted": false,
  "isRestricted": true,
  "restrictionReason": "Violation of terms"
}
```
**Response Data:** Updated User Object.

### 7. Get All Coaches
**Route:** `GET /coaches`
**Query Params:** `page`, `limit`, `search`
**Response Data:** Paginated list of coach objects with client count and revenue stats.

### 8. Get Coach by ID
**Route:** `GET /coaches/:id`
**Response Data:** Full coach profile with stats.

### 9. Update Coach Status
**Route:** `PATCH /coaches/:id/status`
**Body:**
```json
{
  "isDeleted": false,
  "isRestricted": true,
  "restrictionReason": "Violation of terms"
}
```
**Response Data:** Updated Coach Object.

### 10. Get All Payments
**Route:** `GET /payments`
**Query Params:** `page`, `limit`, `status`
**Response Data:** Paginated list of all system payments.

### 11. Get All Posts (Admin)
**Route:** `GET /posts`
**Query Params:** `page`, `limit`, `userSearch`, `visibility`, `search`
**Response Data:** Paginated list of all community posts.

### 12. Get Post by ID (Admin)
**Route:** `GET /posts/:id`
**Response Data:** Full post object.

### 13. Delete Post (Admin)
**Route:** `DELETE /posts/:id`
**Response Data:** `{}`

### 14. Get Post Comments (Admin)
**Route:** `GET /posts/:id/comments`
**Query Params:** `page`, `limit`
**Response Data:** Paginated list of comments for the post.

### 15. Delete Comment (Admin)
**Route:** `DELETE /comments/:id`
**Response Data:** `{}`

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

### 4. Link Customer
**Route:** `POST /link-customer`
**Body:** `{"email": "customer@example.com"}`
**Response Data:** Linked customer object.

### 5. Get Customer Details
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

### 6. Get Customer Logs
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

### 7. Get Customer Progress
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

### 8. Update Customer Profile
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

### 9. Unlink Customer
**Route:** `DELETE /unlink-customer/:id` (Requires Ownership)
**Response Data:** `{}`

### 10. Send Feedback
**Route:** `POST /adherence-score`
**Body:** `{ "userId": "645a...", "feedback": "Great job!", "checkInId": "optional" }`
**Response Data:** The saved feedback with the calculated score of the last 7 days. Scores that are sent are ignored.

---

### Exercise Library (Coach)

- `GET /exercises`: the whole library, archived exercises included.
- `POST /exercises`: `name`, `muscleGroup` and `category` are required; `nameAr` and `mediaUrl` (an http or https link) are optional. 409 `EXERCISE_EXISTS` when the name is already used.
- `PATCH /exercises/:id`: the same fields, and `isArchived`.
- `POST /exercises/starter`: adds the common exercises that are missing.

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

## 🧠 Knowledge Base Routes (`/api/v1/knowledge`)

### 1. Add Knowledge Item
**Route:** `POST /` (Requires Coach/Admin JWT)
**Content-Type:** `multipart/form-data`
**Body:**
- `title`: "Optimal Protein Intake"
- `category`: "Nutrition" | "Training" | "General"
- `pdf`: [File Upload (PDF)]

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

### 2. Get Knowledge Items
**Route:** `GET /` (Requires JWT)
**Query Params:** `category` (Optional)
**Response Data:** Array of KnowledgeBase objects.

### 3. Get Knowledge Item by ID
**Route:** `GET /:id` (Requires JWT)
**Response Data:** KnowledgeBase Object.

### 4. Update Knowledge Item
**Route:** `PATCH /:id` (Requires Coach/Admin JWT)
**Body:**
```json
{
  "title": "New Title",
  "category": "Training"
}
```
**Response Data:** Updated KnowledgeBase Object.

### 5. Delete Knowledge Item
**Route:** `DELETE /:id` (Requires Coach/Admin JWT)
**Response Data:** `{}`

---

## 📈 Adherence Score Routes (`/api/v1/scores`)

### 1. Record Adherence Score
**Route:** `POST /` (Requires Coach/Admin JWT)
**Body:**
```json
{
  "userId": "645a...",
  "checkInId": "abc123...",
  "weekStartDate": "2024-05-01",
  "workoutAdherence": 90,
  "nutritionAdherence": 85,
  "feedback": "Excellent consistency!"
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
  "feedback": "Excellent consistency!"
}
```

### 2. Generate AI Feedback
**Route:** `POST /generate-feedback` (Requires Coach/Admin JWT)
**Body:**
```json
{
  "userId": "645a...",
  "weekStartDate": "2024-05-01"
}
```
**Response Data:** AI-generated feedback string or object.

### 3. Get Scores
**Route:** `GET /` (Requires JWT)
**Query Params:** `userId` (Optional)
**Response Data:** Array of AdherenceScore objects.

### 4. Update Score
**Route:** `PATCH /:id` (Requires Coach/Admin JWT)
**Body:**
```json
{
  "workoutAdherence": 95,
  "feedback": "Revised feedback: Improved consistency in the second half of the week."
}
```
**Response Data:** Updated AdherenceScore Object.

---

## 🌐 Community / Social Feed Routes (`/api/v1/community`)
*All routes require JWT. Post/comment edit and delete require ownership (or Admin).*

### 1. Get Feed (Paginated)
**Route:** `GET /posts` (Requires JWT)
**Query Params:** `page`, `limit`
**Response Data:**
```json
{
  "docs": [
    {
      "_id": "665a...",
      "content": "Just hit a new PR on deadlifts!",
      "imageUrl": "https://supabase.co/.../posts/photo.jpg",
      "likesCount": 12,
      "commentsCount": 4,
      "isLiked": false,
      "createdAt": "2026-06-10T14:00:00Z",
      "createdAtReadable": "10 Jun 2026, 02:00 PM",
      "author": {
        "_id": "645a...",
        "fullName": "John Doe",
        "avatar": "https://...",
        "isPro": false
      }
    }
  ],
  "totalDocs": 80,
  "page": 1,
  "limit": 10,
  "totalPages": 8
}
```

### 2. Create Post
**Route:** `POST /posts` (Requires JWT)
**Content-Type:** `multipart/form-data`
**Body:**
- `content`: "Just hit a new PR!" *(required)*
- `visibility`: `"public"` or `"private"` *(optional, default: `"public"`)*
- `image`: [File Upload — image only, max 5MB] *(optional)*

**Note:** Private posts are visible only to the author's connections in the feed.

**Response Data:** Enriched Post object — same shape as feed item above, includes `visibility` field.

### 3. Get Post by ID
**Route:** `GET /posts/:id` (Requires JWT)
**Note:** Returns 403 if the post is private and the requesting user is not connected to the author.
**Response Data:** Enriched Post object.

### 4. Update Post
**Route:** `PATCH /posts/:id` (Requires JWT + ownership)
**Body:**
```json
{
  "content": "Updated post text",
  "visibility": "private"
}
```
**Response Data:** Updated Post object.

### 5. Delete Post
**Route:** `DELETE /posts/:id` (Requires JWT + ownership)
**Description:** Deletes the post, all its comments, and the associated image from Supabase.
**Response Data:** `{}`

### 6. Toggle Like
**Route:** `POST /posts/:id/like` (Requires JWT)
**Description:** Adds a like if the user hasn't liked the post yet; removes it if they have.
**Body:** *(empty)*
**Response Data:**
```json
{
  "likesCount": 13,
  "isLiked": true
}
```

### 7. Get Comments (Paginated)
**Route:** `GET /posts/:id/comments` (Requires JWT)
**Query Params:** `page`, `limit`
**Response Data:**
```json
{
  "docs": [
    {
      "_id": "775b...",
      "postId": "665a...",
      "content": "Keep it up!",
      "createdAt": "2026-06-10T14:05:00Z",
      "createdAtReadable": "10 Jun 2026, 02:05 PM",
      "author": {
        "_id": "645b...",
        "fullName": "Jane Smith",
        "avatar": "https://..."
      }
    }
  ],
  "totalDocs": 4,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

### 8. Add Comment
**Route:** `POST /posts/:id/comments` (Requires JWT)
**Body:**
```json
{
  "content": "Great work!"
}
```
**Response Data:** Enriched Comment object — same shape as comment in list above.

### 9. Delete Comment
**Route:** `DELETE /comments/:id` (Requires JWT + ownership)
**Response Data:** `{}`

---

## 🤝 Connections Routes (`/api/v1/connections`)
*All routes require JWT. LinkedIn-style mutual connections — both users are "connected" once a request is accepted.*

### 1. Send Connection Request
**Route:** `POST /:userId` (Requires JWT)
**Body:** *(empty)*
**Response Data:**
```json
{
  "_id": "...",
  "requesterId": "645a...",
  "receiverId": "645b...",
  "status": "pending",
  "createdAtReadable": "10 Jun 2026, 02:00 PM"
}
```
**Errors:** `400` if requesting self · `409` if request already exists or already connected

### 2. Accept Connection Request
**Route:** `PATCH /:userId/accept` (Requires JWT — called by the receiver)
**Body:** *(empty)*
**Response Data:** Updated Connection object with `status: "accepted"`.

### 3. Reject Connection Request
**Route:** `DELETE /:userId/reject` (Requires JWT — called by the receiver)
**Body:** *(empty)*
**Response Data:** `{}`

### 4. Cancel Sent Request
**Route:** `DELETE /:userId/cancel` (Requires JWT — called by the sender)
**Body:** *(empty)*
**Response Data:** `{}`

### 5. Remove Connection
**Route:** `DELETE /:userId` (Requires JWT — either party)
**Body:** *(empty)*
**Response Data:** `{}`

### 6. Get My Connections
**Route:** `GET /` (Requires JWT)
**Query Params:** `page`, `limit`
**Response Data:**
```json
{
  "docs": [
    {
      "_id": "...",
      "status": "accepted",
      "createdAtReadable": "10 Jun 2026",
      "user": {
        "_id": "645b...",
        "fullName": "Jane Smith",
        "avatar": "https://..."
      }
    }
  ],
  "totalDocs": 12,
  "page": 1,
  "limit": 20,
  "totalPages": 1
}
```

### 7. Get Pending Requests (Incoming)
**Route:** `GET /pending` (Requires JWT)
**Description:** Returns connection requests sent to the authenticated user that are still pending.
**Response Data:**
```json
[
  {
    "_id": "...",
    "status": "pending",
    "createdAtReadable": "10 Jun 2026",
    "requester": {
      "_id": "645a...",
      "fullName": "John Doe",
      "avatar": "https://..."
    }
  }
]
```

### 8. Get Sent Requests (Outgoing)
**Route:** `GET /sent` (Requires JWT)
**Description:** Returns connection requests the authenticated user has sent that are still pending.
**Response Data:**
```json
[
  {
    "_id": "...",
    "status": "pending",
    "createdAtReadable": "10 Jun 2026",
    "receiver": {
      "_id": "645b...",
      "fullName": "Jane Smith",
      "avatar": "https://..."
    }
  }
]
```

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

### 4. Admin: Delete All Notifications for User
**Route:** `DELETE /admin/users/:userId` (Requires Admin JWT)
**Response Data:** Deletion result.

### 5. Admin: Delete Specific Notification for User
**Route:** `DELETE /admin/users/:userId/:notificationId` (Requires Admin JWT)
**Response Data:** Deletion result.

---

## 📸 Progress Photo Routes (`/api/v1/progress`)
*All routes require JWT. Customers can only upload/view their own; coaches see their clients'; admins see all.*

### 1. Upload Progress Photo
**Route:** `POST /` (Requires an active client)
**Body:** `multipart/form-data` with the files `front`, `side` and `back`. JPEG, PNG or WebP, at most 5 MB each.
**Response Data:** `_id`, `userId`, `date`, and `frontImage`, `sideImage`, `backImage`: links that work for one hour.

### 2. Get Progress Photos
**Route:** `GET /`
**Query Params:** `userId` (Optional, for Coach/Admin), `page`, `limit`, and `from` with `to` (`YYYY-MM-DD`). `/workout/logs`, `/nutrition/logs` and `/checkin` accept the same days.
**Response Data:** Paginated list of progress photo objects.

### 3. Get Progress Photo by ID
**Route:** `GET /:id`
**Response Data:** Progress photo object.

### 4. Delete Progress Photo
**Route:** `DELETE /:id`
**Response Data:** `{}`

---

## ✅ Check-In Routes (`/api/v1/checkin`)
*All routes require JWT. Customers submit their own; coaches see their clients'; admins see all.*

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
**Query Params:** `userId` (Optional, for Coach/Admin), `page`, `limit`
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
