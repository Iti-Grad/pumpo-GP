# Software Requirements Specification (SRS)

This document outlines the Functional and Non-Functional Requirements for **Pumpo**, a fitness coaching and client management web application.

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) details the specifications for the Pumpo platform. It provides developers, architects, and stakeholders with a complete breakdown of functional capabilities and quality standards.

### 1.2 Scope
Pumpo is a modular, dual-sided web application linking fitness customers with professional coaches. The scope covers:
*   Standard & Google OAuth 2.0 authentication.
*   Workout and nutrition logging workflows with coach review pipelines.
*   Client rosters, analytics, progress charts, and weekly adherence scoring.
*   Stripe payment subscription processing.
*   Supabase cloud PDF storage and knowledge sharing.
*   System administration controls.
*   System-wide localization.

---

## 2. Functional Requirements (FR)

### 2.1 User Authentication & Authorization (FR-AUTH)
*   **FR-AUTH-01 (Account Registration):** The system shall allow users to register an account by providing their Full Name, Email Address, Username, Password, Phone Number, and desired Role (Customer, Coach, Admin).
*   **FR-AUTH-02 (Email Verification):** Upon registration, the system shall generate a cryptographically secure token, store it as a SHA-256 hash, and email a verification link using Nodemailer. The account status must remain unverified (`isEmailVerified = false`) until the activation link is visited within 24 hours.
*   **FR-AUTH-03 (Standard Login):** The system shall authenticate users using either their Email, Username, or Phone Number combined with a password.
*   **FR-AUTH-04 (Google OAuth Login):** The system shall allow users to sign up and log in using their Google account via Passport.js.
*   **FR-AUTH-05 (Token-Based Sessions):** The system shall manage user sessions using JWTs:
    *   An access token passed via HTTP Authorization headers or cookies.
    *   A secure, HTTP-Only refresh cookie stored in the database.
*   **FR-AUTH-06 (Token Rotation):** The system shall allow clients to rotate access tokens using a valid refresh token via `/refresh-token`.
*   **FR-AUTH-07 (Role-Based Access Control - RBAC):** The system shall enforce endpoints based on user roles: Customer, Coach, and Admin.
*   **FR-AUTH-08 (Attribute-Based Access Control - ABAC):** The system shall prevent users from reading, updating, or deleting workout/nutrition logs, user profiles, or adherence scores unless they are the resource owner, the client's assigned coach, or an administrator.

### 2.2 Customer Features (FR-CUST)
*   **FR-CUST-01 (Profile Customization):** Customers shall be able to update their age, height, weight, gender, medical conditions, and fitness goals.
*   **FR-CUST-02 (Address Management):** Customers shall be able to maintain multiple addresses within their profile, with the option to set a default address.
*   **FR-CUST-03 (Request Coach):** Customers shall be able to request a link to a coach by providing their `coachId`.
*   **FR-CUST-04 (Subscription Payment):** Customers shall be able to initiate a Stripe subscription checkout for an assigned coach.

### 2.3 Fitness Logging Module (FR-LOGS)
*   **FR-LOGS-01 (Workout Log Creation):** Customers shall be able to log workout sessions by specifying the date, exercises (exercise name, sets, reps, weight, and notes), and overall notes.
*   **FR-LOGS-02 (Nutrition Log Creation):** Customers shall be able to log daily nutrition by specifying the date and meals (meal name, foods list, calories, protein, carbs, and fat).
*   **FR-LOGS-03 (Log Review Workflow):** Coaches shall be able to review their clients' pending logs, add feedback notes, and update the status to `reviewed`.
*   **FR-LOGS-04 (Log Modification):** Users shall be able to update or delete their fitness logs as long as the status is `pending`.

### 2.4 Coach Dashboard Features (FR-COACH)
*   **FR-COACH-01 (Client Roster):** Coaches shall be able to view a paginated list of their linked clients, with search and filtering by restriction status.
*   **FR-COACH-02 (Recent Activity Feed):** The coach dashboard shall display a feed of recent client actions, including workout completions, nutrition log entries, and payments.
*   **FR-COACH-03 (Client Management):** Coaches shall be able to view client profiles, log histories, progress charts, and link or unlink clients.
*   **FR-COACH-04 (Adherence Scoring):** Coaches shall be able to log weekly adherence scores (0–100%) for client workouts and nutrition.
*   **FR-COACH-05 (AI-Generated Feedback):** The system shall support generating AI-driven feedback comments based on logged weekly compliance scores.
*   **FR-COACH-06 (Progress Charts):** The system shall aggregate daily, weekly, or monthly calories and weight data to render client progress charts.

### 2.5 Knowledge Base Sharing Module (FR-KB)
*   **FR-KB-01 (File Upload):** Coaches and admins shall be able to upload educational PDF documents.
*   **FR-KB-02 (Cloud Storage Integration):** Uploaded files shall be stored in a Supabase Storage bucket, and only the resulting public URL shall be indexed in the database.
*   **FR-KB-03 (Resource Tagging):** Uploaded files shall be categorized under `Nutrition`, `Training`, or `General` to allow client filtering.
*   **FR-KB-04 (Asset Cleanup):** Deleting a knowledge base item shall remove the file from Supabase Storage and delete its index from MongoDB.

### 2.6 Stripe Payment & Billing Module (FR-PAY)
*   **FR-PAY-01 (Checkout Session):** The system shall create Stripe Checkout sessions with metadata mapping the `coachId` and paying `userId`.
*   **FR-PAY-02 (Compensating Payment Pipelines):** The system shall verify and record payment status using two parallel mechanisms:
    *   A client-side redirect handler that checks the Stripe session status.
    *   A Stripe Webhook listener that processes `checkout.session.completed` events.
*   **FR-PAY-03 (Manual Payments Ledger):** Admins and coaches shall be able to manually record offline payments (cash, bank transfers).

### 2.7 Administrative Console Module (FR-ADMIN)
*   **FR-ADMIN-01 (System Metrics):** Admins shall be able to view total user registrations (grouped by roles) and total revenue.
*   **FR-ADMIN-02 (Payment Audit):** Admins shall be able to view a paginated list of all system payments, searchable by status.
*   **FR-ADMIN-03 (Account Actions):** Admins shall be able to restrict or deactivate user accounts, specifying a restriction reason.

### 2.8 System Localization (FR-LOC)
*   **FR-LOC-01 (Language Switcher):** The client interface shall allow users to switch languages dynamically (e.g. English, Arabic).
*   **FR-LOC-02 (Dynamic API Translations):** The backend API shall detect request language headers and return error and success messages in the requested language.

---

## 3. Non-Functional Requirements (NFR)

### 3.1 Security (NFR-SEC)
*   **NFR-SEC-01 (Password Encryption):** All user passwords must be hashed using `bcrypt` (10 salt rounds) prior to database persistence. Plaintext passwords must never be stored.
*   **NFR-SEC-02 (Session Isolation):** Access tokens must be verified on every request. Refresh tokens must be stored in HTTP-Only, Secure cookies to prevent cross-site scripting (XSS) extraction.
*   **NFR-SEC-03 (Input Sanitization & Validation):** All inputs must be sanitized to prevent SQL/NoSQL injection. Request payloads must be validated against schemas (Joi on the server, Zod on the client).
*   **NFR-SEC-04 (API Rate Limiting):** The system shall throttle incoming requests to a maximum of 100 requests per 15 minutes per IP address.
*   **NFR-SEC-05 (Transport Layer Security):** All external data transmissions must be encrypted using HTTPS.
*   **NFR-SEC-06 (Resource Guarding):** Resource access must be validated using ownership checks to prevent unauthorized access.

### 3.2 Performance & Reliability (NFR-PERF)
*   **NFR-PERF-01 (Database Pagination):** All endpoints returning lists of logs, users, or payments must enforce pagination to prevent database timeouts.
*   **NFR-PERF-02 (Response Latency):** API endpoints (excluding external uploads and payment calls) must respond within 500ms under standard loads.
*   **NFR-PERF-03 (Data Consistency):** Payment records must reconcile without duplicates. The system must use database upserts to resolve conflicts between success page redirects and webhook updates.

### 3.3 Scalability & Availability (NFR-SCAL)
*   **NFR-SCAL-01 (Stateless Architecture):** The backend server must be stateless, offloading sessions to cookies/DB and static files to cloud storage, allowing horizontal scaling behind load balancers.
*   **NFR-SCAL-02 (Decoupled Binary Storage):** High-bandwidth binary files (PDFs) must be stored in cloud object storage (Supabase Bucket) rather than the main database to maintain query performance.
*   **NFR-SCAL-03 (Database Portability):** Database interactions must use Mongoose models to decouple business logic from the database implementation.

### 3.4 Usability & Localization (NFR-USE)
*   **NFR-USE-01 (Responsive Interface):** The client interface must render correctly on mobile, tablet, and desktop screens.
*   **NFR-USE-02 (Localization Sync):** Changing languages on the client must instantly update all text strings without requiring a full page reload.
*   **NFR-USE-03 (Micro-Animations):** User interface operations (loading, button hovers, page transitions) must use animations (Framer Motion) to improve user experience.
