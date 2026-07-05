# Updated Pumpo Entity Relationship Diagram (ERD) Specification

This document details the updated database architecture of the Pumpo platform, reflecting the core collections, relationships, constraints, indexes, and the newly added fitness plans, progress tracking entities, dedicated Check-In collection, AI Analysis results, and clean backend API field changes.

---

## 1. Entity-Relationship Diagram

The database structure relies on MongoDB collections managed via Mongoose. The diagram below illustrates the complete updated entity relationship model, including the newly introduced workout plans, nutrition plans, progress photos, dedicated weekly check-ins, automated AI analyses, coach reviews, corrected notification fields, subscription columns, and clean direct database fields.

```mermaid
erDiagram
    User {
        ObjectId _id PK
        string username UK
        string email UK
        string password
        string googleId UK
        string role
        string refreshToken
        boolean isEmailVerified
        boolean isDeleted
        boolean isRestricted
        string restrictionReason
        Date createdAt
        Date updatedAt
    }

    UserProfile {
        ObjectId _id PK
        ObjectId userId FK
        string fullName
        string phone
        string avatar
        ObjectId coachId FK
        string subscriptionPlan
        string subscriptionStatus
        number age
        number weight
        number height
        string gender
        string medicalConditions
        string fitnessGoal
        Date createdAt
        Date updatedAt
    }

    User ||--|| UserProfile : "userId (One-to-One)"
    User ||--o{ UserProfile : "coachId (Many-to-One)"

    UserProfile ||--o{ Address : "addresses (One-to-Many embedded)"
    Address {
        string addressLine1
        string addressLine2
        string city
        string state
        string postalCode
        string country
        boolean isDefault
    }

    Plan {
        ObjectId _id PK
        ObjectId coachId FK
        ObjectId customerId FK
        ObjectId workoutPlanId FK
        ObjectId nutritionPlanId FK
        string title
        string goal
        number plannedSessions
        Date startDate
        Date endDate
        string status
        Date createdAt
        Date updatedAt
    }

    User ||--o{ Plan : "coachId (One-to-Many)"
    User ||--o{ Plan : "customerId (One-to-Many)"
    WorkoutPlan ||--o| Plan : "workoutPlanId (One-to-One Active Assignment)"
    NutritionPlan ||--o| Plan : "nutritionPlanId (One-to-One Active Assignment)"


    WorkoutPlan {
        ObjectId _id PK
        ObjectId coachId FK
        ObjectId customerId FK
        string title
        string description
        Date startDate
        Date endDate
        string status
        Date createdAt
        Date updatedAt
    }
    User ||--o{ WorkoutPlan : "coachId (One-to-Many)"
    User ||--o{ WorkoutPlan : "customerId (One-to-Many)"

    WorkoutPlan ||--o{ PlanExercise : "exercises (One-to-Many embedded)"
    PlanExercise {
        string exerciseName
        number sets
        string reps
        number targetWeight
        string notes
    }

    WorkoutLog {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId coachId FK
        Date date
        string overallNotes
        string status
        Date createdAt
        Date updatedAt
    }
    User ||--o{ WorkoutLog : "userId (One-to-Many)"
    User ||--o{ WorkoutLog : "coachId (One-to-Many)"

    WorkoutLog ||--o{ LoggedExercise : "exercises (One-to-Many embedded)"
    LoggedExercise {
        string exerciseName
        number sets
        number reps
        number weight
        string notes
    }

    NutritionPlan {
        ObjectId _id PK
        ObjectId coachId FK
        ObjectId customerId FK
        string title
        string description
        number targetCalories
        number targetProtein
        number targetCarbs
        number targetFats
        number targetWater
        Date startDate
        Date endDate
        string status
        Date createdAt
        Date updatedAt
    }
    User ||--o{ NutritionPlan : "coachId (One-to-Many)"
    User ||--o{ NutritionPlan : "customerId (One-to-Many)"

    NutritionPlan ||--o{ PlanMeal : "meals (One-to-Many embedded)"
    PlanMeal {
        string mealName
        string_array foods
        number calories
        number protein
        number carbs
        number fat
    }

    NutritionLog {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId coachId FK
        Date date
        number totalDailyCalories
        string status
        Date createdAt
        Date updatedAt
    }
    User ||--o{ NutritionLog : "userId (One-to-Many)"
    User ||--o{ NutritionLog : "coachId (One-to-Many)"

    NutritionLog ||--o{ LoggedMeal : "meals (One-to-Many embedded)"
    LoggedMeal {
        string mealName
        string_array foods
        number calories
        number protein
        number carbs
        number fat
    }

    ProgressPhoto {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId coachId FK
        string frontImage
        string sideImage
        string backImage
        Date date
        Date createdAt
        Date updatedAt
    }
    User ||--o{ ProgressPhoto : "userId (One-to-Many)"
    User ||--o{ ProgressPhoto : "coachId (One-to-Many)"

    CheckIn {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId coachId FK
        Date weekStartDate
        number weight
        number energyLevel
        string mood
        string notes
        ObjectId progressPhotoId FK
        Date createdAt
        Date updatedAt
    }
    User ||--o{ CheckIn : "userId (One-to-Many)"
    User ||--o{ CheckIn : "coachId (One-to-Many)"
    ProgressPhoto ||--o| CheckIn : "progressPhotoId (Optional)"

    AIAnalysis {
        ObjectId _id PK
        ObjectId checkInId FK
        ObjectId userId FK
        number workoutAdherence
        number nutritionAdherence
        number adherenceScore
        string summary
        string_array strengths
        string_array weaknesses
        string_array recommendations
        string workoutAdjustment
        string nutritionAdjustment
        string riskLevel
        Date generatedAt
    }
    CheckIn ||--|| AIAnalysis : "checkInId (One-to-One)"
    User ||--o{ AIAnalysis : "userId (One-to-Many)"

    Payment {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId coachId FK
        number amount
        string paymentMethod
        string status
        string transactionId UK
        Date createdAt
        Date updatedAt
    }
    User ||--o{ Payment : "userId (One-to-Many)"
    User ||--o{ Payment : "coachId (One-to-Many)"

    AdherenceScore {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId coachId FK
        ObjectId checkInId FK
        Date weekStartDate
        number workoutAdherence
        number nutritionAdherence
        number adherenceScore
        string feedback
        Date createdAt
        Date updatedAt
    }
    User ||--o{ AdherenceScore : "userId (One-to-Many)"
    User ||--o{ AdherenceScore : "coachId (One-to-Many)"
    CheckIn ||--o| AdherenceScore : "checkInId (Optional One-to-One)"

    KnowledgeBase {
        ObjectId _id PK
        ObjectId coachId FK
        string title
        string fileUrl
        string category
        Date createdAt
        Date updatedAt
    }
    User ||--o{ KnowledgeBase : "coachId (One-to-Many)"

    Notification {
        ObjectId _id PK
        ObjectId recipientId FK
        ObjectId senderId FK
        string type
        string title
        string message
        Mixed metadata
        boolean isRead
        Date createdAt
        Date updatedAt
    }
    User ||--o{ Notification : "recipientId (One-to-Many)"
    User ||--o{ Notification : "senderId (One-to-Many)"
```

---

## 2. Updated & New Collection Schemas

### 2.1 Plan Collection (`plans`) [NEW]
Acts as the central assigned program for a customer, linking workout and nutrition plans together into a unified coaching phase.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Unique plan identifier. |
| `coachId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing the Coach who created the plan. |
| `customerId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing the Customer assigned to the plan. |
| `workoutPlanId` | ObjectId | Reference (`WorkoutPlan`), Indexed | FK referencing the active workout routine. |
| `nutritionPlanId` | ObjectId | Reference (`NutritionPlan`), Indexed | FK referencing the active nutrition diet. |
| `title` | String | Required, Trimmed | Title of the coaching phase (e.g., "Summer Shred"). |
| `goal` | String | Required | Primary goal of this plan phase. |
| `plannedSessions` | Number | Required, Positive | Total expected workout sessions in this plan. |
| `startDate` | Date | Required, Indexed | Commencement date. |
| `endDate` | Date | Required, Indexed | Expiry date. |
| `status` | String | Required, Enum, Indexed | Options: `"active"`, `"completed"`, `"cancelled"`. Defaults to `"active"`. |
| `createdAt` | Date | Auto-generated | Plan creation timestamp. |
| `updatedAt` | Date | Auto-generated | Plan update timestamp. |

---

### 2.2 Workout Plans Collection (`workoutplans`) [NEW]
Stores weekly workout structures prescribed by a Coach and assigned to a Customer.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Unique plan identifier. |
| `coachId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing the Coach who created the plan. |
| `customerId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing the Customer assigned to the plan. |
| `title` | String | Required, Trimmed | Plan header/title (e.g., "Strength Hypertrophy Phase 1"). |
| `description` | String | Optional | Description/notes about the phase. |
| `exercises` | Array | Embedded Subdocuments | Prescribed training day exercises (detailed below). |
| `startDate` | Date | Required, Indexed | The day the plan takes effect. |
| `endDate` | Date | Required, Indexed | The day the plan expires. |
| `status` | String | Required, Enum, Indexed | Options: `"active"`, `"completed"`, `"cancelled"`. Defaults to `"active"`. |
| `createdAt` | Date | Auto-generated | Plan creation timestamp. |
| `updatedAt` | Date | Auto-generated | Plan update timestamp. |

#### Embedded Schema: PlanExercise
*   `exerciseName` (String, Required): Name of exercise (e.g. Back Squat).
*   `sets` (Number, Required): Prescribed sets count.
*   `reps` (String, Required): Prescribed repetitions (supports ranges, e.g. "8-10" or "10/ea").
*   `targetWeight` (Number, Optional): Target weight (kg) or percentage representation.
*   `notes` (String, Optional): Coach instruction notes.

---

### 2.3 Nutrition Plans Collection (`nutritionplans`) [NEW]
Defines custom meal allocations and daily macro targets prescribed by a Coach.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Unique plan identifier. |
| `coachId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing the Coach who created the plan. |
| `customerId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing the Customer assigned to the plan. |
| `title` | String | Required, Trimmed | Plan title (e.g., "Ketogenic Bulk Target"). |
| `description` | String | Optional | Diet plan notes. |
| `meals` | Array | Embedded Subdocuments | Prescribed daily meal outlines (detailed below). |
| `targetCalories` | Number | Required, Positive | Daily calories target (kcal). |
| `targetProtein` | Number | Optional, Positive | Daily protein target (grams). |
| `targetCarbs` | Number | Optional, Positive | Daily carbs target (grams). |
| `targetFats` | Number | Optional, Positive | Daily fats target (grams). |
| `targetWater` | Number | Optional, Positive | Daily hydration target (liters). |
| `startDate` | Date | Required, Indexed | Commencement date. |
| `endDate` | Date | Required, Indexed | Expiry date. |
| `status` | String | Required, Enum, Indexed | Options: `"active"`, `"completed"`, `"cancelled"`. Defaults to `"active"`. |
| `createdAt` | Date | Auto-generated | Plan creation timestamp. |
| `updatedAt` | Date | Auto-generated | Plan update timestamp. |

#### Embedded Schema: PlanMeal
*   `mealName` (String, Required): Name of meal (e.g. Breakfast).
*   `foods` (Array of Strings): Recommended ingredients or food items.
*   `calories` (Number, Optional): Expected meal calories.
*   `protein` (Number, Optional): Expected protein (grams).
*   `carbs` (Number, Optional): Expected carbs (grams).
*   `fat` (Number, Optional): Expected fats (grams).

---

### 2.4 Progress Photos Collection (`progressphotos`) [NEW]
Allows Customers to upload weekly physical shape update images to Supabase storage.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Photo record ID. |
| `userId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing the Customer uploading photos. |
| `coachId` | ObjectId | Reference (`User`), Indexed | FK referencing the customer's Coach at that time. |
| `frontImage` | String | Required | Supabase CDN URL for front-facing photo. |
| `sideImage` | String | Required | Supabase CDN URL for side-profile photo. |
| `backImage` | String | Required | Supabase CDN URL for back-facing photo. |
| `date` | Date | Default: `Date.now`, Indexed | Logging date. |
| `createdAt` | Date | Auto-generated | Upload timestamp. |
| `updatedAt` | Date | Auto-generated | Update timestamp. |

---

### 2.5 Dedicated Weekly Check-Ins Collection (`checkins`) [NEW]
Stores weekly client check-in questionnaires and progress measurements directly. Compliance metrics and scores are computed by AI and verified by coaches.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Check-in record identifier. |
| `userId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing the Customer checking in. |
| `coachId` | ObjectId | Reference (`User`), Indexed | Historical snapshot of the assigned Coach. |
| `weekStartDate` | Date | Required, Indexed | Normalized week start date (e.g., Monday 00:00:00 UTC). |
| `weight` | Number | Required, Positive | Customer's weight (kg) at the time of check-in. |
| `energyLevel` | Number | Required, Min: 1, Max: 10 | Self-reported energy levels. |
| `mood` | String | Optional | Self-reported emotional state/mood description. |
| `notes` | String | Optional | Optional feedback comments for the coach. |
| `progressPhotoId` | ObjectId | Reference (`ProgressPhoto`), Optional | Optional link to uploaded progress photos for that week. |
| `createdAt` | Date | Auto-generated, Indexed | Timestamp of check-in submission. |
| `updatedAt` | Date | Auto-generated | Timestamp of check-in update. |

---

### 2.6 Automated AI Analyses Collection (`aianalyses`) [NEW]
Stores structured AI compliance analysis and calculated compliance scores linked 1:1 with check-ins.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | AI Analysis record identifier. |
| `checkInId` | ObjectId | Required, Unique, Reference (`CheckIn`), Indexed | FK referencing the Customer Check-In being analyzed. |
| `userId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing the Customer user. |
| `workoutAdherence` | Number | Required, Min: 0, Max: 100 | AI-computed workout compliance score based on logs. |
| `nutritionAdherence`| Required, Min: 0, Max: 100 | AI-computed nutrition compliance score based on logs. |
| `adherenceScore` | Number | Required, Min: 0, Max: 100 | Overall calculated compliance percentage score. |
| `summary` | String | Required | High-level summary of the client's progress. |
| `strengths` | Array of Strings | Required, Default: `[]` | List of items the client complied with successfully. |
| `weaknesses` | Array of Strings | Required, Default: `[]` | List of items that were identified as non-compliant or issues. |
| `recommendations` | Array of Strings | Required, Default: `[]` | Suggested actions and tips generated by the AI engine. |
| `workoutAdjustment` | String | Optional | Suggested training adjustments for the coach to review. |
| `nutritionAdjustment`| String | Optional | Suggested nutritional changes. |
| `riskLevel` | String | Required, Enum | Options: `"low"`, `"medium"`, `"high"`. Defaults to `"low"`. |
| `generatedAt` | Date | Auto-generated | Timestamp of AI model processing execution. |

---

### 2.7 Updated Notifications Collection (`notifications`) [UPDATED]
Reflects the correct naming contracts and notification metadata support implemented on the backend.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Notification record ID. |
| `recipientId` | ObjectId | Required, Reference (`User`), Indexed | User receiving the alert. |
| `senderId` | ObjectId | Required, Reference (`User`), Indexed | User triggering the alert. |
| `type` | String | Required, Enum | Options: `USER_REGISTERED`, `PAYMENT_SUCCESS`, `COACH_LINK_REQUEST`, `COACH_ASSIGNED`, `WORKOUT_PLAN_ASSIGNED`, `NUTRITION_PLAN_ASSIGNED`, `PLAN_UPDATED`, `WORKOUT_LOG_SUBMITTED`, `NUTRITION_LOG_SUBMITTED`, `ADHERENCE_SCORE_SUBMITTED`, `PLAN_REMINDER`, `USER_RESTRICTED`, `USER_DEACTIVATED`, `CLIENT_UNLINKED`, `CLIENT_PROFILE_UPDATED`, `LOG_UPDATED_BY_CLIENT`, `PLAN_DELETED`, `CHECKIN_SUBMITTED`. |
| `title` | String | Required | Short header for the message. |
| `message` | String | Required | Full alert content. (Corrected from `content` in older ERD). |
| `metadata` | Mixed | Default: `{}` | Holds payload-specific details (e.g. `checkInId`, `coachId`). |
| `isRead` | Boolean | Default: `false`, Indexed | Read status tracking. |
| `createdAt` | Date | Auto-generated | Dispatched timestamp. |
| `updatedAt` | Date | Auto-generated | Modification timestamp. |

---

### 2.8 Updated User Profiles Collection (`profiles`) [UPDATED]
Aligned with current schema validations, support for Supabase avatar uploads, and frontend dashboard expectations.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Unique profile identifier. |
| `userId` | ObjectId | Required, Unique, Reference (`User`), Indexed | FK referencing the user account credentials. |
| `fullName` | String | Required, Trimmed | User's complete name. |
| `phone` | String | Optional | Contact phone number. (Direct clean database field replacing outdated `phoneNumber`). |
| `avatar` | String | Optional | Supabase Storage CDN URL for profile image. |
| `coachId` | ObjectId | Reference (`User`), Indexed | FK referencing the customer's linked coach. |
| `subscriptionPlan`| String | Default: `"Free Tier"` | Persists active plan description (e.g., `"Premium Coaching"`). |
| `subscriptionStatus`| String | Default: `"inactive"` | Options: `"active"`, `"inactive"`. Toggled by payments webhook. |
| `age` | Number | Optional | Customer's age (positive integer). |
| `weight` | Number | Optional | Customer's weight (in kg). |
| `height` | Number | Optional | Customer's height (in cm). |
| `gender` | String | Optional, Enum | Options: `"Male"`, `"Female"`, `"Other"`. |
| `medicalConditions`| String | Optional | Health considerations. |
| `fitnessGoal` | String | Optional | Customer goals. (Direct clean database field replacing outdated `goals`). |
| `createdAt` | Date | Auto-generated | Creation timestamp. |
| `updatedAt` | Date | Auto-generated | Last modification timestamp. |

---

### 2.9 Updated Adherence Scores Collection (`adherencescores`) [UPDATED]
Includes calculations mapping backend compliance scoring fields directly to React page parameters, now linked directly to the corresponding user Check-In.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Score card identifier. |
| `userId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing the graded Customer. |
| `coachId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing the grading Coach. |
| `checkInId` | ObjectId | Reference (`CheckIn`), Optional, Indexed | FK referencing the corresponding client Check-In evaluated. |
| `weekStartDate` | Date | Required, Indexed | Normalized week start date. |
| `workoutAdherence` | Number | Min: 0, Max: 100, Default: 0 | Workouts compliance percentage (Coach approved / edited value). |
| `nutritionAdherence`| Number | Min: 0, Max: 100, Default: 0 | Meals compliance percentage (Coach approved / edited value). |
| `adherenceScore` | Number | Required, Default: 0 | Calculated overall adherence score stored directly in database (Coach final composite score). |
| `feedback` | String | Optional | Compliance summary comment (Coach review notes). |
| `createdAt` | Date | Auto-generated | Creation timestamp. |
| `updatedAt` | Date | Auto-generated | Last modification timestamp. |

## 3. AI Analytics Architecture

### 3.1 Plan as the Primary Source of Truth
With the introduction of the `Plan` collection, it becomes the central source of truth for:
*   `plannedSessions`: The total expected workouts for the phase.
*   Assigned `workoutPlanId`: The active exercise routine.
*   Assigned `nutritionPlanId`: The active meal targets.
*   Active coaching `goal`: The objective evaluated by the AI.

### 3.2 AI Context Builder
The AI Context Builder compiles data from multiple sources to provide a unified prompt to the AI. It now retrieves:

```json
{
  "userProfile": { ... },
  "activePlan": {
    "title": "...",
    "goal": "...",
    "plannedSessions": 0,
    "workoutPlanId": "...",
    "nutritionPlanId": "..."
  },
  "workoutMetrics": { ... },
  "nutritionMetrics": { ... },
  "checkInMetrics": { ... }
}
```

### 3.3 Analytics Calculation
The system calculates strict compliance metrics before passing data to the AI:

*   **Workout Adherence:**
    `workoutAdherence = (completedSessions / plannedSessions) * 100`

*   **Nutrition Adherence:**
    `nutritionAdherence = (actualCalories / targetCalories) * 100`

*   **Overall Adherence:**
    `overallAdherence = (workoutAdherence + nutritionAdherence) / 2`

### 3.4 AIAnalysis Documentation Update
The `AIAnalysis` results generated by the AI engine must incorporate the computed metrics. The generated fields include:
*   `workoutAdherence`: Derived from the formula above.
*   `nutritionAdherence`: Derived from the formula above.
*   `overallAdherence`: The combined average score.
*   `riskLevel`: Evaluated based on the overall adherence trend (e.g., "low", "medium", "high").
