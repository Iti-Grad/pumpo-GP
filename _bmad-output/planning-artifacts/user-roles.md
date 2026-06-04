# Pumpo User Roles & Permissions

This document outlines the user access levels, authorization rules, and route-level permissions on the Pumpo platform.

---

## 1. User Roles Overview

Pumpo classifies users into three separate roles, mapped via the `role` enum in the database.

### 👤 1.1 Customer
The Customer is the primary consumer of the coaching platform.
* **Role Intent:** Fulfill fitness plans, log details, pay for subscriptions, and consume training materials.
* **Core Rights:**
  * View and update own profile metrics (height, weight, goals).
  * Manage default shipping/billing address records.
  * Send requests to link to a coach.
  * Create, read, and delete own daily Workout and Nutrition logs.
  * Complete subscription payments via Stripe.
  * Read documents in the digital Knowledge Base.
  * Receive alerts/notifications and view own Adherence Scores.

### 📋 1.2 Coach
The Coach is a service provider managing multiple clients.
* **Role Intent:** Design, monitor, review client logs, calculate compliance, and upload educational assets.
* **Core Rights:**
  * Link customers directly via email address.
  * Terminate coaching linkages (unlink client).
  * Access dashboard summaries (revenue change metrics, total client counts, unread notifications counts).
  * Read linked clients' personal health characteristics.
  * Read, update, and review client Workout and Nutrition logs (sets status to `reviewed`).
  * Score client performance weekly and insert AI-generated feedback summaries.
  * Upload, edit, and delete categorized PDFs in the Knowledge Base.

### 🛡 1.3 Admin
The Admin handles platform-wide security, monitoring, and governance.
* **Role Intent:** Keep the platform safe, monitor finances, audit transactions, and manage user states.
* **Core Rights:**
  * Read global statistics (total revenue, active user counts, recent event feeds).
  * Review all transaction logs (both Stripe and manual transactions).
  * View directories containing all registered users.
  * Moderate access: Suspend/restrict user accounts with specific reasons, or restore deleted/restricted accounts.

---

## 2. Route Access Permissions Matrix

The following matrix describes endpoint access permissions checked by the authorization middlewares.

| API Route | HTTP Method | Target Feature | Customer | Coach | Admin |
| :--- | :---: | :--- | :---: | :---: | :---: |
| `/api/v1/auth/register` | `POST` | User registration | ✔ | ✔ | ✔ |
| `/api/v1/auth/login` | `POST` | User login | ✔ | ✔ | ✔ |
| `/api/v1/auth/verify-email/:token`| `GET` | Verify new account | ✔ | ✔ | ✔ |
| `/api/v1/users/profile` | `GET` | View logged-in profile | ✔ | ✔ | ✔ |
| `/api/v1/users/update-profile` | `PATCH` | Update health metrics | ✔ | ✖ | ✖ |
| `/api/v1/users/address` | `POST` | Update address book | ✔ | ✖ | ✖ |
| `/api/v1/users/request-coach` | `POST` | Link with a coach | ✔ | ✖ | ✖ |
| `/api/v1/payments/create-checkout-session`| `POST` | Start Stripe payment | ✔ | ✖ | ✖ |
| `/api/v1/payments/webhook` | `POST` | Stripe events receiver | Public | Public | Public |
| `/api/v1/workout/logs` | `POST` | Save workout data | ✔ | ✖ | ✖ |
| `/api/v1/workout/logs` | `GET` | List workouts | ✔ (Own) | ✔ (Clients) | ✖ |
| `/api/v1/workout/logs/:id` | `GET` | Get single workout log | ✔ (Own) | ✔ (Clients) | ✖ |
| `/api/v1/workout/logs/:id` | `PATCH` | Edit / Review workout log | ✖ | ✔ (Clients) | ✖ |
| `/api/v1/nutrition/logs` | `POST` | Save meal details | ✔ | ✖ | ✖ |
| `/api/v1/nutrition/logs` | `GET` | List nutrition entries | ✔ (Own) | ✔ (Clients) | ✖ |
| `/api/v1/nutrition/logs/:id` | `GET` | Get single nutrition entry| ✔ (Own) | ✔ (Clients) | ✖ |
| `/api/v1/nutrition/logs/:id` | `PATCH` | Edit / Review nutrition | ✖ | ✔ (Clients) | ✖ |
| `/api/v1/knowledge/` | `POST` | Upload PDF resource | ✖ | ✔ | ✔ |
| `/api/v1/knowledge/:id` | `PATCH`/`DELETE` | Modify resource | ✖ | ✔ (Own) | ✔ |
| `/api/v1/knowledge/` | `GET` | Browse PDF database | ✔ | ✔ | ✔ |
| `/api/v1/scores/` | `POST` | Log weekly compliance | ✖ | ✔ | ✔ |
| `/api/v1/scores/` | `GET` | Get weekly scores | ✔ (Own) | ✔ (Clients) | ✔ |
| `/api/v1/scores/:id` | `PATCH` | Edit weekly score | ✖ | ✔ (Own) | ✔ |
| `/api/v1/admin/summary` | `GET` | View global stats | ✖ | ✖ | ✔ |
| `/api/v1/admin/payments` | `GET` | View financial records | ✖ | ✖ | ✔ |
| `/api/v1/admin/users` | `GET` | View all users | ✖ | ✖ | ✔ |
| `/api/v1/admin/user-status/:userId` | `PATCH`| Toggle restriction/delete| ✖ | ✖ | ✔ |

---

## 3. UI-Level Feature Governance

Frontend access controls are implemented in the React router and layouts to guide user interactions:

* **Landing, Login, and Registration Pages:** Publicly accessible to unauthenticated visitors.
* **Main Dashboard Layout (`/dashboard`):** Default fallback dashboard rendering user welcome banners.
* **Coach Dashboard Routes (`/coach/dashboard/*`):** Restricted layout containing sub-routes for:
  * **Overview:** Summarizes total clients, unread notifications counts, revenue changes, and compliance metrics.
  * **Clients:** List of linked/active clients and tools to view individual logs.
  * **Workouts/Nutrition:** View specific exercise patterns and macronutrient items.
  * **Check-Ins:** Manage weekly score completions and feedback structures.
  * **Add Client:** Add clients via email inputs.
