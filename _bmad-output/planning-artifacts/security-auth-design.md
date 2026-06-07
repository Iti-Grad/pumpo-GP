# Pumpo Security & Authentication Design Document

This document outlines the security architecture and authentication mechanisms designed for the Pumpo platform. These policies safeguard user data, prevent unauthorized API access, and mitigate common Web/SaaS vulnerabilities.

---

## 1. Hybrid Authentication Model
Pumpo implements a **Hybrid Token Authentication Model** to balance developer flexibility with strict security standards. This architecture protects against Cross-Site Scripting (XSS) and Cross-Site Request Forgery (CSRF) vulnerabilities.

```mermaid
graph TD
    %% Roles
    User[Client Application / Browser]
    Server[Express API Server]
    DB[(MongoDB Database)]

    %% Flow 1: Login
    User -- 1. POST /login --> Server
    Server -- 2. Authenticates Credentials --> DB
    Server -- 3. Issues Tokens & Sets Cookies --> User

    %% Flow 2: Access
    User -- 4. API Request (accessToken) --> Server
    Server -- 5. Verifies JWT Signature --> User

    %% Flow 3: Refresh
    User -- 6. POST /refresh-token (refreshToken Cookie) --> Server
    Server -- 7. Validates & Rotates Token --> DB
    Server -- 8. Returns New Tokens & Updates Cookies --> User
```

### 1.1 Token Properties

* **Access Token**:
  * **Type**: Short-lived JSON Web Token (JWT).
  * **Lifetime**: 15 minutes.
  * **Payload**: Contains client metadata (`_id`, `email`, `username`, `role`).
  * **Storage**: Held in React application state memory (never saved to `localStorage` or `sessionStorage` where malicious scripts could extract it via XSS).
  * **Transmission**: Sent as a bearer token in the `Authorization: Bearer <token>` header for standard API transactions.

* **Refresh Token**:
  * **Type**: Long-lived JSON Web Token (JWT).
  * **Lifetime**: 7 days.
  * **Payload**: Contains only the database identifier (`_id`).
  * **Storage**: Saved exclusively in browser cookies marked with `HttpOnly` and `SameSite=Strict`. It cannot be read or modified by client-side Javascript.
  * **Transmission**: Sent automatically by the browser in the cookie headers on calls to `/api/v1/auth/refresh-token`.

---

## 2. Cookie Configurations
Cookies containing sensitive authorization keys must use specific configurations to block client-side hijacking:

| Cookie Name | Purpose | Expiry | Path | HTTPOnly | Secure | SameSite |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `accessToken` | API Authorization (Fallback option) | 15 minutes | `/` | Yes | Yes (Prod) | `Strict` |
| `refreshToken` | Token Rotation Sessions | 7 days | `/api/v1/auth` | Yes | Yes (Prod) | `Strict` |

> [!IMPORTANT]
> The `Secure` flag is dynamically configured based on environment variables: `process.env.NODE_ENV === "production"`. When running locally in HTTP development, `Secure` is deactivated; in HTTPS staging or production, it is strictly enabled.

---

## 3. Refresh Token Rotation & Revocation

### 3.1 Token Rotation (Single-Use Tokens)
To prevent token theft, the backend enforces **Refresh Token Rotation (RTR)**. Every time a refresh token is exchanged for a new access token:
1. The old refresh token is parsed and verified.
2. A new access token AND a new refresh token are generated.
3. The old refresh token is marked as invalid/used.
4. The new refresh token is saved on the User document in MongoDB and returned to the browser in an updated set-cookie header.

### 3.2 Detection of Token Reuse & Hijacking
If a client attempts to use a previously invalidated/rotated refresh token:
* **Trigger**: A hacker intercepts a refresh token and attempts to replay it, or a packet loss causes a client to send an old token.
* **Mechanism**:
  1. The server detects that the incoming token does not match the active `refreshToken` currently stored on the User document in MongoDB.
  2. The server presumes a breach has occurred.
  3. **Automatic Revocation**: The server immediately removes the stored `refreshToken` from the user's database document, logging out all active sessions for that user account.
  4. Server returns `401 Unauthorized` with instruction to re-login.

### 3.3 Database Fallback vs. Redis Caching
* **Database Fallback (Current Mongoose Setup)**:
  * The active, valid refresh token string is saved directly on the `User` model (`refreshToken` field).
  * Revocation is executed by running `$unset: { refreshToken: 1 }` on the user record.
* **Redis Caching Option (Production Recommendation)**:
  * Instead of hitting MongoDB on every token rotation request, active refresh token hashes are stored in a Redis Cache (Key format: `user:token:<userId>`).
  * Expired tokens are automatically purged via Redis TTL (set to 7 days).
  * Revocation checks complete in sub-milliseconds, reducing database read/write loads under high traffic.

---

## 4. Google OAuth 2.0 Protocol Flow
OAuth integration allows secure authentication without direct credential handling.

```mermaid
sequenceDiagram
    autonumber
    actor User as Client Browser
    participant Express as Express Backend
    participant Google as Google Auth Servers
    participant DB as MongoDB

    User->>Express: Click "Login with Google" (GET /api/v1/auth/google)
    Express->>User: Redirect to Google OAuth Consent Page
    User->>Google: Authenticate & Approve Permissions
    Google->>Express: Redirect to Callback (GET /api/v1/auth/google/callback?code=...)
    Express->>Google: Exchange authorization code for User Profile
    Google->>Express: Return User Profile (email, name, googleId)
    Express->>DB: Query User by Google ID or Email
    alt User does not exist
        Express->>DB: Create User (isEmailVerified=true, role=Customer)
    end
    Express->>DB: Generate Access & Refresh Tokens, save Refresh Token
    Express->>User: Set HttpOnly Cookies & Redirect to /auth-success?token=ACCESS_TOKEN
```

---

## 5. Network & Request Protection

### 5.1 CORS Configuration
To prevent Cross-Origin requests from malicious domains, CORS is restricted to exact domains:
* **Origin**: Restricted strictly to `process.env.CLIENT_URL` (wildcard `*` is disabled).
* **Credentials**: Enabled (`credentials: true`), allowing cookies to pass through API boundaries.

### 5.2 Rate Limiting
To prevent Denial of Service (DoS) and brute-force password cracking:
* **Auth Endpoints**: Capped at 20 requests per 15 minutes per IP (applied to `/api/v1/auth/login` and `/api/v1/auth/register`).
* **Global API Routes**: Capped at 100 requests per 15 minutes per IP (applied globally across `/api`).

### 5.3 Helmet Security Headers
The server includes the `helmet` middleware, which adds secure HTTP headers:
* **Content-Security-Policy (CSP)**: Mitigates XSS by specifying where scripts and resources can be loaded from.
* **X-Frame-Options (Frameguard)**: Protects against Clickjacking by restricting framing.
* **X-Content-Type-Options**: Prevents MIME-sniffing.
* **X-DNS-Prefetch-Control**: Disables DNS prefetching to protect user privacy.

---

## 6. Access Control & Authorization (RBAC / ABAC)

### 6.1 Role-Based Access Control (RBAC)
Role checks are executed via the `authorizeRoles` middleware. Routes are explicitly restricted using the database `role` property:
* `/api/v1/admin/*` -> Restricted strictly to `role: "Admin"`.
* `/api/v1/coach/*` -> Restricted strictly to `role: "Coach"`.
* `/api/v1/workout/*` & `/api/v1/nutrition/*` -> Access is managed through client verification checks.

### 6.2 Attribute-Based Access Control (ABAC)
To prevent Horizontal Privilege Escalation (where one customer attempts to view another customer's logs):
* The `checkOwnership` middleware dynamically intercepts routes containing resource IDs.
* **Customer Verification**: The middleware queries the target model (e.g. `WorkoutLog`, `NutritionLog`) and verifies that `resource.userId.toString() === req.user._id.toString()`.
* **Coach Verification**: The middleware checks that the client owning the log is actively assigned to the coach making the request (`owner.coachId.toString() === req.user._id.toString()`).
* **Admin Privilege**: Admins bypass ownership checks automatically.
