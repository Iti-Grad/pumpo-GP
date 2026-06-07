# Pumpo Entity Relationship Diagram (ERD) Specification

This document details the database architecture of the Pumpo platform. It contains a Mermaid Entity-Relationship Diagram (ERD), table-by-table schema documentation, indices configuration, and field constraint definitions.

---

## 1. Entity-Relationship Diagram

The database structure relies on MongoDB collections managed via Mongoose. The diagram below illustrates how collections reference one another using ObjectIds:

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
        string emailVerificationToken
        Date emailVerificationExpiry
        string passwordResetToken
        Date passwordResetExpiry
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
        string phoneNumber
        string avatar
        ObjectId coachId FK
        number age
        number weight
        number height
        string gender
        string medicalConditions
        string goals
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

    WorkoutLog ||--o{ Exercise : "exercises (One-to-Many embedded)"
    Exercise {
        string exerciseName
        number sets
        number reps
        number weight
        string notes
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

    NutritionLog ||--o{ Meal : "meals (One-to-Many embedded)"
    Meal {
        string mealName
        string_array foods
        number calories
        number protein
        number carbs
        number fat
    }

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
        Date weekStartDate
        number workoutAdherence
        number nutritionAdherence
        string aiFeedback
        Date createdAt
        Date updatedAt
    }
    User ||--o{ AdherenceScore : "userId (One-to-Many)"
    User ||--o{ AdherenceScore : "coachId (One-to-Many)"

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
        string content
        boolean isRead
        Date createdAt
        Date updatedAt
    }
    User ||--o{ Notification : "recipientId (One-to-Many)"
    User ||--o{ Notification : "senderId (One-to-Many)"
```

---

## 2. Collection Schemas

### 2.1 Users Collection (`users`)
Stores login credentials, security flags, and tokens for Customers, Coaches, and Admins.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Auto-generated document ID. |
| `username` | String | Required, Unique, Indexed | Lowercase, trimmed username. |
| `email` | String | Required, Unique, Indexed | Lowercase, trimmed email address. |
| `password` | String | Required (Standard login) | Hashed password via bcrypt. |
| `googleId` | String | Unique, Sparse, Indexed | Unique ID from Google OAuth. |
| `role` | String | Required, Enum | Options: `"Customer"`, `"Coach"`, `"Admin"`. Defaults to `"Customer"`. |
| `refreshToken` | String | Optional | Rotated refresh token hash. |
| `isEmailVerified`| Boolean | Default: `false` | True when verified via verification email. |
| `emailVerificationToken` | String | Optional | Random email verification token. |
| `emailVerificationExpiry`| Date | Optional, Indexed | TTL expiry for verification token. |
| `passwordResetToken` | String | Optional | Token for password reset. |
| `passwordResetExpiry`| Date | Optional | Expiry of password reset token. |
| `isDeleted` | Boolean | Default: `false` (hidden) | Soft deletion flag. |
| `isRestricted` | Boolean | Default: `false` | Block flag managed by Admin. |
| `restrictionReason`| String | Optional | Admin's audit log message for suspension. |
| `createdAt` | Date | Auto-generated | Timestamp of registration. |
| `updatedAt` | Date | Auto-generated | Timestamp of last modification. |

### 2.2 User Profiles Collection (`profiles`)
Stores personal characteristics, health/fitness biometrics, and addresses for users (Customers and Coaches).

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Unique document identifier. |
| `userId` | ObjectId | Required, Unique, Reference (`User`), Indexed | FK referencing the core credential user. |
| `fullName` | String | Required | Trimmed full name of the user. |
| `phoneNumber` | String | Optional | Contact number. |
| `avatar` | String | Optional | URL to avatar image. |
| `coachId` | ObjectId | Reference (`User`), Indexed | FK referencing the assigned Coach. |
| `addresses` | Array | Embedded Subdocuments | Embedded array of Address subdocuments (detailed below). |
| `age` | Number | Optional | Customer's age (positive integer). |
| `weight` | Number | Optional | Customer's weight (in kg). |
| `height` | Number | Optional | Customer's height (in cm). |
| `gender` | String | Optional, Enum | Options: `"Male"`, `"Female"`, `"Other"`. |
| `medicalConditions`| String | Optional | Health notes provided by client. |
| `goals` | String | Optional | Client training objectives. |
| `createdAt` | Date | Auto-generated | Timestamp of profile creation. |
| `updatedAt` | Date | Auto-generated | Timestamp of last modification. |

#### Embedded Schema: Address
Embedded array under `addresses` in the UserProfile document.
*   `addressLine1` (String, Required): Street address details.
*   `addressLine2` (String, Optional): Apartment/suite details.
*   `city` (String, Required): City name.
*   `state` (String, Required): State/Province/Governorate.
*   `postalCode` (String, Required): ZIP/Postal code.
*   `country` (String, Required): Country name.
*   `isDefault` (Boolean, Default: `false`): Toggled true for a single address.

---

### 2.2 Workout Logs Collection (`workoutlogs`)
Documents daily workout logs submitted by clients and reviewed by coaches.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Unique document identifier. |
| `userId` | ObjectId | Required, Reference (`User`), Indexed | Customer who completed the workout. |
| `coachId` | ObjectId | Reference (`User`), Indexed | Client's Coach at the time of log. |
| `date` | Date | Default: `Date.now`, Indexed | Logging date. |
| `exercises` | Array | Embedded Subdocuments | List of completed exercises (detailed below). |
| `overallNotes` | String | Optional | Workout summary notes. |
| `status` | String | Default: `"pending"`, Enum, Indexed | Options: `"pending"`, `"reviewed"`. |
| `createdAt` | Date | Auto-generated | Log submission timestamp. |
| `updatedAt` | Date | Auto-generated | Log review/edit timestamp. |

#### Embedded Schema: Exercise
*   `exerciseName` (String, Required): Name of exercise.
*   `sets` (Number, Optional): Completed sets.
*   `reps` (Number, Optional): Completed repetitions.
*   `weight` (Number, Optional): Weight used (in kg).
*   `notes` (String, Optional): Performance notes.

---

### 2.3 Nutrition Logs Collection (`nutritionlogs`)
Contains daily macronutrient logging details.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Unique document identifier. |
| `userId` | ObjectId | Required, Reference (`User`), Indexed | Customer who completed the logging. |
| `coachId` | ObjectId | Reference (`User`), Indexed | Client's Coach at the time of log. |
| `date` | Date | Default: `Date.now`, Indexed | Logging date. |
| `meals` | Array | Embedded Subdocuments | List of food items consumed (detailed below). |
| `totalDailyCalories` | Number | Optional | Cumulative calories consumed. |
| `status` | String | Default: `"pending"`, Enum, Indexed | Options: `"pending"`, `"reviewed"`. |
| `createdAt` | Date | Auto-generated | Submission timestamp. |
| `updatedAt` | Date | Auto-generated | Review timestamp. |

#### Embedded Schema: Meal
*   `mealName` (String, Optional): Meal name (e.g. Breakfast).
*   `foods` (Array of Strings): Food details.
*   `calories` (Number, Optional): Calories in meal.
*   `protein` (Number, Optional): Protein (grams).
*   `carbs` (Number, Optional): Carbohydrates (grams).
*   `fat` (Number, Optional): Fats (grams).

---

### 2.4 Payments Collection (`payments`)
Tracks Stripe payment checkouts and billing status.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Unique payment record ID. |
| `userId` | ObjectId | Reference (`User`), Indexed | Customer executing transaction. |
| `coachId` | ObjectId | Reference (`User`) | Recipient Coach. |
| `amount` | Number | Required | Amount processed. |
| `paymentMethod` | String | Optional | Method used (e.g. Card). |
| `status` | String | Default: `"pending"` | Options: `"pending"`, `"completed"`, `"failed"`. |
| `transactionId` | String | Unique, Sparse, Indexed | Stripe Checkout Session/Payment Intent ID. |
| `createdAt` | Date | Auto-generated | Transaction start date. |
| `updatedAt` | Date | Auto-generated | Fulfillment/completion timestamp. |

---

### 2.5 Adherence Scores Collection (`adherencescores`)
Holds weekly compliance metrics submitted by coaches.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Score record ID. |
| `userId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing the Customer. |
| `coachId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing the Coach. |
| `weekStartDate` | Date | Required | Start date of the graded week. |
| `workoutAdherence` | Number | Min: 0, Max: 100 | Weekly training consistency score. |
| `nutritionAdherence`| Number | Min: 0, Max: 100 | Weekly nutrition compliance score. |
| `aiFeedback` | String | Optional | AI-assisted feedback text block. |
| `createdAt` | Date | Auto-generated | Creation timestamp. |
| `updatedAt` | Date | Auto-generated | Score edit timestamp. |

---

### 2.6 Knowledge Base Collection (`knowledgebases`)
Indexes metadata of educational documents uploaded to Supabase Storage.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Document metadata record ID. |
| `coachId` | ObjectId | Required, Reference (`User`), Indexed | FK referencing uploading Coach. |
| `title` | String | Required | Asset title. |
| `fileUrl` | String | Required | Supabase Public CDN URL to PDF. |
| `category` | String | Enum | Options: `"Nutrition"`, `"Training"`, `"General"`. |
| `createdAt` | Date | Auto-generated | Upload timestamp. |
| `updatedAt` | Date | Auto-generated | Update timestamp. |

---

### 2.7 Notifications Collection (`notifications`)
Stores in-app alerts and notifications sent between users.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Notification record ID. |
| `recipientId` | ObjectId | Required, Reference (`User`), Indexed | User receiving the alert. |
| `senderId` | ObjectId | Required, Reference (`User`) | User triggering the alert. |
| `type` | String | Required, Enum | Options: `"PAYMENT_RECEIVED"`, `"WORKOUT_COMPLETED"`, `"NEW_MESSAGE"`, `"CHECKIN_SUBMITTED"`, `"NUTRITION_LOG_SUBMITTED"`, `"WORKOUT_LOG_SUBMITTED"`. |
| `content` | String | Required | Notification body message. |
| `isRead` | Boolean | Default: `false`, Indexed | Read tracking flag. |
| `createdAt` | Date | Auto-generated | Dispatch timestamp. |
| `updatedAt` | Date | Auto-generated | Read action timestamp. |
