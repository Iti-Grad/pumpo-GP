# 6. Database Architecture & Schemas

The Pumpo database is built on **MongoDB** and orchestrated in the Node environment using **Mongoose ODM**. It employs indexes, schemas, dynamic virtuals, transaction models, and optimistic concurrency checks to enforce data integrity.

---

## 6.1 Entity-Relationship (ER) Diagram

The relationships between the major collections are detailed in the schema diagram below:

```mermaid
erDiagram
    USER ||--|| PROFILE : "has profile"
    USER ||--oN PLAN : "associated client/coach"
    USER ||--oN WORKOUT_LOG : "submits"
    USER ||--oN NUTRITION_LOG : "submits"
    USER ||--oN CHECK_IN : "submits"
    USER ||--oN POST : "authors"
    USER ||--oN COMMENT : "writes"
    USER ||--oN CONNECTION : "requester/receiver"
    USER ||--oN NOTIFICATION : "recipient"

    PROFILE }o--o| USER : "linked to coach (coachId)"
    
    PLAN ||--|| WORKOUT_PLAN : "includes"
    PLAN ||--|| NUTRITION_PLAN : "includes"
    PLAN ||--oN PLAN_ADJUSTMENT : "targets"

    CHECK_IN ||--o| PROGRESS_PHOTO : "links"
    CHECK_IN ||--o| AI_ANALYSIS : "analyzed by"

    AI_ANALYSIS ||--oN PLAN_ADJUSTMENT : "proposes"

    POST ||--oN COMMENT : "contains"
    
    SUBSCRIPTION_PACKAGE ||--oN SUBSCRIPTION : "defines price"
    SUBSCRIPTION ||--|| USER : "customer"
    SUBSCRIPTION ||--|| USER : "coach"
    SUBSCRIPTION ||--o| PAYMENT : "linked to"

    USER {
        ObjectId _id
        String username
        String email
        String password
        String googleId
        String role
        Boolean isEmailVerified
        Boolean isRestricted
    }

    PROFILE {
        ObjectId _id
        ObjectId userId
        String fullName
        String phoneNumber
        ObjectId coachId
        String subscriptionPlan
        String subscriptionStatus
        Number age
        Number weight
        Number height
        String fitnessGoal
    }

    PLAN {
        ObjectId _id
        ObjectId coachId
        ObjectId customerId
        ObjectId workoutPlanId
        ObjectId nutritionPlanId
        String title
        String goal
        Number plannedSessions
        Date startDate
        Date endDate
        Boolean isActive
        Number currentVersion
    }

    WORKOUT_PLAN {
        ObjectId _id
        ObjectId coachId
        ObjectId customerId
        String title
        Array exercises
    }

    NUTRITION_PLAN {
        ObjectId _id
        ObjectId coachId
        ObjectId customerId
        String title
        Number targetCalories
        Array meals
    }

    CHECK_IN {
        ObjectId _id
        ObjectId userId
        Number weight
        Number energyLevel
        Number mood
        String notes
        ObjectId progressPhotoId
        Date weekStartDate
    }

    AI_ANALYSIS {
        ObjectId _id
        ObjectId checkInId
        ObjectId userId
        Number workoutAdherence
        Number nutritionAdherence
        Number adherenceScore
        String summary
        Array strengths
        Array weaknesses
        String riskLevel
        Array recommendations
    }

    PLAN_ADJUSTMENT {
        ObjectId _id
        ObjectId userId
        ObjectId analysisId
        ObjectId currentPlanId
        Number planVersion
        String status
        Array workoutChanges
        Array nutritionChanges
    }
```

---

## 6.2 Collections & Storage Model

### 6.2.1 Identity vs. Metadata Separation
To streamline user authentication and query speeds, the system isolates credentials from physical metadata:
* **`User` Collection**: Stores security credentials, roles, email verification hashes, and account ban flags.
* **`Profile` Collection**: Stores heavy attributes, biography, contact information, subscription packages, and physical tracking metrics (weight, height, age, medical conditions).

### 6.2.2 Sub-Document Arrays
To maintain quick page loads for plans, sub-attributes are saved directly as sub-document arrays:
* **`WorkoutPlan`**: Contains a nested `exercises` sub-schema (exercise name, day, sets, reps, targets).
* **`NutritionPlan`**: Contains a nested `meals` sub-schema (meal name, foods list, macronutrient stats).

---

## 6.3 Indexing Strategy

To keep query performance high as tables grow, specialized indexes are set up on Mongoose schemas:

### 6.3.1 Compound Indexes
* **`WorkoutPlan` / `NutritionPlan`**:
  * `{ customerId: 1, status: 1 }`: Optimizes dashboard fetches looking for the customer's active plans.
  * `{ coachId: 1, customerId: 1 }`: Speeds up coach roster lookups.
* **`ProgressPhoto`**:
  * `{ userId: 1, date: -1 }`: Speeds up progress feed queries that show photos in reverse-chronological order.

### 6.3.2 Unique Partial Indexes
* **`Plan` Collection**:
  ```javascript
  planSchema.index(
      { customerId: 1 },
      { unique: true, partialFilterExpression: { isActive: true } }
  );
  ```
  * **Purpose**: Enforces that a customer can have **at most one** active plan at any given time, while allowing them to have multiple inactive/completed plans historically.

---

## 6.4 Concurrency & Transactions

### 6.4.1 Concurrency Check
To prevent a race condition where a coach approves an outdated plan modification (e.g. they approve an adjustment based on Version 1, but the plan was already updated to Version 2 by another action), the system enforces version checks:
* **`PlanAdjustment`** stores `planVersion`.
* When approving, the system ensures `proposal.planVersion === activePlan.currentVersion`. If they don't match, it aborts and throws `HTTP 409 Conflict`.

### 6.4.2 Session Transactions
Plan adjustments require cloning workout plans, nutrition plans, updating the main plan, and updating the adjustment proposal. This is run inside a MongoDB transaction:
```javascript
const session = await mongoose.startSession();
session.startTransaction();
try {
    // 1. Create WorkoutPlan v2
    // 2. Create NutritionPlan v2
    // 3. Update Plan references and currentVersion
    // 4. Update Proposal status to approved
    await session.commitTransaction();
} catch (error) {
    await session.abortTransaction();
}
```
If MongoDB is run in a standalone database deployment (which does not support transactions, common in local developer setups), the codebase automatically falls back to sequential database writes to avoid crashes.
