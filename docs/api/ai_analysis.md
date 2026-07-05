# AI Diagnostics & Adjustments API

Endpoints that orchestrate analytics queries, AI client diagnostics, recommendations generation, and plan-adjustment workflows.

---

## 1. Analytics API (`/api/v1/analytics`)

Extracts historical logs compliance and averages.

### 1.1 Get Workout Analytics
* **Endpoint**: `/workouts`
* **HTTP Method**: `GET`
* **Description**: Aggregates workout logs over a specific period.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters** (Query):
  * `userId`: Optional target client ID.
  * `startDate` & `endDate`: Optional ISO query window.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Workout analytics retrieved successfully.",
      "data": {
          "completedSessions": 14,
          "missedSessions": 2,
          "complianceRatio": 87.5
      }
  }
  ```

### 1.2 Get Monthly AI Context
* **Endpoint**: `/context/:userId`
* **HTTP Method**: `GET`
* **Description**: Compiles a user's physical, workout, and nutrition details over the last 30 days into a plaintext prompt context.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters**:
  * `userId`: Client User ObjectId (in URL).
* **Response**: `200 OK`

---

## 2. Monthly AI Analysis (`/api/v1/analysis`)

Triggers deeper monthly client reviews.

### 2.1 Trigger Monthly Analysis
* **Endpoint**: `/:customerId`
* **HTTP Method**: `POST`
* **Description**: Dispatches a 30-day compliance prompt to Langflow, creating or updating the client's `AIAnalysis` document.
* **Authentication**: Required (`verifyJWT` + Role: `Coach` or `Admin`).
* **Request Parameters**:
  * `customerId`: Client User ObjectId (in URL).
* **Validation**:
  * `checkCoachCustomerAccess`: Asserts that the coach owns an active subscription package linked to the client's profile.
* **Response**: `200/201 OK`
  ```json
  {
      "success": true,
      "message": "Monthly AI Analysis generated successfully.",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1a0000",
          "userId": "603d2e2f1f1f1a1a1a1a1a1a",
          "workoutAdherence": 80,
          "nutritionAdherence": 90,
          "adherenceScore": 85,
          "summary": "AI generated summary here...",
          "strengths": ["Consistent tracking"],
          "weaknesses": ["Missed leg sessions"],
          "riskLevel": "Medium"
      }
  }
  ```

### 2.2 Generate Recommendations
* **Endpoint**: `/:customerId/recommendations`
* **HTTP Method**: `POST`
* **Description**: Evaluates the latest `AIAnalysis` and dispatches a Langflow prompt to append recommendations.
* **Authentication**: Required (`verifyJWT` + Role: `Coach` or `Admin`).
* **Request Parameters**:
  * `customerId`: Client User ObjectId (in URL).
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "AI Recommendations generated successfully.",
      "data": {
          "analysisId": "603d2e2f1f1f1a1a1a1a0000",
          "recommendations": [
              "Increase daily protein intake by 15g.",
              "Reduce squat target weights by 5kg to improve form."
          ]
      }
  }
  ```
* **Business Rules**:
  * An `AIAnalysis` document must be generated before recommendations can be requested.

### 2.3 Generate Plan Adjustment Proposal
* **Endpoint**: `/:customerId/plan-adjustment`
* **HTTP Method**: `POST`
* **Description**: Merges active plan setups with AI recommendations to compile specific set, rep, weight, or calorie changes.
* **Authentication**: Required (`verifyJWT` + Role: `Coach` or `Admin`).
* **Request Parameters**:
  * `customerId`: Client User ObjectId (in URL).
* **Response**: `201 Created`
  ```json
  {
      "success": true,
      "message": "Plan adjustment proposal generated successfully.",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1a8899",
          "userId": "603d2e2f1f1f1a1a1a1a1a1a",
          "analysisId": "603d2e2f1f1f1a1a1a1a0000",
          "currentPlanId": "603d2e2f1f1f1a1a1a1a5555",
          "planVersion": 1,
          "status": "pending",
          "summary": "Suggested updates to support hypertrophy.",
          "workoutChanges": [
              {
                  "exercise": "Squat",
                  "changeType": "Target Weight",
                  "suggestedValue": 95
              }
          ],
          "nutritionChanges": [
              {
                  "field": "targetCalories",
                  "suggestedValue": 2900
              }
          ]
      }
  }
  ```

---

## 3. Plan Adjustments Approvals (`/api/v1/plan-adjustments`)

Reviewing and executing plan adjustment drafts.

### 3.1 Approve Proposal
* **Endpoint**: `/:adjustmentId/approve`
* **HTTP Method**: `POST`
* **Description**: Executes proposal changes, automatically cloning workout/nutrition templates, updating plan references, and incrementing version counters.
* **Authentication**: Required (`verifyJWT` + Role: `Coach` or `Admin`).
* **Request Parameters**:
  * `adjustmentId`: Proposal ObjectId (in URL).
* **Request Body**:
  ```json
  {
      "coachNotes": "Approved changes, let's track the response."
  }
  ```
* **Validation**:
  * `checkCoachAdjustmentAccess`: Verifies that the coach is authorized to update plans for this client.
  * **Optimistic Lock**: Rejects request with `409 Conflict` if the proposal version doesn't match the client's current plan version.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Plan adjustment approved and applied successfully.",
      "data": {
          "_id": "603d2e2f1f1f1a1a1a1a5555",
          "currentVersion": 2,
          "workoutPlanId": "603d2e2f1f1f1a1a1a1a6600",
          "nutritionPlanId": "603d2e2f1f1f1a1a1a1a7700"
      }
  }
  ```

### 3.2 Reject Proposal
* **Endpoint**: `/:adjustmentId/reject`
* **HTTP Method**: `POST`
* **Description**: Rejects proposal updates.
* **Authentication**: Required (`verifyJWT` + Role: `Coach` or `Admin`).
* **Request Parameters**:
  * `adjustmentId`: Proposal ObjectId (in URL).
* **Request Body**:
  ```json
  {
      "coachNotes": "Client feels comfortable with current weights."
  }
  ```
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Plan adjustment proposal rejected.",
      "data": {
          "status": "rejected"
      }
  }
  ```
