# User & Profile API (`/api/v1/users`)

Provides endpoints to query public coaches and manage personal profile metadata, address books, and avatars.

---

## 1. Get Coaches List

* **Endpoint**: `/coaches`
* **HTTP Method**: `GET`
* **Description**: Queries all registered coaches, returning their populated profile details.
* **Authentication**: None (Public).
* **Request Parameters**: None.
* **Request Body**: None.
* **Validation**: None.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Coaches retrieved successfully.",
      "data": [
          {
              "_id": "603d2e2f1f1f1a1a1a1a1b1b",
              "username": "coachmark",
              "email": "mark@pumpo.com",
              "role": "Coach",
              "profile": {
                  "fullName": "Mark Fletcher",
                  "bio": "Certified strength coach with 8 years experience.",
                  "experience": 8,
                  "certifications": ["NASM-PES", "CSCS"],
                  "specializations": ["Strength", "Bodybuilding"]
              }
          }
      ]
  }
  ```
* **Error Responses**: None (returns empty array if no coaches exist).
* **Example Request**:
  `GET /api/v1/users/coaches`
* **Example Response**: `200 OK` as shown above.

---

## 2. Get Coach by ID

* **Endpoint**: `/coaches/:id`
* **HTTP Method**: `GET`
* **Description**: Retrieves a single coach's profile details.
* **Authentication**: None (Public).
* **Request Parameters**:
  * `id`: Coach's User object ID (in URL).
* **Request Body**: None.
* **Validation**:
  * `id`: Must be a valid 24-character hexadecimal MongoDB ObjectId.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Coach details retrieved successfully.",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1a1b1b",
          "username": "coachmark",
          "email": "mark@pumpo.com",
          "profile": {
              "fullName": "Mark Fletcher",
              "bio": "Certified strength coach with 8 years experience.",
              "experience": 8,
              "certifications": ["NASM-PES", "CSCS"],
              "specializations": ["Strength", "Bodybuilding"]
          }
      }
  }
  ```
* **Error Responses**:
  * `400 Bad Request`: Invalid ObjectId.
  * `404 Not Found`: Coach not found.
* **Example Request**:
  `GET /api/v1/users/coaches/603d2e2f1f1f1a1a1a1a1b1b`
* **Example Response**: `200 OK` as shown above.

---

## 3. Get Personal Profile

* **Endpoint**: `/profile`
* **HTTP Method**: `GET`
* **Description**: Retrieves the active user's Profile document.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters**: None.
* **Request Body**: None.
* **Validation**: None.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "User profile retrieved successfully.",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1a1111",
          "userId": "603d2e2f1f1f1a1a1a1a1a1a",
          "fullName": "Jane Doe",
          "phoneNumber": "+1234567890",
          "subscriptionPlan": "Free Tier",
          "subscriptionStatus": "inactive",
          "age": 28,
          "weight": 65,
          "height": 168,
          "gender": "Female",
          "fitnessGoal": "Fat Loss",
          "addresses": []
      }
  }
  ```
* **Error Responses**:
  * `401 Unauthorized`: Token is missing or invalid.
  * `404 Not Found`: Profile document not found.
* **Example Request**:
  `GET /api/v1/users/profile` with bearer header.
* **Example Response**: `200 OK` as shown above.

---

## 4. Update Profile

* **Endpoint**: `/update-profile`
* **HTTP Method**: `PATCH`
* **Description**: Modifies biography, goals, contact details, or physical stats on the active user's profile.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters**: None.
* **Request Body**:
  ```json
  {
      "fullName": "Jane Doe Updated",
      "age": 29,
      "weight": 63,
      "height": 168,
      "gender": "Female",
      "fitnessGoal": "Strength Building",
      "medicalConditions": "None",
      "phoneNumber": "+1098765432"
  }
  ```
* **Validation**:
  * `fullName`: Optional string.
  * `age`: Optional number (min 1).
  * `weight`: Optional number (min 1).
  * `height`: Optional number (min 1).
  * `gender`: Optional string (`Male`, `Female`, `Other`).
  * `fitnessGoal`: Optional string.
  * `phoneNumber`: Optional phone number.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Profile updated successfully.",
      "data": {
          "fullName": "Jane Doe Updated",
          "age": 29,
          "weight": 63,
          "height": 168,
          "gender": "Female",
          "fitnessGoal": "Strength Building",
          "phoneNumber": "+1098765432"
      }
  }
  ```
* **Error Responses**:
  * `400 Bad Request`: Validation constraints failed.
  * `401 Unauthorized`: Token invalid.
* **Business Rules**:
  * Updates only write to the user's `Profile` document, keeping the core `User` model lightweight.
* **Example Request**:
  `PATCH /api/v1/users/update-profile` with partial payload.
* **Example Response**: `200 OK` as shown above.

---

## 5. Add Address

* **Endpoint**: `/address`
* **HTTP Method**: `POST`
* **Description**: Appends a new shipping/billing address to the user's profile address array.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters**: None.
* **Request Body**:
  ```json
  {
      "addressLine1": "123 Main St",
      "city": "Dallas",
      "state": "TX",
      "postalCode": "75001",
      "country": "USA",
      "isDefault": true
  }
  ```
* **Validation**:
  * `addressLine1`: Required string.
  * `city`: Required string.
  * `state`: Required string.
  * `postalCode`: Required string.
  * `country`: Required string.
  * `isDefault`: Optional boolean.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Address updated successfully.",
      "data": {
          "addresses": [
              {
                  "addressLine1": "123 Main St",
                  "city": "Dallas",
                  "state": "TX",
                  "postalCode": "75001",
                  "country": "USA",
                  "isDefault": true,
                  "_id": "603d2e2f1f1f1a1a1a1a4444"
              }
          ]
      }
  }
  ```
* **Error Responses**:
  * `400 Bad Request`: Missing mandatory address parameters.
* **Business Rules**:
  * If `isDefault` is set to `true`, the server automatically sets all other addresses in the array to `isDefault: false`.
* **Example Request**:
  `POST /api/v1/users/address` with address payload.
* **Example Response**: `200 OK` as shown above.

---

## 6. Upload Avatar

* **Endpoint**: `/avatar`
* **HTTP Method**: `PATCH`
* **Description**: Uploads a profile picture, saves it to Supabase Storage, and updates the profile's avatar URL.
* **Authentication**: Required (`verifyJWT`).
* **Request Body**: `Multipart/FormData` containing `avatar` file.
* **Validation**:
  * Must be single file attached to the key `avatar`.
  * Allowed Mime Types: `image/jpeg`, `image/png`, `image/webp`.
  * File size: Maximum 5MB.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Avatar uploaded successfully.",
      "data": {
          "avatar": "https://vmapedsalnpwgpbccwaz.supabase.co/storage/v1/object/public/pdf-library/1715000000-avatar_img.png"
      }
  }
  ```
* **Error Responses**:
  * `400 Bad Request`: Missing file, file size limit exceeded, or unsupported format.
* **Example Request**:
  `PATCH /api/v1/users/avatar` with binary file attached to `avatar` form-data key.
* **Example Response**: `200 OK` as shown above.
