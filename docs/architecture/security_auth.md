# 5. Authentication & Authorization

This section describes the authentication mechanisms, identity providers, authorization policies (RBAC), and socket connection security.

---

## 5.1 Authentication Flow

The platform supports two types of authentication: Standard Email/Password login and Google OAuth 2.0. Both yield JWT-based sessions.

### 5.1.1 Local Email/Password Authentication
* **Registration**: Validates input -> Creates a `User` record with role `Customer` (passwords hashed using `bcrypt`) -> Creates a corresponding `Profile` record -> Generates an email verification token -> Dispatches a verification email via Nodemailer.
* **Login**: Validates credentials -> Verifies `bcrypt` password hash -> Generates a short-lived **Access Token** and a long-lived **Refresh Token** -> Returns them to the client and sets httpOnly cookies.

### 5.1.2 Google OAuth 2.0 Flow
The diagram below maps the sequence of events during a Google Social Login:

```mermaid
sequenceDiagram
    autonumber
    actor Client as Client App (React)
    participant Server as Express Server (Passport)
    participant Google as Google Identity Provider
    participant DB as MongoDB
    
    Client->>Server: Click "Login with Google"
    Server-->>Client: Redirect to Google Consent Page
    Client->>Google: Authenticate & Grant Permission
    Google-->>Server: Redirect to callbackURL with Auth Code
    activate Server
    Server->>Google: Exchange Auth Code for User Profile
    Google-->>Server: Return Profile details (id, email, displayName, photo)
    
    Server->>DB: Query User by googleId / email
    activate DB
    alt User exists
        DB-->>Server: Return User
    else New User
        Server->>DB: Create User & Profile documents
        DB-->>Server: Return New User
    end
    deactivate DB
    
    Server->>Server: Generate JWT Access & Refresh Tokens
    Server-->>Client: Redirect to /auth-success?token=ACCESS_TOKEN
    deactivate Server
    Note over Client: Stores token in memory/Zustand store<br/>Subsequent requests send Token as Bearer Auth
```

### 5.1.3 Socket.IO Authentication Middleware
Socket connections are secured at the gateway level. When a client attempts to connect, the handshake is intercepted by middleware:

```mermaid
sequenceDiagram
    autonumber
    actor Client as Socket.io Client
    participant Gateway as Socket.IO Server
    participant Middleware as Socket Auth Middleware
    participant DB as MongoDB
    
    Client->>Gateway: Connect handshake (auth: { token })
    activate Gateway
    Gateway->>Middleware: Intercept
    activate Middleware
    Note over Middleware: Verify JWT Token Signature
    
    alt Token Invalid / Expired
        Middleware-->>Client: Reject with "Authentication error: Invalid Token"
    else Token Valid
        Middleware->>DB: Query User & Check status (isRestricted, isDeleted)
        activate DB
        DB-->>Middleware: Return User status
        deactivate DB
        
        alt User Restricted / Deleted
            Middleware-->>Client: Reject with "Account deactivated / restricted"
        else Active & Clear
            Middleware->>Gateway: Allow Connection
            deactivate Middleware
            Gateway-->>Client: Connection Established
            Note over Gateway: Sockets join rooms based on Role:<br/>- Customer: customer_userId & community_feed<br/>- Coach: coach_userId & community_feed<br/>- Admin: admin_global, admin_userId, coach_userId, community_feed
        end
    end
    deactivate Gateway
```

---

## 5.2 Authorization Flow & RBAC

Role-Based Access Control (RBAC) is implemented via server middleware to guard access to REST endpoints.

### 5.2.1 Route Guarding (`allowedRoles`)
The server controls resource access by injecting the role-checking middleware:
```javascript
// Example: Only coaches can access plan creation endpoints
router.post("/", authenticate, authorize("Coach"), createWorkoutPlan);
```
If `req.user.role` does not match the list of allowed roles, the request is rejected with `HTTP 403 Forbidden` (`ApiError`).

### 5.2.2 Ownership Verification (`checkOwnership`)
To prevent "Horizontal Privilege Escalation" (where an authenticated user accesses another user's resources), the controller stack implements ownership verification:
```javascript
export const checkOwnership = (modelName) => {
    return asyncHandler(async (req, res, next) => {
        const resourceId = req.params.id;
        const userId = req.user._id;
        const role = req.user.role;

        // Admins can bypass ownership checks
        if (role === "Admin") return next();

        const model = mongoose.model(modelName);
        const resource = await model.findById(resourceId);

        if (!resource) throw new ApiError(404, `${modelName} not found`);

        // Check if resource belongs to user
        const ownerId = resource.userId || resource.customerId || resource.requesterId;
        if (!ownerId || ownerId.toString() !== userId.toString()) {
            throw new ApiError(403, "You do not own this resource");
        }

        next();
    });
};
```
This guard ensures that customers can only view/delete their own workout logs, progress photos, or check-ins.
