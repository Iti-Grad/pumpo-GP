# 4. Design Patterns & Request Lifecycle

This section details the primary design patterns used throughout the Pumpo codebase and explains the step-by-step lifecycle of an API request.

---

## 4.1 Software Design Patterns

### 4.1.1 Model-Service-Controller (MSC)
The backend codebase uses the **MSC** architecture to keep responsibilities separate:
* **Controllers** handle the transport layer (express req/res). They parse parameters, handle errors via wrappers, and respond to the client.
* **Services** contain pure business logic and are transport-agnostic (could be reused in CLI, queues, etc.).
* **Models** define schemas, indexes, and database transforms.

### 4.1.2 Singleton Pattern
* **Socket.IO instance**: The socket instance is instantiated once in [initSocket](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/config/socket.js#L7-L89) and fetched globally via [getIO](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/config/socket.js#L91-L96).
* **Database Connection**: MongoDB connection is established once at startup via [connectDB](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/config/db.js).

### 4.1.3 Observer Pattern (Event-Driven Notifications)
The [NotificationService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/notification.service.js) implements an event-driven mechanism:
* Important actions (e.g., payment success, connection request, new registration) invoke `sendNotification()`.
* The service automatically updates the database and publishes the event to corresponding Socket.IO client rooms (`customer_<id>`, `coach_<id>`, or `admin_global`). Clients listen to these channels to update their state dynamically.

### 4.1.4 Factory Pattern (Seeder Factories)
Located in `server/seeders/factories/`, this pattern decouples mock data generation from the seeding script. It provides methods like `createProgressPhotoFactory` and `createPlanPlanFactory` to dynamically yield valid mock Mongoose entities.

### 4.1.5 Lazy Getter Pattern
In `StripeService`, the Stripe instance getter is evaluated dynamically:
```javascript
static get stripeClient() {
    if (!process.env.STRIPE_SECRET_KEY) {
        return null;
    }
    return new Stripe(process.env.STRIPE_SECRET_KEY);
}
```
This prevents initialization crashes before the `dotenv` configurations are fully loaded at server start.

---

## 4.2 Request Lifecycle

The diagram below maps the typical lifecycle of an authenticated REST API request (e.g., getting client reports or updating a workout plan):

```mermaid
sequenceDiagram
    autonumber
    actor Client as Client App (React/Angular)
    participant Server as HTTP server (Express)
    participant AuthGuard as Auth & Security Middleware
    participant Validator as Joi Schema Validator
    participant Controller as Express Controller
    participant Service as Business Service
    participant Database as MongoDB (Mongoose)
    
    Client->>Server: HTTP Request (Method, Path, Headers, Body/Cookies)
    activate Server
    
    Server->>AuthGuard: Pass Request
    activate AuthGuard
    Note over AuthGuard: Decodes JWT from Cookie/Header<br/>Checks restrictions & sanitizes input
    
    alt Unauthorized / Restricted
        AuthGuard-->>Client: HTTP 401/403 Error (ApiError JSON)
    else Authenticated & Safe
        AuthGuard->>Server: Next()
        deactivate AuthGuard
    end
    
    Server->>Validator: Pass Request
    activate Validator
    Note over Validator: Match Joi Schema against req.body / req.query
    alt Validation Mismatch
        Validator-->>Client: HTTP 400 Validation Error Details
    else Validation Passed
        Validator->>Server: Next()
        deactivate Validator
    end

    Server->>Controller: Route Match
    activate Controller
    
    Controller->>Service: Call Service Method (e.g., createProgressPhoto)
    activate Service
    
    Service->>Database: Mongoose Query / Save / Transaction
    activate Database
    Database-->>Service: Return Documents / Data
    deactivate Database
    
    Service-->>Controller: Return Business Result
    deactivate Service
    
    Controller->>Client: Send HTTP Response (ApiResponse JSON)
    deactivate Controller
    deactivate Server
```
