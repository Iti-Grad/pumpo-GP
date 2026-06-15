# Authentication & Authorization Documentation

This document describes the security protocols, token management loops, OAuth configurations, and access control models that secure the **Pumpo** platform.

---

## 1. Authentication Mechanisms

### Cryptographic Password Hashing
Standard user registration passwords undergo secure hashing on the server before storage.
*   **Library:** `bcrypt`
*   **Execution:** A Mongoose pre-save hook intercepts password changes, hashes the plain-text password with **10 salt rounds**, and replaces the field content.
*   **Verification:** `userSchema.methods.isPasswordCorrect` handles credential comparisons using `bcrypt.compare` to prevent timing attacks.

### Token-Based Session Management
Sessions are managed via JWT (JSON Web Tokens) with a short-lived access token and long-lived refresh token rotation strategy.

1.  **Access Token:**
    *   **Lifetime:** Set by `process.env.ACCESS_TOKEN_EXPIRY` (typically 15 minutes to 1 hour).
    *   **Payload:** Includes user identity and security details:
        ```json
        {
          "_id": "645a89...",
          "email": "user@example.com",
          "username": "username123",
          "role": "Customer"
        }
        ```
    *   **Delivery:** Sent via the HTTP authorization header (`Authorization: Bearer <token>`) or the `accessToken` cookie.
2.  **Refresh Token:**
    *   **Lifetime:** Set by `process.env.REFRESH_TOKEN_EXPIRY` (typically 7 to 30 days).
    *   **Payload:** Contains only the user ID (`_id`).
    *   **Delivery:** Stored in the database under `User.refreshToken` and sent to the client via an **HTTP-Only, Secure cookie** to prevent cross-site scripting (XSS) extraction.
    *   **Rotation:** Calling `/refresh-token` validates the current token, invalidates it in the database, and returns a new Access/Refresh token pair.

### Google OAuth 2.0 Flow
Pumpo supports Google OAuth logins via Passport.js.
*   **Integration Library:** `passport` and `passport-google-oauth20`
*   **Flow Steps:**
    1.  The client initiates OAuth by navigating to `/api/v1/auth/google`.
    2.  Passport redirects the browser to the Google sign-in dialog asking for `profile` and `email` scopes.
    3.  On success, Google redirects the browser back to `/api/v1/auth/google/callback`.
    4.  Passport processes the profile:
        *   If the user already exists (matches `googleId` or `email`), updates their Google ID and updates the record.
        *   If the user does not exist, registers a new account using profile attributes, disabling password validation.
    5.  The callback generates access/refresh tokens and redirects the client to the `/auth-success?token=<AccessToken>` route on the frontend.

### Email Verification Loop
Registration requires email validation to prevent spam signups.
1.  **Token Generation:** Generates a secure, random hex string (`crypto.randomBytes(32)`).
2.  **Hashing:** The token is hashed via SHA-256 before database storage.
3.  **Expiration:** Tokens expire after **24 hours** (`emailVerificationExpiry = Date.now() + 24 * 3600 * 1000`).
4.  **Verification Email:** Nodemailer dispatches an HTML email containing a link back to `/api/v1/auth/verify-email/<PlainToken>`.
5.  **Activation:** The backend receives the token, hashes it, compares it against the database, sets `isEmailVerified = true`, and clears the verification fields.

---

## 2. Authorization & Security Middlewares

Pumpo implements layered middleware checks to guard API endpoints:

```
[ Incoming Request ]
         │
         ▼
 ┌───────────────┐
 │   verifyJWT   │  <── Decodes JWT, validates session, checks restrictions.
 └───────┬───────┘
         │ (Next)
         ▼
 ┌────────────────┐
 │ authorizeRoles │  <── Checks if `req.user.role` matches allowed roles (e.g. Coach).
 └───────┬────────┘
         │ (Next)
         ▼
 ┌────────────────┐
 │ checkOwnership │  <── Dynamic Attribute-Based Access Control (ABAC) check.
 └───────┬────────┘
         │ (Next)
         ▼
 [ Controller Action ]
```

### 1. `verifyJWT` (Authentication Interceptor)
Verifies token validity for secured endpoints.
*   Extracts the token from `req.cookies.accessToken` or the `Authorization` header.
*   Decodes the payload using `ACCESS_TOKEN_SECRET`.
*   Fetches the user from the database.
*   Checks if the user account is deleted (`isDeleted`) or restricted (`isRestricted`). If restricted, throws a `403 Forbidden` response displaying the restriction reason.
*   Saves the user object in `req.user` for downstream handlers.

### 2. `optionalAuth` (Permissive Session Loader)
Used on routes that display public content but adapt if the user is authenticated (e.g., checkout session creation).
*   Extracts the token.
*   If valid, loads the user object into `req.user`.
*   If missing or invalid, sets `req.user = null` and proceeds without throwing authentication errors.

### 3. `authorizeRoles(...roles)` (Role Guard)
Validates role-based permissions (Role-Based Access Control - RBAC).
*   Compares `req.user.role` against a whitelist (e.g., `authorizeRoles("Coach", "Admin")`).
*   If there is a mismatch, throws a `403 Forbidden` error.

### 4. `checkOwnership(modelName)` (Attribute-Based Access Control - ABAC)
Secures resources by validating ownership relationships before accessing controllers.
*   Retrieves the resource ID from request parameters (`req.params.id`).
*   Queries the corresponding Mongoose collection (`User`, `WorkoutLog`, or `NutritionLog`).
*   **Rules Applied:**
    *   **Admin:** Bypasses checks and is granted full access.
    *   **Customer:** Access is granted only if the resource owner matches `req.user._id` (`resource.userId.toString() === req.user._id.toString()`).
    *   **Coach:** Access is granted if:
        *   *Option A:* The coach's ID matches the resource directly (`resource.coachId.toString() === req.user._id.toString()`).
        *   *Option B (Fallback):* The customer who owns the log is linked to this coach (`owner.coachId.toString() === req.user._id.toString()`).
    *   If no rules match, throws a `403 Forbidden` error ("Unauthorized access to this resource").
