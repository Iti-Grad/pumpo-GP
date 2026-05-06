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

### 2. Login User
**Route:** `POST /login`
**Body:**
```json
{
  "email": "john@example.com", // Or username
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

### 3. Logout
**Route:** `POST /logout` (Requires JWT)
**Body:** `{}`
**Response Data:** `{}`

### 4. Refresh Token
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

---

## 👤 User Routes (`/api/v1/users`)

### 1. Get Profile
**Route:** `GET /profile` (Requires JWT)
**Response Data:**
```json
{
  "_id": "645a...",
  "fullName": "John Doe",
  "email": "john@example.com",
  "username": "johndoe",
  "role": "Customer",
  "addresses": []
}
```

### 2. Update Profile
**Route:** `PATCH /update-profile` (Requires JWT)
**Body:**
```json
{
  "fullName": "John Updated",
  "phoneNumber": "+0987654321"
}
```
**Response Data:** (Updated User Object)

### 3. Update Address
**Route:** `POST /address` (Requires JWT)
**Body:**
```json
{
  "addressLine1": "123 Main St",
  "city": "New York",
  "state": "NY",
  "postalCode": "10001",
  "country": "USA",
  "isDefault": true
}
```
**Response Data:** (Array of User's Addresses)

---

## 💳 Subscription Routes (`/api/v1/payments`)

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

### 2. Stripe Webhook
**Route:** `POST /webhook`
**Body:** Raw Stripe Event JSON
**Response Data:** Processing result

---

## 🛡 Admin Routes (`/api/v1/users/admin`)

### 1. Get All Users
**Route:** `GET /all-users` (Requires Admin JWT)
**Response Data:** Array of User objects.

### 2. Update User Status
**Route:** `PATCH /status/:userId` (Requires Admin JWT)
**Body:**
```json
{
  "isDeleted": false,
  "isRestricted": true,
  "restrictionReason": "Violation of terms"
}
```
**Response Data:** (Updated User Object)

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
**Response Data:** (Created WorkoutLog Object)

### 2. Get All Logs
**Route:** `GET /logs` (Requires JWT)
**Query Params:** `userId` (Optional, for Coaches)
**Response Data:** Array of WorkoutLog objects.

### 3. Get Log by ID
**Route:** `GET /logs/:id` (Requires JWT)
**Response Data:** (WorkoutLog Object)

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
**Response Data:** (Created NutritionLog Object)

### 2. Get All Logs
**Route:** `GET /logs` (Requires JWT)
**Query Params:** `userId` (Optional)
**Response Data:** Array of NutritionLog objects.

---

## 🧠 Knowledge Base Routes (`/api/v1/knowledge`)

### 1. Add Knowledge Item
**Route:** `POST /` (Requires Coach/Admin JWT)
**Content-Type:** `multipart/form-data`
**Body:**
- `title`: "Optimal Protein Intake"
- `category`: "Nutrition"
- `pdf`: [File Upload (PDF)]

**Response Data:** (Created KnowledgeBase Object)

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
**Route:** `POST /` (Requires Coach JWT)
**Body:**
```json
{
  "userId": "645a...",
  "weekStartDate": "2024-05-01",
  "workoutAdherence": 90,
  "nutritionAdherence": 85,
  "aiFeedback": "Excellent consistency this week!"
}
```
**Response Data:** (Created AdherenceScore Object)

### 2. Get Scores
**Route:** `GET /` (Requires JWT)
**Query Params:** `userId` (Optional)
**Response Data:** Array of AdherenceScore objects.
