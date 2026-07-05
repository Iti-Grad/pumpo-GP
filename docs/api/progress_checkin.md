# Progress & Check-In API

Handles progress photo indexing and the weekly physical assessment check-ins completed by clients.

---

## 1. Progress Photos API (`/api/v1/progress`)

Allows clients to register progress photo references uploaded to Supabase.

### 1.1 Upload Progress Photo Indexes
* **Endpoint**: `/`
* **HTTP Method**: `POST`
* **Description**: Records the public Supabase CDN URLs for a client's front, side, and back body images.
* **Authentication**: Required (`verifyJWT` + Role: `Customer`).
* **Request Body**:
  ```json
  {
      "frontImage": "https://vmapedsalnpwgpbccwaz.supabase.co/storage/v1/object/public/pdf-library/progress/1715-front.jpg",
      "sideImage": "https://vmapedsalnpwgpbccwaz.supabase.co/storage/v1/object/public/pdf-library/progress/1715-side.jpg",
      "backImage": "https://vmapedsalnpwgpbccwaz.supabase.co/storage/v1/object/public/pdf-library/progress/1715-back.jpg"
  }
  ```
* **Validation**:
  * `frontImage`: Required image URL.
  * `sideImage`: Required image URL.
  * `backImage`: Required image URL.
* **Response**: `201 Created`
  ```json
  {
      "success": true,
      "message": "Progress photo uploaded successfully",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1a7777",
          "userId": "603d2e2f1f1f1a1a1a1a1a1a",
          "coachId": "603d2e2f1f1f1a1a1a1a1b1b",
          "frontImage": "https://vmapedsalnpwgpbccwaz.supabase.co/storage/v1/object/public/pdf-library/progress/1715-front.jpg",
          "sideImage": "https://vmapedsalnpwgpbccwaz.supabase.co/storage/v1/object/public/pdf-library/progress/1715-side.jpg",
          "backImage": "https://vmapedsalnpwgpbccwaz.supabase.co/storage/v1/object/public/pdf-library/progress/1715-back.jpg",
          "date": "2026-07-06T00:00:00.000Z"
      }
  }
  ```

### 1.2 Get Progress Photos
* **Endpoint**: `/`
* **HTTP Method**: `GET`
* **Description**: Lists historical progress photos. Filters by role (Customer gets own, Coach gets assigned client's).
* **Authentication**: Required (`verifyJWT`).

---

## 2. Check-In API (`/api/v1/checkin`)

Weekly assessments submitted by clients to track weight progress and trigger automatic AI Analysis.

### 2.1 Submit Weekly Check-In
* **Endpoint**: `/`
* **HTTP Method**: `POST`
* **Description**: Saves check-in parameters and triggers immediate asynchronous AI progress analysis.
* **Authentication**: Required (`verifyJWT` + Role: `Customer`).
* **Request Body**:
  ```json
  {
      "weight": 78.5,
      "energyLevel": 4,
      "mood": 5,
      "notes": "Had a cold on Thursday but recovered well.",
      "progressPhotoId": "603d2e2f1f1f1a1a1a1a7777",
      "weekStartDate": "2026-06-29T00:00:00.000Z"
  }
  ```
* **Validation**:
  * `weight`: Required positive number (kg).
  * `energyLevel`: Required integer between 1 and 5.
  * `mood`: Required integer between 1 and 5.
  * `notes`: Optional string.
  * `progressPhotoId`: Optional valid ProgressPhoto ObjectId.
  * `weekStartDate`: Required date.
* **Response**: `201 Created`
  ```json
  {
      "success": true,
      "message": "Check-in submitted successfully.",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1a6666",
          "userId": "603d2e2f1f1f1a1a1a1a1a1a",
          "weight": 78.5,
          "energyLevel": 4,
          "mood": 5,
          "notes": "Had a cold on Thursday but recovered well.",
          "progressPhotoId": "603d2e2f1f1f1a1a1a1a7777",
          "weekStartDate": "2026-06-29T00:00:00.000Z"
      }
  }
  ```
* **Business Rules**:
  * Upon successful write, the backend invokes `AnalysisService.generateCheckinAnalysis(checkInId)`.
  * This dispatches log metrics to Langflow to construct the corresponding `AIAnalysis` document in the background.

### 2.2 Get Check-In AI Analysis
* **Endpoint**: `/:id/analysis`
* **HTTP Method**: `GET`
* **Description**: Retrieves the AI analysis document generated for a specific check-in.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters**:
  * `id`: Check-in ObjectId (in URL).
* **Validation**:
  * `checkOwnership`: Verifies that the client owns the check-in, or the coach is assigned, or user is Admin.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "AI Analysis retrieved successfully.",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1a0000",
          "checkInId": "603d2e2f1f1f1a1a1a1a6666",
          "userId": "603d2e2f1f1f1a1a1a1a1a1a",
          "workoutAdherence": 85,
          "nutritionAdherence": 95,
          "adherenceScore": 90,
          "summary": "Excellent week. Caloric targets were consistently met. Completed 3 of 4 planned sessions.",
          "strengths": ["High caloric compliance", "Consistent meal logs"],
          "weaknesses": ["Missed workout session on Wednesday"],
          "riskLevel": "Low",
          "recommendations": []
      }
  }
  ```
