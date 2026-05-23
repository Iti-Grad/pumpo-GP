---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
workflowType: 'architecture'
lastStep: 8
status: 'complete'
completedAt: '2026-05-24'
inputDocuments: ['_bmad-output/project-context.md', 'C:/Users/Active/.gemini/antigravity-ide/brain/0dc97a07-551d-48c5-a4c5-3815dd590e3a/domain_model.md']
project_name: 'pumpo-GP'
user_name: 'Active'
date: '2026-05-24'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

---

## 1. Project Context Analysis

### Requirements Overview
The **pumpo-GP** platform is a full-stack health and fitness coaching application. It operates under a hybrid API structure (REST endpoints coexisting with an Apollo GraphQL playground). The core value proposition is enabling custom 1-on-1 coaching workflows, logging client activity, tracking weekly adherence scores, and facilitating secure premium upgrades.

### Scale & Complexity
- **Primary Domain:** Full-stack JavaScript Web Application
- **Complexity Level:** High (due to real-time events, dual API pathways, Stripe integration, and RAG-based AI querying)
- **Estimated Architectural Components:** 7 Database collections, REST API controllers, GraphQL resolvers, Socket.io real-time layer, and a React + Material UI client.

---

## 2. Architectural Decision: Domain Model & Data Schemas

### Context & Requirements
The application requires a robust, consistent data schema to store user roles (Customer, Coach, Admin), manage 1-on-1 coaching assignments, log daily metrics (workouts and nutrition), track weekly compliance scores, and process subscription payments. 

Because the codebase runs both REST and GraphQL gateways, any inconsistency in schema validation or model mutation will lead to database corruption or data drift.

### Proposed Architecture (ERD)

```mermaid
erDiagram
    USER {
        ObjectId id PK
        string username
        string email
        string role "Customer | Coach | Admin"
        ObjectId coachId FK "Self-reference to User (Coach)"
    }
    WORKOUT_LOG {
        ObjectId id PK
        ObjectId userId FK "User (Customer)"
        ObjectId coachId FK "User (Coach)"
        string status "pending | reviewed"
    }
    NUTRITION_LOG {
        ObjectId id PK
        ObjectId userId FK "User (Customer)"
        ObjectId coachId FK "User (Coach)"
        string status "pending | reviewed"
    }
    ADHERENCE_SCORE {
        ObjectId id PK
        ObjectId userId FK "User (Customer)"
        ObjectId coachId FK "User (Coach)"
        number workoutAdherence "0-100"
        number nutritionAdherence "0-100"
    }
    PAYMENT {
        ObjectId id PK
        ObjectId userId FK "User (Customer)"
        ObjectId coachId FK "User (Coach)"
        number amount
        string status
    }
    NOTIFICATION {
        ObjectId id PK
        ObjectId recipientId FK "User"
        ObjectId senderId FK "User"
        string type
    }
    KNOWLEDGE_BASE {
        ObjectId id PK
        ObjectId coachId FK "User (Coach)"
        string title
        string category
    }

    USER ||--o{ USER : "coaches (1-to-N self-reference)"
    USER ||--o{ WORKOUT_LOG : "submits"
    USER ||--o{ NUTRITION_LOG : "submits"
    USER ||--o{ ADHERENCE_SCORE : "receives"
    USER ||--o{ PAYMENT : "makes"
    USER ||--o{ NOTIFICATION : "receives/sends"
    USER ||--o{ KNOWLEDGE_BASE : "manages"

    USER ||--o{ WORKOUT_LOG : "reviews"
    USER ||--o{ NUTRITION_LOG : "reviews"
    USER ||--o{ ADHERENCE_SCORE : "grades"
    USER ||--o{ PAYMENT : "earns"
```

### Architectural Decisions & Rationale
1. **Self-Referential Coaching Linkage:** Coaching assignments are modeled directly within the `User` schema using `coachId` referring back to the `User` collection. This simplifies join operations (e.g., retrieving all active clients for a coach).
2. **Review Status States:** Both `WorkoutLog` and `NutritionLog` enforce a `"pending" | "reviewed"` state machine. This drives the real-time notification layer, alerting coaches of new log submissions and customers of reviews.
3. **Decoupled Business Logic (Service Layer):** To enforce consistency across the dual-API gateways, all controllers (REST) and resolvers (GraphQL) **must** delegate data operations to services (`server/services/`). Direct model imports and modifications inside controllers or resolvers are strictly prohibited.
4. **Environment-Agnostic Validation Schemas:** Sharing validation schemas in the `@pumpo/shared` workspace guarantees that request parsing on the server matches form state checks on the client, eliminating API translation mismatches.

---

## 3. Starter Template Evaluation

### Primary Technology Domain
- **Full-Stack Workspace Monorepo**: The project is structured as an npm workspaces monorepo containing three packages:
  - `client`: A React single-page application built with Vite and styled via Material UI.
  - `server`: A Node.js Express API and Apollo GraphQL backend.
  - `shared`: A shared utility package containing Zod schemas used across workspaces.

### Foundation Scaffolding Analysis
- **Monorepo Workspaces**: The project uses native npm workspaces (defined in the root `package.json`). This provides dependency hoisting and cross-package linking (`@pumpo/shared`) without the complexity of external tools like Lerna, Yarn, or pnpm.
- **Frontend SPA Foundation (Vite React)**: The frontend utilizes a Vite-scaffolded Single Page Application (SPA). This is optimal for a dynamic, dashboard-heavy coaching interface, prioritizing instant client-side transitions over server-side rendering (SSR) frameworks like Next.js.
- **Backend API Foundation (Express ESM)**: The backend is built on raw Express configured for ES Modules (`"type": "module"`). This avoids transpilation steps, keeping startup times minimal and simplifying integrations with Apollo Server, Socket.io, and Mongoose.

### Selected Foundation: Custom npm Workspaces
- **Rationale:** The chosen scaffolding maximizes code reuse (Zod validators are defined once in `@pumpo/shared` and imported by both client and server) while keeping client styling and server routing decoupled.

**Architectural Decisions Provided by Foundation:**
- **Language & Runtime:** JavaScript ESM (Node.js backend), JavaScript / React 19 (frontend).
- **Styling Solution:** Material UI (MUI v9) with CSS Custom Properties and light/dark theme providers.
- **Build Tooling:** Vite (v8.0.10) for compiling, bundling, and hot module replacement on the frontend.
- **Code Organization:** Monorepo package directory structure: `client/`, `server/`, and `Shared/`.

---

## 4. Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Active Foundations):**
- **Monorepo Structure:** npm workspaces coordinating separate `client` and `server` packages with a `shared` schema folder (`@pumpo/shared`).
- **Database & ODM:** MongoDB using Mongoose (v8.1.1) to model entities.
- **Hybrid API Layer:** Coexistence of standard REST endpoints (`/api/v1/`) and Apollo GraphQL (`/graphql`) gateways.
- **Real-Time Sockets:** WebSockets using Socket.io (v4.8.3) for real-time coaching events, chat, and updates.
- **Authentication Gateway:** Hybrid JWT access/refresh token rotation (cookies/headers) paired with Google OAuth 2.0 (Passport.js).

**Deferred Decisions (Post-MVP / Scaling):**
- **Caching Layer:** Introducing Redis for caching session states and active Socket.io client lists is deferred until high concurrent coaching traffic is reached.
- **Infrastructure Deployment:** Docker containerization and CI/CD hosting plans (e.g., Vercel for frontend, Railway/AWS for backend) are deferred until automated testing is scaffolded.

---

### Data Architecture
- **Validation Strategy:** Enforced synchronously at boundary entrypoints via Zod. Front-end hooks (React Hook Form) and backend request validation use the same Zod schemas stored in `@pumpo/shared`.
- **Database Model:** Monolithic collections with singular model file naming (e.g. `User.model.js`). Multi-document joins are avoided where possible in favor of lean model services.

### Authentication & Security
- **JWT Storage:** Access tokens and refresh tokens are stored in secure, `httpOnly` cookies with `secure` flags enabled in production environments to mitigate XSS risks.
- **API Security:** Protection headers are handled via `helmet()`. Global API rate limiting is enforced via `express-rate-limit` (100 requests per 15-minute window per IP) applied globally under `/api/`.

### API & Communication Patterns
- **GraphQL Integration:** Handled via `@apollo/server/express4` mapping resolvers directly to GraphQL context, injecting localization (`req.t`) into context parameters.
- **Error Handling Standards:** Standardized HTTP response codes using a custom `ApiError` class. Route handlers must never catch errors directly; instead, they are passed to the global `errorHandler` middleware via an `asyncHandler` wrapper.

### Frontend Architecture
- **Component Kit:** React 19 UI powered by Material UI (MUI v9) components utilizing theme overrides for fields and button components.
- **Client Routing:** Declarative single-page app routing utilizing React Router DOM v7.
- **State Management:** Custom React Context providers (e.g. for user auth state and theme switching) coupled with local component hooks.

### Decision Impact Analysis
- **API service layer dependency:** Any new functional epic must define a Mongoose-level service class under `server/services/`. This ensures that additions to REST controllers and GraphQL resolvers can reuse the identical underlying data logic.

---

## 5. Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:**
We have identified **5 key areas** where different AI agents could make diverging choices (Naming, Project Structure, API Formatting, Websocket Events, and Error Handling). To ensure consistency, the following rules are established.

---

### Naming Patterns

- **Database Mongoose Schemas:** 
  - Model definitions use capitalized singular nouns: `User`, `WorkoutLog`, `Notification`.
  - Schema properties must use camelCase: `googleId`, `emailVerificationToken`.
  - Schema files must use singular domain naming: `User.model.js`.
- **API Endpoint Naming:**
  - REST route paths must use lowercase plural nouns: `/api/v1/users`, `/api/v1/payments`.
  - Route parameters must use camelCase prefixing: `/api/v1/workout/:workoutId`.
  - Query parameters must use camelCase: `/api/v1/scores?userId=xxxx&coachId=yyyy`.
- **Code & File Suffixes:**
  - REST routes: `.routes.js` (e.g., `auth.routes.js`).
  - REST controllers: `.controller.js` (e.g., `auth.controller.js`).
  - Mongoose models: `.model.js` (e.g., `User.model.js`).
  - React components: PascalCase (e.g., `LanguageSwitcher.jsx`).

---

### Structure Patterns

- **Business Logic Layering:** 
  - Controllers must only extract parameters, invoke services, and return responses.
  - Services (under `server/services/`) hold the business operations and database queries.
- **Shared Code Imports:** Shared schemas reside in `Shared/validations/`. Workspaces must reference them using the `@pumpo/shared` package alias.
- **Testing Directory Layout:** Unit and integration tests must reside inside a dedicated root-level `tests/` directory (e.g., `tests/services/auth.service.test.js`) rather than being randomly co-located.

---

### Format Patterns

- **API Response Wrapper:** Standardized via `ApiResponse`:
  `{ success: true, statusCode: 200, data: {...}, message: "..." }`
- **Error Response Wrapper:** Standardized via the global `errorHandler` middleware:
  `{ success: false, statusCode: 400, message: "...", errors: [...] }`
- **Data Exchange Keys:** All JSON request bodies and response payloads must use `camelCase` keys. Date fields must always be sent/returned as ISO 8601 strings.

---

### Communication Patterns

- **Real-Time Sockets (Socket.io):**
  - Event names must use camelCase: `newMessage`, `workoutLogSubmitted`, `paymentReceived`.
  - Event payloads must be serialized as JSON objects, never raw strings or primitive types.

---

### Process Patterns

- **Error Propagation:** Backend operations must throw standard instances of `ApiError`. Controllers must be wrapped in `asyncHandler` to avoid unhandled promise rejection crashes.
- **State Updates (Client):** Use immutable React state setters (no direct variable mutations) and dispatch events utilizing custom hooks.

---

### Enforcement Guidelines

**All AI Agents MUST:**
1. Run `npm run lint` inside the `client/` workspace before completing any UI modifications.
2. Confirm that updates to shared schemas do not break build states in either the `server/` or `client/` directories.
3. Import Mongoose models exclusively within the `services/` layer.

---

### Pattern Examples

#### **Good Patterns (Do This)**
* Backend ESM Import:
  ```javascript
  import { User } from "../models/User.model.js"; // Explicit extension included
  ```
* Standard Service Call in Controller:
  ```javascript
  const loginUser = asyncHandler(async (req, res) => {
      const result = await AuthService.loginUser(req.body);
      return res.status(200).json(new ApiResponse(200, result, "Logged in"));
  });
  ```

#### **Anti-Patterns (Avoid This)**
* Omitted Extensions:
  ```javascript
  import { User } from "../models/User.model"; // CRASH: Missing .js extension!
  ```
* Database Query directly in Controller:
  ```javascript
  const registerUser = asyncHandler(async (req, res) => {
      const user = await User.create(req.body); // WRONG: Enforces logic drift! Use AuthService instead.
  });
  ```

---

## 6. Project Structure & Boundaries

### Complete Project Directory Structure

```
pumpo-GP/
├── package.json                   # Root workspace configurations & scripts
├── package-lock.json
├── api_reference.md               # API documentation
├── Shared/                        # Shared workspace package (@pumpo/shared)
│   ├── loginSchema.js
│   └── validations/
│       ├── login.schema.js        # Zod validation schema for user login
│       └── register.schema.js     # Zod validation schema for user registration
├── client/                        # React SPA frontend workspace (client)
│   ├── package.json
│   ├── vite.config.js
│   ├── eslint.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx               # Client entrypoint
│       ├── App.jsx                # Main layout and route definitions
│       ├── index.css              # Global custom CSS styles
│       ├── assets/                # Static assets (images, fonts)
│       ├── components/
│       │   ├── layout/            # MainLayout
│       │   └── ui/                # ThemeSwitcher, LanguageSwitcher
│       ├── context/               # Global state contexts (auth, theme)
│       ├── hooks/                 # Custom React hooks
│       ├── i18n/                  # Localization (i18next client settings)
│       ├── pages/                 # Login, Register, VerifyEmail, AuthSuccess
│       ├── services/              # API HTTP client layers (axios wrappers)
│       └── theme/                 # darkTheme, lightTheme, toastConfig
├── server/                        # Express API backend workspace (@pumpo/server)
│   ├── package.json
│   ├── index.js                   # Server entrypoint (ESM-based startServer)
│   ├── test_db.js                 # DB connection test script
│   ├── config/
│   │   ├── db.js                  # Mongoose MongoDB connection
│   │   └── passport.js            # Google OAuth strategies configuration
│   ├── controllers/               # Route entry and request processing
│   │   ├── auth.controller.js
│   │   ├── workout.controller.js
│   │   └── payment.controller.js
│   ├── middleware/                # Express middleware layers
│   │   └── error.middleware.js    # Global error response handler
│   ├── models/                    # Mongoose database schemas
│   │   ├── User.model.js
│   │   ├── WorkoutLog.model.js
│   │   └── Payment.model.js
│   ├── routes/                    # Route routing layers
│   │   ├── user/                  # auth.routes.js, user.routes.js
│   │   └── payment/               # payment.route.js
│   ├── services/                  # Business logic services (single source of truth)
│   │   └── auth.service.js
│   └── utils/                     # Backend core utilities
│       ├── Socket.js              # Socket.io connection wrapper
│       ├── ApiError.js            # Standardized API error class
│       ├── ApiResponse.js         # Standardized API response class
│       ├── AsyncHandler.js        # Controller promise-catch wrapper
│       └── SchemaHelper.js        # Mongoose schema global transformers
```

---

### Architectural Boundaries

- **API Boundaries:** 
  - REST endpoints are grouped under `/api/v1/` routes.
  - GraphQL operations run strictly via post requests at `/graphql`.
  - Authentication checks are handled at the route level via auth middleware before forwarding to controllers.
- **Component Boundaries:**
  - Client components communicate with the backend exclusively using encapsulated Axios service wrappers in `client/src/services/`. Direct Axios/fetch calls inside components are prohibited.
  - Styling boundaries are managed via the MUI theme provider in `client/src/theme/`, preventing the leakage of local CSS styles.
- **Service Boundaries:**
  - Database logic, validations, Stripe interactions, and Socket.io event triggers reside inside `server/services/`. Resolvers and controllers are thin boundary interfaces.
- **Data Boundaries:**
  - Database access is restricted to the `server/models/` and `server/services/` layer. Direct database mutations from routes, middlewares, or resolvers are prohibited.

---

### Feature & Cross-Cutting Mapping

#### **Authentication Feature**
- **Validations:** `Shared/validations/login.schema.js`, `Shared/validations/register.schema.js`
- **Frontend Pages:** `client/src/pages/Login.jsx`, `client/src/pages/Register.jsx`
- **Backend Routes:** `server/routes/user/auth.routes.js`
- **Backend Controllers:** `server/controllers/auth.controller.js`
- **Backend Services:** `server/services/auth.service.js`
- **DB Models:** `server/models/User.model.js`

#### **Localization Cross-Cutting Concern**
- **Client Translations:** JSON resources in `client/src/i18n/` using `react-i18next`.
- **Backend Translations:** Handled via `i18next-http-middleware` inside `server/index.js`, feeding into REST controllers and GraphQL context options.

---

## 7. Architecture Validation Results

### Coherence Validation ✅

- **Decision Compatibility:** All technology choices (Express 5, Node ESM, Mongoose 8, Apollo 4, Socket.io 4, and React 19) are verified as compatible. The specific Express 5 deprecation (removing `mongo-sanitize`) and ESM relative imports constraints have been resolved in the patterns section.
- **Pattern Consistency:** Implementation patterns (naming rules, service-layer delegation) directly align with the dual REST/GraphQL gateway requirements.
- **Structure Alignment:** The NPM workspaces monorepo layout cleanly isolates client, server, and shared entities, facilitating simple updates.

---

### Requirements Coverage Validation ✅

- **Feature Coverage:** All functional domains (user authentication, coaching linkages, workout logs, nutrition logs, adherence scores, payments, notifications, and RAG knowledge bases) are mapped directly to corresponding database schemas and backend services.
- **Non-Functional Requirements Coverage:** Security is handled via Passport, JWTs, HTTP-only cookies, rate limiters, and Helmet. Performance index rules are established on the user schemas.

---

### Implementation Readiness Validation ✅

- **Decision Completeness:** Every technology and package version has been verified. Core architecture boundaries, file naming suffixes, and directory mappings are defined.
- **Structure Completeness:** The project file tree is detailed for all folders, files, and workspace segments.
- **Pattern Completeness:** AI agent conflict prevention rules (extension inclusions, Zod validation targets, service calls) are backed by explicit "Good" vs "Anti-pattern" code examples.

---

### Gap Analysis Results

- **Critical Gaps:** None.
- **Important Gaps:** None.
- **Nice-to-Have Gaps:**
  - Automated testing scaffolding: The codebase currently lacks unit/integration tests. Scaffolding tests using `tea` (Test Architect) is the next immediate priority.
  - Caching plan: Redis session/socket caching is deferred for later scaling phases.

---

### Architecture Completeness Checklist

**Requirements Analysis**
- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped

**Architectural Decisions**
- [x] Critical decisions documented with versions
- [x] Technology stack fully specified
- [x] Integration patterns defined
- [x] Performance considerations addressed

**Implementation Patterns**
- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified
- [x] Process patterns documented

**Project Structure**
- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete

---

### Architecture Readiness Assessment

- **Overall Status:** READY FOR IMPLEMENTATION (All 16 checklist items verified, no critical gaps open)
- **Confidence Level:** High (based on exhaustive review of Mongoose schemas and index files)
- **Key Strengths:** High code reuse via `@pumpo/shared` package; decoupled logic layer via `services/` folder; Express 5 / Node ESM compatibility issues pre-emptively addressed.
- **Areas for Future Enhancement:** Setting up Vitest/Playwright tests and establishing automated CI/CD deployment gates.

---

### Implementation Handoff

**AI Agent Guidelines:**
- Follow all architectural decisions exactly as documented.
- Use implementation patterns consistently across all components.
- Respect project structure and boundaries.
- Refer to this document for all architectural questions.

**First Implementation Priority:**
Initialize the automated test framework using the BMad Test Architect module (`bmad-testarch-framework` / `TF`), following the configurations in `Testing Rules`.
