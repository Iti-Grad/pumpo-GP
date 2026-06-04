# Pumpo Core Features List

This document lists all core features of the Pumpo platform, detailing their purpose, target user roles, API endpoints, and React frontend components.

---

## 🔐 1. Authentication & Session Module

### 1.1 Standard & OAuth Register/Login
* **Description:** Provides standard register/login capabilities alongside a Google OAuth fallback.
* **Target Roles:** Customers, Coaches, Admins
* **API Endpoints:**
  * `POST /api/v1/auth/register` (Register User)
  * `POST /api/v1/auth/login` (Login User)
  * `GET /api/v1/auth/google` (Redirect to Google)
  * `GET /api/v1/auth/google/callback` (OAuth Callback handling)
* **Frontend Pages:**
  * `client/src/pages/Register.jsx`
  * `client/src/pages/Login.jsx`
  * `client/src/pages/AuthSuccess.jsx`

### 1.2 Account Verification & Email Tokens
* **Description:** Generates email-based tokens to verify a user's identity on registration or password resets.
* **Target Roles:** Customers, Coaches
* **API Endpoints:**
  * `GET /api/v1/auth/verify-email/:token` (Verify email address)
* **Frontend Pages:**
  * `client/src/pages/VerifyEmail.jsx`

---

## 👤 2. Profiles & Customization Module

### 2.1 Customer Profile Setup
* **Description:** Allows customer users to specify their physical details, weight goals, height, age, and medical records to customize the fitness plan.
* **Target Roles:** Customers
* **API Endpoints:**
  * `GET /api/v1/users/profile` (Fetch profile details)
  * `PATCH /api/v1/users/update-profile` (Update profile metrics)
* **Frontend Components:**
  * Mapped in `client/src/pages/Landing.jsx` / Dashboard pages

### 2.2 Address Book Management
* **Description:** Manages customer billing and shipping address list, marking default addresses.
* **Target Roles:** Customers
* **API Endpoints:**
  * `POST /api/v1/users/address` (Add/Edit address records)

---

## 🤝 3. Relationship & Coaching Linkage Module

### 3.1 Coach-Client Request Link
* **Description:** Links coaches and clients. Clients can link a coach via Coach ID, or coaches can link clients via client email.
* **Target Roles:** Customers, Coaches
* **API Endpoints:**
  * `POST /api/v1/users/request-coach` (Client requesting coach)
  * `POST /api/v1/coach/link-customer` (Coach linking client via email)
  * `DELETE /api/v1/coach/unlink-customer/:id` (Sever connection)
* **Frontend Pages:**
  * `client/src/pages/CoachDashboard/AddClient.jsx`
  * `client/src/pages/CoachDashboard/Clients.jsx`

---

## 🏋️ 4. Workout Tracking Module

### 4.1 Client Workout Logging
* **Description:** Clients submit daily workouts consisting of specific exercises, sets, repetitions, weights, and overall notes.
* **Target Roles:** Customers
* **API Endpoints:**
  * `POST /api/v1/workout/logs` (Submit workout log)
  * `GET /api/v1/workout/logs` (Fetch own logs)
  * `GET /api/v1/workout/logs/:id` (Fetch specific workout log)
* **Frontend Components:**
  * Mapped in `client/src/pages/CoachDashboard/Workouts.jsx` (Coach view of logs)

### 4.2 Coach Workout Review
* **Description:** Coaches review client logs and change log status from `pending` to `reviewed` with annotations.
* **Target Roles:** Coaches
* **API Endpoints:**
  * `PATCH /api/v1/workout/logs/:id` (Review log details)
  * `GET /api/v1/coach/customer-logs/:id` (Fetch client logs)

---

## 🍎 5. Nutrition Tracking Module

### 5.1 Client Nutrition Logging
* **Description:** Customers input their daily meal structures, food lists, calories, and macronutrient targets (protein, carbs, fat).
* **Target Roles:** Customers
* **API Endpoints:**
  * `POST /api/v1/nutrition/logs` (Create nutrition entry)
  * `GET /api/v1/nutrition/logs` (Fetch nutrition logs)
  * `GET /api/v1/nutrition/logs/:id` (Fetch specific nutrition log)
* **Frontend Components:**
  * Mapped in `client/src/pages/CoachDashboard/Nutrition.jsx` (Coach view)

### 5.2 Coach Nutrition Review
* **Description:** Coaches review clients' daily macronutrient logs and confirm compliance.
* **Target Roles:** Coaches
* **API Endpoints:**
  * `PATCH /api/v1/nutrition/logs/:id` (Review/update log)

---

## 📈 6. Adherence Scoring & Progress Analytics

### 6.1 Weekly Adherence Score
* **Description:** Coaches score client adherence for the week (workout & nutrition adherence percentage) and generate AI feedbacks.
* **Target Roles:** Coaches
* **API Endpoints:**
  * `POST /api/v1/coach/adherence-score` (Create adherence record)
  * `POST /api/v1/scores/` (Admin or Coach records adherence)
  * `PATCH /api/v1/scores/:id` (Edit adherence record)
* **Frontend Pages:**
  * `client/src/pages/CoachDashboard/CheckIns.jsx`

### 6.2 Client Progress Analytics
* **Description:** Analyzes progress trends (daily/weekly/monthly) aggregating weight changes and average calorie metrics.
* **Target Roles:** Customers, Coaches
* **API Endpoints:**
  * `GET /api/v1/coach/customer-progress/:id` (Fetch progress statistics)
* **Frontend Pages:**
  * `client/src/pages/CoachDashboard/Overview.jsx`

---

## 💳 7. Payment Integration & Billing Module

### 7.1 Stripe Checkout Sessions
* **Description:** Initiates Stripe payment redirects for coaching subscription purchases.
* **Target Roles:** Customers
* **API Endpoints:**
  * `POST /api/v1/payments/create-checkout-session` (Create checkout link)
  * `GET /api/v1/payments/success` (Successful transaction callback page)
  * `GET /api/v1/payments/verify-session/:id` (Verify Stripe checkout session ID status)
* **Frontend Flow:** Redirects to Stripe Checkout, returns user to a custom premium billing success screen.

### 7.2 Webhook Processing
* **Description:** Listens for Stripe webhook triggers to automate payment processing and update status databases.
* **Target Roles:** System / Stripe Webhook Service
* **API Endpoints:**
  * `POST /api/v1/payments/webhook` (Process raw Stripe events)

---

## 🧠 8. Knowledge Base & Resource Distribution

### 8.1 Resource Uploader
* **Description:** Coaches upload educational materials (PDF files) to Supabase Storage and register metadata in the database.
* **Target Roles:** Coaches, Admins
* **API Endpoints:**
  * `POST /api/v1/knowledge/` (Upload PDF, requires `multipart/form-data`)
  * `PATCH /api/v1/knowledge/:id` (Edit item info)
  * `DELETE /api/v1/knowledge/:id` (Remove item)

### 8.2 Resource Reader
* **Description:** Clients browse resources categorised by `Nutrition`, `Training`, or `General`.
* **Target Roles:** Customers, Coaches, Admins
* **API Endpoints:**
  * `GET /api/v1/knowledge/` (Fetch all items)
  * `GET /api/v1/knowledge/:id` (Fetch resource metadata)

---

## 🛡 9. Admin Dashboard & Governance

### 9.1 System Overview Summaries
* **Description:** Renders statistics including total users, coaches, clients, and platform revenue.
* **Target Roles:** Admins
* **API Endpoints:**
  * `GET /api/v1/admin/summary` (Get total revenue and recent users/payments)

### 9.2 Audit Log Directories
* **Description:** Directories listing all registered users and payment transactions on the platform.
* **Target Roles:** Admins
* **API Endpoints:**
  * `GET /api/v1/admin/payments` (Paginated list of transactions)
  * `GET /api/v1/admin/users` (List of all users)

### 9.3 Account Moderation
* **Description:** Restricts or restores user profiles, recording restriction reasons for transparency.
* **Target Roles:** Admins
* **API Endpoints:**
  * `PATCH /api/v1/admin/user-status/:userId` (Toggle restriction or deletion)
