---
project_name: 'pumpo-GP'
user_name: 'Active'
date: '2026-06-03'
status: 'in-progress'
sprint_number: 1
---

# Sprint Status - pumpo-GP

This document outlines the current sprint plan, roadmap, recommended delivery sequence, and the status of all user stories and testing stories in the backlog.

---

## 1. Sprint Roadmap & Recommended Sequence

We have organized the delivery into **4 distinct Sprints** prioritizing testing and core user-facing value.

```mermaid
gantt
    title pumpo-GP Implementation Roadmap
    dateFormat  YYYY-MM-DD
    section Sprint 1: QA & Auth
    US_TEST_1 (Scaffold Test Architecture)   :active, des1, 2026-06-03, 3d
    US_TEST_2 (Backend Unit Tests)          : des2, after des1, 3d
    US1.5 (Profile & Addresses Client)      : des3, after des2, 2d
    section Sprint 2: Coaching & Rosters
    US2.1 - US2.2 (Coach Link & Roster)      : des4, 2026-06-11, 4d
    US2.3 - US2.7 (Client Lifecycle Views)   : des5, after des4, 4d
    section Sprint 3: Activity Logs & AI
    US3.1 - US3.5 (Log Submission & Review)  : des6, 2026-06-19, 5d
    US4.1 - US4.5 (RAG Upload & Charts)     : des7, after des6, 5d
    section Sprint 4: Payments & Admin E2E
    US5.1 - US5.3 (Stripe & Socket.io Upgrade): des8, 2026-06-29, 4d
    US5.4 - US5.5 (Admin Moderator Suite)    : des9, after des8, 3d
    US_TEST_4 (E2E Playwright Flows)        : des10, after des9, 3d
```

---

## 2. Backlog Summary & Status

### Completed Stories (Pre-Sprint 1)
* [x] **US1.1: Local User Registration (FR1)** - Backend & Frontend registration page fully verified.
* [x] **US1.2: Email Token Verification (FR2)** - Token routing and validation completed.
* [x] **US1.3: Secure Local Login, Logout, and Token Refresh (FR3, FR4, FR5)** - HTTP-only cookie-based authentication completed.
* [x] **US1.4: Google OAuth 2.0 Integration (FR6)** - Passport strategy and client redirections completed.

### Sprint 1: QA Foundations & Onboarding (Current)
* [ ] **US_TEST_1**: Scaffold Test Runner & Global Setup (Mock DB, Passport/Stripe)
* [ ] **US_TEST_2**: Backend Service Unit Tests (Auth, Coach, Log, Payments)
* [ ] **US_TEST_3**: Backend Integration API Tests (Supertest controllers)
* [ ] **US1.5**: Client Profile Settings & Address Form (React MUI Components)

### Sprint 2: 1-on-1 Coaching Links & client Roster
* [ ] **US2.1**: Customer Link Coach Screen
* [ ] **US2.2**: Coach client Roster View (Paginated, Searchable)
* [ ] **US2.3**: Coach Manually Creates Client Form
* [ ] **US2.4**: Link Client by Email Input
* [ ] **US2.5**: Update & Unlink client Action Card
* [ ] **US2.6**: Export Clients to CSV Button

### Sprint 3: Daily Logs, Review & RAG AI Feedback
* [ ] **US3.1**: Submit & Retrieve Daily Workout Logs Form (React)
* [ ] **US3.2**: Submit & Retrieve Daily Nutrition Logs Form (React)
* [ ] **US3.3**: Coach Views Client Logs Calendar
* [ ] **US3.4**: Coach Log Review drawer & status transition (Socket.io)
* [ ] **US3.5**: Delete Activity Log Action
* [ ] **US4.1**: Upload & Manage PDF Knowledge Base Page (Supabase Storage)
* [ ] **US4.2**: Client Knowledge Library Browser
* [ ] **US4.3**: Submit Weekly Adherence Score & AI RAG Feedback
* [ ] **US4.4**: Customer Progress Analytics Dashboard (Recharts/Chart.js)

### Sprint 4: Premium Upgrades, Webhooks & Administration
* [ ] **US5.1**: Stripe Subscription Plans & Checkout Session Page
* [ ] **US5.2**: Client Socket.io Payment Success Listener
* [ ] **US5.3**: Stripe Callback Success Redirect Landing Page
* [ ] **US5.4**: Admin Dashboard System Metrics & Restriction controls
* [ ] **US_TEST_4**: Playwright E2E User Workflows Test Suite

---

## 3. Risk Register & Mitigation Strategy

| Risk ID | Description | Severity | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **RSK-01** | **Regression on ESM / Imports Rules** | High | Configure ESLint rules and compile-check scripts under `US_TEST_1` to enforce relative import extensions. |
| **RSK-02** | **Stripe Webhook Signature Verification Failures** | High | Write isolated integration tests (`US_TEST_3`) capturing the raw request payload buffer validation against a local Stripe CLI webhook test key. |
| **RSK-03** | **Real-time Socket authorization drift** | Medium | Validate that Socket connection initialization routes use the identical JWT cookie decryption service. |
| **RSK-04** | **AI Token Limit / RAG Latency** | Medium | Implement query caching and model timeout safety guards on Open AI calls. |
