# Notifications API (`/api/v1/notifications`)

Manages client inbox notifications, read toggles, and administrative pruning.

---

## 1. Get Notifications

* **Endpoint**: `/`
* **HTTP Method**: `GET`
* **Description**: Retrieves all notifications received by the logged-in user, sorted by date in reverse chronological order.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters** (Query):
  * `page`: Optional number (default 1).
  * `limit`: Optional number (default 10).
  * `read`: Optional boolean filter (e.g. `true` or `false` to filter by read status).
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Notifications retrieved successfully.",
      "data": {
          "docs": [
              {
                  "_id": "603d2e2f1f1f1a1a1a1an111",
                  "recipientId": "603d2e2f1f1f1a1a1a1a1a1a",
                  "senderId": {
                      "_id": "603d2e2f1f1f1a1a1a1a1b1b",
                      "username": "coachmark"
                  },
                  "type": "COACH_ASSIGNED",
                  "title": "Coach Assigned",
                  "message": "You have been assigned to Coach Mark Fletcher.",
                  "isRead": false,
                  "createdAt": "2026-07-05T08:00:00.000Z"
              }
          ],
          "totalDocs": 1,
          "totalPages": 1
      }
  }
  ```

---

## 2. Mark Single Notification as Read

* **Endpoint**: `/:id/read`
* **HTTP Method**: `PATCH`
* **Description**: Marks a specific notification in the user's inbox as read.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters**:
  * `id`: Notification ObjectId (in URL).
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Notification marked as read successfully.",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1an111",
          "isRead": true
      }
  }
  ```
* **Business Rules**:
  * The active user must be the `recipientId` of the target notification.

---

## 3. Mark All Notifications as Read

* **Endpoint**: `/read-all`
* **HTTP Method**: `PATCH`
* **Description**: Marks all unread notifications in the user's inbox as read.
* **Authentication**: Required (`verifyJWT`).
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "All notifications marked as read.",
      "data": {}
  }
  ```

---

## 4. Delete All Notifications for User (Admin Only)

* **Endpoint**: `/admin/users/:userId`
* **HTTP Method**: `DELETE`
* **Description**: Prunes the entire notification database records associated with a specific user.
* **Authentication**: Required (`verifyJWT` + Role: `Admin`).
* **Request Parameters**:
  * `userId`: The target user's ObjectId.
* **Response**: `200 OK`

---

## 5. Delete One Notification for User (Admin Only)

* **Endpoint**: `/admin/users/:userId/:notificationId`
* **HTTP Method**: `DELETE`
* **Description**: Deletes a single specific notification document.
* **Authentication**: Required (`verifyJWT` + Role: `Admin`).
* **Request Parameters**:
  * `userId`: Target user's ObjectId.
  * `notificationId`: Target notification's ObjectId.
* **Response**: `200 OK`
