# 2. System Overview & High-Level Architecture

The Pumpo platform is structured as a decoupled client-server monorepo. It leverages modern web development stacks, database systems, and external cloud services to build a performant and responsive AI coaching experience.

---

## 2.1 Component Block Diagram

The diagram below illustrates the relationship between the different application components, databases, and third-party integrations:

```mermaid
graph TD
    %% User Interfaces
    subgraph Clients ["Client Applications"]
        RC["React Client (Vite)<br/>(Coach & Customer)"]
        AC["Angular Admin Client<br/>(System Administrator)"]
    end

    %% Web Gateways
    subgraph Gateway ["Communication Protocols"]
        HTTP["HTTP REST API (Port 8000)"]
        WS["WebSocket Gateway (Socket.IO)"]
    end

    %% Backend Server
    subgraph Server ["Express.js Backend Application"]
        Router["Express Routers"]
        Controllers["Controllers"]
        Services["Business Services"]
        Middleware["Security & Auth Middleware"]
        Scheduler["Node Scheduler (Background Tasks)"]
    end

    %% Storage & Databases
    subgraph Data ["Databases & Cloud Storage"]
        DB[(MongoDB Database)]
        SupabaseStorage["Supabase Storage Buckets<br/>('pdf-library' public bucket)"]
    end

    %% External Services
    subgraph Integrations ["Third-Party Integrations"]
        Stripe["Stripe Payments API"]
        Gemini["Google Gemini 2.5 Flash API"]
        Langflow["Langflow Orchestration Server"]
    end

    %% Connections
    RC -->|HTTP REST & WebSockets| HTTP
    RC -->|WebSockets| WS
    AC -->|HTTP REST| HTTP
    
    HTTP --> Middleware
    WS --> Middleware
    Middleware --> Router
    Router --> Controllers
    Controllers --> Services
    Scheduler --> Services
    
    Services -->|Mongoose ODM| DB
    Services -->|Supabase Storage SDK| SupabaseStorage
    RC -->|Direct Public Read| SupabaseStorage

    Services -->|Stripe Webhooks & Billing| Stripe
    Services -->|Fetch HTTP Post| Gemini
    Services -->|Fetch Flow Runs| Langflow
    Stripe -->|Stripe Webhooks| HTTP
```

---

## 2.2 System Modules

### 2.2.1 React Client (`client/`)
* **Role**: Primary user-facing client.
* **Technology**: React 18, Vite (build tool), Material UI (styling), Zustand (state management), Socket.io-client (real-time gateway connection).
* **Target Users**: Customers and Coaches.
* **Key Features**: Client onboarding, plan dashboards (workouts & meals), daily trackers, weekly check-in forms, progress photo uploader, and community timeline feed.

### 2.2.2 Angular Admin Client (`admin-client/`)
* **Role**: Administrative back-office management.
* **Technology**: Angular, SCSS.
* **Target Users**: Platform Administrators.
* **Key Features**: Roster overview, user deactivation/restriction audit, transaction lookup, and community feed moderation.

### 2.2.3 Express Backend Server (`server/`)
* **Role**: Core application backend API and real-time manager.
* **Technology**: Node.js, Express.js, Socket.IO, Mongoose, Passport.js.
* **Key Features**: Database controllers, transactional services, token-based authentication, real-time message routing, and AI analysis integration.

### 2.2.4 Shared Library (`Shared/`)
* **Role**: Common validations and configurations.
* **Technology**: Vanilla JavaScript, Joi schemas.
* **Key Features**: Centralized validations for registration, login, profile updates, and coaching inputs to maintain contract alignment between client and server.

---

## 2.3 Technical Communications

| Interaction | Protocol | Payload Type | Description |
|---|---|---|---|
| **Client to Backend** | HTTP / HTTPS | JSON | Standard CRUD operations (e.g. logging workouts, creating profiles, viewing reports). |
| **Client to WebSockets** | WebSockets (Socket.IO) | Event JSON | Real-time event notifications (e.g. notifications, connection statuses, live feed updates). |
| **Server to MongoDB** | TCP (Mongoose Driver) | BSON | Querying and writing system data. |
| **Server to Stripe** | HTTPS API | JSON | Initializing Stripe Checkout sessions and verifying incoming checkout success webhooks. |
| **Server to Supabase** | HTTPS API (SDK) | Multipart/FormData | File streams (images and PDFs) uploaded by clients or backend administrators. |
| **Server to Gemini / Langflow** | HTTPS | JSON | Compiling prompt templates and dispatching requests to LLMs for coaching reviews. |
