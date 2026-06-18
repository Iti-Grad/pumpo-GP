# Pumpo Updated Entity Relationship Diagram (ERD)

This document presents the complete, updated Entity Relationship Diagram (ERD) for the **Pumpo** platform, reflecting all 16 collections in the database model and their relationships.

---

## 1. Mermaid Entity Relationship Diagram

The diagram below maps all user data, logs, coaching plans, financial records, community posts, social connections, and system notifications.

```mermaid
erDiagram
    %% Core Entities & Profiles
    User ||--|| Profile : "has profile"
    User ||--o{ WorkoutLog : "logs workouts"
    User ||--o{ NutritionLog : "logs meals"
    User ||--o{ CheckIn : "submits check-ins"
    User ||--o{ ProgressPhoto : "uploads progress photos"
    User ||--o{ AIAnalysis : "receives AI reports"
    User ||--o{ AdherenceScore : "scored on compliance"
    User ||--o{ Payment : "makes payments"
    User ||--o{ WorkoutPlan : "assigned workout plans"
    User ||--o{ NutritionPlan : "assigned nutrition plans"
    User ||--o{ Notification : "receives/sends notifications"
    User ||--o{ Post : "publishes community posts"
    User ||--o{ Comment : "adds post comments"
    User ||--o{ Connection : "requester or receiver"
    User ||--o{ KnowledgeBase : "publishes documents (Coach/Admin)"

    %% Cross-referencing logs and relationships
    Profile }o--|| User : "references coachId"
    CheckIn ||--|| ProgressPhoto : "attaches photo"
    AIAnalysis }o--|| CheckIn : "evaluates check-in"
    AdherenceScore }o--|| CheckIn : "links score to check-in"
    Post ||--o{ Comment : "has comments"
    
    %% Entity definitions with fields
    User {
        ObjectId id PK
        String username "unique, indexed"
        String email "unique, indexed"
        String password
        String googleId "optional, unique"
        String role "Customer | Coach | Admin"
        String refreshToken
        Boolean isEmailVerified
        Boolean isRestricted
        String restrictionReason
        Date createdAt
        Date updatedAt
    }

    Profile {
        ObjectId id PK
        ObjectId userId FK "unique, indexed"
        ObjectId coachId FK "indexed"
        String fullName
        String phone
        String avatar
        String subscriptionPlan
        String subscriptionStatus "active | inactive | past_due"
        Number age
        Number weight "kg"
        Number height "cm"
        String gender "Male | Female | Other"
        String medicalConditions
        String fitnessGoal
        Array addresses "Sub-schema array"
    }

    WorkoutLog {
        ObjectId id PK
        ObjectId userId FK "indexed"
        ObjectId coachId FK "indexed"
        Date date "indexed"
        Array exercises "List of (exerciseName, sets, reps, weight, notes)"
        String overallNotes
        String status "pending | reviewed"
        Date createdAt
        Date updatedAt
    }

    NutritionLog {
        ObjectId id PK
        ObjectId userId FK "indexed"
        ObjectId coachId FK "indexed"
        Date date "indexed"
        Array meals "List of (mealName, foods, calories, protein, carbs, fat)"
        Number totalDailyCalories
        String status "pending | reviewed"
        Date createdAt
        Date updatedAt
    }

    CheckIn {
        ObjectId id PK
        ObjectId userId FK "indexed"
        ObjectId coachId FK "indexed"
        Date weekStartDate "unique with userId"
        Number weight
        Number energyLevel "1-10"
        String mood
        String notes
        ObjectId progressPhotoId FK
        Date createdAt
        Date updatedAt
    }

    AIAnalysis {
        ObjectId id PK
        ObjectId checkInId FK "unique, indexed"
        ObjectId userId FK "indexed"
        Number workoutAdherence "0-100"
        Number nutritionAdherence "0-100"
        Number adherenceScore "0-100"
        String summary
        Array strengths
        Array weaknesses
        Array recommendations
        String workoutAdjustment
        String nutritionAdjustment
        String riskLevel "low | medium | high"
        Date generatedAt
    }

    AdherenceScore {
        ObjectId id PK
        ObjectId userId FK "indexed"
        ObjectId coachId FK "indexed"
        ObjectId checkInId FK "indexed"
        Date weekStartDate "indexed"
        Number workoutAdherence "0-100"
        Number nutritionAdherence "0-100"
        Number adherenceScore "0-100"
        String feedback
        Date createdAt
        Date updatedAt
    }

    Payment {
        ObjectId id PK
        ObjectId userId FK "indexed"
        ObjectId coachId FK "indexed"
        Number amount
        String paymentMethod
        String status "pending | completed"
        String transactionId
        Date createdAt
        Date updatedAt
    }

    WorkoutPlan {
        ObjectId id PK
        ObjectId coachId FK "indexed"
        ObjectId customerId FK "indexed"
        String title
        String description
        Array exercises "List of (exerciseName, sets, reps, targetWeight, notes)"
        Date startDate "indexed"
        Date endDate "indexed"
        String status "active | completed | cancelled"
        Date createdAt
        Date updatedAt
    }

    NutritionPlan {
        ObjectId id PK
        ObjectId coachId FK "indexed"
        ObjectId customerId FK "indexed"
        String title
        String description
        Array meals "List of (mealName, foods, calories, protein, carbs, fat)"
        Number targetCalories
        Number targetProtein
        Number targetCarbs
        Number targetFats
        Number targetWater
        Date startDate "indexed"
        Date endDate "indexed"
        String status "active | completed | cancelled"
        Date createdAt
        Date updatedAt
    }

    Notification {
        ObjectId id PK
        ObjectId recipientId FK "indexed"
        ObjectId senderId FK
        String type "USER_REGISTERED | PAYMENT_SUCCESS | COACH_LINK_REQUEST | ..."
        String title
        String message
        Mixed metadata
        Boolean isRead
        Date createdAt
        Date updatedAt
    }

    Post {
        ObjectId id PK
        ObjectId userId FK "indexed"
        String content
        String imageUrl
        Array likes "User ObjectIds"
        String visibility "public | private"
        Date createdAt
        Date updatedAt
    }

    Comment {
        ObjectId id PK
        ObjectId postId FK "indexed"
        ObjectId userId FK
        String content
        Date createdAt
        Date updatedAt
    }

    Connection {
        ObjectId id PK
        ObjectId requesterId FK "indexed"
        ObjectId receiverId FK "indexed"
        String status "pending | accepted | rejected"
        Date createdAt
        Date updatedAt
    }

    KnowledgeBase {
        ObjectId id PK
        ObjectId coachId FK "indexed"
        String title
        String fileUrl
        String category "Nutrition | Training | General"
        Date createdAt
        Date updatedAt
    }

    ProgressPhoto {
        ObjectId id PK
        ObjectId userId FK "indexed"
        ObjectId coachId FK "indexed"
        String frontImage
        String sideImage
        String backImage
        Date date "indexed"
        Date createdAt
        Date updatedAt
    }
```

---

## 2. Key Relationship Rules & Cardinality

### 1. Dual-Sided Coaching Assignment (User $\rightarrow$ Profile $\rightarrow$ Coach User)
* **Rule:** A `User` with role `Customer` points to a `User` with role `Coach` via the `coachId` foreign key inside their `Profile` document.
* **Cardinality:** **Many-to-One** (Many client profiles can be linked to a single coach).

### 2. Double-Triggered Client Progress Evaluation (CheckIn $\rightarrow$ AIAnalysis $\rightarrow$ AdherenceScore)
* **Rule:** A client registers a weekly check-in (`CheckIn`). The check-in triggers an automated `AIAnalysis` report (indexed by `checkInId` and `userId`). The coach then reviews this check-in to submit an official `AdherenceScore` (also linked via `checkInId`).
* **Cardinality:** **One-to-One** for `CheckIn` $\leftrightarrow$ `AIAnalysis`, and **One-to-One** for `CheckIn` $\leftrightarrow$ `AdherenceScore`.

### 3. Connection Network Graph (Connection)
* **Rule:** System connection requests are stored using a connection document linking a `requesterId` and a `receiverId` with a compound unique index: `{ requesterId: 1, receiverId: 1 }` to prevent duplicates.
* **Cardinality:** **Many-to-Many** self-referential grid on `User`.

### 4. Plan and Log Associations
* **Rule:** Both workout and nutrition logs/plans store structural arrays of exercises and meals. Workout plans target exercise volumes while logs track daily sets, reps, and weights.
* **Cardinality:** **One-to-Many** from `User` to their respective logs and plans.
