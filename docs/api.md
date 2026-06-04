# API Documentation

All REST API endpoints are prefixed with `/api/v1`. This document describes the route rules, payloads, response schemas, and role configurations.

---

## 1. Global Specifications

### Headers
*   **Content-Type:** `application/json` (except multi-part forms for PDF uploads)
*   **Authorization:** `Bearer <Access_Token>` (required for all secured endpoints)
*   **Accept-Language:** `en` / `ar` (optional; defaults to `en`)

### Standard Response Format
```json
{
  "statusCode": 200,
  "data": { ... },
  "message": "Response message",
  "success": true
}
```

---

## 2. Authentication API (`/api/v1/auth`)

### 1. Register User
*   **Method & Route:** `POST /register`
*   **Authorization:** Public
*   **Payload:**
    ```json
    {
      "fullName": "Marcus Aurelius",
      "email": "marcus@rome.com",
      "username": "marcusaurelius",
      "password": "securePassword123",
      "phoneNumber": "+1234567890",
      "role": "Customer" // Optional: "Customer", "Coach", "Admin"
    }
    ```
*   **Response (201 Created):**
    ```json
    {
      "statusCode": 201,
      "success": true,
      "message": "User registered successfully. Verification email sent.",
      "data": {
        "_id": "645a89...",
        "fullName": "Marcus Aurelius",
        "email": "marcus@rome.com",
        "username": "marcusaurelius",
        "role": "Customer",
        "isEmailVerified": false
      }
    }
    ```

### 2. Verify Email
*   **Method & Route:** `GET /verify-email/:token`
*   **Authorization:** Public
*   **Response (200 OK):**
    ```json
    {
      "statusCode": 200,
      "success": true,
      "message": "Email verified successfully.",
      "data": true
    }
    ```

### 3. Login User
*   **Method & Route:** `POST /login`
*   **Authorization:** Public
*   **Payload:**
    ```json
    {
      "email": "marcus@rome.com", // Or "username": "marcusaurelius" or "phoneNumber": "+1234567890"
      "password": "securePassword123"
    }
    ```
*   **Response (200 OK):**
    ```json
    {
      "statusCode": 200,
      "success": true,
      "message": "Login successful.",
      "data": {
        "user": {
          "_id": "645a89...",
          "fullName": "Marcus Aurelius",
          "email": "marcus@rome.com",
          "username": "marcusaurelius",
          "role": "Customer"
        },
        "accessToken": "ey...",
        "refreshToken": "ey..."
      }
    }
    ```

### 4. Logout User
*   **Method & Route:** `POST /logout`
*   **Authorization:** JWT Required
*   **Response (200 OK):**
    ```json
    {
      "statusCode": 200,
      "success": true,
      "message": "Logged out successfully",
      "data": {}
    }
    ```

### 5. Refresh Access Token
*   **Method & Route:** `POST /refresh-token`
*   **Authorization:** Public (Reads refresh token from request body or cookies)
*   **Payload:**
    ```json
    {
      "refreshToken": "ey..."
    }
    ```
*   **Response (200 OK):**
    ```json
    {
      "statusCode": 200,
      "success": true,
      "message": "Token refreshed",
      "data": {
        "accessToken": "ey...",
        "refreshToken": "ey..."
      }
    }
    ```

### 6. Google OAuth Handlers
*   `GET /google` - Redirects to Google login screen.
*   `GET /google/callback` - Processes authentication from Google, logs in the user, and redirects to `/auth-success?token=...`.

---

## 3. User API (`/api/v1/users`)

### 1. Get Profile
*   **Method & Route:** `GET /profile`
*   **Authorization:** JWT Required
*   **Response (200 OK):** Returns detailed profile information including physical stats (age, weight, height), goals, and address sub-documents.

### 2. Update Profile
*   **Method & Route:** `PATCH /update-profile`
*   **Authorization:** JWT Required
*   **Payload:**
    ```json
    {
      "fullName": "Marcus Updated",
      "phoneNumber": "+0987654321"
    }
    ```

### 3. Update Address
*   **Method & Route:** `POST /address`
*   **Authorization:** JWT Required
*   **Payload:**
    ```json
    {
      "addressLine1": "123 Main St",
      "city": "Rome",
      "state": "Lazio",
      "postalCode": "00100",
      "country": "Italy",
      "isDefault": true
    }
    ```

### 4. Request Coach Link
*   **Method & Route:** `POST /request-coach`
*   **Authorization:** JWT Required (Customer only)
*   **Payload:** `{"coachId": "645b..."}`

---

## 4. Payment API (`/api/v1/payments`)

### 1. Create Checkout Session
*   **Method & Route:** `POST /create-checkout-session`
*   **Authorization:** JWT Required
*   **Payload:**
    ```json
    {
      "coachId": "645b...",
      "amount": 99.99
    }
    ```
*   **Response (200 OK):**
    ```json
    {
      "statusCode": 200,
      "success": true,
      "data": {
        "id": "cs_test...",
        "url": "https://checkout.stripe.com/pay/..."
      }
    }
    ```

### 2. Verify Session
*   **Method & Route:** `GET /verify-session/:id`
*   **Authorization:** Public
*   **Response (200 OK):** Returns Stripe payment verification metadata.

### 3. Stripe Webhook Listener
*   **Method & Route:** `POST /webhook`
*   **Authorization:** Public (Verifies signature header `stripe-signature`)
*   **Payload:** Raw Stripe Event binary stream.

---

## 5. Coach Dashboard API (`/api/v1/coach`)

*All coach routes require a valid JWT with the `Coach` role.*

### 1. Get Customers List
*   **Method & Route:** `GET /my-customers`
*   **Query Params:** `search`, `status` (active/restricted), `page`, `limit`

### 2. Get Customer Details
*   **Method & Route:** `GET /customer-details/:id`
*   **Authorization:** Ownership Verification Required (Client must be assigned to the coach)

### 3. Get Customer Logs
*   **Method & Route:** `GET /customer-logs/:id`
*   **Query Params:** `type` (workout/nutrition), `page`, `limit`
*   **Authorization:** Ownership Verification Required

### 4. Record Adherence Score
*   **Method & Route:** `POST /adherence-score`
*   **Payload:**
    ```json
    {
      "userId": "645a...",
      "weekStartDate": "2026-05-25T00:00:00Z",
      "workoutAdherence": 90,
      "nutritionAdherence": 85,
      "aiFeedback": "Consistency is strong. Keep hitting target macros."
    }
    ```
*   **Authorization:** Ownership Verification Required

### 5. Link Customer
*   **Method & Route:** `POST /link-customer`
*   **Payload:** `{"email": "client@example.com"}`

### 6. Get Analytics Data
*   **Method & Route:** `GET /customer-progress/:id`
*   **Query Params:** `period` (daily/weekly/monthly)
*   **Authorization:** Ownership Verification Required
*   **Response (200 OK):**
    ```json
    [
      { "label": "2026-W22", "avgCalories": 2350, "avgWeight": 82 }
    ]
    ```

---

## 6. Workout & Nutrition Logs APIs (`/api/v1/workout` & `/api/v1/nutrition`)

*All routes require JWT. Writing logs is restricted to the `Customer` role.*

### 1. Create Workout Log
*   **Method & Route:** `POST /workout/logs`
*   **Payload:**
    ```json
    {
      "date": "2026-06-01",
      "exercises": [
        {
          "exerciseName": "Squats",
          "sets": 4,
          "reps": 8,
          "weight": 100,
          "notes": "Last set was challenging"
        }
      ],
      "overallNotes": "Leg workout complete"
    }
    ```

### 2. Create Nutrition Log
*   **Method & Route:** `POST /nutrition/logs`
*   **Payload:**
    ```json
    {
      "date": "2026-06-01",
      "meals": [
        {
          "mealName": "Breakfast",
          "foods": ["Eggs", "Toast", "Avocado"],
          "calories": 550,
          "protein": 30,
          "carbs": 40,
          "fat": 25
        }
      ],
      "totalDailyCalories": 2200
    }
    ```

### 3. Review Log
*   **Method & Route:** `PATCH /workout/logs/:id` or `PATCH /nutrition/logs/:id`
*   **Authorization:** Coach Role Required
*   **Payload:**
    ```json
    {
      "overallNotes": "Excellent form and intensity.",
      "status": "reviewed"
    }
    ```

---

## 7. Knowledge Base API (`/api/v1/knowledge`)

### 1. Upload PDF
*   **Method & Route:** `POST /`
*   **Content-Type:** `multipart/form-data`
*   **Authorization:** Coach or Admin Role Required
*   **Payload:**
    *   `title` (text): "Advanced Carbohydrate Cycling Guide"
    *   `category` (text): "Nutrition" (Nutrition/Training/General)
    *   `pdf` (binary file)
*   **Response (201 Created):**
    ```json
    {
      "statusCode": 201,
      "success": true,
      "data": {
        "_id": "945e...",
        "title": "Advanced Carbohydrate Cycling Guide",
        "category": "Nutrition",
        "fileUrl": "https://supabase.co/storage/v1/object/public/pdf-library/1715...pdf",
        "createdAt": "2026-06-01T12:00:00.000Z"
      }
    }
    ```

---

## 8. Admin API (`/api/v1/admin`)

*All admin routes require a valid JWT with the `Admin` role.*

### 1. System Summary
*   **Method & Route:** `GET /summary`
*   **Response (200 OK):** Returns counts of users, coaches, customers, total revenue, recent payments, and registration logs.

### 2. Manage User Status
*   **Method & Route:** `PATCH /user-status/:userId`
*   **Payload:**
    ```json
    {
      "isRestricted": true,
      "restrictionReason": "Account flag: Suspicious transactions."
    }
    ```

---

## 9. GraphQL Gateway (`/graphql`)

Apollo Server is configured at `/graphql`. It accepts GraphQL requests for modular schemas.

### Query Example
```graphql
query GetHello {
  hello
}
```
### Response
```json
{
  "data": {
    "hello": "Hello from Pumpo API!"
  }
}
```
