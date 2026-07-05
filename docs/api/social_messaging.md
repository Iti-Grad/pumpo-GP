# Social & Connections API

Endpoints handling social network connections, community feed posts, likes, and comment threads.

---

## 1. Connections API (`/api/v1/connections`)

Manages client relationships on the platform.

### 1.1 List Connections
* **Endpoint**: `/`
* **HTTP Method**: `GET`
* **Description**: Lists all accepted connections for the authenticated user, complete with names and avatars.
* **Authentication**: Required (`verifyJWT`).
* **Response**: `200 OK`

### 1.2 List Pending Requests
* **Endpoint**: `/pending`
* **HTTP Method**: `GET`
* **Description**: Returns connection requests received that are awaiting approval.
* **Authentication**: Required (`verifyJWT`).
* **Response**: `200 OK`

### 1.3 Send Connection Request
* **Endpoint**: `/:userId`
* **HTTP Method**: `POST`
* **Description**: Dispatches a connection request to a target user.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters**:
  * `userId`: Receiver's User ObjectId.
* **Response**: `201 Created`
* **Business Rules**:
  * Cannot connect with oneself.
  * Cannot request if an active connection or request already exists.
  * Purges any old connection-related notification before emitting a fresh `CONNECTION_REQUEST` alert.

### 1.4 Accept Connection Request
* **Endpoint**: `/:userId/accept`
* **HTTP Method**: `PATCH`
* **Description**: Accepts a pending incoming connection request.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters**:
  * `userId`: Requester's User ObjectId.
* **Response**: `200 OK`
* **Business Rules**:
  * Updates connection status in DB.
  * Emits `CONNECTION_ACCEPTED` real-time alert to original sender.

---

## 2. Community API (`/api/v1/community`)

Manages social feed timelines.

### 2.1 Get Feed Posts
* **Endpoint**: `/posts`
* **HTTP Method**: `GET`
* **Description**: Returns public posts, enriched with likes count, comment count, author info, and a boolean indicating if the active user liked the post.
* **Authentication**: Required (`verifyJWT`).
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Posts retrieved successfully.",
      "data": [
          {
              "_id": "603d2e2f1f1f1a1a1a1ae111",
              "content": "Just completed my morning cardio!",
              "imageUrl": "https://...",
              "likesCount": 5,
              "commentsCount": 2,
              "isLiked": true,
              "author": {
                  "fullName": "Jane Doe",
                  "avatar": "https://...",
                  "role": "Customer"
              }
          }
      ]
  }
  ```

### 2.2 Create Post
* **Endpoint**: `/posts`
* **HTTP Method**: `POST`
* **Description**: Publishes a feed post.
* **Authentication**: Required (`verifyJWT`).
* **Request Body**: `Multipart/FormData` containing:
  * `image`: Optional image attachment (JPG/PNG/WebP, max 5MB).
  * `content`: Required string.
  * `visibility`: Optional string (`public` or `connections`).
* **Response**: `201 Created`

### 2.3 Toggle Post Like
* **Endpoint**: `/posts/:id/like`
* **HTTP Method**: `POST`
* **Description**: Toggles user like status on a post.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters**:
  * `id`: Post ObjectId (in URL).
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Like updated successfully.",
      "data": {
          "likesCount": 6,
          "isLiked": true
      }
  }
  ```

### 2.4 Add Comment
* **Endpoint**: `/posts/:id/comments`
* **HTTP Method**: `POST`
* **Description**: Appends a comment to a feed post.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters**:
  * `id`: Post ObjectId (in URL).
* **Request Body**:
  ```json
  {
      "content": "Awesome job! Keep going."
  }
  ```
* **Response**: `201 Created`
  ```json
  {
      "success": true,
      "message": "Comment added successfully.",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1ae999",
          "postId": "603d2e2f1f1f1a1a1a1ae111",
          "content": "Awesome job! Keep going.",
          "author": {
              "fullName": "Mark Fletcher"
          }
      }
  }
  ```
* **Business Rules**:
  * Emits `POST_COMMENTED` notification alert to the post author.
