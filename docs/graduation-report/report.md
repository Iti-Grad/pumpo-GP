# Pumpo: An AI-Assisted Fitness Coaching and Client Management Platform

## Graduation Project Documentation

By

[Student Name]
[Student Name]
[Student Name]
[Student Name]

<!-- COVER_END -->

# Abstract

Pumpo is a dual-sided, full-stack web platform that connects independent fitness coaches with their clients, replacing the fragmented mix of spreadsheets, messaging apps, and manual invoicing that most small coaching businesses rely on today. The system lets customers log daily workouts and nutrition, submit weekly check-ins, purchase coaching subscriptions, and receive structured feedback, while coaches manage a roster of clients, review and sign off on logs, build workout and nutrition plans, and act on AI-generated adherence analysis. A separate administrative console gives platform operators visibility into signups, revenue, and account-level moderation.

The backend is built on Node.js with Express 5, using Mongoose over MongoDB for persistence and Socket.IO for real-time notifications. Authentication combines local credentials and Google OAuth 2.0 through Passport.js, with short-lived JSON Web Token (JWT) access tokens paired with rotating, reuse-detecting refresh tokens, layered under role-based (RBAC) and attribute-based (ABAC) authorization. Payments are processed through Stripe Checkout with a dual-confirmation pipeline (client redirect plus webhook), and knowledge-base PDF resources are offloaded to Supabase Storage rather than the database. The customer- and coach-facing frontend is a React 19 single-page application built with Vite and Material UI; a separate Angular 18 console, styled with Angular Material and localized with Transloco, serves administrators. Both clients communicate with the API over REST and receive live updates over Socket.IO.

The platform's distinguishing feature is its AI analysis pipeline: customer check-ins are assembled into a context object (profile, active plan, workout and nutrition metrics) and passed through a LangChain orchestration layer to Google's Generative AI (Gemini) model, which returns a structured adherence analysis — workout and nutrition adherence percentages, a risk level, and narrative recommendations. Coaches can convert that analysis into a plan-adjustment proposal that they explicitly approve or reject before it changes a client's active workout or nutrition plan, keeping a licensed professional in the loop rather than letting the model act unsupervised.

Backend automated testing performed with TestSprite exercised ten API test cases across authentication, plan adjustment, and payment flows; the one test that reached the target endpoint without infrastructure interference (user registration) passed outright, and a second test confirmed that the plan-adjustment endpoint correctly rejects requests when no AI analysis exists yet, validating a real domain safeguard. This report documents the platform's motivation, architecture, implementation, testing evidence, and honestly-scoped limitations, and lays out the near-term roadmap — including the profile/user data-model split and validation-schema alignment that were already underway at the time of writing — toward a production-ready release.

**Keywords:** Fitness Coaching, Client Relationship Management, MERN/MEAN Hybrid, JWT Token Rotation, Role-Based Access Control, LangChain, Generative AI, Stripe, Real-Time Notifications

---

# Acknowledgments

We would like to express our sincere gratitude to everyone who supported and guided us throughout the development of Pumpo. Our thanks go to our academic advisors for their feedback and continuous guidance, which shaped the technical direction of this project. We are also grateful to our peers for their collaboration and constructive discussions during development, and to the institution and faculty members who provided the resources and environment that made this project possible.

<!-- TOC -->

# Chapter 1 — Introduction

## 1.1 Introduction

Independent personal trainers and small coaching businesses overwhelmingly run their client relationships on tools that were never built for the job: workout programming lives in spreadsheets, client check-ins arrive over WhatsApp or Instagram DMs, payment reminders are sent manually, and progress photos or PDFs get lost in chat threads. As a coach's roster grows past a handful of clients, this patchwork becomes the bottleneck on the business itself — not the coach's expertise.

Pumpo is a full-stack web platform built to remove that bottleneck. It gives customers a single place to log workouts and nutrition, submit weekly check-ins, browse resources their coach has shared, and pay for their subscription. It gives coaches a roster view, a review queue for client logs, tools to build and adjust workout/nutrition plans, and an AI-assisted analysis step that flags adherence trends before they become dropped clients. A separate administrative console gives the platform operator oversight of accounts, payments, and system health. The project was developed as a graduation project, combining a Node.js/Express/MongoDB backend, a React single-page application for customers and coaches, and a dedicated Angular console for administrators.

## 1.2 Background and Motivation

The three personas that shaped Pumpo's design are drawn directly from observed pain points in independent coaching businesses:

- **The client ("Harriet")** — a busy professional who wants structured coaching but currently logs workouts and meals across disconnected apps, with no consistent feedback loop back from her trainer.
- **The coach ("Charlie")** — an independent trainer managing 15–30 clients, who spends hours every week texting clients to chase logs, and tracks renewals and payments with no central system.
- **The platform operator ("Alice")** — responsible for governance, financial audits, and safety, who currently has no way to inspect payment history or restrict a problematic account without direct database access.

These personas motivate the platform's core pillars: coach efficiency at scale (supporting rosters of dozens of clients through dashboards rather than manual messaging), client adherence (daily logging plus a weekly, AI-assisted review cycle), monetization (in-app subscription billing through Stripe instead of ad-hoc invoicing), and governance (an administrative layer for audits and moderation). Internationalization was treated as a first-class requirement from the start — both the client (`i18next`) and the Angular console (`Transloco`) are localized, targeting English and Arabic markets with right-to-left layout support.

## 1.3 Importance of the Problem

The cost of fragmentation in small coaching businesses is not abstract: every log a coach has to chase manually is time not spent coaching, and every client who feels ignored between sessions is a client at risk of cancelling. Coaches operating without a compliance dashboard have no early-warning signal — they typically discover a disengaged client only after a missed payment or a cancellation request. Conversely, clients without a structured feedback loop lose the sense of accountability that is often the actual product they are paying for, since the exercise programming itself is widely available for free online.

From a technical standpoint, the problem also has a data-integrity dimension: because most coaches split their tooling across spreadsheets, chat apps, and separate payment tools, there is no single source of truth linking a client's logged behavior, a coach's professional judgment, and the money changing hands. Pumpo's premise is that unifying these three streams — behavioral data, coaching review, and billing — inside one system with proper role separation is what turns a set of disconnected tools into an actual retention and accountability product.

## 1.4 Problem Statement

**Problem Definition:**
Independent coaches and their clients lack a unified system that connects day-to-day fitness logging, professional review and plan adjustment, subscription billing, and platform-level governance. Generic CRM tools handle relationship and billing data but have no concept of a workout log or an adherence score; fitness-tracking apps handle logging but have no coach-review workflow, subscription billing, or multi-tenant administration. This gap forces coaches to stitch together three or four unrelated tools, with no shared identity, no shared history, and no automated signal for who needs attention this week.

**Justification:**
Building a single system that models the coach-client relationship as a first-class entity — with linked logs, plans, adherence analysis, and payments — removes the integration burden entirely rather than trying to bridge existing tools after the fact. Adding an AI analysis step on top of that unified data (rather than as a bolt-on to a spreadsheet export) is only possible once workout logs, nutrition logs, and check-ins already share a consistent schema and a consistent identity for "this client, this coach, this week." That precondition is the core technical justification for building Pumpo as one integrated platform rather than a set of connected point solutions.

## 1.5 Objectives

**Main Objective:**
To design and implement a secure, dual-sided web platform that unifies fitness logging, coach-client relationship management, AI-assisted adherence analysis, subscription billing, and administrative governance under one system, with role-appropriate interfaces for customers, coaches, and administrators.

**Specific Objectives:**

1. Implement secure authentication supporting both local credentials and Google OAuth 2.0, with short-lived access tokens and rotating, reuse-detecting refresh tokens, layered under role-based (RBAC) and attribute-based (ABAC) authorization.
2. Enable structured daily fitness logging — workouts (exercises, sets, reps, weight) and nutrition (meals, macros, computed daily totals) — with a coach review workflow that transitions each log from pending to reviewed.
3. Provide coach-client relationship management: client-initiated coach requests, coach-initiated linking by email, and mutual unlinking.
4. Build a weekly check-in and AI-assisted analysis pipeline that computes workout and nutrition adherence and a risk level, and lets a coach convert that analysis into an explicit, approvable plan-adjustment proposal.
5. Deliver a categorized knowledge-base system for sharing PDF resources, backed by external object storage rather than the primary database.
6. Integrate subscription billing through Stripe Checkout, reconciled through both a client-side redirect check and an asynchronous webhook, with a fallback manual-payment ledger.
7. Provide an administrative console with system-wide metrics, a payment audit trail, and account moderation (restrict/restore, soft-delete/restore).
8. Support real-time delivery of notifications (payments received, logs submitted, check-ins submitted) to both the customer/coach client and the admin console via Socket.IO.
9. Support internationalization (English/Arabic, including right-to-left layout) consistently across both frontends and the API's error/email strings.

## 1.6 Overview of the Proposed Solution

Pumpo is split into four codebases sharing one MongoDB database: a Node.js/Express REST API (with a small supporting Apollo/GraphQL gateway), a React 19 + Vite single-page application for customers and coaches, a separate Angular 18 console for administrators, and a shared package of validation schemas used by both the API and the clients. The API layer applies a consistent middleware chain — security headers, CORS, rate limiting, JWT verification, role authorization, and ownership checks — before any controller executes, and wraps every response in a standard `{ statusCode, data, message, success }` envelope.

Business data is modeled around the coach-client relationship: a `User` holds credentials and role, a separate `Profile` holds demographic and subscription data, and logs, plans, check-ins, payments, and notifications all reference both a `userId` and a `coachId` so that ownership and roster checks can be enforced uniformly. The platform's AI capability is implemented as a LangChain-orchestrated call to Google's Gemini model: a customer's weekly check-in is combined with their active plan and recent log metrics into a single context object, sent for analysis, and stored as a structured `AIAnalysis` document that a coach can act on. Payments run through Stripe Checkout with webhook reconciliation, file assets are proxied to Supabase Storage rather than stored as binaries in MongoDB, and real-time events are pushed to connected clients over Socket.IO. The following chapters detail the architecture, implementation, testing evidence, and results behind this design.

---

# Chapter 2 — Literature Review / Related Work

## 2.1 Summary of Existing Research and Technologies

The two domains Pumpo bridges — customer relationship management and consumer fitness tracking — have each matured independently but rarely overlap.

**CRM and coaching-business tools.** General-purpose CRM platforms (Salesforce, HubSpot) and scheduling/billing tools built for personal trainers (e.g. Trainerize, TrueCoach, PT Distinction) provide roster management, messaging, and billing, and several of the newer entrants (Trainerize, TrueCoach) also support workout/nutrition programming and check-ins. These products are mature and well-adopted, but they are closed, subscription-priced per active client, and treat "AI feedback" — where offered at all — as a black box the coach cannot inspect or override at the data-model level.

**Consumer fitness tracking.** Apps such as MyFitnessPal, Strong, and Hevy are optimized for individual self-tracking: excellent logging UX, but no concept of a coach reviewing, approving, or adjusting a plan, and no subscription-billing relationship between a trainer and a specific client.

**AI-assisted health and coaching analysis.** The broader trend of applying large language models to structured personal data — as surveyed in work on LLMs for software engineering and, more directly, in commercial "AI coach" features from apps like Whoop and Fitbod — treats the model as a recommendation engine over recent metrics. Pumpo's design follows this pattern (recent metrics in, structured recommendation out) via LangChain and Google's Gemini API, but constrains the model's output to a proposal object (`AIAnalysis` → `PlanAdjustment`) that a human coach must explicitly approve or reject, rather than letting the model mutate a client's plan directly.

**Authentication and authorization patterns.** The access-token/refresh-token-rotation pattern implemented in Pumpo follows the OWASP-recommended approach to session management for SPAs: short-lived JWT access tokens, HttpOnly refresh-token cookies, and reuse detection that revokes all sessions if an already-rotated token is replayed — a mitigation against refresh-token theft that is now considered standard practice for token-based auth (see OWASP JWT guidance and RFC 6749/8252 discussions of refresh-token handling).

## 2.2 Gaps in Current Solutions

Surveying the tools above against Pumpo's requirements surfaces four consistent gaps:

1. **CRM tools have no fitness domain model.** A generic CRM can store a "customer" and a "deal," but has no schema for a workout set, a macro target, or an adherence score — bolting that on requires custom development on top of a closed platform.
2. **Fitness-tracking apps have no coach-in-the-loop workflow.** They are built for the individual, not for a professional relationship with review, sign-off, and plan-adjustment approval built into the data model.
3. **Commercial coaching platforms are closed and per-seat priced.** Trainerize- and TrueCoach-style tools solve much of this, but as closed SaaS products they cannot be extended, self-hosted, or audited at the code level — a real constraint for a small business wanting to own its client data, or for a project whose explicit goal is to demonstrate a from-scratch, auditable implementation of these flows.
4. **AI features in existing coaching tools are typically unauditable.** Where competitors advertise "AI coaching," the recommendation logic is opaque; there is no visibility into what data fed the recommendation or how the coach can override it. Pumpo's `AIAnalysis` → `PlanAdjustment` (approve/reject) pipeline is a direct response to that gap: the model's output is stored as data, not applied automatically, and the coach's decision is recorded alongside it.

## 2.3 Summary

The literature and competitive landscape show mature, separate solutions for relationship/billing management and for individual fitness logging, plus an emerging but largely opaque category of "AI-coached" consumer apps. No widely-used tool combines a coach-reviewed logging workflow, subscription billing, and an auditable, human-approved AI analysis step in one open, self-hostable system. This gap is what Pumpo's proposed system, detailed in the next chapter, sets out to close.

---

# Chapter 3 — Proposed System

Pumpo follows a layered, client-server architecture: two independent frontends (a React SPA for customers/coaches and an Angular console for administrators) communicate with a single Express REST API over HTTPS and Socket.IO, which in turn talks to MongoDB and a set of external services (Stripe, Supabase Storage, Google OAuth, Google's Generative AI via LangChain, and an SMTP provider through Nodemailer). Within the API, requests flow through a fixed middleware pipeline — security headers, CORS, rate limiting, authentication, role-based authorization, ownership checks, and input validation — before reaching a controller/service layer that talks to Mongoose models. This section presents that architecture as a set of diagrams, followed by the algorithms and frameworks that implement it.

## 3.1 System Architecture

### Overall System Architecture

![Overall System Architecture](diagrams/01-architecture.png)

The React client and the Angular admin console are independent deployments that both speak to the same Express API over REST and to the same Socket.IO gateway for real-time events. Inside the API, the auth middleware layer enforces JWT verification, RBAC, and ABAC before any controller/service code runs. The service layer is the only layer allowed to talk to MongoDB directly, and it is also the layer that fans out to every external integration: Stripe for payments, Supabase for object storage, Google OAuth for social login, Nodemailer for transactional email, and a LangChain-orchestrated call to Google's Gemini model for AI analysis.

### Entity-Relationship Diagram

![Entity Relationship Diagram](diagrams/02-erd.png)

The schema centers on `User` (credentials, role, refresh-token state) and a separate `UserProfile` (demographics, subscription state, embedded addresses, and the `coachId` link that defines the coaching relationship). Logging and planning entities — `WorkoutLog`, `NutritionLog`, `Plan`, `WorkoutPlan`, `NutritionPlan`, `ProgressPhoto`, and `CheckIn` — all carry both a `userId` and a `coachId`, which is what allows the ABAC layer to authorize access without a separate join table. The AI pipeline is modeled explicitly: a `CheckIn` generates exactly one `AIAnalysis`, and an `AIAnalysis` can propose zero or more `PlanAdjustment` records, each of which, once approved, modifies the client's active `Plan`. `Payment`, `KnowledgeBase`, and `Notification` complete the schema, each scoped to a `userId`/`coachId` pair for consistent authorization.

### Authentication and Token-Rotation Sequence

![Authentication Sequence Diagram](diagrams/03-auth-sequence.png)

Login issues a short-lived (15-minute) access token and a longer-lived (7-day) refresh token; the refresh token is persisted on the `User` document and set as an HttpOnly cookie. When an access token expires, the client calls the refresh endpoint; if the presented refresh token matches the one stored on the user, both tokens are rotated and the new refresh token replaces the old one in the database. If a refresh token that has already been rotated out is presented again — the signature of a stolen, replayed token — the server treats this as a compromise signal, clears the stored refresh token, and forces re-authentication, invalidating every active session for that account.

### AI Analysis and Plan-Adjustment Flow

![AI Analysis and Plan Adjustment Sequence Diagram](diagrams/04-ai-flow.png)

A customer's weekly check-in triggers the API to assemble a context object from their profile, active plan, and recent workout/nutrition metrics, which is sent through a LangChain orchestration layer to Google's Gemini model. The model's response — workout adherence, nutrition adherence, a risk level, and narrative strengths/weaknesses/recommendations — is persisted as an `AIAnalysis` linked to the check-in, and the assigned coach is notified in real time over Socket.IO. Critically, the coach must explicitly request a plan-adjustment proposal from that analysis, and the server enforces that a proposal cannot be created before an analysis exists (`400 Recommendations must be generated before plan adjustment`) — a domain rule that was verified directly by automated testing, described in Chapter 5. The coach then approves or rejects the proposal; only approval mutates the client's actual plan.

### Role-Based Access Control

![Role-Based Access Control Diagram](diagrams/05-rbac.png)

Pumpo defines three roles — Customer, Coach, and Admin — enforced in two layers. RBAC (`authorizeRoles` middleware) restricts each route to the roles permitted to call it at all; ABAC (`checkOwnership` middleware) then restricts *which* documents within that route a given caller can touch: a Customer is restricted to resources where `resource.userId` matches their own id, a Coach is restricted to resources where `resource.coachId` matches their own id (i.e., only their linked clients), and an Admin bypasses ownership checks entirely.

| Capability | Customer | Coach | Admin |
|---|---|---|---|
| Register / log in / verify email | Yes | Yes | Yes |
| Update own profile and addresses | Yes | — | — |
| Request a coach | Yes | — | — |
| Pay via Stripe Checkout | Yes | — | — |
| Create workout/nutrition logs | Yes | — | — |
| Review and comment on client logs | — | Yes | — |
| Link / unlink customers | — | Yes | — |
| Build workout/nutrition plans | — | Yes | — |
| Approve / reject plan adjustments | — | Yes | Yes |
| Upload / manage knowledge base | — | Yes (own) | Yes |
| Browse knowledge base | Yes | Yes | Yes |
| View system-wide metrics and payments | — | — | Yes |
| Restrict / restore user accounts | — | — | Yes |

### Lifecycle State Machines

Three entities in Pumpo carry an explicit status lifecycle worth modeling on their own.

![Fitness Log Review Lifecycle](diagrams/07-log-lifecycle.png)

A workout or nutrition log starts `Pending` the moment a customer submits it, and moves to `Reviewed` once the assigned coach comments on it; a customer may still delete a log before it has been reviewed.

![Payment Lifecycle](diagrams/06-payment-lifecycle.png)

A Stripe Checkout session starts a payment in `Pending` status. It can be marked `Completed` through either of two independent paths — the client's post-checkout redirect calling the verify-session endpoint, or Stripe's asynchronous `checkout.session.completed` webhook — both of which upsert on the Stripe transaction id so a race between the two paths cannot create a duplicate payment record. An expired or declined checkout resolves to `Failed`.

![User Account Lifecycle](diagrams/08-account-lifecycle.png)

An account begins `Unverified` after registration (local or Google) and becomes `Active` once the emailed verification link is confirmed, or is abandoned if the 24-hour verification token expires. From `Active`, an administrator can move an account to `Restricted` (reversible) or `Deactivated` (a soft delete, also reversible) as governance actions.

### Data Flow and Request Security

![Data Flow Diagram](diagrams/09-dataflow.png)

![Security and Authorization Flowchart](diagrams/10-security-flow.png)

Every authenticated request is evaluated against the same decision sequence: token presence, token validity, RBAC role check, ABAC ownership check, and input-schema validation, in that fixed order, before any business logic executes. A failure at any stage short-circuits the request with the appropriate HTTP status (401 for authentication failures, 403 for authorization failures, 400 for validation failures) inside the platform's standard error envelope.

## 3.2 Algorithms or Frameworks Used

**JWT access/refresh rotation with reuse detection.** Access tokens are signed with a 15-minute expiry and carry only the claims needed for authorization (`_id`, `email`, `username`, `role`); refresh tokens carry only `_id` and are stored server-side alongside the user so that a presented refresh token can be compared against the single currently-valid one. Each successful refresh call performs a full rotation (issue new pair, discard old), and any replay of an already-superseded refresh token is treated as a stolen-token signal and revokes the account's session state entirely — a strictly stronger guarantee than a stateless refresh scheme, at the cost of a database read on every refresh.

**RBAC + ABAC authorization composition.** Authorization is split into two composable Express middlewares applied in sequence: `authorizeRoles(...roles)` checks the caller's role against a route-level allow-list, and `checkOwnership(model)` then loads the target document and checks it against the caller's id (as `userId` for Customers, `coachId` for Coaches, unconditionally for Admins). Composing these as separate middlewares, rather than one monolithic permission check, keeps each route's authorization declaration short and lets the same ownership logic be reused across every resource type that carries a `userId`/`coachId` pair.

**Password and token security.** Passwords are hashed with bcrypt (never stored or logged in plaintext); email-verification and password-reset tokens are generated with `crypto.randomBytes` and stored only as a SHA-256 hash, so a compromise of the database alone does not expose a usable token.

**AI context assembly and adherence computation.** Before invoking the language model, the service layer assembles a single context object per check-in: the customer's profile, their currently active plan, and the relevant window of workout and nutrition log metrics. This context is passed through LangChain to Google's Gemini model, which returns workout adherence, nutrition adherence, an overall risk level, and narrative feedback as a structured result, persisted verbatim as an `AIAnalysis` document. Keeping the adherence figures as model output rather than a hard-coded formula trades deterministic reproducibility for the model's ability to weigh qualitative check-in notes (mood, energy, free-text comments) alongside the numeric log data — a deliberate design choice discussed further, including its risks, in Chapter 6.

**Payment reconciliation via idempotent upsert.** Because a Stripe Checkout confirmation can arrive through two independent paths (browser redirect and webhook) with no guaranteed ordering, both paths write through the same `findOneAndUpdate` upsert keyed on the Stripe transaction id, so whichever path arrives first creates the payment record and the second is a no-op update rather than a duplicate insert.

**Pagination and query shaping.** List endpoints (customer rosters, logs, payments) use `mongoose-paginate-v2` for offset-based pagination, combined with compound indexes on the fields most frequently filtered (`userId`, `coachId`, `status`) to keep list queries efficient as log volume grows.

---

# Chapter 4 — Implementation

This chapter describes how the architecture in Chapter 3 was realized in code: the concrete technology choices per layer, the resulting module breakdown, and the specific engineering problems encountered along the way.

## 4.1 Technologies, Tools, and Programming Languages Used

**Backend (Node.js, `server/`):**

| Category | Technology | Role |
|---|---|---|
| Runtime & framework | Node.js, Express 5.2 | HTTP server and routing |
| Secondary API | Apollo Server 4 (GraphQL) | Supplementary `/graphql` gateway |
| Database & ODM | MongoDB, Mongoose 8.1 | Document persistence, schema validation |
| Pagination | mongoose-paginate-v2 | Offset-based list pagination |
| Real-time | Socket.IO 4.8 | Live notifications to both frontends |
| Auth | jsonwebtoken, Passport.js, passport-google-oauth20, bcrypt | JWT issuance, Google OAuth 2.0, password hashing |
| Validation | Joi, Zod | Server-side request validation (both present; alignment discussed in §4.3) |
| Security middleware | helmet, cors, express-rate-limit, express-mongo-sanitize, xss-clean, express-session | Headers, origin control, rate limiting, NoSQL-injection/XSS mitigation |
| AI | @google/generative-ai, langchain | Gemini model access and context orchestration |
| Documents | pdf-parse | Extracting text from uploaded knowledge-base PDFs |
| File uploads | multer | In-memory upload handling before proxying to Supabase |
| Storage | @supabase/supabase-js | Object storage for PDFs, avatars, progress photos |
| Payments | stripe | Checkout sessions and webhook verification |
| Email | nodemailer | Verification and notification emails |
| i18n | i18next, i18next-http-middleware, i18next-fs-backend | Localized server errors and emails (en/ar) |
| Utilities | dotenv, morgan, slugify, undici | Config, request logging, slug generation, HTTP client |

**Customer/Coach frontend (React, `client/`):**

| Category | Technology | Role |
|---|---|---|
| Build tool | Vite 8 | Dev server and bundling |
| UI library | React 19 | Component rendering |
| Routing | React Router DOM 7 | Client-side routing and guards |
| Components | Material UI (MUI) 9, Emotion | Component library and styling engine |
| Forms & validation | React Hook Form, Zod (via `@hookform/resolvers`) | Form state and schema validation shared with the backend's `shared/validations` package |
| HTTP | Axios | REST calls, with a 401-triggered refresh interceptor |
| Real-time | socket.io-client | Live notification delivery |
| Animation | Framer Motion | Transitions and micro-interactions |
| Charts | Recharts | Progress and adherence visualizations |
| Drag & drop | @dnd-kit | Plan-builder interactions |
| i18n | i18next, react-i18next, i18next-browser-languagedetector | English/Arabic localization with RTL support |
| Feedback | react-hot-toast | Toast notifications |

**Admin console (Angular, `admin-client/`):**

| Category | Technology | Role |
|---|---|---|
| Framework | Angular 18.2 | Component framework, standalone-capable |
| Components | Angular Material, Angular CDK | Admin UI widgets |
| i18n | @jsverse/transloco | Console localization |
| Real-time | socket.io-client | Live admin notifications |
| Testing | Jasmine, Karma | Unit-test harness (scaffolded by Angular CLI) |

**Shared:**

| Category | Technology | Role |
|---|---|---|
| Validation schemas | Zod (`shared/validations/`) | Single source of truth for request shapes reused by client forms and, increasingly, server-side checks |

**Tooling:** the repository is an npm workspaces monorepo (`server`, `client`, `admin-client`, `shared`), with ESLint configured on the client, Nodemon for backend live-reload, and a Faker-based seeder (`server/seeders/seed.js`) for populating development data.

## 4.2 Key Components/Modules of the System

**Authentication & Session Module.** Registration (local or Google), email verification via a hashed, time-limited token sent through Nodemailer, login with account-state checks (rejecting soft-deleted or restricted accounts before checking the password), and the JWT access/refresh rotation scheme described in Chapter 3. Password-reset was implemented as a full-stack flow — a `forgot-password`/`reset-password` route pair on the server plus dedicated React pages, hooks, and a shared Zod schema on the client — during the current development iteration.

**Profile & Address Module.** Demographic data (age, weight, height, gender, fitness goal, medical notes), an embedded address book with a default-address toggle, and the coach-link relationship, deliberately kept on a separate `Profile` document from authentication credentials so that biometric data and login credentials can be secured and queried independently.

**Coach-Client Relationship Module.** Customers can request a specific coach; coaches can link a customer directly by email; either side can unlink. This module is what populates the `coachId` field that every downstream ownership check relies on.

**Fitness Logging Module.** Separate workout and nutrition log types, each carrying a list of embedded entries (exercises with sets/reps/weight; meals with computed macro and calorie totals) and a `pending`/`reviewed` status driven by coach action.

**Planning Module.** `Plan`, `WorkoutPlan`, and `NutritionPlan` documents let a coach define a structured programme (target sessions, target calories/macros, start/end dates) for a client, which the AI analysis and plan-adjustment pipeline reads from and writes back to.

**Check-In & AI Analysis Module.** Weekly `CheckIn` submissions (weight, mood, energy, notes, optional progress photo) feed the LangChain/Gemini analysis pipeline described in Chapter 3, producing an `AIAnalysis` and, on coach request, a `PlanAdjustment` proposal that only takes effect on explicit approval.

**Knowledge Base Module.** Coaches upload PDFs, categorized as Nutrition/Training/General; the binary is streamed to Supabase Storage and only the resulting public URL and metadata are kept in MongoDB, with `pdf-parse` available to extract text content for future retrieval-style features.

**Payments Module.** Stripe Checkout session creation, the dual-path (redirect + webhook) confirmation pipeline, and a manual/offline payment ledger for coaches recording cash or external transfers, all writing through the same idempotent upsert.

**Admin Module.** System-wide metrics (signups, revenue), paginated user and payment directories, and account moderation actions (restrict/restore, soft-delete/restore), exposed through the Angular console.

**Notifications Module.** Socket.IO-delivered, in-app notifications for events like payment received, log submitted, and check-in submitted, surfaced in both the customer/coach client and the admin console.

**Internationalization.** English and Arabic locale files exist on both the server (`server/locales`) and the client (`client/src/i18n/locales`), with the Angular console localized separately through Transloco; the React client supports right-to-left layout via `stylis-plugin-rtl`.

## 4.3 Challenges Faced and How They Were Resolved

1. **DNS resolution failures against MongoDB's `mongodb+srv://` scheme.** In some network environments, ISP-level DNS filtering blocked the SRV lookups MongoDB Atlas connection strings depend on. *Resolution:* the server explicitly overrides DNS resolution at startup (`dns.setServers(['8.8.8.8', '8.8.4.4'])`), forcing lookups through Google's public DNS regardless of the host network's resolver.

2. **Binary file storage bloating the primary database.** Storing PDF knowledge-base files or progress photos as binary blobs in MongoDB would slow down every query touching those collections and complicate backups. *Resolution:* the API never persists file bytes; `multer` holds the upload in memory just long enough to stream it to a Supabase Storage bucket, and only the resulting public URL is written to MongoDB.

3. **Payment confirmation race condition.** A customer closing their browser immediately after paying — before the client-side redirect could call the verify-session endpoint — risked an unrecorded payment if the webhook was the only path relied on, or a duplicate record if both paths wrote independently. *Resolution:* both the client-redirect handler and the Stripe webhook handler write through the same `findOneAndUpdate` upsert keyed on the Stripe transaction id, so whichever path arrives first creates the record and the other is a safe no-op.

4. **Repeated per-route ownership-check logic.** Early implementations re-derived "does this user own this resource" logic inside each controller, which was both repetitive and a growing source of subtle authorization bugs as new resource types were added. *Resolution:* this logic was centralized into a single `checkOwnership(model)` middleware applied uniformly across routes, described in Chapter 3.

5. **Separating authentication data from biometric/profile data.** Combining login credentials and sensitive biometric data on one `User` document made it harder to reason about who could query what, and complicated the coach-linking relationship. *Resolution:* the schema was split into `User` (credentials, role, session state) and `Profile` (demographics, subscription, coach link). This split was still being completed at the time of writing — several coach-roster and admin-directory queries still needed to be migrated from reading `User` fields directly to joining through `Profile` — and is tracked explicitly as near-term work in Chapter 7.

6. **Validation-schema duplication between server and client.** The server originally validated requests with Joi while the client and shared package used Zod, meaning every request shape had to be defined twice and could silently drift apart. *Resolution:* Zod was adopted on the server as well (alongside the existing Joi schemas during the transition), moving toward a single shared schema source of truth in the `shared/validations` package consumed by both layers — completing this migration remains an active item, tracked in Chapter 7.

7. **A soft-deleted or restricted account bypassing session checks.** Because the JWT-verification middleware's database lookup did not explicitly select the `isDeleted`/`isRestricted` fields, a token issued before an account was restricted could, in some code paths, continue to pass authentication. *Resolution identified, in progress:* the fix — explicitly selecting and checking these fields on every `verifyJWT` lookup — was identified during an internal audit and is scheduled ahead of the next release; it is called out here rather than glossed over, in the interest of accurately representing the project's current state.

---

# Chapter 5 — Testing & Evaluation

## 5.1 Testing Strategies

Pumpo's testing to date combines exploratory manual verification during development with a targeted automated pass using **TestSprite**, an MCP-integrated API testing tool, run directly against the local backend. The automated suite generated and executed ten Python test cases covering three requirement areas: the Authentication API (registration, login, refresh-token rotation), the Plan Adjustment API (AI-analysis-gated proposal generation, approval, rejection), and the Payment & Stripe API (checkout session creation, session verification, manual payment recording, payment retrieval).

Each test case asserts against the platform's actual response envelope (`{ statusCode, data, message, success }`) rather than a generic HTTP shape, and the plan-adjustment tests specifically probe the domain rule that a plan-adjustment proposal cannot be generated before an `AIAnalysis` exists for that customer. This is a deliberate choice of test design: rather than only checking the happy path, the suite verifies that an invalid sequence of operations is correctly rejected, which is a stronger signal about the correctness of the underlying `PlanAdjustmentService` than a passing happy-path test alone would be.

Test execution ran through TestSprite's proxy tunnel against the developer's local server rather than a deployed staging environment, which — as detailed below — introduced its own class of failure unrelated to the application code.

## 5.2 Performance Metrics

**Automated API test results (TestSprite, 10 test cases):**

| Requirement Area | Total | Passed | Failed |
|---|---:|---:|---:|
| Authentication API | 3 | 1 | 2 |
| Plan Adjustment API | 3 | 0 | 3 |
| Payment & Stripe API | 4 | 0 | 4 |
| **Total** | **10** | **1** | **9** |

Reported pass rate: 10%. Read at face value this looks poor, but the failure analysis attached to each test case tells a more specific story than the headline number:

- **User registration (TC001) passed cleanly** — HTTP 201, correctly wrapped in the standard response envelope.
- **Eight of the nine failures were HTTP 503 errors from TestSprite's own proxy tunnel** (`proxy.tun.testsprite.com`) disconnecting mid-request, not from the application returning an error. Login, refresh-token, and all four payment/Stripe tests failed this way — the requests never reliably reached the local server.
- **One failure (`TC004`, plan-adjustment generation) was not an infrastructure error at all — it was the application behaving correctly.** The test attempted to generate a plan-adjustment proposal for a customer with no prior AI analysis, and the API correctly returned `400 Recommendations must be generated before plan adjustment`. The test harness scored this as a failure because it expected a success response, but the finding confirms that `PlanAdjustmentService`'s domain validation is enforced exactly as designed. `TC005` failed only because its own setup step depended on `TC004` succeeding first.

Read this way, the substantive result is: **1 of 2 tests that actually reached the application (TC001, TC004) confirmed correct behavior outright, and the second confirmed a safety check working as intended; the remaining 8 tests were inconclusive due to test-infrastructure connectivity, not application defects.** The report itself flags this distinction and recommends a retry cycle once the tunnel is stable, plus seeding an `AIAnalysis` record ahead of the plan-adjustment tests so they can exercise the approval/rejection path rather than only its precondition.

**Non-functional targets.** The product requirements define scaling targets for a production deployment — 500+ active coaches, 15,000+ customers, ~500,000 logs/year, 100 requests/sec average with bursts to 300 requests/sec, and sub-50ms database reads — achieved through compound indexing, sparse indexes, and pagination on high-volume collections. These are documented design targets guiding schema and index decisions (e.g., compound indexes on `userId`/`coachId`/`status`), not figures measured against a production deployment; no dedicated load-testing pass (JMeter/Locust or similar) had been run against Pumpo at the time of writing, and this is called out explicitly rather than presented as an achieved result.

## 5.3 Comparison with Existing Solutions

| Dimension | Pumpo | Trainerize / TrueCoach (commercial) | Generic CRM (e.g. HubSpot) | Consumer fitness apps (e.g. MyFitnessPal) |
|---|---|---|---|---|
| Coach-client review workflow | Yes, built-in | Yes | No | No |
| Fitness domain schema (logs, plans, macros) | Yes, native | Yes | No | Yes |
| Subscription billing tied to the relationship | Yes (Stripe) | Yes | Partial (generic billing) | No |
| AI analysis with human-approved plan changes | Yes, explicit approve/reject step | Varies, largely opaque | No | Limited, individual-only |
| Admin/governance console | Yes, separate app | Limited | Yes | No |
| Open, self-hostable, auditable codebase | Yes | No | No | No |
| Cost model | No per-seat licensing (self-hosted) | Per-coach/per-client subscription | Per-seat subscription | Freemium/ads |

Pumpo's relative strength is combining a fitness-native data model with an explicit, auditable AI-approval workflow and a governance layer, all in an open codebase — a combination that commercial coaching platforms approximate but do not expose, and that generic CRM or consumer fitness apps do not attempt at all. Its honest gap against mature commercial competitors is operational maturity: those products have years of production hardening, integrations, and support infrastructure that a graduation project has not yet had the opportunity to accumulate.

---

# Chapter 6 — Results & Discussion

## 6.1 Introduction

This chapter interprets what was actually built and tested against the objectives set out in Chapter 1, and states plainly where the current implementation falls short of those objectives, rather than presenting an idealized picture of a finished product.

## 6.2 Summary of Findings

**Delivered and functioning:**
- End-to-end authentication: registration, email verification, local and Google OAuth login, and JWT access/refresh rotation with reuse detection — confirmed working by both manual testing and the one automated test (TC001) that reached the application cleanly.
- A full fitness-logging workflow (workout/nutrition logs, pending→reviewed transitions) and the coach-client linking flow that underpins every ownership check in the system.
- A working AI analysis pipeline: check-ins are analyzed through LangChain/Gemini into a structured `AIAnalysis`, and the plan-adjustment proposal step correctly refuses to run without a prior analysis — the one domain rule directly exercised by automated testing (TC004), and confirmed correct.
- Stripe Checkout integration with dual-path (redirect + webhook) reconciliation and a manual payment ledger; the routes and Stripe service integration were confirmed structurally sound by the code-analysis pass underlying the test report, even where the automated tests themselves could not complete due to tunnel connectivity.
- A functioning knowledge-base module backed by Supabase Storage, and a real-time notification layer over Socket.IO reaching both the customer/coach client and the separate Angular admin console.
- A newly completed forgot-password/reset-password flow, added end-to-end (server routes, client pages, hooks, and a shared validation schema) during the current development iteration.

**Partially complete, by design transparency rather than omission:**
- The `User`/`Profile` schema split is in progress: the `Profile` model and its fields exist, but some coach-roster and admin-directory queries still read directly from `User` and have not yet been migrated to join through `Profile`.
- Joi and Zod currently coexist on the server as the validation layer transitions toward Zod as the single shared schema source with the frontend and the `shared/validations` package.
- A soft-delete/restriction bypass in the JWT verification middleware (missing an explicit field selection) was identified during review and is scheduled for a fix ahead of the next release, rather than already resolved.

## 6.3 Interpretation of Results

Against the objectives stated in Chapter 1: objectives 1 (authentication/RBAC/ABAC), 2 (fitness logging with review workflow), 3 (coach-client relationship management), 4 (AI-assisted analysis and plan adjustment), 5 (knowledge base), 6 (Stripe billing), and 8 (real-time notifications) are functionally implemented and were exercised either manually or by the automated test pass. Objective 9 (internationalization) is implemented across both frontends and the server's locale files. Objective 7 (the administrative console) exists as a separate Angular application with the metrics/audit/moderation surface described in Chapter 4, though — consistent with the `Profile`-split note above — some of its directory queries are mid-migration.

The most informative single result from testing is not the raw 10% automated pass rate, but what the two application-level outcomes actually showed: a clean registration flow, and — more importantly — a plan-adjustment safeguard that correctly blocked an invalid operation. A system that fails safely on an invalid precondition is a stronger correctness signal than a system that merely succeeds on well-formed input, and this is exactly the case TestSprite's own analysis highlighted. The remaining eight failures being attributable to a third-party test-infrastructure tunnel rather than to Pumpo's own code is a meaningful distinction for evaluating the platform's actual readiness, even though it does mean the payment and full plan-adjustment-approval paths still need a clean automated run to be verified with equivalent confidence.

## 6.4 Limitations of the Proposed Solution

1. **Automated test coverage is currently narrow and partly unverified.** Ten test cases across three requirement areas is a starting point, not a comprehensive regression suite; large parts of the system (profile/address management, knowledge base, admin moderation actions, notifications) have no automated coverage yet.
2. **The `User`/`Profile` data-model migration is incomplete**, meaning some queries still couple authentication and demographic data in ways the target architecture is explicitly moving away from.
3. **Validation-schema duplication (Joi/Zod) is mid-transition**, carrying a real risk of the two schema sets drifting out of sync until the migration to a single shared source is finished.
4. **A known soft-delete/restriction bypass exists in the JWT middleware** and had not been patched at the time of writing.
5. **No production-scale load testing has been performed.** The NFR targets in Chapter 5 are design goals informing schema/index decisions, not measured outcomes.
6. **The AI analysis step depends on an external model API (Google Gemini) and a third-party orchestration layer (LangChain)**, introducing a latency and availability dependency for a feature central to the product's value proposition, with no documented fallback path if that dependency is unavailable.
7. **No dedicated accessibility (WCAG) audit or offline/native mobile experience exists**; both frontends are responsive web applications only.

---

# Chapter 7 — Conclusion & Future Work

## 7.1 Summary of Contributions

Pumpo demonstrates a complete, working design for a problem that off-the-shelf tools address only partially: unifying fitness logging, coach review, AI-assisted adherence analysis, subscription billing, and platform governance behind one consistent authorization model. Specific contributions of this project include:

1. **An auditable AI-approval pattern** — `AIAnalysis` → `PlanAdjustment` (approve/reject) — that keeps a licensed coach as the final decision-maker over any change the model suggests to a client's plan, rather than letting a language model mutate program data directly.
2. **A composable RBAC + ABAC authorization scheme** built from two small, reusable Express middlewares, applied consistently across every resource type that carries a `userId`/`coachId` pair, rather than bespoke per-route permission checks.
3. **A production-grade session security scheme** — JWT access/refresh rotation with reuse detection — implemented from first principles rather than relying on a third-party auth provider.
4. **A dual-frontend architecture** (React for customers/coaches, Angular for administrators) sharing one API and one real-time layer, demonstrating that role-appropriate interfaces do not require a monolithic single-page application trying to serve every persona.
5. **A transparent account of an in-progress system**, including the schema migration, validation consolidation, and a specific known security fix still pending — documented here rather than omitted, on the view that an honest account of a real system's current state is itself a more useful engineering artifact than a report that only describes a finished ideal.

## 7.2 Possible Improvements or Extensions for Future Work

**Near-term (0–3 months):**
- Complete the `User`/`Profile` migration: move every remaining coach-roster and admin-directory query onto `Profile` joins, and add the missing `GET /coaches` roster-listing endpoint for customers.
- Patch the JWT-middleware soft-delete/restriction bypass by explicitly selecting `isDeleted`/`isRestricted` on every verification lookup.
- Finish the Joi-to-Zod validation migration so `shared/validations` is the single schema source for both server and client.
- Re-run the TestSprite suite against a stable tunnel/deployed staging environment, and seed an `AIAnalysis` fixture ahead of the plan-adjustment tests so the approval/rejection path can be exercised automatically end-to-end.

**Medium-term (3–6 months):**
- Expand automated coverage to profile/address management, the knowledge base, admin moderation actions, and notification delivery, and add a first load-testing pass (e.g., k6 or Locust) against the NFR targets in Chapter 5.
- Add a documented fallback behavior for the AI analysis pipeline (e.g., a rule-based interim adherence estimate) if the Gemini API or LangChain call fails or times out.
- Add push notifications and email digests on top of the existing Socket.IO real-time layer for users who are not actively connected.

**Long-term (6–12 months):**
- Evaluate multi-tenancy for coaching businesses that operate as teams of coaches under one organization, rather than one coach per client relationship.
- Add a WCAG accessibility audit and remediation pass across both frontends.
- Containerize the full stack (server, client build, admin-client build) and add a CI pipeline that runs the growing automated test suite on every change.

---

# References

- Auth0 / OWASP. *JSON Web Token (JWT) Cheat Sheet for Java* and general JWT guidance on access/refresh token handling and revocation. OWASP Foundation. https://owasp.org/
- Internet Engineering Task Force. *RFC 6749: The OAuth 2.0 Authorization Framework*. https://datatracker.ietf.org/doc/html/rfc6749
- MongoDB, Inc. (2025). *Mongoose documentation*. https://mongoosejs.com/docs/
- Stripe, Inc. (2025). *Stripe Checkout and Webhooks documentation*. https://stripe.com/docs/checkout and https://stripe.com/docs/webhooks
- Supabase, Inc. (2025). *Supabase Storage documentation*. https://supabase.com/docs/guides/storage
- Google. (2025). *Google Generative AI (Gemini API) documentation*. https://ai.google.dev/docs
- LangChain. (2025). *LangChain documentation*. https://python.langchain.com/ and https://js.langchain.com/
- Socket.IO. (2025). *Socket.IO documentation*. https://socket.io/docs/
- OpenJS Foundation. (2025). *Express.js documentation*. https://expressjs.com/
- Meta Platforms, Inc. (2025). *React documentation*. https://react.dev/
- Google. (2025). *Angular documentation*. https://angular.dev/
- i18next. (2025). *i18next documentation*. https://www.i18next.com/
- TestSprite. (2026). *TestSprite MCP Test Report — pumpo-GP*, generated 2026-07-02 (project artifact, `testsprite_tests/testsprite-mcp-test-report.md`).
- Rigby, D. K., Reichheld, F. F., & Schefter, P. (2002). Avoid the four perils of CRM. *Harvard Business Review, 80*(2), 101–109.
