# Database Documentation

This document describes the MongoDB database schemas implemented using the **Mongoose ODM** in the Pumpo application.

---

## 1. Database Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--|| PROFILE : "has profile"
    USER ||--o{ WORKOUTLOG : logs
    USER ||--o{ NUTRITIONLOG : logs
    USER ||--o{ PAYMENT : pays
    USER ||--o{ ADHERENCESCORE : scores
    USER ||--o{ KNOWLEDGEBASE : uploads
    USER ||--o{ NOTIFICATION : receives

    USER {
        ObjectId id PK
        String username "Unique, Indexed, Lowercase"
        String email "Unique, Indexed, Lowercase"
        String password "Hashed"
        String googleId "Sparse, Indexed"
        String role "Customer | Coach | Admin"
        Boolean isEmailVerified
        Boolean isRestricted
        Boolean isDeleted
    }

    PROFILE {
        ObjectId id PK
        ObjectId userId FK "References USER (1:1)"
        String fullName
        String phoneNumber
        String avatar
        ObjectId coachId FK "References USER (Coach)"
        Array addresses "Embedded addressSchema"
        Number age
        Number weight
        Number height
        String gender
        String medicalConditions
        String goals
    }

    WORKOUTLOG {
        ObjectId id PK
        ObjectId userId FK "References USER (Customer)"
        ObjectId coachId FK "References USER (Coach)"
        Date date "Indexed"
        Array exercises "Embedded exercise items"
        String overallNotes
        String status "pending | reviewed, Indexed"
    }

    NUTRITIONLOG {
        ObjectId id PK
        ObjectId userId FK "References USER (Customer)"
        ObjectId coachId FK "References USER (Coach)"
        Date date "Indexed"
        Array meals "Embedded meal items"
        Number totalDailyCalories
        String status "pending | reviewed, Indexed"
    }

    PAYMENT {
        ObjectId id PK
        ObjectId userId FK "References USER (Customer)"
        ObjectId coachId FK "References USER (Coach)"
        Number amount
        String paymentMethod
        String status
        String transactionId "Unique Stripe Intent ID"
    }

    ADHERENCESCORE {
        ObjectId id PK
        ObjectId userId FK "References USER (Customer)"
        ObjectId coachId FK "References USER (Coach)"
        Date weekStartDate
        Number workoutAdherence "Range: 0-100"
        Number nutritionAdherence "Range: 0-100"
        String aiFeedback
    }

    KNOWLEDGEBASE {
        ObjectId id PK
        ObjectId coachId FK "References USER (Coach)"
        String title
        String fileUrl "Supabase Storage URL"
        String category "Nutrition | Training | General"
    }

    NOTIFICATION {
        ObjectId id PK
        ObjectId recipientId FK "References USER"
        ObjectId senderId FK "References USER"
        String type "PAYMENT_RECEIVED | WORKOUT_COMPLETED | etc"
        String content
        Boolean isRead
    }
```

---

## 2. Model Schema Details

### 1. User Model (`User.model.js`)
*   **Database Collection:** `users`
*   **Pre-save Hook:** Hashes `password` using `bcrypt` (10 salt rounds) if it is modified.
*   **Fields:**
    *   `username` (String, required, unique, lowercase, trimmed, indexed)
    *   `email` (String, required, unique, lowercase, trimmed, indexed)
    *   `password` (String, optional - not required for Google OAuth users)
    *   `googleId` (String, unique, sparse index)
    *   `role` (String, enum: `["Customer", "Coach", "Admin"]`, default: `"Customer"`)
    *   `refreshToken` (String)
    *   `isEmailVerified` (Boolean, default: `false`)
    *   `emailVerificationToken` (String)
    *   `emailVerificationExpiry` (Date)
    *   `passwordResetToken` (String)
    *   `passwordResetExpiry` (Date)
    *   `isDeleted` (Boolean, default: `false`, hidden from default select)
    *   `isRestricted` (Boolean, default: `false`)
    *   `restrictionReason` (String)

### 2. User Profile Model (`Profile.model.js`)
*   **Database Collection:** `profiles`
*   **Plugins:** `mongoose-paginate-v2` for pagination.
*   **Fields:**
    *   `userId` (ObjectId, ref: `"User"`, required, unique, indexed) - Links profile to core User credential.
    *   `fullName` (String, required, trimmed)
    *   `phoneNumber` (String)
    *   `avatar` (String)
    *   `coachId` (ObjectId, ref: `"User"`, indexed) - Links customer to their assigned coach.
    *   `addresses` (Sub-document Array of `addressSchema`):
        *   `addressLine1` (String, required)
        *   `addressLine2` (String)
        *   `city` (String, required)
        *   `state` (String, required)
        *   `postalCode` (String, required)
        *   `country` (String, required)
        *   `isDefault` (Boolean, default: `false`)
    *   `age` (Number)
    *   `weight` (Number, in kg)
    *   `height` (Number, in cm)
    *   `gender` (String, enum: `["Male", "Female", "Other"]`)
    *   `medicalConditions` (String)
    *   `goals` (String)

### 2. Workout Log Model (`WorkoutLog.model.js`)
*   **Database Collection:** `workoutlogs`
*   **Plugins:** `mongoose-paginate-v2`
*   **Fields:**
    *   `userId` (ObjectId, ref: `"User"`, required, indexed)
    *   `coachId` (ObjectId, ref: `"User"`, indexed)
    *   `date` (Date, default: `Date.now`, indexed)
    *   `exercises` (Array of sub-documents):
        *   `exerciseName` (String, required)
        *   `sets` (Number)
        *   `reps` (Number)
        *   `weight` (Number)
        *   `notes` (String)
    *   `overallNotes` (String)
    *   `status` (String, enum: `["pending", "reviewed"]`, default: `"pending"`, indexed)

### 3. Nutrition Log Model (`NutritionLog.model.js`)
*   **Database Collection:** `nutritionlogs`
*   **Plugins:** `mongoose-paginate-v2`
*   **Fields:**
    *   `userId` (ObjectId, ref: `"User"`, required, indexed)
    *   `coachId` (ObjectId, ref: `"User"`, indexed)
    *   `date` (Date, default: `Date.now`, indexed)
    *   `meals` (Array of sub-documents):
        *   `mealName` (String)
        *   `foods` (Array of Strings)
        *   `calories` (Number)
        *   `protein` (Number)
        *   `carbs` (Number)
        *   `fat` (Number)
    *   `totalDailyCalories` (Number)
    *   `status` (String, enum: `["pending", "reviewed"]`, default: `"pending"`, indexed)

### 4. Payment Model (`Payment.model.js`)
*   **Database Collection:** `payments`
*   **Fields:**
    *   `userId` (ObjectId, ref: `"User"`)
    *   `coachId` (ObjectId, ref: `"User"`)
    *   `amount` (Number, required)
    *   `paymentMethod` (String, e.g. `"card"`, `"manual"`)
    *   `status` (String, default: `"pending"`)
    *   `transactionId` (String) - Maps to Stripe Payment Intent ID or transaction reference.

### 5. Adherence Score Model (`Score.model.js`)
*   **Database Collection:** `adherencescores`
*   **Fields:**
    *   `userId` (ObjectId, ref: `"User"`, required, indexed)
    *   `coachId` (ObjectId, ref: `"User"`, required, indexed)
    *   `weekStartDate` (Date, required)
    *   `workoutAdherence` (Number, min: 0, max: 100)
    *   `nutritionAdherence` (Number, min: 0, max: 100)
    *   `aiFeedback` (String)

### 6. Knowledge Base Model (`RAG.model.js`)
*   **Database Collection:** `knowledgebases`
*   **Fields:**
    *   `coachId` (ObjectId, ref: `"User"`, required, indexed)
    *   `title` (String, required)
    *   `fileUrl` (String, required) - Location of file stored in cloud bucket.
    *   `category` (String, enum: `["Nutrition", "Training", "General"]`)

### 7. Notification Model (`Notification.model.js`)
*   **Database Collection:** `notifications`
*   **Fields:**
    *   `recipientId` (ObjectId, ref: `"User"`, required, indexed)
    *   `senderId` (ObjectId, ref: `"User"`, required)
    *   `type` (String, required, enum: `["PAYMENT_RECEIVED", "WORKOUT_COMPLETED", "NEW_MESSAGE", "CHECKIN_SUBMITTED", "NUTRITION_LOG_SUBMITTED", "WORKOUT_LOG_SUBMITTED"]`)
    *   `content` (String, required)
    *   `isRead` (Boolean, default: `false`)
