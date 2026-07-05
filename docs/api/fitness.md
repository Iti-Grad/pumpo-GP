# Fitness & Planning API

Covers general planning, exercise schedules, nutrition targets, logged client metrics, and the coach's resource library.

---

## 1. Planning API (`/api/v1/plans`)

Binds workout and nutrition plans together into an overarching client schedule.

### 1.1 Create Plan
* **Endpoint**: `/`
* **HTTP Method**: `POST`
* **Description**: Assigns a new plan to a customer.
* **Authentication**: Required (`verifyJWT` + Role: `Coach` or `Admin`).
* **Request Body**:
  ```json
  {
      "customerId": "603d2e2f1f1f1a1a1a1a1a1a",
      "workoutPlanId": "603d2e2f1f1f1a1a1a1a8888",
      "nutritionPlanId": "603d2e2f1f1f1a1a1a1a9999",
      "title": "Summer Bulking Plan",
      "goal": "Gain 4kg muscle",
      "plannedSessions": 16,
      "startDate": "2026-07-06T00:00:00.000Z",
      "endDate": "2026-08-06T00:00:00.000Z"
  }
  ```
* **Validation**:
  * `customerId`: Required User ObjectId.
  * `workoutPlanId`: Required WorkoutPlan ObjectId.
  * `nutritionPlanId`: Required NutritionPlan ObjectId.
  * `title`: Required string.
  * `goal`: Required string.
  * `plannedSessions`: Required integer (min 1).
  * `startDate` & `endDate`: Required ISO dates.
* **Response**: `201 Created`
* **Business Rules**:
  * Deactivates any existing active plan for that customer by setting `isActive: false`, enforcing the single active plan partial index constraint.

### 1.2 Get My Plans List
* **Endpoint**: `/`
* **HTTP Method**: `GET`
* **Description**: Lists plans. If called by a Customer, returns their own plans. If called by a Coach, returns plans they generated.
* **Authentication**: Required (`verifyJWT`).

---

## 2. Workout API (`/api/v1/workout`)

Manages client training templates and workout execution logs.

### 2.1 Create Workout Plan (Template)
* **Endpoint**: `/plans`
* **HTTP Method**: `POST`
* **Description**: Saves a structured workout routine template.
* **Authentication**: Required (`verifyJWT` + Role: `Coach` or `Admin`).
* **Request Body**:
  ```json
  {
      "customerId": "603d2e2f1f1f1a1a1a1a1a1a",
      "title": "Hypertrophy Upper A",
      "description": "Focus on progressive overload.",
      "startDate": "2026-07-06T00:00:00.000Z",
      "endDate": "2026-08-06T00:00:00.000Z",
      "exercises": [
          {
              "exerciseName": "Bench Press",
              "day": "Monday",
              "sets": 4,
              "reps": "8-10",
              "targetWeight": 80,
              "notes": "Keep chest high."
          }
      ]
  }
  ```
* **Response**: `201 Created`

### 2.2 Create Workout Log (Execution)
* **Endpoint**: `/logs`
* **HTTP Method**: `POST`
* **Description**: Logs an executed training session completed by the client.
* **Authentication**: Required (`verifyJWT`).
* **Request Body**:
  ```json
  {
      "date": "2026-07-06T18:00:00.000Z",
      "status": "completed",
      "overallNotes": "Felt strong today.",
      "exercises": [
          {
              "exerciseName": "Bench Press",
              "sets": 4,
              "reps": 8,
              "weight": 80,
              "notes": "Hit all reps."
          }
      ]
  }
  ```
* **Response**: `201 Created`
* **Business Rules**:
  * Triggers notification alerts to the client's coach.

---

## 3. Nutrition API (`/api/v1/nutrition`)

Manages client macro targets and daily intake logs.

### 3.1 Create Nutrition Plan
* **Endpoint**: `/plans`
* **HTTP Method**: `POST`
* **Description**: Sets macronutrient goals and suggested daily meals.
* **Authentication**: Required (`verifyJWT` + Role: `Coach` or `Admin`).
* **Request Body**:
  ```json
  {
      "customerId": "603d2e2f1f1f1a1a1a1a1a1a",
      "title": "High Protein Lean Bulk",
      "targetCalories": 2800,
      "targetProtein": 180,
      "targetCarbs": 350,
      "targetFats": 80,
      "targetWater": 3000,
      "startDate": "2026-07-06T00:00:00.000Z",
      "endDate": "2026-08-06T00:00:00.000Z",
      "meals": [
          {
              "mealName": "Breakfast",
              "time": "08:00",
              "foods": ["Oats", "Whey", "Banana"],
              "calories": 600,
              "protein": 45,
              "carbs": 80,
              "fat": 10
          }
      ]
  }
  ```
* **Response**: `201 Created`

### 3.2 Create Nutrition Log
* **Endpoint**: `/logs`
* **HTTP Method**: `POST`
* **Description**: Logs daily caloric and macronutrient intake.
* **Authentication**: Required (`verifyJWT`).
* **Request Body**:
  ```json
  {
      "date": "2026-07-06T00:00:00.000Z",
      "totalDailyCalories": 2750,
      "meals": [
          {
              "mealName": "Breakfast",
              "calories": 600,
              "protein": 45,
              "carbs": 80,
              "fat": 10
          }
      ]
  }
  ```
* **Response**: `201 Created`

---

## 4. Knowledge Base API (`/api/v1/knowledge`)

Allows coaches to upload research articles, plans, and references for client access.

### 4.1 Add Knowledge Base Item
* **Endpoint**: `/`
* **HTTP Method**: `POST`
* **Description**: Uploads a research document to Supabase and indexes it in MongoDB.
* **Authentication**: Required (`verifyJWT` + Role: `Coach` or `Admin`).
* **Request Body**: `Multipart/FormData` containing:
  * `pdf`: File attachment (mimetype `application/pdf`, max 10MB).
  * `title`: String.
  * `category`: String (e.g. `Research`, `Guide`).
  * `description`: String.
* **Response**: `201 Created`
  ```json
  {
      "success": true,
      "message": "Knowledge item uploaded successfully.",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1abbbb",
          "title": "Optimal Protein Intake Research",
          "fileUrl": "https://vmapedsalnpwgpbccwaz.supabase.co/storage/v1/object/public/pdf-library/171500-protein.pdf",
          "category": "Research",
          "uploadedBy": "603d2e2f1f1f1a1a1a1a1b1b"
      }
  }
  ```
* **Business Rules**:
  * Uploads binary stream to Supabase public storage bucket `pdf-library` before indexing the returned URL.
  * Removes from both Supabase and MongoDB on item deletion.
