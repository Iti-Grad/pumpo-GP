# Authentication API (`/api/v1/auth`)

Handles account registration, email verification, standard and social logins, passwords, and tokens.

---

## 1. Register User

* **Endpoint**: `/register`
* **HTTP Method**: `POST`
* **Description**: Registers a new customer account, hashes the password, creates a profile draft, and dispatches a verification token email.
* **Authentication**: None (Public). Rate limited.
* **Request Parameters**: None.
* **Request Body**:
  ```json
  {
      "fullName": "Jane Doe",
      "email": "janedoe@example.com",
      "username": "janedoe123",
      "password": "SecurePassword123!",
      "phoneNumber": "+1234567890"
  }
  ```
* **Validation**:
  * `email`: Required, must be a valid email format.
  * `username`: Required, lowercase, alphanumeric, 3-30 chars.
  * `password`: Required, minimum 6 characters.
  * `fullName`: Required, string.
  * `phoneNumber`: Optional, phone number format.
* **Response**: `201 Created`
  ```json
  {
      "success": true,
      "message": "User registered successfully. Please check your email for a verification link.",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1a1a1a",
          "username": "janedoe123",
          "email": "janedoe@example.com",
          "role": "Customer",
          "isEmailVerified": false,
          "profile": {
              "fullName": "Jane Doe",
              "phoneNumber": "+1234567890"
          }
      }
  }
  ```
* **Error Responses**:
  * `400 Bad Request`: Payload validation mismatch.
  * `409 Conflict`: Username or Email already registered.
* **Business Rules**:
  * Roles defaults to `Customer`.
  * Triggers a `USER_REGISTERED` notification to administrators.
* **Example Request**:
  `POST /api/v1/auth/register` with matching JSON payload.
* **Example Response**: `201 Created` as shown above.

---

## 2. Verify Email

* **Endpoint**: `/verify-email`
* **HTTP Method**: `POST`
* **Description**: Verifies a newly registered user's email address using the token emailed to them.
* **Authentication**: None (Public).
* **Request Parameters**: None.
* **Request Body**:
  ```json
  {
      "token": "a1b2c3d4e5f6..."
  }
  ```
* **Validation**:
  * `token`: Required string.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Email verified successfully.",
      "data": {}
  }
  ```
* **Error Responses**:
  * `400 Bad Request`: Invalid or expired verification token.
* **Business Rules**:
  * Validates token expiry (must be within 24 hours of generation).
* **Example Request**:
  `POST /api/v1/auth/verify-email` with token payload.
* **Example Response**: `200 OK` as shown above.

---

## 3. Login User

* **Endpoint**: `/login`
* **HTTP Method**: `POST`
* **Description**: Authenticates users using email/username/phone and password, returning tokens and setting httpOnly cookies.
* **Authentication**: None (Public). Rate limited.
* **Request Parameters**: None.
* **Request Body**:
  ```json
  {
      "email": "janedoe@example.com",
      "password": "SecurePassword123!"
  }
  ```
* **Validation**:
  * `email` / `username` / `phoneNumber`: At least one identifier is required.
  * `password`: Required string.
* **Response**: `200 OK`
  * **Headers**: `Set-Cookie: accessToken=...; HttpOnly;` and `Set-Cookie: refreshToken=...; HttpOnly;`
  ```json
  {
      "success": true,
      "message": "User logged in successfully.",
      "data": {
          "user": {
              "_id": "603d2e2f1f1f1a1a1a1a1a1a",
              "username": "janedoe123",
              "email": "janedoe@example.com",
              "role": "Customer"
          },
          "accessToken": "eyJhbGciOi...",
          "refreshToken": "eyJhbGciOi..."
      }
  }
  ```
* **Error Responses**:
  * `400 Bad Request`: Missing inputs.
  * `401 Unauthorized`: Invalid credentials, unverified email, or banned/restricted account status.
* **Business Rules**:
  * Supports login via phone number by querying the `Profile` collection first to resolve the associated `userId`.
* **Example Request**:
  `POST /api/v1/auth/login` with email/password payload.
* **Example Response**: `200 OK` as shown above.

---

## 4. Logout User

* **Endpoint**: `/logout`
* **HTTP Method**: `POST`
* **Description**: Invalidates the active JWT session by clearing cookies and removing the refresh token in the database.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters**: None.
* **Request Body**: None.
* **Validation**: None.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Logged out successfully.",
      "data": {}
  }
  ```
* **Error Responses**:
  * `401 Unauthorized`: Missing or invalid bearer token.
* **Business Rules**:
  * Deletes the user's `refreshToken` field from their database document.
* **Example Request**:
  `POST /api/v1/auth/logout` with bearer header.
* **Example Response**: `200 OK` as shown above.

---

## 5. Refresh Access Token

* **Endpoint**: `/refresh-token`
* **HTTP Method**: `POST`
* **Description**: Yields a fresh Access Token using a valid Refresh Token.
* **Authentication**: None (Uses Cookie or body payload).
* **Request Parameters**: None.
* **Request Body**:
  ```json
  {
      "refreshToken": "eyJhbGciOi..."
  }
  ```
* **Validation**:
  * `refreshToken`: Required string (if not present in cookies).
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Token refreshed successfully.",
      "data": {
          "accessToken": "eyJhbGciOi...",
          "refreshToken": "eyJhbGciOi..."
      }
  }
  ```
* **Error Responses**:
  * `401 Unauthorized`: Invalid or expired refresh token.
* **Business Rules**:
  * Compares signature and compares token string against the stored database hash.
* **Example Request**:
  `POST /api/v1/auth/refresh-token` with token payload.
* **Example Response**: `200 OK` as shown above.

---

## 6. Forgot Password

* **Endpoint**: `/forgot-password`
* **HTTP Method**: `POST`
* **Description**: Requests a password reset link to be sent to the user's email.
* **Authentication**: None (Public).
* **Request Parameters**: None.
* **Request Body**:
  ```json
  {
      "email": "janedoe@example.com"
  }
  ```
* **Validation**:
  * `email`: Required valid email string.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Password reset email sent successfully.",
      "data": {}
  }
  ```
* **Error Responses**:
  * `404 Not Found`: Email is not registered.
* **Business Rules**:
  * Generates a 32-byte hex token, hashes it, saves the hash and an expiry time (1 hour), and emails the plain reset URL.
* **Example Request**:
  `POST /api/v1/auth/forgot-password` with email payload.
* **Example Response**: `200 OK` as shown above.

---

## 7. Reset Password

* **Endpoint**: `/reset-password`
* **HTTP Method**: `POST`
* **Description**: Submits the password reset token along with the new password.
* **Authentication**: None (Public).
* **Request Parameters**: None.
* **Request Body**:
  ```json
  {
      "token": "b3c4d5...",
      "password": "NewSecurePassword123!"
  }
  ```
* **Validation**:
  * `token`: Required string.
  * `password`: Required, minimum 6 characters.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Password reset successfully.",
      "data": {}
  }
  ```
* **Error Responses**:
  * `400 Bad Request`: Expired or invalid token.
* **Business Rules**:
  * Matches the hashed token, verifies expiry, hashes the new password, and removes reset fields.
* **Example Request**:
  `POST /api/v1/auth/reset-password` with token/password payload.
* **Example Response**: `200 OK` as shown above.

---

## 8. Get Current User

* **Endpoint**: `/current-user`
* **HTTP Method**: `GET`
* **Description**: Returns credentials and profile details of the active JWT session.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters**: None.
* **Request Body**: None.
* **Validation**: None.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Current user retrieved successfully.",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1a1a1a",
          "username": "janedoe123",
          "email": "janedoe@example.com",
          "role": "Customer",
          "profile": {
              "fullName": "Jane Doe",
              "phoneNumber": "+1234567890",
              "coachId": null,
              "subscriptionPlan": "Free Tier",
              "subscriptionStatus": "inactive"
          }
      }
  }
  ```
* **Error Responses**:
  * `401 Unauthorized`: Token is missing or invalid.
* **Example Request**:
  `GET /api/v1/auth/current-user` with bearer header.
* **Example Response**: `200 OK` as shown above.

---

## 9. Google OAuth Login

* **Endpoint**: `/google`
* **HTTP Method**: `GET`
* **Description**: Initiates Google Consent redirects.
* **Authentication**: None (Public).
* **Request Parameters**: None.
* **Request Body**: None.
* **Response**: `302 Redirect` to Google Consent Server.

---

## 10. Google OAuth Callback

* **Endpoint**: `/google/callback`
* **HTTP Method**: `GET`
* **Description**: Catch callback from Google, processes login/signup, and redirects to client `/auth-success`.
* **Authentication**: Passport Google Strategy.
* **Response**: `302 Redirect` to `${CLIENT_URL}/auth-success?token=<ACCESS_TOKEN>`.
