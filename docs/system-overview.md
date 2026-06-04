# System Overview

This document describes the high-level system architecture, target personas, technical stack, and design structures that govern the **Pumpo** platform.

---

## 1. High-Level Architecture

Pumpo utilizes a **client-server decoupled model** divided into three main codebases:
1.  **Client (Frontend):** A single-page React application powered by Vite, providing responsive views for customers, coaches, and administrators.
2.  **Server (Backend):** A Node.js Express server acting as the REST API hub, and running Apollo Server for auxiliary GraphQL interfaces.
3.  **Shared Area:** A common directory holding validation rules reused across the client and server layers.

```
       ┌─────────────────────────────────────────────────────────┐
       │                       Web Clients                       │
       │           (Customer, Coach, and Admin Views)            │
       └───────────┬─────────────────────────────────┬───────────┘
                   │                                 │
         HTTP REST Requests                 GraphQL Queries/Mutations
                   │                                 │
                   ▼                                 ▼
       ┌─────────────────────────────────────────────────────────┐
       │                      Express Server                     │
       │                   (REST Controllers /                   │
       │                     Apollo Server)                      │
       └─────┬───────────────────┬──────────────────────┬────────┘
             │                   │                      │
             ▼                   ▼                      ▼
    ┌─────────────────┐ ┌─────────────────┐   ┌──────────────────┐
    │  MongoDB Atlas  │ │Stripe Payment API│  │ Supabase Bucket  │
    │  (Mongoose ODM) │ │ (Webhooks & Sessions) (PDF File Storage)│
    └─────────────────┘ └─────────────────┘   └──────────────────┘
```

---

## 2. Target Personas & Core Workflows

*   **Customer (Client):** Logs physical status changes (e.g. weight entries), records meal lists (nutrition logs) and exercise patterns (workout logs). Customers can browse their assigned coach's shared PDF files, purchase premium access via Stripe Checkout, and view weekly logs feedback.
*   **Coach:** Manages multiple assigned customers. Reviews, edits, and signs off on client logs. Coaches assess progress and record weekly compliance indexes (Adherence Scores) with AI-powered feedback. They can upload training or nutrition PDFs to a repository.
*   **Admin:** Reviews global activities (recent registrations, system-wide payments history), manages system parameters, and deactivates or restricts user accounts violating terms of service.

---

## 3. Technology Stack Summary

| Technology | Layer | Component / Purpose | Key Features Used |
| :--- | :--- | :--- | :--- |
| **Node.js** | Backend | Runtime Environment | Asynchronous event loop, ES Modules imports |
| **Express.js** | Backend | API Server Web Framework | Router, body parsers, cookie parsers, session storage |
| **Apollo Server** | Backend | GraphQL Gateway | GraphQL query execution mounted at `/graphql` |
| **MongoDB** | Database | Core Database Storage | Document-based, Mongoose ODM schemas, indexes |
| **Stripe** | Third Party | Payment Processing Gateway | Checkout sessions, webhooks integration, verification |
| **Supabase** | Third Party | Cloud Object Store | File uploads, PDF storage, public url retrievals |
| **Nodemailer** | Third Party | SMTP Mailer | Verification emails, password reset dispatches |
| **Vite** | Frontend | Build and Dev Server Tool | Hot Module Replacement (HMR), tree shaking |
| **React (v19)** | Frontend | Render Library | Hooks, Context, single-page application rendering |
| **Material UI (MUI)**| Frontend | UI Widget & Styling System | Component layout widgets, typography styles, theme configs |
| **Framer Motion** | Frontend | Web Animations Engine | Page transitions, interactive hovers, micro-animations |
| **React Router v7** | Frontend | Frontend Router | Single-page nested routing paths, route guards |
| **React Hook Form / Zod**| Frontend | Form Handling & Validation | Client-side validation schemas |
| **Joi** | Backend | Request Sanitization | Server-side parameters check |
| **i18next** | Shared | System Internationalization | Express localization middlewares, React translation context |

---

## 4. Operational & Development Conventions

1.  **Standardized REST Response Formatting:** All backend responses conform to a unified wrapper schema:
    ```json
    {
      "statusCode": 200,
      "data": { ... },
      "message": "Action summary message",
      "success": true
    }
    ```
2.  **Explicit DNS Configuration:** To bypass ISP DNS resolution blocks affecting MongoDB connection strings in certain regions, the server forces resolution fallback to Google DNS servers:
    `dns.setServers(['8.8.8.8', '8.8.4.4'])`
3.  **Strict File Storage Policy:** Binaries (PDF uploads) are never written locally or stored directly as binary blobs inside MongoDB. The backend serves as a validator and proxy, uploading the file stream directly to Supabase Storage and storing only the resulting public URL.
