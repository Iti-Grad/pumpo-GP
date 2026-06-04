# Pumpo-GP Test Strategy Document

This document outlines the testing strategy, tools, and best practices to verify the functionality, performance, and security of the Pumpo digital fitness coaching platform.

---

## 1. Quality Assurance Architecture Overview
To achieve production-grade reliability, Pumpo employs a tiered testing architecture. This includes Unit Tests for pure logic, Integration Tests for route/middleware boundaries, and End-to-End (E2E) Tests to validate the complete user journey.

```mermaid
graph TD
    %% Test Tiers
    Unit[1. Unit Testing<br/>Vitest / vi.mock / sandbox DB]
    Integration[2. Integration Testing<br/>Supertest / Middleware verification]
    E2E[3. End-to-End Testing<br/>Playwright / Webhook Mocking / Cookie audit]

    %% Scopes
    Unit --> |Validates| Helpers[Helpers, validation schemas, utility files]
    Integration --> |Validates| MW[CORS, Rate limits, Auth roles, ABAC ownership]
    E2E --> |Validates| Journeys[User signup, checkout, webhook sync, dashboard flow]
```

---

## 2. Unit Testing Strategy

### 2.1 Scope
Unit testing isolates single code units to confirm output correctness under varying conditions. The scope includes:
* **Validation Schemas**: Zod schemas (register, login, user updates) must accept correct schemas and reject empty/bad fields.
* **Helper Functions**: Schema transforms, error formatting helper classes (`ApiError`), translation parsers, and compliance calculation functions.
* **Database Models**: Pre-save hooks (e.g. password hashing checks on `User` save).

### 2.2 Libraries & Environment
* **Test Runner**: Vitest (fast, Jest-compatible API, native ESM support).
* **Mocking Utility**: Built-in Vitest mocks (`vi.mock`, `vi.spyOn`).
* **In-Memory Database**: `mongodb-memory-server` to run tests against a local sandboxed MongoDB server, preventing production data contamination and speed bottlenecks.

### 2.3 Mocking Guidelines

#### Database Collections
```javascript
import { vi, describe, it, expect } from "vitest";
import { User } from "../models/User.model.js";

// Mock User Model query responses
vi.mock("../models/User.model.js", () => ({
  User: {
    findOne: vi.fn(),
    findById: vi.fn()
  }
}));

describe("Auth Services", () => {
  it("should fail to register if user already exists", async () => {
    User.findOne.mockResolvedValue({ email: "existing@example.com" });
    // Execute register function and expect rejection
  });
});
```

#### Authentication & JWTs
* Mock JWT signing and verifying functions to avoid actual cryptography execution in unit tests:
  ```javascript
  vi.mock("jsonwebtoken", () => ({
    default: {
      sign: () => "mock_token_string",
      verify: () => ({ _id: "mock_user_id" })
    }
  }));
  ```

#### Email Service
* Mock SMTP send operations:
  ```javascript
  vi.mock("../services/email.service.js", () => ({
    sendEmail: vi.fn().mockResolvedValue(true)
  }));
  ```

---

## 3. Integration Testing Strategy

### 3.1 Scope
Integration testing validates request handling across middleware chains, controller logic, and database operations.
* **HTTP Requests**: Verified using `supertest` against the Express application object.
* **Localization Headers**: Sending `Accept-Language: ar` or `Accept-Language: en` and verifying that the API returns translated error messages.

### 3.2 Core Middleware Checklists

#### CORS Policy Verification
* **Test Case**: Dispatch request from an unauthorized origin (e.g. `http://malicious-site.com`).
* **Expected Result**: Response header `Access-Control-Allow-Origin` should NOT match the malicious site, and request is blocked.
* **Test Case**: Dispatch request from `process.env.CLIENT_URL`.
* **Expected Result**: Header `Access-Control-Allow-Origin` matches origin, and `Access-Control-Allow-Credentials` is set to `true`.

#### Rate Limiting Checks
* **Test Case**: Run an automated loop executing 101 requests within a 15-minute window to `/api`.
* **Expected Result**: Request 101 returns HTTP `429 Too Many Requests`.

#### JWT Verification (`verifyJWT`)
* **Test Case**: Request secured route `/api/v1/users/profile` with no token, an invalid token, and an expired token.
* **Expected Result**: Returns HTTP `401 Unauthorized` with clear, localized messages.

#### Role-Based Access Control (`authorizeRoles`)
* **Test Case**: Login as `role: "Customer"`, request `/api/v1/admin/users`.
* **Expected Result**: Returns HTTP `403 Forbidden` ("Role is not allowed to access this resource").

#### Attribute-Based Access Control (`checkOwnership`)
* **Test Case**: Login as Customer A, request workout log belonging to Customer B (`GET /api/v1/workout/logs/:customerBLogId`).
* **Expected Result**: Returns HTTP `403 Forbidden` ("You do not own this resource").

---

## 4. End-to-End (E2E) Testing Strategy

### 4.1 Toolchain
* **Framework**: Playwright (supports concurrent multi-browser execution: Chromium, Firefox, WebKit).
* **Setup**: Integrates with local development server (`http://localhost:8000`) and Vite dev server (`http://localhost:5173`).

### 4.2 Critical E2E Test Flows

```mermaid
sequenceDiagram
    autonumber
    actor Playwright as Playwright Test Suite
    participant Client as React Client (Port 5173)
    participant Server as Express Server (Port 8000)
    participant Stripe as Stripe Gateway Mock

    Playwright->>Client: 1. Fill registration (Customer)
    Client->>Server: Register POST /auth/register
    Server-->>Client: 201 Created (Token in DB)
    Playwright->>Server: 2. Query DB to fetch verification token
    Playwright->>Client: 3. Browse /verify-email/:token
    Client->>Server: GET /auth/verify-email/:token
    Server-->>Client: Email Verified (200 OK)
    Playwright->>Client: 4. Click "Pay Subscription"
    Client->>Server: POST /payments/create-checkout-session
    Server-->>Client: Return Stripe Checkout URL
    Playwright->>Stripe: 5. Intercept checkout redirect
    Playwright->>Server: 6. POST /payments/webhook (Mock Stripe signature payload)
    Server-->>Client: Update Payment Document (Paid)
    Playwright->>Client: 7. Verify subscription active, submit logs
```

#### E2E Flow 1: Customer Sign-Up & Email Verification
1. Playwright launches browser and navigates to `/register`.
2. Fills username, email, password, and registers.
3. Assert that a popup states: *"Please verify your email"*.
4. Test suite directly queries the test database to fetch the `emailVerificationToken` generated for the user.
5. Browser navigates directly to `/verify-email/:token` using the retrieved token.
6. Assert that verification success text is visible on the screen.
7. Logs in with the verified credentials; assert redirection to standard `/dashboard`.

#### E2E Flow 2: Coaching Linkages & Daily Logging
1. Sign in as Coach; capture active Session ID.
2. Sign in as Customer; navigate to profile, configure biometric values.
3. Coach adds Client using the client's email via the Add Client form.
4. Client logs into dashboard; assert Coach is linked.
5. Client opens workout logger, inserts exercises, sets, reps, weights, and submits log.
6. Coach dashboard triggers notification alert. Coach views Workout review page, asserts log is visible, clicks "Mark as Reviewed", writes comments.
7. Client dashboard updates workout status to `reviewed` and renders Coach comments.

#### E2E Flow 3: Stripe Checkout & Webhook Integration
1. Client logs in, navigates to subscription billing section, clicks "Upgrade to Premium".
2. Playwright intercepts the redirect to `checkout.stripe.com`.
3. Test suite reads the generated Stripe transaction ID.
4. Playwright sends a raw POST request to the Webhook endpoint `/api/v1/payments/webhook` containing the Stripe header signature and a body payload:
   ```json
   {
     "type": "checkout.session.completed",
     "data": {
       "object": {
         "id": "cs_test_mockSessionId",
         "payment_status": "paid",
         "amount_total": 9900
       }
     }
   }
   ```
5. Assert that the server processes the webhook signature and returns `200 OK`.
6. Client profile page is refreshed; assert subscription status displays `"Premium Active"`.

### 4.3 Browser Cookie Jar Analysis
To guarantee that tokens are protected from scripting breaches:
1. Playwright executes the login flow.
2. The test suite audits the active browser cookies using `browserContext.cookies()`:
   ```javascript
   const cookies = await context.cookies();
   const refreshCookie = cookies.find(c => c.name === 'refreshToken');
   
   expect(refreshCookie).toBeDefined();
   expect(refreshCookie.httpOnly).toBe(true);
   expect(refreshCookie.sameSite).toBe('Strict');
   expect(refreshCookie.secure).toBe(true); // Enabled in production mode
   ```
3. Assert that access to token cookies via Javascript (`await page.evaluate(() => document.cookie)`) returns an empty string or does not contain `refreshToken`.
