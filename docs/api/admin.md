# Admin Control API (`/api/v1/admin`)

Endpoints reserved for platform administrators to moderate content, inspect payment ledgers, adjust client subscriptions, and restrict users.

---

## 1. Dashboard & Statistics

### 1.1 Get Platform Summary
* **Endpoint**: `/summary`
* **HTTP Method**: `GET`
* **Description**: Returns quick KPI counts for the administrator home panel.
* **Authentication**: Required (`verifyJWT` + Role: `Admin`).
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Admin summary retrieved successfully.",
      "data": {
          "totalUsers": 120,
          "totalCoaches": 15,
          "activeSubscriptions": 42,
          "monthlyRevenue": 4899.50
      }
  }
  ```

### 1.2 Get Revenue Statistics
* **Endpoint**: `/revenue-stats`
* **HTTP Method**: `GET`
* **Description**: Aggregates historical revenue splits.
* **Authentication**: Required (`verifyJWT` + Role: `Admin`).
* **Response**: `200 OK`

---

## 2. User & Roster Management

### 2.1 Update User Status (Restrict / Ban)
* **Endpoint**: `/users/:id/status`
* **HTTP Method**: `PATCH`
* **Description**: Restricts or restores a user account, automatically severing real-time WebSocket socket connections if banned.
* **Authentication**: Required (`verifyJWT` + Role: `Admin`).
* **Request Parameters**:
  * `id`: Target user's ObjectId.
* **Request Body**:
  ```json
  {
      "isRestricted": true,
      "restrictionReason": "Violating community feed guidelines."
  }
  ```
* **Validation**:
  * `isRestricted`: Required boolean.
  * `restrictionReason`: Required string if `isRestricted` is true.
* **Response**: `200 OK`
* **Business Rules**:
  * If `isRestricted` is set to `true`, the server triggers `disconnectUser(userId)` to locate and sever all active socket.io instances belonging to the banned client.

---

## 3. Subscription Overrides

### 3.1 Manually Assign Subscription
* **Endpoint**: `/subscriptions/assign`
* **HTTP Method**: `POST`
* **Description**: Bypasses Stripe to manually link a customer to a coach package.
* **Authentication**: Required (`verifyJWT` + Role: `Admin`).
* **Request Body**:
  ```json
  {
      "customerId": "603d2e2f1f1f1a1a1a1a1a1a",
      "coachId": "603d2e2f1f1f1a1a1a1a1b1b",
      "packageId": "603d2e2f1f1f1a1a1a1a3333"
  }
  ```
* **Response**: `200 OK`

### 3.2 Transfer Subscription
* **Endpoint**: `/subscriptions/transfer`
* **HTTP Method**: `POST`
* **Description**: Moves an active client subscription from one coach to another.
* **Authentication**: Required (`verifyJWT` + Role: `Admin`).
* **Request Body**:
  ```json
  {
      "customerId": "603d2e2f1f1f1a1a1a1a1a1a",
      "newCoachId": "603d2e2f1f1f1a1a1a1a1c1c"
  }
  ```
* **Response**: `200 OK`
* **Business Rules**:
  * Updates both the active `Subscription` record and the customer's `Profile` coach link.

---

## 4. Community Feed Moderation

### 4.1 Delete Post
* **Endpoint**: `/posts/:id`
* **HTTP Method**: `DELETE`
* **Description**: Forcefully removes a community post and cleans up images stored in Supabase.
* **Authentication**: Required (`verifyJWT` + Role: `Admin`).
* **Request Parameters**:
  * `id`: Post ObjectId (in URL).
* **Response**: `200 OK`

### 4.2 Delete Comment
* **Endpoint**: `/comments/:id`
* **HTTP Method**: `DELETE`
* **Description**: Moderates and deletes a comment from any feed post.
* **Authentication**: Required (`verifyJWT` + Role: `Admin`).
* **Request Parameters**:
  * `id`: Comment ObjectId (in URL).
* **Response**: `200 OK`
