# Pumpo Database ERD & Backend Gap Analysis

This document provides a comprehensive audit and gap analysis comparing the database architecture specified in the older [erd.md](file:///c:/Users/Hosopa/Desktop/pumpo-GP/_bmad-output/planning-artifacts/erd.md) against the actual backend implementation. It outlines field mismatches, missing tables/fields, deprecated structures, recommended migration steps, and backend impact assessments.

---

## 1. Executive Summary

During our audit, we compared the Mongoose models in [server/models](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models) against the frontend pages in [client/src/pages/CustomerDashboard](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CustomerDashboard). 

We identified **four major architectural and contract gaps** that lead to data mismatch, mock-heavy frontend dependencies, and serialization hacks:
1. **Lack of Separated Fitness Plans:** The system completely lacks `WorkoutPlan` and `NutritionPlan` collections. The backend reuses the `WorkoutLog` and `NutritionLog` collections to represent assigned plans by creating "pseudo-plans" with pending/assigned status.
2. **Weekly Check-In & Progress Photo Serialized Hack:** There is no dedicated endpoint or schema for weekly customer check-ins or progress photos. Currently, the customer frontend submits check-ins by writing stringified JSON containing weight and compliance metrics into the `overallNotes` field of a fake `WorkoutLog` document, and photo uploads are commented out.
3. **UserProfile Contract Mismatches:** The backend [Profile.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Profile.model.js) is missing critical subscription fields (`subscriptionPlan`, `subscriptionStatus`) expected by the profile UI, and uses naming conventions (`phoneNumber` and `goals`) that conflict with what the frontend expects (`phone` and `fitnessGoal`).
4. **Adherence Score Property Mismatches:** The backend [Score.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Score.model.js) stores `workoutAdherence`, `nutritionAdherence`, and `aiFeedback`, but the client code expects `adherenceScore` and `feedback`. 

To establish a **clean backend API and database contract**, we will refactor these models to use clean direct schema fields rather than utilizing virtual properties or alias layers.

---

## 2. ERD Gap Analysis

### 2.1 Audit of Existing Collections

#### 2.1.1 Users Collection (`users`)
*   **Actual File:** [User.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/User.model.js)
*   **Gap Found:** None. Role-based definitions (`"Customer"`, `"Coach"`, `"Admin"`), soft deactivations (`isDeleted`), and restriction flags (`isRestricted`, `restrictionReason`) are fully implemented and match the ERD documentation.

#### 2.1.2 User Profiles Collection (`profiles`)
*   **Actual File:** [Profile.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Profile.model.js)
*   **Gaps Found:**
    *   **Field Naming Discrepancies:** Backend schema defines `phoneNumber` and `goals`. However, the React profile form [CustomerProfile.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CustomerDashboard/CustomerProfile.jsx#L83-L85) maps state fields directly to `phone` and `fitnessGoal`. We will rename the schema fields directly to `phone` and `fitnessGoal`.
    *   **Missing Subscription Fields:** The frontend widget [CustomerProfile.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CustomerDashboard/CustomerProfile.jsx#L413-L416) displays `profile?.subscriptionPlan` and `profile?.subscriptionStatus`. The backend schema has no such columns. We will add concrete `subscriptionPlan` and `subscriptionStatus` fields directly to the schema.
    *   **Orphaned Avatars:** Avatar upload support exists via Supabase Storage, but avatar deletion logic was not originally detailed in the database documentation.

#### 2.1.3 Notifications Collection (`notifications`)
*   **Actual File:** [Notification.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Notification.model.js)
*   **Gaps Found:**
    *   **Incorrect Message Field:** The old ERD lists `content` for the text. The backend actually uses `message`.
    *   **Missing Fields:** The backend schema has `title` (String, Required) and `metadata` (Mixed, Default: `{}`) to hold custom IDs (e.g. `workoutLogId`). These were missing from the old ERD.
    *   **Outdated Enums:** The old ERD listed only 6 types. The actual backend supports 17 notification types (e.g. `COACH_LINK_REQUEST`, `ADHERENCE_SCORE_SUBMITTED`, etc.) supporting complex user-coaching state flows.

#### 2.1.4 Adherence Scores Collection (`adherencescores`)
*   **Actual File:** [Score.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Score.model.js)
*   **Gaps Found:**
    *   **Property Discrepancies:** The frontend [CustomerOverview.jsx](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/pages/CustomerDashboard/CustomerOverview.jsx#L485-L508) reads `latestScore.adherenceScore` and `latestScore.feedback`. The backend stores `workoutAdherence`/`nutritionAdherence` and `aiFeedback`. There is no composite `adherenceScore` field or `feedback` field in the Mongoose schema. We will rename `aiFeedback` to `feedback` directly, and introduce `adherenceScore` as a concrete database field.

#### 2.1.5 Payments Collection (`payments`)
*   **Actual File:** [Payment.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Payment.model.js)
*   **Gaps Found:**
    *   **Lack of Performance Indexes:** The model defines no indexes for `userId` or `coachId`, which will slow down billing histories.
    *   **Webhook Mapping Gap:** The payment flow in [payment.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/payment.controller.js#L71-L76) updates `coachId` in the profile when checkout completes, but does not modify any subscription properties on the profile.

#### 2.1.6 Workout & Nutrition Logs Collections (`workoutlogs`, `nutritionlogs`)
*   **Actual Files:** [WorkoutLog.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/WorkoutLog.model.js), [NutritionLog.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/NutritionLog.model.js)
*   **Gaps Found:**
    *   **Dual-Purpose Abuse:** Due to the absence of `WorkoutPlan` and `NutritionPlan` collections, the system relies on log models to represent plans. The controller handles a Coach creating a log as a "plan assignment" [workout.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/workout.controller.js#L57-L68), resulting in logs that are "assigned" rather than logged.
    *   **Serialized Check-In Hack:** The check-in form in [customerCheckinStore.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/client/src/store/customer/checkin/customerCheckinStore.js#L22-L36) submits weekly check-in measurements by saving a dummy `WorkoutLog` with an exercise named `'Weekly Check-in'` and serializes weight/energy/adherence into the `overallNotes` string field as JSON.

---

## 3. Missing Collections

To resolve structural overlaps and support proper fitness dashboard requirements, we must declare three new Mongoose collections.

### 3.1 WorkoutPlan Collection (`workoutplans`) [NEW]
*   **Required Fields:**
    *   `coachId` (ObjectId, Ref: `User`, Required, Indexed): Authoring coach.
    *   `customerId` (ObjectId, Ref: `User`, Required, Indexed): Recipient client.
    *   `title` (String, Required): Plan name.
    *   `description` (String, Optional): General notes.
    *   `exercises` (Array of subdocuments, Required): 
        *   `exerciseName` (String, Required)
        *   `sets` (Number, Required)
        *   `reps` (String, Required - e.g. "8-10" or "Failure")
        *   `targetWeight` (Number, Optional)
        *   `notes` (String, Optional)
    *   `startDate` (Date, Required, Indexed): Effective date.
    *   `endDate` (Date, Required, Indexed): Expiration date.
    *   `status` (String, Required, Enum: `["active", "completed", "cancelled"]`, Default: `"active"`).
*   **Ownership Rules:**
    *   Coaches have full CRUD permissions for plans where `coachId === req.user._id`.
    *   Customers have Read-Only permissions for plans where `customerId === req.user._id`.
*   **Indexes:**
    *   Single index on `coachId` and `customerId`.
    *   Compound index on `[customerId, status]` for quick active plan lookup.

### 3.2 NutritionPlan Collection (`nutritionplans`) [NEW]
*   **Required Fields:**
    *   `coachId` (ObjectId, Ref: `User`, Required, Indexed): Authoring coach.
    *   `customerId` (ObjectId, Ref: `User`, Required, Indexed): Assigned client.
    *   `title` (String, Required): Diet template title.
    *   `description` (String, Optional): Guidelines.
    *   `meals` (Array of subdocuments, Required):
        *   `mealName` (String, Required - e.g. "Breakfast")
        *   `foods` (Array of Strings, Required)
        *   `calories` (Number, Optional)
        *   `protein` (Number, Optional)
        *   `carbs` (Number, Optional)
        *   `fat` (Number, Optional)
    *   `targetCalories` (Number, Required, Positive)
    *   `targetProtein` (Number, Optional)
    *   `targetCarbs` (Number, Optional)
    *   `targetFats` (Number, Optional)
    *   `targetWater` (Number, Optional - in liters)
    *   `startDate` (Date, Required, Indexed)
    *   `endDate` (Date, Required, Indexed)
    *   `status` (String, Required, Enum: `["active", "completed", "cancelled"]`, Default: `"active"`).
*   **Ownership Rules:**
    *   Coaches hold full write permissions where `coachId === req.user._id`.
    *   Customers hold Read-Only access where `customerId === req.user._id`.
*   **Indexes:**
    *   Single index on `customerId`, `coachId`.
    *   Compound index on `[customerId, status]`.

#### 3.3 ProgressPhoto Collection (`progressphotos`) [NEW]
*   Required Fields:
    *   `userId` (ObjectId, Ref: `User`, Required, Indexed): Customer uploading photos.
    *   `coachId` (ObjectId, Ref: `User`, Optional, Indexed): Assigned coach.
    *   `frontImage` (String, Required): Supabase Storage CDN URL.
    *   `sideImage` (String, Required): Supabase Storage CDN URL.
    *   `backImage` (String, Required): Supabase Storage CDN URL.
    *   `date` (Date, Required, Default: `Date.now`, Indexed).
*   Ownership Rules:
    *   Customers hold full write permissions for their own entries.
    *   Coaches can Read records where `coachId === req.user._id`.
*   Indexes:
    *   Compound index `[userId, date]` to display tracking records chronologically.

### 3.4 CheckIn Collection (`checkins`) [NEW]
*   Required Fields:
    *   `userId` (ObjectId, Ref: `User`, Required, Indexed): Customer checking in.
    *   `coachId` (ObjectId, Ref: `User`, Optional, Indexed): Historical snapshot of assigned coach.
    *   `weekStartDate` (Date, Required, Indexed): Normalized start date of check-in week.
    *   `weight` (Number, Required, Positive)
    *   `energyLevel` (Number, Required, 1-10)
    *   `mood` (String, Optional)
    *   `notes` (String, Optional)
    *   `progressPhotoId` (ObjectId, Ref: `ProgressPhoto`, Optional)
    *   `createdAt` (Date, Required, Default: `Date.now`, Indexed)
*   Ownership Rules:
    *   Customers hold full write permissions for their own entries.
    *   Coaches and Admins can Read check-in details.
*   Indexes:
    *   Compound index `[userId, createdAt]` for timeline feeds.
    *   Compound index `[coachId, createdAt]` for coach dashboards.

### 3.5 AIAnalysis Collection (`aianalyses`) [NEW]
*   Required Fields:
    *   `checkInId` (ObjectId, Ref: `CheckIn`, Required, Unique, Indexed): Associated Check-In.
    *   `userId` (ObjectId, Ref: `User`, Required, Indexed): Client user.
    *   `workoutAdherence` (Number, Required, 0-100): Calculated weekly training adherence.
    *   `nutritionAdherence` (Number, Required, 0-100): Calculated weekly meal adherence.
    *   `adherenceScore` (Number, Required, 0-100): Calculated overall weekly adherence score.
    *   `summary` (String, Required)
    *   `strengths` (Array of Strings, default: `[]`)
    *   `weaknesses` (Array of Strings, default: `[]`)
    *   `recommendations` (Array of Strings, default: `[]`)
    *   `workoutAdjustment` (String, Optional)
    *   `nutritionAdjustment` (String, Optional)
    *   `riskLevel` (String, Enum: `["low", "medium", "high"]`, default: `"low"`)
    *   `generatedAt` (Date, default: Date.now)
*   Ownership Rules:
    *   Customers and assigned coaches hold Read-Only access.
*   Indexes:
    *   Single index on `checkInId`.
    *   Compound index `[userId, generatedAt]` for metrics.

---

## 4. Missing Relationships

To map these new collections cleanly into the Pumpo schema, we define the following relationship mappings:

```
                      ┌──────────────┐
                      │     User     │
                      └──────┬───────┘
                             │
     ┌───────────┬───────────┼───────────┬───────────┬──────────────┐
     │ 1         │ 1         │ 1         │ 1         │ 1            │ 1
     ▼ 0..*      ▼ 0..*      ▼ 0..*      ▼ 0..*      ▼ 0..*         ▼ 0..*
 ┌───────────┐┌─────────────┐┌───────┐┌───────────┐┌───────────┐┌──────────────┐
 │WorkoutPlan││NutritionPlan││CheckIn││AIAnalysis ││ProgPhoto  ││AdherenceScore│
 └───────────┘└─────────────┘└───────┘└───────────┘└───────────┘└──────────────┘
```

1.  **Coach to WorkoutPlans / NutritionPlans (One-to-Many):**
    *   A Coach user can create many workout plans and nutrition plans for their roster.
    *   *Reference Field:* `WorkoutPlan.coachId` -> `User._id`
    *   *Reference Field:* `NutritionPlan.coachId` -> `User._id`
2.  **Customer to WorkoutPlans / NutritionPlans (One-to-Many):**
    *   A Customer can receive multiple plan modifications over time, but only one is `active` at a given timeframe.
    *   *Reference Field:* `WorkoutPlan.customerId` -> `User._id`
    *   *Reference Field:* `NutritionPlan.customerId` -> `User._id`
3.  **Customer to ProgressPhotos (One-to-Many):**
    *   A Customer uploads multiple progress photos chronologically.
    *   *Reference Field:* `ProgressPhoto.userId` -> `User._id`
4.  **Coach to ProgressPhotos (Many-to-One):**
    *   A Coach user can view all progress photos uploaded by customers on their roster.
    *   *Reference Field:* `ProgressPhoto.coachId` -> `User._id`
5.  **Customer to CheckIns (One-to-Many):**
    *   A Customer submits multiple check-ins over time.
    *   *Reference Field:* `CheckIn.userId` -> `User._id`
6.  **ProgressPhoto to CheckIn (Optional One-to-One):**
    *   A CheckIn optionally references a ProgressPhoto.
    *   *Reference Field:* `CheckIn.progressPhotoId` -> `ProgressPhoto._id`
7.  **CheckIn to AIAnalysis (One-to-One):**
    *   Each CheckIn triggers a distinct AI analysis.
    *   *Reference Field:* `AIAnalysis.checkInId` -> `CheckIn._id`
8.  **CheckIn to AdherenceScore (Optional One-to-One):**
    *   A coach evaluation can link directly to a specific CheckIn.
    *   *Reference Field:* `AdherenceScore.checkInId` -> `CheckIn._id`

---

## 5. Updated Mermaid ERD

Below is the complete database structure incorporating all corrected fields, missing indexes, and new collections:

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
        number workoutAdherence
        number nutritionAdherence
        number overallAdherence
        ObjectId progressPhotoId FK
        Date createdAt
        Date updatedAt
    }
    User ||--o{ CheckIn : "userId (One-to-Many)"
    User ||--o{ CheckIn : "coachId (One-to-Many)"
    ProgressPhoto ||--o| CheckIn : "progressPhotoId (Optional)"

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
    CheckIn ||--o| AdherenceScore : "checkInId (Optional)"

    AIAnalysis {
        ObjectId _id PK
        ObjectId checkInId FK
        ObjectId userId FK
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

## 6. Recommended Migration Plan

To apply these architectural fixes and implement a clean API schema directly, we recommend a staged migration workflow.

### Stage 1: Update Schemas with Clean Field Names
Refactor existing model definitions directly to replace obsolete keys, ensuring a clean schema and API contract:

*   **UserProfile Schema Changes ([Profile.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Profile.model.js)):**
    *   Rename `phoneNumber` key directly to `phone` (String, Optional).
    *   Rename `goals` key directly to `fitnessGoal` (String, Optional).
    *   Add concrete `subscriptionPlan` (String, Default: `"Free Tier"`) and `subscriptionStatus` (String, Default: `"inactive"`) fields.
*   **AdherenceScore Schema Changes ([Score.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Score.model.js)):**
    *   Rename `aiFeedback` key directly to `feedback` (String, Optional).
    *   Add a concrete `adherenceScore` field (Number, Required, Default: 0) directly in the schema. This field will be computed and saved directly to the database whenever a score is created or updated.

### Stage 2: Create New Collections
*   Deploy new schemas for `WorkoutPlan`, `NutritionPlan`, and `ProgressPhoto` in [server/models](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models).
*   Add indexes to existing collections:
    *   `Payment.model.js`: Add `index: true` to `userId` and `coachId`.
    *   `WorkoutLog.model.js`: Add a compound index on `{ userId: 1, date: -1 }`.
    *   `NutritionLog.model.js`: Add a compound index on `{ userId: 1, date: -1 }`.

### Stage 3: Write and Run Migration Script
Write a one-off database migration script to align historical records and backfill data:
1.  **Migrate User Profiles:** Update all profile documents to rename `phoneNumber` -> `phone` and `goals` -> `fitnessGoal`.
2.  **Migrate Adherence Scores:** Update all score documents to rename `aiFeedback` -> `feedback`, and calculate + write the `adherenceScore` field using:
    `adherenceScore = Math.round((workoutAdherence + nutritionAdherence) / 2)`.
3.  **Extract Check-ins:** Find all `WorkoutLog` documents where `exercises[0].exerciseName === 'Weekly Check-in'`.
4.  **Parse Stringified Notes & Create Scores:**
    *   Parse the JSON string from `overallNotes`.
    *   Save a new `AdherenceScore` document for that week (calculating the concrete `adherenceScore` field).
    *   If photos were supplied, extract Supabase URLs and save them as `ProgressPhoto` documents.
5.  **Clean Logs:** Remove these fake check-in records from the `WorkoutLog` collection to maintain correct workout history.
6.  **Initialize Subscriptions:** Set all profiles linked to a coach (having a `coachId` and active payment transactions) to `subscriptionStatus: "active"` and `subscriptionPlan: "Premium Coaching"`.

---

## 7. Backend Impact Assessment

Modifying the database contract directly impacts key components of our API routing, controller logic, validation layers, and event notifications.

### 7.1 Routes & Controller Updates
*   **UserProfile Updates ([user.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/user.controller.js) & [user.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/user.service.js)):**
    *   Update profiles services and updates handlers to expect `phone` and `fitnessGoal` directly from the request body payload (e.g. `req.body.phone` and `req.body.fitnessGoal`) instead of `phoneNumber` and `goals`.
*   **Coach Services Updates ([coach.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/coach.service.js)):**
    *   Modify `submitAdherenceScore` to receive `feedback` (instead of `aiFeedback`) and pre-compute and store the concrete `adherenceScore` field before writing it to MongoDB:
        `const adherenceScore = Math.round((workoutAdherence + nutritionAdherence) / 2);`
    *   Modify customer update filters to populate `phone` and `fitnessGoal`.
*   **Payment Controller ([payment.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/payment.controller.js)):**
    *   Modify successful transaction fulfillment (lines 71–76 and 148–153) to set concrete fields `subscriptionStatus: "active"` and `subscriptionPlan: "Premium Coaching"`.
*   **Workout and Nutrition Controllers ([workout.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/workout.controller.js), [nutrition.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/nutrition.controller.js)):**
    *   Rewrite creation logic to stop logging plans inside workout logs.
    *   Build new routes `/api/v1/workout/plans` and `/api/v1/nutrition/plans`.
*   **New Progress Photos & Check-In Controller:**
    *   Build `/api/v1/progress/photos` routes (`POST /upload` using Supabase storage helper, `GET /all`).
    *   Build `/api/v1/checkin` route replacing the client store's fake log POST.

### 7.2 Validation Updates ([validation.schema.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/validations/validation.schema.js))
*   **Profile Update:** Allow profile validations to accept both `phone` and `fitnessGoal` directly. Remove validations referencing `phoneNumber` or `goals`.
*   **Scores Submission Update:** Expect `feedback` (instead of `aiFeedback`) in validation schemas.
*   **New Plan Validations:** Add Joi validation rules for plan creation payloads (ensuring exercises nested array structures, and verification of chronological start/end dates).
*   **Check-In Validations:** Add validations for check-ins (restricting weight to a positive number, energy level to range 1-10, adherence scores to range 0-100).

### 7.3 Notification Types & Sockets
*   **Event Refactoring:** Ensure that sending `WORKOUT_PLAN_ASSIGNED` or `NUTRITION_PLAN_ASSIGNED` events forwards the `workoutPlanId`/`nutritionPlanId` referencing the *new* plans collections, rather than log IDs.
*   **New Alert Types:** Register a new socket event channel or notify type `CHECKIN_SUBMITTED` when a client submits their weekly progress photos and metrics, prompting coaches via the Coach Dashboard.
