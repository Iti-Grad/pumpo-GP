# Pumpo Database Schema Reference

This directory contains the database design and collection schema documentations for the **Pumpo** platform.

---

## 1. Database Overview

* **Engine**: MongoDB (NoSQL Document Store)
* **Object Document Mapper (ODM)**: Mongoose (Node.js)
* **Architecture Style**: Decoupled Document Model with virtual mappings and sub-document embedding.

---

## 2. Global Transforms & Schema Rules

Every schema in the codebase uses custom plugins and helper transforms to ensure consistency when data is serialized or returned in API responses:

### 2.1 Mongoose Virtuals to JSON
The database schemas convert the private `_id` field to `id` and remove the internal version field (`__v`) upon serialization. This is enforced globally using a utility helper [applyGlobalTransform](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/utils/SchemaHelper.js):
```javascript
export const applyGlobalTransform = (schema) => {
    schema.set("toJSON", {
        virtuals: true,
        versionKey: false,
        transform: (doc, ret) => {
            ret.id = ret._id;
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    });
};
```

### 2.2 Pagination Plugin
Collections that display lists (such as clients list, payments, post feeds, notifications, check-ins) implement the `mongoose-paginate-v2` plugin. This extends queries with static pagination support (`Collection.paginate(query, options)`).

---

## 3. Platform Entity-Relationship (ER) Diagram

The relationships and index lookups between all 20 system collections are mapped in the diagram below:

```mermaid
erDiagram
    %% Core Accounts
    USER ||--|| PROFILE : "has profile (1:1)"
    USER ||--oN PLAN : "associated coach/client (1:N)"
    USER ||--oN WORKOUT_LOG : "logs training (1:N)"
    USER ||--oN NUTRITION_LOG : "logs intake (1:N)"
    USER ||--oN CHECK_IN : "logs assessments (1:N)"
    USER ||--oN POST : "authors social post (1:N)"
    USER ||--oN COMMENT : "writes comment (1:N)"
    USER ||--oN CONNECTION : "requester/receiver (1:N)"
    USER ||--oN NOTIFICATION : "receives (1:N)"

    PROFILE }o--o| USER : "linked to coach (coachId)"
    
    %% Planning & Routines
    PLAN ||--|| WORKOUT_PLAN : "references workout blueprint"
    PLAN ||--|| NUTRITION_PLAN : "references nutrition blueprint"
    PLAN ||--oN PLAN_ADJUSTMENT : "targets updates"

    %% Check-ins
    CHECK_IN ||--o| PROGRESS_PHOTO : "attaches photo (1:1)"
    CHECK_IN ||--o| AI_ANALYSIS : "analyzed by (1:1)"

    %% Diagnostics & AI
    AI_ANALYSIS ||--oN PLAN_ADJUSTMENT : "recommends changes"

    %% Social Feed
    POST ||--oN COMMENT : "contains comments"
    
    %% Billings & Roster
    SUBSCRIPTION_PACKAGE ||--oN SUBSCRIPTION : "defines package price"
    SUBSCRIPTION ||--|| USER : "buys as customer"
    SUBSCRIPTION ||--|| USER : "assigned to coach"
    SUBSCRIPTION ||--o| PAYMENT : "fulfills billing"
```

---

## 4. Documentation Modules

To explore the exact schemas, fields, data types, indexes, and validation rules, select a category below:

1. [User Identity & Profile Models](./user_profile.md)
2. [Fitness & Plan Specifications](./fitness_planning.md)
3. [Client Logs & Assessment Check-ins](./logs_tracking.md)
4. [Billing, Package Packages & Roster Scores](./coaching_payments.md)
5. [AI Diagnostics & Model Proposals](./ai_models.md)
6. [Social Community, Messaging & Notifications](./social_community.md)
