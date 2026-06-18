# API QA Audit & Apidog Testing Reference

This document serves as the complete backend API testing reference for Pumpo GP, mapping every route, controller method, Joi validation schema, authentication gate, and ownership check implemented in the codebase.

---

## API Endpoints Reference

### Endpoint

POST /api/v1/auth/register

Authentication:
None (Public)

Role:
Public

Headers:
Content-Type: application/json

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "fullName": "string",
  "email": "string",
  "username": "string",
  "password": "string",
  "phone": "string",
  "role": "string"
}
```

Required Fields:
* fullName
* email
* username
* password

Optional Fields:
* phone
* role (Default: "Customer")

Validation:
* fullName: min 3, max 50 chars
* email: valid email format
* username: min 3, max 30 chars
* password: min 8 chars
* role: must be one of ["Customer", "Coach", "Admin"]

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "_id": "6a3252b3...",
    "username": "johndoe",
    "email": "client@test.com",
    "fullName": "John Doe",
    "role": "Customer",
    "isEmailVerified": false,
    "createdAt": "2026-06-17T13:01:18.000Z"
  },
  "message": "User registered successfully. Please verify your email."
}
```

---

### Endpoint

GET /api/v1/auth/verify-email/:token

Authentication:
None (Public)

Role:
Public

Headers:
None

URL Params:
* token (Verification Token Hash)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "message": "Email verified successfully"
}
```

---

### Endpoint

POST /api/v1/auth/login

Authentication:
None (Public)

Role:
Public

Headers:
Content-Type: application/json

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "email": "string",
  "username": "string",
  "phone": "string",
  "password": "string"
}
```

Required Fields:
* password
* At least one of: email, username, or phone

Optional Fields:
* email
* username
* phone

Validation:
* email: valid email format
* password: required string

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "user": {
      "_id": "6a3252b3...",
      "username": "johndoe",
      "email": "client@test.com",
      "role": "Customer",
      "profile": { ... }
    },
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  },
  "message": "User logged in successfully"
}
```

---

### Endpoint

POST /api/v1/auth/logout

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "message": "User logged out"
}
```

---

### Endpoint

POST /api/v1/auth/refresh-token

Authentication:
Refresh Token (via cookie or request body)

Role:
Customer, Coach, Admin

Headers:
Cookie: refreshToken=<token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "refreshToken": "string"
}
```

Required Fields:
None (Uses req.cookies.refreshToken as fallback)

Optional Fields:
* refreshToken

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  },
  "message": "Access token refreshed"
}
```

---

### Endpoint

GET /api/v1/users/profile

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None (Returns req.user directly)

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "_id": "6a3252b3...",
    "username": "johndoe",
    "email": "client@test.com",
    "role": "Customer",
    "profile": { ... }
  },
  "message": "User profile fetched successfully"
}
```

---

### Endpoint

PATCH /api/v1/users/update-profile

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "fullName": "string",
  "phone": "string",
  "fitnessGoal": "string"
}
```

Required Fields:
None

Optional Fields:
* fullName
* phone
* fitnessGoal

Validation:
* fullName: min 3, max 50 chars

Ownership Middleware:
None (Modifies logged-in user profile only)

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "user": { ... }
  },
  "message": "Profile updated successfully"
}
```

---

### Endpoint

POST /api/v1/users/address

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "addressLine1": "string",
  "addressLine2": "string",
  "city": "string",
  "state": "string",
  "postalCode": "string",
  "country": "string",
  "isDefault": "boolean",
  "_id": "string"
}
```

Required Fields:
* addressLine1
* city
* state
* postalCode
* country

Optional Fields:
* addressLine2
* isDefault
* _id (used for address updates)

Validation:
* Joi structure verification

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": [
    {
      "addressLine1": "123 Main St",
      "city": "Cairo",
      "state": "Cairo",
      "postalCode": "11511",
      "country": "Egypt",
      "isDefault": true,
      "_id": "6a3252b3..."
    }
  ],
  "message": "Address updated successfully"
}
```

---

### Endpoint

POST /api/v1/users/request-coach

Authentication:
Bearer Token Required

Role:
Customer

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "coachId": "string"
}
```

Required Fields:
* coachId (Hex 24-character ObjectId)

Optional Fields:
None

Validation:
* coachId format validation

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "user": { ... }
  },
  "message": "Successfully linked to coach"
}
```

---

### Endpoint

GET /api/v1/coach/my-customers

Authentication:
Bearer Token Required

Role:
Coach

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* search (string, optional)
* status (string: "active" | "restricted", optional)
* page (number, optional)
* limit (number, optional)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "docs": [ ... ],
    "totalDocs": 4,
    "limit": 10,
    "page": 1,
    "totalPages": 1
  },
  "message": "Customers fetched successfully"
}
```

---

### Endpoint

GET /api/v1/coach/dashboard-summary

Authentication:
Bearer Token Required

Role:
Coach

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "totalCustomers": 4,
    "newCustomersLast7Days": 1,
    "inactiveCustomers": 0,
    "pendingLogs": 2,
    "totalRevenue": 150.00,
    "revenueChangePercentage": 15,
    "activePlansCount": 3,
    "averageAdherence": 85,
    "unreadNotificationsCount": 1
  },
  "message": "Dashboard summary fetched successfully"
}
```

---

### Endpoint

GET /api/v1/coach/recent-activity

Authentication:
Bearer Token Required

Role:
Coach

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": [
    {
      "userName": "John Doe",
      "type": "workout",
      "content": "Completed workout session with 4 exercises.",
      "timestamp": "2026-06-17T11:38:45.000Z",
      "status": "completed"
    }
  ],
  "message": "Recent activity fetched successfully"
}
```

---

### Endpoint

POST /api/v1/coach/link-customer

Authentication:
Bearer Token Required

Role:
Coach

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "email": "string"
}
```

Required Fields:
* email

Optional Fields:
None

Validation:
* email: valid format, required

Ownership Middleware:
None (Validates assignment in service layer)

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "user": { ... }
  },
  "message": "Customer linked successfully"
}
```

---

### Endpoint

GET /api/v1/coach/customer-details/:id

Authentication:
Bearer Token Required

Role:
Coach

Headers:
Authorization: Bearer <token>

URL Params:
* id (Customer User ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("User")` -> Checks that the Customer User profile has `coachId` matching the logged-in coach.

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "_id": "6a3252b...",
    "username": "clientname",
    "profile": { ... }
  },
  "message": "Customer details fetched successfully"
}
```

---

### Endpoint

GET /api/v1/coach/customer-logs/:id

Authentication:
Bearer Token Required

Role:
Coach

Headers:
Authorization: Bearer <token>

URL Params:
* id (Customer User ID)

Query Params:
* type (string: "workout" | "nutrition", optional)
* page (number, optional)
* limit (number, optional)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("User")` -> Verifies relationship via Profile

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "workouts": { ... },
    "nutrition": { ... }
  },
  "message": "Customer logs fetched successfully"
}
```

---

### Endpoint

GET /api/v1/coach/customer-progress/:id

Authentication:
Bearer Token Required

Role:
Coach

Headers:
Authorization: Bearer <token>

URL Params:
* id (Customer User ID)

Query Params:
* period (string: "daily" | "weekly" | "monthly", optional)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("User")` -> Verifies relationship

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": [
    {
      "label": "2026-W24",
      "avgCalories": 2200,
      "avgWeight": 82
    }
  ],
  "message": "Customer progress analytics fetched successfully"
}
```

---

### Endpoint

PATCH /api/v1/coach/customer-profile/:id

Authentication:
Bearer Token Required

Role:
Coach

Headers:
Authorization: Bearer <token>

URL Params:
* id (Customer User ID)

Query Params:
None

Request Body:
```json
{
  "age": "number",
  "weight": "number",
  "height": "number",
  "gender": "string",
  "medicalConditions": "string",
  "fitnessGoal": "string"
}
```

Required Fields:
None

Optional Fields:
* age
* weight
* height
* gender
* medicalConditions
* fitnessGoal

Validation:
* age: 0 to 120
* weight: 0 to 500
* height: 0 to 300
* gender: one of ["Male", "Female", "Other"]

Ownership Middleware:
`checkOwnership("User")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "user": { ... }
  },
  "message": "Customer profile updated successfully"
}
```

---

### Endpoint

DELETE /api/v1/coach/unlink-customer/:id

Authentication:
Bearer Token Required

Role:
Coach

Headers:
Authorization: Bearer <token>

URL Params:
* id (Customer User ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("User")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "message": "Customer unlinked successfully"
}
```

---

### Endpoint

POST /api/v1/coach/adherence-score

Authentication:
Bearer Token Required

Role:
Coach

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "userId": "string",
  "checkInId": "string",
  "weekStartDate": "string",
  "workoutAdherence": "number",
  "nutritionAdherence": "number",
  "feedback": "string"
}
```

Required Fields:
* userId
* weekStartDate

Optional Fields:
* checkInId
* workoutAdherence (Default: 0)
* nutritionAdherence (Default: 0)
* feedback

Validation:
* userId: ObjectId
* checkInId: ObjectId
* weekStartDate: ISO Date
* workoutAdherence: 0 to 100
* nutritionAdherence: 0 to 100

Ownership Middleware:
`checkOwnership("User")` (skipped due to lack of ID in path/query)

Expected Response:
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "_id": "6a3252b...",
    "userId": "6a3252b...",
    "weekStartDate": "2026-06-15T00:00:00.000Z",
    "adherenceScore": 85,
    "feedback": "Great work!"
  },
  "message": "Adherence score submitted successfully"
}
```

---

### Endpoint

POST /api/v1/workout/logs

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "date": "string",
  "exercises": [
    {
      "exerciseName": "string",
      "sets": "number",
      "reps": "string",
      "targetWeight": "number",
      "notes": "string"
    }
  ],
  "overallNotes": "string",
  "userId": "string"
}
```

Required Fields:
* date
* exercises

Optional Fields:
* overallNotes
* userId (Coach/Admin only: logs workout on behalf of Customer)

Validation:
* Joi structure verification

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "_id": "6a3252c...",
    "userId": "6a3252b...",
    "date": "2026-06-17T00:00:00.000Z",
    "exercises": [ ... ]
  },
  "message": "Workout log created successfully"
}
```

---

### Endpoint

GET /api/v1/workout/logs

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* userId (Customer User ID, Coach/Admin only, optional)
* page (number, optional)
* limit (number, optional)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None (Enforces scope constraints natively in controller)

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "docs": [ ... ],
    "totalDocs": 5,
    "limit": 10,
    "page": 1,
    "totalPages": 1
  },
  "message": "Workout logs retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/workout/logs/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (WorkoutLog ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("WorkoutLog")` -> Verifies client ownership or coach link.

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "_id": "6a3252c...",
    "userId": "6a3252b..."
  },
  "message": "Success"
}
```

---

### Endpoint

PATCH /api/v1/workout/logs/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (WorkoutLog ID)

Query Params:
None

Request Body:
```json
{
  "overallNotes": "string",
  "exercises": "array"
}
```

Required Fields:
None

Optional Fields:
* overallNotes
* exercises

Validation:
None

Ownership Middleware:
`checkOwnership("WorkoutLog")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "_id": "6a3252c...",
    "overallNotes": "Updated notes"
  },
  "message": "Updated"
}
```

---

### Endpoint

DELETE /api/v1/workout/logs/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (WorkoutLog ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("WorkoutLog")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "message": "Deleted"
}
```

---

### Endpoint

PATCH /api/v1/workout/logs

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* id (WorkoutLog ID, required in query if url param not used)

Request Body:
```json
{
  "overallNotes": "string"
}
```

Required Fields:
None

Optional Fields:
* overallNotes

Validation:
None

Ownership Middleware:
`checkOwnership("WorkoutLog")` (Vulnerable: skips verification if query id is missing)

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Updated"
}
```

---

### Endpoint

DELETE /api/v1/workout/logs

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* id (WorkoutLog ID, required)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("WorkoutLog")` (Vulnerable: skips verification if query id is missing)

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "message": "Deleted"
}
```

---

### Endpoint

POST /api/v1/workout/plans

Authentication:
Bearer Token Required

Role:
Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "customerId": "string",
  "title": "string",
  "description": "string",
  "exercises": [
    {
      "exerciseName": "string",
      "sets": "number",
      "reps": "string",
      "targetWeight": "number",
      "notes": "string"
    }
  ],
  "startDate": "string",
  "endDate": "string",
  "status": "string"
}
```

Required Fields:
* customerId
* title
* exercises
* startDate
* endDate

Optional Fields:
* description
* status (Default: "active")

Validation:
* customerId: valid ObjectId
* title: 3 to 100 chars
* exercises sets: min 1
* startDate, endDate: valid dates

Ownership Middleware:
None (Enforced assignment check in controller layer)

Expected Response:
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "_id": "6a3252d...",
    "customerId": "6a3252b...",
    "title": "Hypertrophy Week 1",
    "exercises": [ ... ],
    "startDate": "2026-06-17T00:00:00.000Z",
    "endDate": "2026-06-24T00:00:00.000Z"
  },
  "message": "Workout plan created successfully"
}
```

---

### Endpoint

GET /api/v1/workout/plans

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* userId (Customer User ID, Coach/Admin only)
* page (number)
* limit (number)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "docs": [ ... ]
  },
  "message": "Workout plans retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/workout/plans/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (WorkoutPlan ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("WorkoutPlan")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Success"
}
```

---

### Endpoint

PATCH /api/v1/workout/plans/:id

Authentication:
Bearer Token Required

Role:
Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (WorkoutPlan ID)

Query Params:
None

Request Body:
```json
{
  "title": "string"
}
```

Required Fields:
None

Optional Fields:
* title

Validation:
None

Ownership Middleware:
`checkOwnership("WorkoutPlan")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Workout plan updated successfully"
}
```

---

### Endpoint

DELETE /api/v1/workout/plans/:id

Authentication:
Bearer Token Required

Role:
Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (WorkoutPlan ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("WorkoutPlan")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "message": "Workout plan deleted successfully"
}
```

---

### Endpoint

POST /api/v1/nutrition/logs

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "date": "string",
  "totalDailyCalories": "number",
  "totalDailyProtein": "number",
  "totalDailyCarbs": "number",
  "totalDailyFat": "number",
  "totalDailyWater": "number",
  "meals": [
    {
      "mealName": "string",
      "foods": [ "string" ],
      "calories": "number",
      "protein": "number",
      "carbs": "number",
      "fat": "number"
    }
  ],
  "userId": "string"
}
```

Required Fields:
* date

Optional Fields:
* totalDailyCalories
* totalDailyProtein
* totalDailyCarbs
* totalDailyFat
* totalDailyWater
* meals
* userId (Coach/Admin only)

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "_id": "6a3252f...",
    "userId": "6a3252b...",
    "date": "2026-06-17T00:00:00.000Z",
    "totalDailyCalories": 2000
  },
  "message": "Nutrition log created successfully"
}
```

---

### Endpoint

GET /api/v1/nutrition/logs

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* userId (Customer User ID, Coach/Admin only)
* page (number)
* limit (number)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "docs": [ ... ]
  },
  "message": "Nutrition logs retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/nutrition/logs/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (NutritionLog ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("NutritionLog")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Nutrition log retrieved successfully"
}
```

---

### Endpoint

PATCH /api/v1/nutrition/logs/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (NutritionLog ID)

Query Params:
None

Request Body:
```json
{
  "totalDailyCalories": "number"
}
```

Required Fields:
None

Optional Fields:
* totalDailyCalories

Validation:
None

Ownership Middleware:
`checkOwnership("NutritionLog")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Nutrition log updated successfully"
}
```

---

### Endpoint

DELETE /api/v1/nutrition/logs/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (NutritionLog ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("NutritionLog")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "message": "Nutrition log deleted successfully"
}
```

---

### Endpoint

POST /api/v1/nutrition/plans

Authentication:
Bearer Token Required

Role:
Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "customerId": "string",
  "title": "string",
  "description": "string",
  "targetCalories": "number",
  "targetProtein": "number",
  "targetCarbs": "number",
  "targetFats": "number",
  "targetWater": "number",
  "meals": [
    {
      "mealName": "string",
      "foods": [ "string" ],
      "calories": "number",
      "protein": "number",
      "carbs": "number",
      "fat": "number"
    }
  ],
  "startDate": "string",
  "endDate": "string",
  "status": "string"
}
```

Required Fields:
* customerId
* title
* targetCalories
* meals
* startDate
* endDate

Optional Fields:
* description
* targetProtein
* targetCarbs
* targetFats
* targetWater
* status

Validation:
* customerId: ObjectId
* title: 3 to 100 chars
* targetCalories, targetProtein, targetCarbs, targetFats, targetWater: min 0
* startDate, endDate: dates

Ownership Middleware:
None (Enforced assignment check in controller layer)

Expected Response:
```json
{
  "success": true,
  "statusCode": 201,
  "data": { ... },
  "message": "Nutrition plan created successfully"
}
```

---

### Endpoint

GET /api/v1/nutrition/plans

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* userId (Customer User ID, Coach/Admin only)
* page (number)
* limit (number)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "docs": [ ... ]
  },
  "message": "Nutrition plans retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/nutrition/plans/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (NutritionPlan ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("NutritionPlan")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Success"
}
```

---

### Endpoint

PATCH /api/v1/nutrition/plans/:id

Authentication:
Bearer Token Required

Role:
Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (NutritionPlan ID)

Query Params:
None

Request Body:
```json
{
  "title": "string"
}
```

Required Fields:
None

Optional Fields:
* title

Validation:
None

Ownership Middleware:
`checkOwnership("NutritionPlan")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Nutrition plan updated successfully"
}
```

---

### Endpoint

DELETE /api/v1/nutrition/plans/:id

Authentication:
Bearer Token Required

Role:
Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (NutritionPlan ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("NutritionPlan")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "message": "Nutrition plan deleted successfully"
}
```

---

### Endpoint

POST /api/v1/checkin

Authentication:
Bearer Token Required

Role:
Customer

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "weight": "number",
  "energyLevel": "number",
  "mood": "string",
  "notes": "string",
  "progressPhotoId": "string"
}
```

Required Fields:
* weight
* energyLevel

Optional Fields:
* mood
* notes
* progressPhotoId

Validation:
* weight: min 0, required
* energyLevel: 1 to 10, required
* progressPhotoId: ObjectId format, optional

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "_id": "6a3253a...",
    "userId": "6a3252b...",
    "weight": 85,
    "energyLevel": 8,
    "mood": "Energetic",
    "notes": "Good progress",
    "weekStartDate": "2026-06-15T00:00:00.000Z"
  },
  "message": "Check-in submitted successfully"
}
```

---

### Endpoint

GET /api/v1/checkin

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* userId (Customer User ID, Coach/Admin only)
* page (number)
* limit (number)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "docs": [ ... ]
  },
  "message": "Check-ins retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/checkin/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (CheckIn ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("CheckIn")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Check-in details retrieved successfully"
}
```

---

### Endpoint

PATCH /api/v1/checkin/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (CheckIn ID)

Query Params:
None

Request Body:
```json
{
  "notes": "string"
}
```

Required Fields:
None

Optional Fields:
* notes

Validation:
None

Ownership Middleware:
`checkOwnership("CheckIn")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Check-in updated successfully"
}
```

---

### Endpoint

DELETE /api/v1/checkin/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (CheckIn ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("CheckIn")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "message": "Check-in deleted successfully"
}
```

---

### Endpoint

GET /api/v1/checkin/:id/analysis

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (CheckIn ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("CheckIn")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "checkInId": "6a3253a...",
    "workoutAdherence": 85,
    "nutritionAdherence": 90,
    "adherenceScore": 88,
    "summary": "AI progress summary details.",
    "recommendations": [ ... ]
  },
  "message": "AI Analysis retrieved successfully"
}
```

---

### Endpoint

POST /api/v1/progress

Authentication:
Bearer Token Required

Role:
Customer

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "frontImage": "string",
  "sideImage": "string",
  "backImage": "string"
}
```

Required Fields:
* frontImage
* sideImage
* backImage

Optional Fields:
None

Validation:
* frontImage, sideImage, backImage: required URI formatted strings

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "_id": "6a3254b...",
    "userId": "6a3252b...",
    "frontImage": "https://...",
    "sideImage": "https://...",
    "backImage": "https://..."
  },
  "message": "Progress photo uploaded successfully"
}
```

---

### Endpoint

GET /api/v1/progress

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* userId (Customer User ID, Coach/Admin only)
* page (number)
* limit (number)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "docs": [ ... ]
  },
  "message": "Progress photos retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/progress/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (ProgressPhoto ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("ProgressPhoto")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Progress photo retrieved successfully"
}
```

---

### Endpoint

DELETE /api/v1/progress/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (ProgressPhoto ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
`checkOwnership("ProgressPhoto")`

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "message": "Progress photo deleted successfully"
}
```

---

### Endpoint

POST /api/v1/knowledge

Authentication:
Bearer Token Required

Role:
Coach, Admin

Headers:
Authorization: Bearer <token>
Content-Type: multipart/form-data

URL Params:
None

Query Params:
None

Request Body:
* title (string, form-field)
* category (string, form-field)
* pdf (file binary, form-field)

Required Fields:
* title
* category
* pdf

Optional Fields:
None

Validation:
* title: min 5, max 100
* category: one of ["Nutrition", "Training", "General"]
* pdf: mimetype application/pdf, file size < 10MB

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "_id": "6a3255b...",
    "coachId": "6a3252b...",
    "title": "Keto Basics",
    "fileUrl": "https://supabase...",
    "category": "Nutrition"
  },
  "message": "Knowledge item added successfully"
}
```

---

### Endpoint

GET /api/v1/knowledge

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* category (string: "Nutrition" | "Training" | "General", optional)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None (Scopes results natively to Coach/Customer relations)

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": [ ... ],
  "message": "Knowledge items retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/knowledge/:id

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (Knowledge ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None (Applies manual inline authorization checks in knowledge.controller)

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Knowledge item retrieved successfully"
}
```

---

### Endpoint

PATCH /api/v1/knowledge/:id

Authentication:
Bearer Token Required

Role:
Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (Knowledge ID)

Query Params:
None

Request Body:
```json
{
  "title": "string",
  "category": "string"
}
```

Required Fields:
None

Optional Fields:
* title
* category

Validation:
None

Ownership Middleware:
None (Verifies inline inside knowledge.service.updateKnowledge)

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Knowledge item updated successfully"
}
```

---

### Endpoint

DELETE /api/v1/knowledge/:id

Authentication:
Bearer Token Required

Role:
Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (Knowledge ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None (Verifies inline inside service layer)

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "message": "Knowledge item deleted successfully"
}
```

---

### Endpoint

POST /api/v1/scores

Authentication:
Bearer Token Required

Role:
Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "userId": "string",
  "checkInId": "string",
  "weekStartDate": "string",
  "workoutAdherence": "number",
  "nutritionAdherence": "number",
  "feedback": "string"
}
```

Required Fields:
* userId
* weekStartDate

Optional Fields:
* checkInId
* workoutAdherence
* nutritionAdherence
* feedback

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 201,
  "data": { ... },
  "message": "Adherence score recorded successfully"
}
```

---

### Endpoint

POST /api/v1/scores/generate-feedback

Authentication:
Bearer Token Required

Role:
Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "userId": "string",
  "weekStartDate": "string"
}
```

Required Fields:
* userId
* weekStartDate

Optional Fields:
None

Validation:
* userId, weekStartDate required

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "feedback": "Based on week workouts, client completed 4 out of 4 sessions..."
  },
  "message": "AI feedback generated successfully"
}
```

---

### Endpoint

GET /api/v1/scores

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* userId (Customer User ID, Coach only)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": [ ... ],
  "message": "Adherence scores retrieved successfully"
}
```

---

### Endpoint

PATCH /api/v1/scores/:id

Authentication:
Bearer Token Required

Role:
Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (Score ID)

Query Params:
None

Request Body:
```json
{
  "feedback": "string",
  "workoutAdherence": "number",
  "nutritionAdherence": "number"
}
```

Required Fields:
None

Optional Fields:
* feedback
* workoutAdherence
* nutritionAdherence

Validation:
None

Ownership Middleware:
None (Enforces manual assignment check in score.controller)

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Adherence score updated successfully"
}
```

---

### Endpoint

POST /api/v1/payments/create-checkout-session

Authentication:
Bearer Token Required (Optional)

Role:
Public / Customer

Headers:
Authorization: Bearer <token> (Optional)

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "coachId": "string",
  "amount": "number"
}
```

Required Fields:
* coachId

Optional Fields:
* amount

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "id": "cs_test_...",
    "url": "https://checkout.stripe.com/..."
  },
  "message": "Checkout session created successfully"
}
```

---

### Endpoint

POST /api/v1/payments/webhook

Authentication:
Stripe Signature Check Required

Role:
Public

Headers:
* stripe-signature: t=...,v1=...

URL Params:
None

Query Params:
None

Request Body:
Stripe raw request buffer (parsed via verified rawBody)

Required Fields:
All Stripe signature metadata

Optional Fields:
None

Validation:
* Validates webhook event sign-key integrity via stripe SDK

Ownership Middleware:
None

Expected Response:
```json
{
  "received": true
}
```

---

### Endpoint

GET /api/v1/payments/success

Authentication:
None (Public redirection target)

Role:
Public

Headers:
None

URL Params:
None

Query Params:
* session_id (Stripe checkout ID)

Request Body:
None

Required Fields:
* session_id

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
HTML premium successful redirection page

---

### Endpoint

GET /api/v1/payments/verify-session/:id

Authentication:
None

Role:
Public

Headers:
None

URL Params:
* id (Stripe checkout session ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "paymentId": "6a32...",
    "transactionId": "pi_...",
    "status": "paid",
    "amount_total": 100
  },
  "message": "Session verified successfully"
}
```

---

### Endpoint

POST /api/v1/payments/create

Authentication:
None (Vulnerable!)

Role:
Public

Headers:
None

URL Params:
None

Query Params:
None

Request Body:
```json
{
  "userId": "string",
  "coachId": "string",
  "amount": "number",
  "paymentMethod": "string",
  "status": "string",
  "transactionId": "string"
}
```

Required Fields:
* amount

Optional Fields:
* userId
* coachId
* paymentMethod (Default: "manual")
* status (Default: "pending")
* transactionId

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "_id": "6a32...",
    "amount": 150
  },
  "message": "Payment recorded successfully"
}
```

---

### Endpoint

GET /api/v1/payments/all

Authentication:
None (Vulnerable!)

Role:
Public

Headers:
None

URL Params:
None

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": [ ... ],
  "message": "Payments retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/payments/:id

Authentication:
None (Vulnerable!)

Role:
Public

Headers:
None

URL Params:
* id (Payment record ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Payment details retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/admin/summary

Authentication:
Bearer Token Required

Role:
Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "totalUsers": 28,
    "totalCoaches": 5,
    "totalRevenue": 4500,
    "activeSubscriptions": 20
  },
  "message": "Admin summary retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/admin/revenue-stats

Authentication:
Bearer Token Required

Role:
Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* period (string: "daily" | "weekly" | "monthly", optional)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": [ ... ],
  "message": "Revenue stats retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/admin/user-growth

Authentication:
Bearer Token Required

Role:
Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* period (string: "daily" | "weekly" | "monthly", optional)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": [ ... ],
  "message": "User growth stats retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/admin/users

Authentication:
Bearer Token Required

Role:
Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* page (number)
* limit (number)
* role (string)
* search (string)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "docs": [ ... ]
  },
  "message": "Users retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/admin/users/:id

Authentication:
Bearer Token Required

Role:
Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (User ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "User details retrieved successfully"
}
```

---

### Endpoint

PATCH /api/v1/admin/users/:id/status

Authentication:
Bearer Token Required

Role:
Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (User ID)

Query Params:
None

Request Body:
```json
{
  "isDeleted": "boolean",
  "isRestricted": "boolean",
  "restrictionReason": "string"
}
```

Required Fields:
None (Requires at least one of isDeleted, isRestricted, or restrictionReason)

Optional Fields:
* isDeleted
* isRestricted
* restrictionReason

Validation:
* restrictionReason: max 300 chars

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "User status updated successfully"
}
```

---

### Endpoint

GET /api/v1/admin/coaches

Authentication:
Bearer Token Required

Role:
Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* page (number)
* limit (number)
* search (string)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "docs": [ ... ]
  },
  "message": "Coaches retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/admin/coaches/:id

Authentication:
Bearer Token Required

Role:
Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (Coach User ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Coach details retrieved successfully"
}
```

---

### Endpoint

PATCH /api/v1/admin/coaches/:id/status

Authentication:
Bearer Token Required

Role:
Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (Coach User ID)

Query Params:
None

Request Body:
```json
{
  "isDeleted": "boolean",
  "isRestricted": "boolean",
  "restrictionReason": "string"
}
```

Required Fields:
None (Requires at least one of isDeleted, isRestricted, or restrictionReason)

Optional Fields:
* isDeleted
* isRestricted
* restrictionReason

Validation:
* restrictionReason: max 300 chars

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Coach status updated successfully"
}
```

---

### Endpoint

GET /api/v1/admin/payments

Authentication:
Bearer Token Required

Role:
Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* page (number)
* limit (number)
* status (string)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "docs": [ ... ]
  },
  "message": "Payments retrieved successfully"
}
```

---

### Endpoint

GET /api/v1/notifications

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
* page (number)
* limit (number)

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "docs": [ ... ],
    "totalDocs": 3
  },
  "message": "Notifications fetched successfully"
}
```

---

### Endpoint

PATCH /api/v1/notifications/read-all

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "success": true
  },
  "message": "All notifications marked as read"
}
```

---

### Endpoint

PATCH /api/v1/notifications/:id/read

Authentication:
Bearer Token Required

Role:
Customer, Coach, Admin

Headers:
Authorization: Bearer <token>

URL Params:
* id (Notification ID)

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None (Validated internally in NotificationService)

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Notification marked as read"
}
```

---

### Endpoint

GET /api/v1/notifications/test_notify_diff_addmins

Authentication:
Bearer Token Required

Role:
Admin, Coach, Customer

Headers:
Authorization: Bearer <token>

URL Params:
None

Query Params:
None

Request Body:
None

Required Fields:
None

Optional Fields:
None

Validation:
None

Ownership Middleware:
None

Expected Response:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Notification sent successfully"
}
```

---

## E2E Testing Strategy & Vulnerability Log

### 1. Critical Endpoints To Test First
1. **`POST /api/v1/auth/login`**: Authenticate client context.
2. **`POST /api/v1/payments/create-checkout-session`**: Triggers onboarding workflow.
3. **`GET /api/v1/payments/verify-session/:id`**: Bypasses full Stripe loops locally to assign coaches to customer profiles.
4. **`POST /api/v1/checkin`**: Triggers compliance reports.

### 2. Missing Authentication Vulnerabilities
* **Manual Billing Overrides:** `POST /api/v1/payments/create`, `GET /api/v1/payments/all`, and `GET /api/v1/payments/:id` lack token validation, allowing unauthorized overrides.

### 3. Missing Ownership Checks
* **Adherence Score Validation:** `POST /api/v1/coach/adherence-score` runs Joi validation but bypasses `checkOwnership("User")` since parameters lack URL/Query ID mapping.

### 4. Broken Route Definitions
* **Query ID Matching:** `PATCH /api/v1/workout/logs` and `DELETE /api/v1/workout/logs` execute without param checks, potentially resulting in CastError errors on empty requests.

### 5. Route Conflicts
* **Workout Logs Matching:** Conflicts exist between parameterized routes `/logs/:id` and general logs `/logs` queries.

### 6. Endpoints Likely To Fail In Apidog
* **Gemini Analysis Retrieve:** `GET /api/v1/checkin/:id/analysis` fails with 404 until background thread analysis completes.
* **Knowledge Document Post:** `POST /api/v1/knowledge` requires explicit `multipart/form-data` setups.

### 7. Recommended End-to-End Testing Order
1. `POST /api/v1/auth/register` (Register Coach and User)
2. `POST /api/v1/auth/login` (Obtain tokens)
3. `POST /api/v1/users/request-coach` (Link relationship)
4. `POST /api/v1/workout/plans` (Assign workout targets)
5. `POST /api/v1/workout/logs` (Post daily performance)
6. `POST /api/v1/progress` (Upload pictures)
7. `POST /api/v1/checkin` (Submit biometrics)
8. `GET /api/v1/checkin/:checkInId/analysis` (Inspect AI reviews)
9. `POST /api/v1/coach/adherence-score` (Review score check)
10. `GET /api/v1/notifications` (Validate system alerts)

### 8. IDs That Must Be Saved Between Requests
* `accessToken`
* `coachId`
* `customerId`
* `progressPhotoId`
* `checkInId`
