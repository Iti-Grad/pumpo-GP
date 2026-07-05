# 3. Folder Structure & Code Organization

The Pumpo repository is organized as a monorepo consisting of three main applications and a shared validations directory.

---

## 3.1 Workspace Layout

```text
pumpo-GP/
├── client/                 # React & Vite frontend (Coach & Customer)
│   ├── public/             # Static public assets
│   ├── src/                # Source code
│   │   ├── components/     # Reusable UI components (layout, auth, etc.)
│   │   ├── config/         # Client config files (e.g. Supabase, API clients)
│   │   ├── context/        # React context providers
│   │   ├── hooks/          # Custom React hooks (auth, check-ins)
│   │   ├── i18n/           # Translation setups
│   │   ├── pages/          # Layout views (Auth, CoachDashboard, CustomerDashboard)
│   │   ├── services/       # Raw API HTTP client request functions
│   │   ├── store/          # Zustand stores for state management
│   │   ├── theme/          # Material UI custom theme configurations
│   │   ├── App.jsx         # App router configuration
│   │   └── main.jsx        # App entry point
│   ├── package.json        # Frontend configuration and npm dependencies
│   └── vite.config.js      # Vite build configuration
│
├── server/                 # Node.js & Express backend server
│   ├── config/             # DB connection, Passport, Socket.io, and Supabase config
│   ├── controllers/        # Request handlers (processes inputs, returns HTTP responses)
│   ├── middleware/         # Security, error handling, rate limiting, and auth guards
│   ├── migrations/         # Database migration files
│   ├── models/             # Mongoose database schema definitions
│   ├── routes/             # API route paths mapped to controllers
│   ├── seeders/            # Database seed data and factories (mock generators)
│   ├── services/           # Core business logic services (Stripe, AI, connections, etc.)
│   │   ├── aggregations/   # Mongoose aggregation pipelines (biometrics, metrics)
│   │   └── analysis/       # AI Analysis, recommendations, & Langflow orchestrators
│   ├── utils/              # Async handlers, API responses, errors, and background scheduler
│   ├── validations/        # Joi schemas for validating incoming controller inputs
│   ├── i18n.js             # Server internationalization configurations
│   ├── index.js            # Unified application entry point
│   └── package.json        # Backend dependencies and scripts
│
├── admin-client/           # Angular-based administrator control dashboard
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/       # Authentication, API services, and route guards
│   │   │   ├── layout/     # Structural templates (sidebar, header)
│   │   │   ├── pages/      # Views (Overview, coaches, users, payments, community)
│   │   │   ├── shared/     # Reusable Angular components and pipes
│   │   │   ├── app.config.ts # App bootstrap config
│   │   │   └── app.routes.ts # Admin routes map
│   │   ├── styles.scss     # Global style rules
│   │   └── main.ts         # Angular application bootstrap entry point
│   └── package.json        # Angular dependencies and configurations
│
└── Shared/                 # Common validations shared across environments
    └── validations/        # Reusable Joi validation schemas (register, login)
```

---

## 3.2 Key Modules Overview

### 3.2.1 Server Module Relationships
The backend follows a strict unidirectional data flow:
1. **Route (`routes/`)**: Maps endpoints to Controller handlers and hooks up authentication/role guards and validator middleware.
2. **Validator (`validations/` & `Shared/`)**: Intercepts the request to validate `req.body`, `req.query`, or `req.params` before it enters the controller.
3. **Controller (`controllers/`)**: Extract inputs from the request, invoke the appropriate Service method, and map returned data to standardized `ApiResponse` or `ApiError` shapes.
4. **Service (`services/`)**: Implements the transactional and operational business rules. Executes database queries, dispatches API requests, triggers notifications, or calls aggregation pipelines.
5. **Model (`models/`)**: Represents Mongoose documents, handles hooks (like password hashing), virtual populations, and indexing strategies.
