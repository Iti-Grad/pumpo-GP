# 📋 Coach Dashboard: Clients Tab - API Reference

This document provides a comprehensive guide to the endpoints required for the **Clients Tab** in the Coach Dashboard. Use these details to test endpoints in **Apidog**, **Postman**, or **Thunder Client**.

## 🛡️ Authentication
All routes require a valid **JWT Token** in the `Authorization` header and the user must have the **Coach** role.
- **Header:** `Authorization: Bearer <your_jwt_token>`

---

## 1. List Clients
Fetch a paginated list of customers assigned to the logged-in coach.

- **URL:** `GET /api/v1/coach/my-customers`
- **Query Parameters:**
  - `page` (optional): Page number (default: 1)
  - `limit` (optional): Items per page (default: 10)
  - `search` (optional): Search by name or email
  - `status` (optional): Filter by status (`ACTIVE`, `INACTIVE`, `ARCHIVED`)
  - `planType` (optional): Filter by plan (`FREE`, `STRENGTH ONLY`, `ELITE PERFORMANCE`, etc.)

---

## 2. Recent Activity Feed
Fetch a unified feed of recent actions (Workouts, Nutrition, Payments, Notifications) across all customers.

- **URL:** `GET /api/v1/coach/recent-activity`
- **Response Example:**
```json
[
  {
    "id": "65f...",
    "userName": "John Doe",
    "type": "workout",
    "content": "Completed Leg Day workout.",
    "timestamp": "2024-05-15T12:00:00Z",
    "status": "completed"
  }
]
```

---

## 3. Create New Client Account
Manually create a new customer account and automatically link it to the coach.

- **URL:** `POST /api/v1/coach/create-customer`
- **JSON Request Body:**
```json
{
  "email": "newclient@example.com",
  "fullName": "John Doe",
  "planType": "ELITE PERFORMANCE",
  "age": 28,
  "gender": "Male",
  "goals": "Muscle gain and fat loss"
}
```

---

## 4. Link Existing Client
Link an existing user (who already has an account but no coach) via their email.

- **URL:** `POST /api/v1/coach/link-customer`
- **JSON Request Body:**
```json
{
  "email": "existing_user@example.com"
}
```

---

## 5. Get Client Summary
High-level overview of a specific client's performance (last 7 days adherence, etc.).

- **URL:** `GET /api/v1/coach/customers/:id/summary`
- **Path Parameter:**
  - `id`: The MongoDB ObjectId of the customer.

---

## 6. Get Client Details
Full profile details of a specific client.

- **URL:** `GET /api/v1/coach/customer-details/:id`
- **Path Parameter:**
  - `id`: The MongoDB ObjectId of the customer.

---

## 7. Update Client Profile
Update fitness-related data for a client.

- **URL:** `PATCH /api/v1/coach/customer-profile/:id`
- **Path Parameter:**
  - `id`: The MongoDB ObjectId of the customer.
- **JSON Request Body:**
```json
{
  "age": 29,
  "weight": 85,
  "height": 180,
  "gender": "Male",
  "medicalConditions": "None",
  "goals": "Improve cardio endurance",
  "planType": "MAINTENANCE",
  "status": "ACTIVE"
}
```

---

## 8. Get Client Logs
Fetch activity logs (workouts, nutrition, water intake) for a specific client.

- **URL:** `GET /api/v1/coach/customer-logs/:id`
- **Path Parameter:**
  - `id`: The MongoDB ObjectId of the customer.
- **Query Parameters:**
  - `type` (optional): Filter logs by type (`WORKOUT`, `NUTRITION`, `WATER`)
  - `page`: Paginate logs
  - `limit`: Items per page

---

## 9. Get Client Progress Analytics
Fetch analytical data for charts (Weight progress, etc.).

- **URL:** `GET /api/v1/coach/customer-progress/:id`
- **Path Parameter:**
  - `id`: The MongoDB ObjectId of the customer.
- **Query Parameters:**
  - `period` (optional): `7d`, `30d`, `90d` (default: `30d`)

---

## 10. Submit Weekly Adherence Score
Submit a manual adherence score for a client's weekly performance.

- **URL:** `POST /api/v1/coach/adherence-score`
- **JSON Request Body:**
```json
{
  "userId": "65f1234567890abcdef12345",
  "weekStartDate": "2024-05-13T00:00:00Z",
  "workoutAdherence": 85,
  "nutritionAdherence": 90,
  "aiFeedback": "Great consistency this week. Keep up the intensity on leg days."
}
```

---

## 11. Unlink/Remove Client
Remove a client from the coach's roster (archives the relationship).

- **URL:** `DELETE /api/v1/coach/unlink-customer/:id`
- **Path Parameter:**
  - `id`: The MongoDB ObjectId of the customer.

---

## 12. Export Client List
Download the coach's client list as a CSV file.

- **URL:** `GET /api/v1/coach/export-customers`
- **Response:** File download (`customers.csv`)
