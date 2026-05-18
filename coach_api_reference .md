# Coach Dashboard API Data Reference


## 📋 Coach Dashboard Routes (`/api/v1/coach`)
*All routes require Coach role.*
```json
"username":"faith44"
"password": "password123"
```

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

### 2. Get Customer Details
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

### 3. Get Customer Logs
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

### 4. Submit Adherence Score
**Route:** `POST /adherence-score` (Requires Ownership)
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
**Response Data:** Created AdherenceScore object.

### 5. Get Dashboard Summary
**Route:** `GET /dashboard-summary`
**Response Data:**
```json
{
  "totalCustomers": 25,
  "newCustomersLast7Days": 4,
  "inactiveCustomers": 2,
  "pendingLogs": 12,
  "totalRevenue": 1500,
  "revenueChangePercentage": 15.5,
  "activePlansCount": 18,
  "averageAdherence": 82.45,
  "unreadNotificationsCount": 4
}
```

### 6. Link Customer
**Route:** `POST /link-customer`
**Body:** `{"email": "customer@example.com"}`
**Response Data:** Linked customer object.

### 7. Get Customer Progress (Analytics)
**Route:** `GET /customer-progress/:id` (Requires Ownership)
**Query Params:** `period` (daily/weekly/monthly)
**Response Data:**
```json
[
  { "label": "2024-W18", "avgCalories": 2200, "avgWeight": 85 }
]
```

### 8. Update Customer Profile
**Route:** `PATCH /customer-profile/:id` (Requires Ownership)
**Body:**
```json
{
  "age": 30,
  "goals": "Fat Loss",
  "medicalConditions": "Knee injury"
}
```
**Response Data:** Updated User Object.

### 9. Unlink Customer
**Route:** `DELETE /unlink-customer/:id` (Requires Ownership)
**Response Data:** `{}`

### 10. Get Recent Activity
**Route:** `GET /recent-activity`
**Response Data:**
```json
[
  {
    "userName": "Marcus Chen",
    "type": "payment",
    "content": "Received payment of $99.",
    "timestamp": "2024-05-13T15:30:00Z",
    "status": "completed"
  },
  {
    "userName": "Jordan Hayes",
    "type": "workout",
    "content": "Completed workout session with 6 exercises.",
    "timestamp": "2024-05-13T14:45:00Z",
    "status": "pending"
  }
]
```

---

## 🏋️ Workout Routes (`/api/v1/workout`)

### 1. Create Workout Log
**Route:** `POST /logs` (Requires Customer JWT)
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

### 2. Get All Logs
**Route:** `GET /logs` (Requires JWT)
**Query Params:** `userId` (Optional, for Coaches)
**Response Data:** Array of WorkoutLog objects.

### 3. Get Log by ID
**Route:** `GET /logs/:id` (Requires JWT)
**Response Data:** (WorkoutLog Object)

### 4. Update Log
**Route:** `PATCH /logs/:id` (Requires JWT)
**Body:** Partial WorkoutLog fields.

### 5. Delete Log
**Route:** `DELETE /logs/:id` (Requires JWT)

---

## 🍎 Nutrition Routes (`/api/v1/nutrition`)

### 1. Create Nutrition Log
**Route:** `POST /logs` (Requires Customer JWT)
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

### 2. Get All Logs
**Route:** `GET /logs` (Requires JWT)
**Query Params:** `userId` (Optional)
**Response Data:** Array of NutritionLog objects.

### 3. Get Log by ID
**Route:** `GET /logs/:id` (Requires JWT)
**Response Data:** (NutritionLog Object)

### 4. Update Log
**Route:** `PATCH /logs/:id` (Requires JWT)
**Body:** Partial NutritionLog fields.

### 5. Delete Log
**Route:** `DELETE /logs/:id` (Requires JWT)

---

## 🧠 Knowledge Base Routes (`/api/v1/knowledge`)

### 1. Add Knowledge Item
**Route:** `POST /` (Requires Coach/Admin JWT)
**Content-Type:** `multipart/form-data`
**Body:**
- `title`: "Optimal Protein Intake"
- `category`: "Nutrition"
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
**Response Data:** (KnowledgeBase Object)

### 4. Update Knowledge Item
**Route:** `PATCH /:id` (Requires Coach/Admin JWT)
**Body:**
```json
{
  "title": "New Title",
  "category": "Training"
}
```
**Response Data:** (Updated KnowledgeBase Object)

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

### 2. Get Scores
**Route:** `GET /` (Requires JWT)
**Query Params:** `userId` (Optional)
**Response Data:** Array of AdherenceScore objects.

### 3. Update Score
**Route:** `PATCH /:id` (Requires Coach/Admin JWT)
**Body:** Partial AdherenceScore fields.
