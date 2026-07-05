# Coach API (`/api/v1/coach`)

Endpoints restricted to coaches to manage packages, clients, payments, workouts/nutrition reviews, and custom bios.

---

## 1. Get Coach Packages (Public View)

* **Endpoint**: `/packages/public/:coachId`
* **HTTP Method**: `GET`
* **Description**: Returns all subscription packages offered by a coach.
* **Authentication**: None (Public - used by clients in the storefront).
* **Request Parameters**:
  * `coachId`: The target coach's User ObjectId.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Public packages retrieved successfully.",
      "data": [
          {
              "_id": "603d2e2f1f1f1a1a1a1a3333",
              "title": "Gold Coaching Tier",
              "description": "Daily nutrition reviews, weekly video updates, and custom workouts.",
              "price": 149.99,
              "durationDays": 30,
              "coachId": "603d2e2f1f1f1a1a1a1a1b1b"
          }
      ]
  }
  ```

---

## 2. Get My Customers (Roster)

* **Endpoint**: `/my-customers`
* **HTTP Method**: `GET`
* **Description**: Lists all active customers assigned to the logged-in coach.
* **Authentication**: Required (`verifyJWT` + Role: `Coach`).
* **Request Parameters** (Query):
  * `page`: Optional number.
  * `limit`: Optional number.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Customers retrieved successfully.",
      "data": {
          "docs": [
              {
                  "_id": "603d2e2f1f1f1a1a1a1a1111",
                  "userId": {
                      "_id": "603d2e2f1f1f1a1a1a1a1a1a",
                      "username": "janedoe",
                      "email": "jane@example.com"
                  },
                  "fullName": "Jane Doe",
                  "subscriptionPlan": "Gold Coaching Tier"
              }
          ],
          "totalDocs": 1,
          "page": 1,
          "totalPages": 1
      }
  }
  ```

---

## 3. Get Dashboard Summary

* **Endpoint**: `/dashboard-summary`
* **HTTP Method**: `GET`
* **Description**: Computes quick overview metrics for the coach's home view.
* **Authentication**: Required (`verifyJWT` + Role: `Coach`).
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Dashboard summary retrieved successfully.",
      "data": {
          "totalClients": 12,
          "activeSubscriptions": 8,
          "pendingCheckins": 3,
          "monthlyEarnings": 1199.92
      }
  }
  ```

---

## 4. Get Recent Activity

* **Endpoint**: `/recent-activity`
* **HTTP Method**: `GET`
* **Description**: Returns a list of recent activities performed by assigned clients (e.g. logs submitted).
* **Authentication**: Required (`verifyJWT` + Role: `Coach`).
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Recent activity retrieved successfully.",
      "data": [
          {
              "type": "WORKOUT_LOGGED",
              "message": "Jane Doe logged a Bench Press session.",
              "date": "2026-07-04T12:00:00.000Z"
          }
      ]
  }
  ```

---

## 5. Create Subscription Package

* **Endpoint**: `/packages`
* **HTTP Method**: `POST`
* **Description**: Publishes a new subscription package for customers to buy.
* **Authentication**: Required (`verifyJWT` + Role: `Coach`).
* **Request Body**:
  ```json
  {
      "title": "Starter Package",
      "description": "Basic routine plan updates.",
      "price": 49.99,
      "durationDays": 30
  }
  ```
* **Validation**:
  * `title`: Required string.
  * `price`: Required positive number.
  * `durationDays`: Required positive integer.
* **Response**: `201 Created`
  ```json
  {
      "success": true,
      "message": "Package created successfully.",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1a9999",
          "title": "Starter Package",
          "price": 49.99,
          "durationDays": 30
      }
  }
  ```

---

## 6. Update Subscription Package

* **Endpoint**: `/packages/:id`
* **HTTP Method**: `PATCH`
* **Description**: Modifies a subscription package's price, title, or description.
* **Authentication**: Required (`verifyJWT` + Role: `Coach`).
* **Request Parameters**:
  * `id`: Package ObjectId.
* **Request Body**:
  ```json
  {
      "price": 59.99
  }
  ```
* **Response**: `200 OK`

---

## 7. Get Coach Profile

* **Endpoint**: `/profile`
* **HTTP Method**: `GET`
* **Description**: Fetches specialized coach settings (certifications, specializations).
* **Authentication**: Required (`verifyJWT` + Role: `Coach`).
* **Response**: `200 OK`

---

## 8. Update Coach Profile

* **Endpoint**: `/profile`
* **HTTP Method**: `PATCH`
* **Description**: Updates certifications, specializations, and professional bio.
* **Authentication**: Required (`verifyJWT` + Role: `Coach`).
* **Request Body**:
  ```json
  {
      "bio": "Expert bodybuilder trainer.",
      "certifications": ["ISSA"],
      "specializations": ["Hypertrophy"]
  }
  ```
* **Response**: `200 OK`

---

## 9. Get Payments List

* **Endpoint**: `/payments`
* **HTTP Method**: `GET`
* **Description**: Queries all incoming client payments routed to this coach.
* **Authentication**: Required (`verifyJWT` + Role: `Coach`).
* **Request Parameters** (Query):
  * `page`, `limit` (pagination).
* **Response**: `200 OK`

---

## 10. Update Log Review Status

* **Endpoint**: `/logs/:type/:id/status`
* **HTTP Method**: `PATCH`
* **Description**: Marks a workout or nutrition log submitted by an assigned client as "Reviewed".
* **Authentication**: Required (`verifyJWT` + Role: `Coach`).
* **Request Parameters**:
  * `type`: Either `workout` or `nutrition`.
  * `id`: Log ObjectId.
* **Request Body**:
  ```json
  {
      "status": "reviewed"
  }
  ```
* **Response**: `200 OK`

---

## 11. Get Customer Details

* **Endpoint**: `/customer-details/:id`
* **HTTP Method**: `GET`
* **Description**: Returns full credentials and physical profile stats of a client on the roster.
* **Authentication**: Required (`verifyJWT` + Role: `Coach`).
* **Request Parameters**:
  * `id`: Client's User ObjectId.
* **Validation**:
  * `checkOwnership`: Asserts that the client is currently assigned to this coach.
* **Response**: `200 OK`

---

## 12. Submit Adherence Score

* **Endpoint**: `/adherence-score`
* **HTTP Method**: `POST`
* **Description**: Allows a coach to submit an adherence score and feedback notes for a client's specific training week.
* **Authentication**: Required (`verifyJWT` + Role: `Coach`).
* **Request Body**:
  ```json
  {
      "customerId": "603d2e2f1f1f1a1a1a1a1a1a",
      "weekStartDate": "2026-06-29T00:00:00.000Z",
      "score": 90,
      "feedback": "Perfect adherence to calorie bounds, but missed one lift.",
      "aiFeedback": "Consistency is high; minor adjustment applied to recovery."
  }
  ```
* **Validation**:
  * `customerId`: Required valid User ObjectId.
  * `weekStartDate`: Required date.
  * `score`: Required number between 0 and 100.
  * `feedback`: Optional string.
  * `aiFeedback`: Optional string.
* **Response**: `201 Created`
  ```json
  {
      "success": true,
      "message": "Adherence score submitted successfully.",
      "data": {
          "userId": "603d2e2f1f1f1a1a1a1a1a1a",
          "coachId": "603d2e2f1f1f1a1a1a1a1b1b",
          "weekStartDate": "2026-06-29T00:00:00.000Z",
          "score": 90,
          "feedback": "Perfect adherence to calorie bounds, but missed one lift."
      }
  }
  ```
* **Business Rules**:
  * Links the submission to both the coach and client.
  * Used for calculating long-term client adherence trends.
