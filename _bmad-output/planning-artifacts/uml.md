# Unified Modeling Language (UML) Documentation

This document describes the structural and behavioral design of the **Pumpo** platform using UML diagrams.

---

## 1. Class Diagram

The following diagram models the architectural separation between the **Controller**, **Service**, and **Model (Entity)** layers in the Pumpo backend:

```mermaid
classDiagram
    class AuthController {
        +registerUser(req, res)
        +loginUser(req, res)
        +logoutUser(req, res)
        +refreshAccessToken(req, res)
        +verifyEmail(req, res)
    }

    class CoachController {
        +getMyCustomers(req, res)
        +getCustomerDetails(req, res)
        +getCustomerLogs(req, res)
        +submitAdherenceScore(req, res)
        +getDashboardSummary(req, res)
        +linkCustomer(req, res)
        +unlinkCustomer(req, res)
        +getCustomerProgress(req, res)
    }

    class PaymentController {
        +createCheckoutSession(req, res)
        +handleStripeWebhook(req, res)
        +handlePaymentSuccess(req, res)
        +verifySession(req, res)
        +createPayment(req, res)
    }

    class AuthService {
        +registerUser(data) Task
        +loginUser(credentials) Task
        +logoutUser(userId) Task
        +refreshAccessToken(token) Task
        +verifyEmail(token) Task
        +generateAccessAndRefreshTokens(userId) Task
    }

    class CoachService {
        +getMyCustomers(coachId, filters) Task
        +getCustomerDetails(customerId, coachId) Task
        +updateCustomerProfile(customerId, coachId, data) Task
        +unlinkCustomer(customerId, coachId) Task
        +getCustomerLogs(customerId, coachId, query) Task
        +submitAdherenceScore(coachId, data) Task
        +getDashboardSummary(coachId) Task
        +linkCustomer(coachId, email) Task
        +getCustomerProgress(customerId, coachId, period) Task
    }

    class StripeService {
        +createCheckoutSession(coachId, userId, amount) Task
        +getCheckoutSession(sessionId) Task
        +handleWebhook(sig, body) Task
    }

    class User {
        +String username
        +String email
        +String role
        +Boolean isEmailVerified
        +Boolean isRestricted
        +isPasswordCorrect(password) Boolean
        +generateAccessToken() String
        +generateRefreshToken() String
    }

    class UserProfile {
        +ObjectId userId
        +String fullName
        +String phoneNumber
        +String avatar
        +ObjectId coachId
        +Array addresses
        +Number age
        +Number weight
        +Number height
        +String gender
        +String medicalConditions
        +String goals
    }

    class WorkoutLog {
        +ObjectId userId
        +ObjectId coachId
        +Date date
        +Array exercises
        +String status
    }

    class Payment {
        +ObjectId userId
        +ObjectId coachId
        +Number amount
        +String status
        +String transactionId
    }

    AuthController --> AuthService : delegates to
    CoachController --> CoachService : delegates to
    PaymentController --> StripeService : delegates to

    AuthService --> User : manages / queries
    CoachService --> UserProfile : queries / updates
    CoachService --> User : checks credentials
    CoachService --> WorkoutLog : queries / scores
    StripeService --> Payment : manages / updates
    User "1" -- "1" UserProfile : owns
```

---

## 2. Sequence Diagrams

### 2.1 User Login & JWT Token Issuance
This diagram traces standard user authentication, security checks, and token generation:

```mermaid
sequenceDiagram
    autonumber
    actor Client as Client App (Browser)
    participant AC as AuthController
    participant AS as AuthService
    participant M as User Model
    database DB as MongoDB
 
    Client->>AC: POST /api/v1/auth/login (email, password)
    activate AC
    AC->>AS: loginUser({email, password})
    activate AS
    AS->>DB: findOne({email})
    activate DB
    DB-->>AS: User Document
    deactivate DB
    
    Note over AS: Check account status
    alt isDeleted == true or isRestricted == true
        AS-->>AC: throw ApiError(403, Forbidden)
        AC-->>Client: 403 Forbidden Response
    end

    AS->>M: isPasswordCorrect(password)
    activate M
    M-->>AS: true (Match successful)
    deactivate M

    AS->>AS: generateAccessAndRefreshTokens(userId)
    AS->>M: generateAccessToken()
    activate M
    M-->>AS: accessToken (signed JWT)
    deactivate M
    AS->>M: generateRefreshToken()
    activate M
    M-->>AS: refreshToken (signed JWT)
    deactivate M

    AS->>DB: Save refreshToken to User Document
    activate DB
    DB-->>AS: Save Confirmation
    deactivate DB

    AS-->>AC: {user, accessToken, refreshToken}
    deactivate AS
    AC-->>Client: 200 OK Response (JSON + Refresh Cookie)
    deactivate AC
```

### 2.2 Stripe Payment Checkout & Webhook Reconciliation
This diagram details payment initiation, third-party Stripe card validation, and asynchronous database update via webhooks:

```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer (Browser)
    participant PC as PaymentController
    participant SS as StripeService
    participant S_API as Stripe API
    participant WH as Webhook Listener
    database DB as MongoDB
    participant NS as NotificationService

    Client->>PC: POST /payments/create-checkout-session (coachId, amount)
    activate PC
    PC->>SS: createCheckoutSession(coachId, userId, amount)
    activate SS
    SS->>S_API: checkout.sessions.create(...)
    activate S_API
    S_API-->>SS: Session Object (ID, Checkout URL)
    deactivate S_API
    SS-->>PC: Session Object
    deactivate SS
    PC-->>Client: 200 OK Response (Redirect Link)
    deactivate PC

    Client->>S_API: Complete payment on Stripe page
    activate S_API
    S_API-->>Client: Redirect back to /payments/success?session_id={ID}
    deactivate S_API

    Note over S_API, WH: Asynchronous Background Notification
    S_API->>WH: POST /api/v1/payments/webhook (Event JSON)
    activate WH
    WH->>SS: handleWebhook(signature, rawBody)
    activate SS
    SS->>SS: Construct Event & Validate Signature
    
    alt Event is checkout.session.completed
        SS->>DB: findOneAndUpdate(transactionId, status = "completed") (Upsert)
        activate DB
        DB-->>SS: Payment Document
        deactivate DB
        SS->>NS: notifyCoach(coachId, userId, PAYMENT_RECEIVED)
        activate NS
        NS->>DB: Save Notification Alert
        NS-->>SS: Confirm Notification
        deactivate NS
    end
    SS-->>WH: {received: true}
    deactivate SS
    WH-->>S_API: 200 OK Response
    deactivate WH
```

---

## 3. State Diagrams

### 3.1 Workout / Nutrition Log Status Lifecycle
Workout and nutrition logs start in a pending state, wait for coach validation, and move to a reviewed status:

```mermaid
stateDiagram-v2
    [*] --> Pending : Log Created by Customer
    
    state Pending {
        [*] --> Unread
        Unread --> Read : Coach views the log
    }

    Pending --> Reviewed : Coach updates status (PATCH /logs/:id)
    Pending --> [*] : Customer deletes log (DELETE /logs/:id)
    
    state Reviewed {
        [*] --> CommentsAppended
        CommentsAppended --> LogLocked : Locked from further changes
    }

    Reviewed --> [*] : Archival (Log stays locked)
```

### 3.2 User Account Status Lifecycle
User accounts can toggle between states depending on verification checks and administrative flag updates:

```mermaid
stateDiagram-v2
    [*] --> Unverified : Registration Completed
    
    state Unverified {
        [*] --> NormalAccess
    }

    Unverified --> Active : Email verified (token check success)
    Unverified --> [*] : Token expiration (24h timeout)
    
    state Active {
        [*] --> NormalAccess
    }

    Active --> Restricted : Admin flags violations (isRestricted = true)
    Restricted --> Active : Admin lifts flags (isRestricted = false)
    
    Active --> Deactivated : Account deleted (isDeleted = true)
    Deactivated --> Active : Admin restores account (isDeleted = false)
    
    Deactivated --> [*] : Database cleanup / deletion
```
