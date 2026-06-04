# Database Entity Relationship Diagram (ERD)

This document provides both visual and text-based representations of the database schema layout and relationships for the **Pumpo** platform.

---

## 1. Visual Entity Relationship Diagram

![Pumpo Database ERD](file:///e:/pumpo-GP/docs/erd.png)

---

## 2. Structural Entity Relationship Model (Mermaid)

```mermaid
erDiagram
    USER ||--o{ WORKOUTLOG : "logs workouts"
    USER ||--o{ NUTRITIONLOG : "logs meals"
    USER ||--o{ PAYMENT : "submits payments"
    USER ||--o{ ADHERENCESCORE : "receives adherence scores"
    USER ||--o{ KNOWLEDGEBASE : "uploads PDFs (Coach only)"
    USER ||--o{ NOTIFICATION : "receives alerts"

    USER {
        ObjectId _id PK
        String username "Unique, Indexed"
        String email "Unique, Indexed"
        String password "Hashed (Local only)"
        String googleId "Unique, Indexed, Sparse"
        String role "Enum: Customer, Coach, Admin"
        ObjectId coachId FK "References User"
        Array addresses "Sub-document addressSchema"
        Boolean isEmailVerified
        Number age
        Number weight "in kg"
        Number height "in cm"
        Boolean isRestricted
        Boolean isDeleted "Hidden by default"
    }

    WORKOUTLOG {
        ObjectId _id PK
        ObjectId userId FK "References User"
        ObjectId coachId FK "References User"
        Date date "Indexed"
        Array exercises "exerciseName, sets, reps, weight, notes"
        String overallNotes
        String status "Enum: pending, reviewed. Indexed"
    }

    NUTRITIONLOG {
        ObjectId _id PK
        ObjectId userId FK "References User"
        ObjectId coachId FK "References User"
        Date date "Indexed"
        Array meals "mealName, foods, calories, protein, carbs, fat"
        Number totalDailyCalories
        String status "Enum: pending, reviewed. Indexed"
    }

    PAYMENT {
        ObjectId _id PK
        ObjectId userId FK "References User"
        ObjectId coachId FK "References User"
        Number amount
        String paymentMethod
        String status "e.g. pending, completed"
        String transactionId "Unique transaction reference"
    }

    ADHERENCESCORE {
        ObjectId _id PK
        ObjectId userId FK "References User"
        ObjectId coachId FK "References User"
        Date weekStartDate
        Number workoutAdherence "Range: 0-100"
        Number nutritionAdherence "Range: 0-100"
        String aiFeedback
    }

    KNOWLEDGEBASE {
        ObjectId _id PK
        ObjectId coachId FK "References User (Coach)"
        String title
        String fileUrl "Supabase Storage URL"
        String category "Enum: Nutrition, Training, General"
    }

    NOTIFICATION {
        ObjectId _id PK
        ObjectId recipientId FK "References User"
        ObjectId senderId FK "References User"
        String type "Enum: PAYMENT_RECEIVED, WORKOUT_COMPLETED, etc"
        String content
        Boolean isRead
    }
```

---

## 3. Core Database Relationships

### 3.1 User Self-Referential Association
A Customer-to-Coach association is represented inside the `User` model via the `coachId` field.
*   **Cardinality:** Many-to-One
*   **Description:** Multiple users of role `Customer` can reference a single user of role `Coach` who oversees their fitness plans.

### 3.2 Fitness Tracking & Review Relationship
Both `WorkoutLog` and `NutritionLog` reference the client (`userId`) and the assigned coach (`coachId`).
*   **Cardinality:** One-to-Many
*   **Description:** A single `User` (Customer) can submit multiple fitness logs. When logs are created, the system references their assigned coach to enable review workflows and dashboard metrics calculation.

### 3.3 Adherence Score Ledger
The `AdherenceScore` model captures weekly workout and nutrition compliance indices logged by the coach for their clients.
*   **Cardinality:** One-to-Many
*   **Description:** A coach submits weekly compliance stats (0-100%) for a client on a specific `weekStartDate` date, along with AI feedback comments.

### 3.4 Payment Transaction Log
The `Payment` model logs card transaction details.
*   **Cardinality:** One-to-Many
*   **Description:** Tracks payments made by a `User` (Customer) for coaching services from their associated `User` (Coach).

### 3.5 Knowledge Library Files
The `KnowledgeBase` model references resources uploaded by coaches.
*   **Cardinality:** One-to-Many
*   **Description:** A coach of role `Coach` uploads PDFs (saved in Supabase Storage) to share with clients under categories such as `Training` or `Nutrition`.
