# Pumpo REST API Specification

This document provides a detailed API specification for all routes exposed by the Pumpo Express backend. 

---

## 1. Global API Standards

### 1.1 Base URL
All routes are prefixed with:
```
http://localhost:8000/api/v1
```

### 1.2 Common Headers
*   `Content-Type: application/json` (Required for JSON payloads)
*   `Accept-Language`: `en`, `ar`, etc. (Standard header parsed for localized errors and verification emails)
*   `Cookie`: Contains secure `accessToken` and `refreshToken` (if standard token storage is active)
*   `Authorization`: `Bearer <accessToken>` (Required for all private routes if cookie-fallback is checked)

### 1.3 Standard Response Format
The backend wraps all API outputs in a uniform envelope:
```json
{
  "statusCode": 200,
  "data": { ... },
  "message": "Resource fetched successfully",
  "success": true
}
```

### 1.4 Rate Limiting Rules
*   **Authentication Routes (`/api/v1/auth/*`):** Capped at 20 requests per 15 minutes per IP.
*   **General API Routes (`/api/v1/*`):** Capped at 100 requests per 15 minutes per IP.
*   *Exceeded limits return HTTP `429 Too Many Requests`.*

---

## 2. Authentication Module (`/api/v1/auth`)

### 2.1 Register User
*   **Endpoint:** `POST /register`
*   **Access:** Public
*   **Request Body (JSON):**
    ```json
    {
      "username": "johndoe",
      "email": "john@example.com",
      "fullName": "John Doe",
      "password": "securepassword123",
      "phoneNumber": "+201234567890",
      "role": "Customer"
    }
    ```
    *   *Validation rules:*
        *   `username`: Required, lowercase, unique, trimmed, min 3 characters.
        *   `email`: Required, lowercase, unique, must be a valid email format.
        *   `fullName`: Required, min 1 character.
        *   `password`: Required, min 6 characters.
        *   `role`: Optional (enum: `"Customer"`, `"Coach"`, `"Admin"`). Defaults to `"Customer"`.
*   **Responses:**
    *   *201 Created:* Returns created user document (excluding password and tokens).
        ```json
        {
          "statusCode": 201,
          "data": {
            "_id": "60d011111111111111111111",
            "username": "johndoe",
            "email": "john@example.com",
            "fullName": "John Doe",
            "phoneNumber": "+201234567890",
            "role": "Customer",
            "isEmailVerified": false
          },
          "message": "User registered successfully. Please verify your email.",
          "success": true
        }
        ```
    *   *400 Bad Request:* Input fails Zod validation constraints.
    *   *409 Conflict:* Username or email is already registered.

### 2.2 Verify Email
*   **Endpoint:** `GET /verify-email/:token`
*   **Access:** Public
*   **URL Parameters:**
    *   `token` (String): The email verification token sent to the user's inbox.
*   **Responses:**
    *   *200 OK:* Returns confirmation message.
        ```json
        {
          "statusCode": 200,
          "data": {},
          "message": "Email verified successfully",
          "success": true
        }
        ```
    *   *400 Bad Request:* Token has expired (24h validity window) or is invalid.

### 2.3 Login User
*   **Endpoint:** `POST /login`
*   **Access:** Public
*   **Request Body (JSON):**
    ```json
    {
      "email": "john@example.com",
      "password": "securepassword123"
    }
    ```
    *   *Note: Can also accept `username` instead of `email` in the login input.*
*   **Response Headers:**
    *   `Set-Cookie: accessToken=<JWT>; HttpOnly; Secure; SameSite=Strict`
    *   `Set-Cookie: refreshToken=<JWT>; HttpOnly; Secure; SameSite=Strict`
*   **Responses:**
    *   *200 OK:* Returns profile data, access, and refresh tokens.
        ```json
        {
          "statusCode": 200,
          "data": {
            "user": {
              "_id": "60d011111111111111111111",
              "username": "johndoe",
              "email": "john@example.com",
              "fullName": "John Doe",
              "role": "Customer",
              "isEmailVerified": true
            },
            "accessToken": "eyJhbGciOi...",
            "refreshToken": "eyJhbGciOi..."
          },
          "message": "User logged in successfully",
          "success": true
        }
        ```
    *   *401 Unauthorized:* Incorrect email or password.
    *   *403 Forbidden:* Account email is unverified or the user has been restricted.

### 2.4 Logout
*   **Endpoint:** `POST /logout`
*   **Access:** Private (Authenticated User)
*   **Response Headers:** Clears `accessToken` and `refreshToken` cookies.
*   **Responses:**
    *   *200 OK:* Returns success.
        ```json
        {
          "statusCode": 200,
          "data": {},
          "message": "User logged out successfully",
          "success": true
        }
        ```

### 2.5 Refresh Token Rotation
*   **Endpoint:** `POST /refresh-token`
*   **Access:** Public (Relies on secure cookie `refreshToken`)
*   **Request Body (JSON):**
    *   *Optional body fallback:* `{"refreshToken": "eyJhbGciOi..."}`
*   **Response Headers:** Updates `accessToken` and `refreshToken` cookies with rotated tokens.
*   **Responses:**
    *   *200 OK:* Returns new token pair.
        ```json
        {
          "statusCode": 200,
          "data": {
            "accessToken": "eyJhbGciOi...",
            "refreshToken": "eyJhbGciOi..."
          },
          "message": "Access token refreshed",
          "success": true
        }
        ```
    *   *401 Unauthorized:* Refresh token is expired, invalid, or has been revoked (doesn't match DB records).

### 2.6 Google OAuth Authorization
*   **Endpoint:** `GET /google`
*   **Access:** Public
*   **Description:** Redirects the user's browser to the Google OAuth Consent screen.

### 2.7 Google OAuth Callback
*   **Endpoint:** `GET /google/callback`
*   **Access:** Public
*   **Description:** Processes profile payload returned by Google. Sets cookies and redirects browser to `${CLIENT_URL}/auth-success?token=<accessToken>`.

---

## 3. User Profile Module (`/api/v1/users`)

### 3.1 Get Profile
*   **Endpoint:** `GET /profile`
*   **Access:** Private (Authenticated User)
*   **Responses:**
    *   *200 OK:* Returns full authenticated user information.
        ```json
        {
          "statusCode": 200,
          "data": {
            "_id": "60d011111111111111111111",
            "username": "johndoe",
            "email": "john@example.com",
            "fullName": "John Doe",
            "role": "Customer",
            "isEmailVerified": true,
            "age": 28,
            "weight": 85,
            "height": 180,
            "gender": "Male",
            "goals": "Muscle Gain",
            "medicalConditions": "None",
            "addresses": []
          },
          "message": "Profile fetched successfully",
          "success": true
        }
        ```

### 3.2 Update Profile
*   **Endpoint:** `PATCH /update-profile`
*   **Access:** Private (Authenticated User)
*   **Request Body (JSON):**
    ```json
    {
      "fullName": "John Updated",
      "phoneNumber": "+201099887766",
      "age": 29,
      "weight": 83,
      "height": 180,
      "gender": "Male",
      "goals": "Maintenance",
      "medicalConditions": "None"
    }
    ```
*   **Responses:**
    *   *200 OK:* Returns updated profile document.

### 3.3 Manage Address Book
*   **Endpoint:** `POST /address`
*   **Access:** Private (Authenticated User)
*   **Request Body (JSON):**
    ```json
    {
      "addressLine1": "123 Main St",
      "addressLine2": "Apt 4B",
      "city": "Cairo",
      "state": "Cairo Governorate",
      "postalCode": "11511",
      "country": "Egypt",
      "isDefault": true
    }
    ```
*   **Responses:**
    *   *200 OK:* Returns list of user's addresses.

### 3.4 Request Coach Linkage
*   **Endpoint:** `POST /request-coach`
*   **Access:** Private (Customer role required)
*   **Request Body (JSON):**
    ```json
    {
      "coachId": "60d033333333333333333333"
    }
    ```
*   **Responses:**
    *   *200 OK:* Returns updated user model containing new `coachId`.
    *   *400 Bad Request:* Coach does not exist or target user does not have the "Coach" role.

---

## 4. Coach Module (`/api/v1/coach`)
*All routes require Coach authentication role.*

### 4.1 Get Coach Customers
*   **Endpoint:** `GET /my-customers`
*   **Query Parameters:**
    *   `search` (String): Search customer by name/email.
    *   `page` (Number): Defaults to 1.
    *   `limit` (Number): Defaults to 10.
*   **Responses:**
    *   *200 OK:* Returns paginated list of customers linked to the Coach.

### 4.2 Link Customer
*   **Endpoint:** `POST /link-customer`
*   **Request Body (JSON):**
    ```json
    {
      "email": "customer@example.com"
    }
    ```
*   **Responses:**
    *   *200 OK:* Customer is connected, returns connected customer object.
    *   *404 Not Found:* Customer with email not found.

### 4.3 Get Customer Details
*   **Endpoint:** `GET /customer-details/:id`
*   **Access:** Private (Requires Coach ownership of Client)
*   **Responses:**
    *   *200 OK:* Returns biometrics and profile details of client.
    *   *403 Forbidden:* Client is not in Coach's roster.

### 4.4 Get Customer Logs
*   **Endpoint:** `GET /customer-logs/:id`
*   **Access:** Private (Requires Coach ownership of Client)
*   **Query Parameters:**
    *   `type` (String): `"workout"` or `"nutrition"`.
    *   `page` (Number): Pagination page.
    *   `limit` (Number): Pagination limit.
*   **Responses:**
    *   *200 OK:* Returns paginated array of workouts or nutrition logs.

### 4.5 Get Customer Progress Analytics
*   **Endpoint:** `GET /customer-progress/:id`
*   **Access:** Private (Requires Coach ownership of Client)
*   **Query Parameters:**
    *   `period` (String): `"daily"`, `"weekly"`, or `"monthly"`.
*   **Responses:**
    *   *200 OK:* Returns historical averages of metrics (calories, weight) over period.

### 4.6 Update Customer Profile Details
*   **Endpoint:** `PATCH /customer-profile/:id`
*   **Access:** Private (Requires Coach ownership of Client)
*   **Request Body (JSON):**
    ```json
    {
      "age": 30,
      "goals": "Fat Loss",
      "medicalConditions": "Shoulder strain"
    }
    ```
*   **Responses:**
    *   *200 OK:* Returns updated client user record.

### 4.7 Unlink Customer
*   **Endpoint:** `DELETE /unlink-customer/:id`
*   **Access:** Private (Requires Coach ownership of Client)
*   **Responses:**
    *   *200 OK:* Returns unlinking result.

### 4.8 Get Coach Dashboard Summary
*   **Endpoint:** `GET /dashboard-summary`
*   **Responses:**
    *   *200 OK:* Returns client counts, pending logs count, active plans, and total revenue.

---

## 5. Workout Logs Module (`/api/v1/workout`)

### 5.1 Create Workout Log
*   **Endpoint:** `POST /logs`
*   **Access:** Private (Customer role required)
*   **Request Body (JSON):**
    ```json
    {
      "date": "2026-06-04T00:00:00.000Z",
      "exercises": [
        {
          "exerciseName": "Bench Press",
          "sets": 4,
          "reps": 10,
          "weight": 80,
          "notes": "Last set felt like RPE 9"
        },
        {
          "exerciseName": "Incline Dumbbell Press",
          "sets": 3,
          "reps": 12,
          "weight": 30
        }
      ],
      "overallNotes": "Excellent energy levels today."
    }
    ```
*   **Responses:**
    *   *201 Created:* Returns created log object.
        ```json
        {
          "statusCode": 201,
          "data": {
            "_id": "60d022222222222222222222",
            "userId": "60d011111111111111111111",
            "coachId": "60d033333333333333333333",
            "date": "2026-06-04T00:00:00.000Z",
            "exercises": [ ... ],
            "status": "pending"
          },
          "message": "Workout log created successfully",
          "success": true
        }
        ```

### 5.2 Get Workout Logs
*   **Endpoint:** `GET /logs`
*   **Access:** Private (Client reads own, Coach reads linked client logs)
*   **Query Parameters:**
    *   `userId` (String): Required for Coach to fetch logs of a specific customer.
*   **Responses:**
    *   *200 OK:* Returns list of workout logs.

### 5.3 Update Workout Log Status/Notes
*   **Endpoint:** `PATCH /logs/:id`
*   **Access:** Private (Coach ownership required)
*   **Request Body (JSON):**
    ```json
    {
      "overallNotes": "Excellent form on Bench. Increase weight next week.",
      "status": "reviewed"
    }
    ```
*   **Responses:**
    *   *200 OK:* Returns updated workout log document.

### 5.4 Delete Workout Log
*   **Endpoint:** `DELETE /logs/:id`
*   **Access:** Private (Customer owner or Admin)
*   **Responses:**
    *   *200 OK:* Returns deletion confirmation.

---

## 6. Nutrition Logs Module (`/api/v1/nutrition`)

### 6.1 Create Nutrition Log
*   **Endpoint:** `POST /logs`
*   **Access:** Private (Customer role required)
*   **Request Body (JSON):**
    ```json
    {
      "date": "2026-06-04T00:00:00.000Z",
      "meals": [
        {
          "mealName": "Breakfast",
          "foods": ["Oatmeal", "Banana", "Whey Protein"],
          "calories": 550,
          "protein": 40,
          "carbs": 70,
          "fat": 10
        },
        {
          "mealName": "Lunch",
          "foods": ["Chicken Breast", "White Rice", "Mixed Salad"],
          "calories": 750,
          "protein": 60,
          "carbs": 80,
          "fat": 15
        }
      ],
      "totalDailyCalories": 1300
    }
    ```
*   **Responses:**
    *   *201 Created:* Returns created nutrition log object.

### 6.2 Get Nutrition Logs
*   **Endpoint:** `GET /logs`
*   **Access:** Private (Client reads own, Coach reads linked client logs)
*   **Query Parameters:**
    *   `userId` (String): Required for Coach to fetch logs of a specific customer.
*   **Responses:**
    *   *200 OK:* Returns list of nutrition logs.

### 6.3 Update Nutrition Log Status
*   **Endpoint:** `PATCH /logs/:id`
*   **Access:** Private (Coach ownership required)
*   **Request Body (JSON):**
    ```json
    {
      "status": "reviewed"
    }
    ```
*   **Responses:**
    *   *200 OK:* Returns updated nutrition log document.

### 6.4 Delete Nutrition Log
*   **Endpoint:** `DELETE /logs/:id`
*   **Access:** Private (Customer owner or Admin)
*   **Responses:**
    *   *200 OK:* Returns deletion confirmation.

---

## 7. Knowledge Base Module (`/api/v1/knowledge`)

### 7.1 Add Knowledge Item
*   **Endpoint:** `POST /`
*   **Access:** Private (Coach or Admin role required)
*   **Request Format:** `multipart/form-data`
*   **Request Body:**
    *   `title` (String): "High Protein Meal Prep Guides"
    *   `category` (String): Enum: `"Nutrition"`, `"Training"`, `"General"`
    *   `pdf` (File): PDF binary file.
*   **Responses:**
    *   *201 Created:* Returns details of uploaded knowledge item.
        ```json
        {
          "statusCode": 201,
          "data": {
            "_id": "60d044444444444444444444",
            "title": "High Protein Meal Prep Guides",
            "category": "Nutrition",
            "fileUrl": "https://supabase.co/storage/v1/object/public/pdfs/meal-prep.pdf",
            "createdAt": "2026-06-04T12:00:00.000Z"
          },
          "message": "Knowledge asset uploaded successfully",
          "success": true
        }
        ```
    *   *400 Bad Request:* File upload failed or unsupported document format.

### 7.2 Get Knowledge Items
*   **Endpoint:** `GET /`
*   **Access:** Private (Customer gets resources from linked coach; Coach/Admin gets all)
*   **Query Parameters:**
    *   `category` (String): Filter assets by `"Nutrition"`, `"Training"`, or `"General"`.
*   **Responses:**
    *   *200 OK:* Returns array of knowledge items.

### 7.3 Get Knowledge Item by ID
*   **Endpoint:** `GET /:id`
*   **Access:** Private (Authenticated User)
*   **Responses:**
    *   *200 OK:* Returns single KnowledgeBase document.

### 7.4 Update Knowledge Item Metadata
*   **Endpoint:** `PATCH /:id`
*   **Access:** Private (Coach owner or Admin)
*   **Request Body (JSON):**
    ```json
    {
      "title": "Optimal Diet Protocols V2",
      "category": "Nutrition"
    }
    ```
*   **Responses:**
    *   *200 OK:* Returns updated knowledge asset.

### 7.5 Delete Knowledge Item
*   **Endpoint:** `DELETE /:id`
*   **Access:** Private (Coach owner or Admin)
*   **Responses:**
    *   *200 OK:* Clears storage bucket attachment and removes metadata document from MongoDB.

---

## 8. Payments Module (`/api/v1/payments`)

### 8.1 Create Checkout Session
*   **Endpoint:** `POST /create-checkout-session`
*   **Access:** Private (Customer role required)
*   **Request Body (JSON):**
    ```json
    {
      "coachId": "60d033333333333333333333",
      "amount": 99.00
    }
    ```
*   **Responses:**
    *   *200 OK:* Returns Stripe hosted session parameters.
        ```json
        {
          "statusCode": 200,
          "data": {
            "id": "cs_test_a1b2c3d4...",
            "url": "https://checkout.stripe.com/c/pay/cs_test_..."
          },
          "success": true
        }
        ```

### 8.2 Verify Checkout Session
*   **Endpoint:** `GET /verify-session/:id`
*   **Access:** Private (Customer/Coach/Admin)
*   **URL Parameters:**
    *   `id` (String): The Stripe session identifier (`cs_test...`).
*   **Responses:**
    *   *200 OK:* Returns Stripe status and writes payment mapping to database.
        ```json
        {
          "statusCode": 200,
          "data": {
            "paymentId": "60d055555555555555555555",
            "transactionId": "pi_3Mty...",
            "status": "paid",
            "customer_email": "john@example.com",
            "amount_total": 99.00,
            "currency": "usd"
          },
          "success": true
        }
        ```

### 8.3 Stripe Webhook Receiver
*   **Endpoint:** `POST /webhook`
*   **Access:** Public (Requires raw request signature verification)
*   **Headers:**
    *   `stripe-signature`: Required header for cryptographic checksum validation.
*   **Responses:**
    *   *200 OK:* Handled successfully.
        ```json
        {
          "received": true
        }
        ```
    *   *400 Bad Request:* Invalid event signature secret.

---

## 9. Adherence Scores Module (`/api/v1/scores`)

### 9.1 Submit Weekly Adherence Score
*   **Endpoint:** `POST /`
*   **Access:** Private (Coach or Admin required)
*   **Request Body (JSON):**
    ```json
    {
      "userId": "60d011111111111111111111",
      "weekStartDate": "2026-06-01T00:00:00.000Z",
      "workoutAdherence": 90,
      "nutritionAdherence": 85,
      "aiFeedback": "Completed 4 of 5 planned workouts. Stay consistent on fats intake."
    }
    ```
*   **Responses:**
    *   *201 Created:* Returns created adherence score record.
        ```json
        {
          "statusCode": 201,
          "data": {
            "_id": "60d066666666666666666666",
            "userId": "60d011111111111111111111",
            "coachId": "60d033333333333333333333",
            "weekStartDate": "2026-06-01T00:00:00.000Z",
            "workoutAdherence": 90,
            "nutritionAdherence": 85,
            "aiFeedback": "..."
          },
          "success": true
        }
        ```

### 9.2 Update Adherence Score
*   **Endpoint:** `PATCH /:id`
*   **Access:** Private (Coach owner or Admin)
*   **Request Body (JSON):**
    ```json
    {
      "workoutAdherence": 95,
      "aiFeedback": "Updated progress note: Client completed make-up workout on Sunday."
    }
    ```
*   **Responses:**
    *   *200 OK:* Returns updated adherence score document.

---

## 10. Admin Module (`/api/v1/admin`)
*All endpoints require Admin role authorization.*

### 10.1 Get Admin Summary
*   **Endpoint:** `GET /summary`
*   **Responses:**
    *   *200 OK:* Returns counts (Total Users, Coaches, Customers, Revenue) and recent history arrays.

### 10.2 Get Payments List
*   **Endpoint:** `GET /payments`
*   **Query Parameters:**
    *   `page` (Number): Defaults to 1.
    *   `limit` (Number): Defaults to 15.
    *   `status` (String): Filter by payment status.
*   **Responses:**
    *   *200 OK:* Returns paginated system transactions list.

### 10.3 Get User Accounts
*   **Endpoint:** `GET /users`
*   **Query Parameters:**
    *   `page` (Number): Defaults to 1.
    *   `limit` (Number): Defaults to 20.
*   **Responses:**
    *   *200 OK:* Returns paginated user accounts list.

### 10.4 Update User Status (Restrict / Moderate)
*   **Endpoint:** `PATCH /user-status/:userId`
*   **Request Body (JSON):**
    ```json
    {
      "isRestricted": true,
      "restrictionReason": "Account flag: Repeated dispute creation."
    }
    ```
*   **Responses:**
    *   *200 OK:* Returns modified user object.
