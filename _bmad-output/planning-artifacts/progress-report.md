# Pumpo-GP Project Progress Audit & Completion Percentage Assessment

This report provides a strict technical audit of the Pumpo-GP server codebase, comparing the current code implementation against the newly established `_bmad-output/planning-artifacts/implementation-roadmap.md` for the **Separated Profile** architecture. 

---

## 1. Overall Completion Percentage

Based on a quantitative assessment of the implementation roadmap's requirements, the current overall backend codebase is estimated to be **66% Completed**.

### 1.1 Calculation Method
Each sprint is weighted equally (20% of the total score) and graded based on implemented components versus those requiring refactoring or creation:

$$\text{Overall Progress} = \frac{\sum(\text{Sprint Progress})}{5}$$

*   **Sprint 1**: **85%** — Core authentication and JWT session rotations are built, but require refactoring for the profile separation and a security fix for soft-deleted accounts.
*   **Sprint 2**: **40%** — The `Profile` schema is entirely missing. Controller and service linkages (coach-client connections, profile updates, address updates) exist but operate directly on the `User` model, requiring refactoring to link with the new profile model.
*   **Sprint 3**: **75%** — Log models, schemas, and endpoints are active. The ABAC ownership middleware and log creation controllers exist but need refactoring to query/match coach-client links via the `Profile` model instead of `User`.
*   **Sprint 4**: **60%** — Knowledge management and Supabase storage uploads are fully functional. The adherence score schema and check-in endpoints are active. The OpenAI progress compliance text generator service is completely missing.
*   **Sprint 5**: **70%** — Stripe checkout, webhook verification, payment schemas, admin governance directories, and notification models are functional. However, admin searches, lists, and notifications must be refactored to retrieve names from the `Profile` collection instead of `User`. The token validation logic must also fix the soft-delete check bypass.

---

## 2. Sprint-by-Sprint Audit Status

### Sprint 1: Base Setup & Authentication
*   **Status**: **85% Completed**
*   **[ALREADY IMPLEMENTED]**:
    *   Node.js Express boilerplate and configurations in `server/index.js` with `helmet`, `cors`, and `morgan` logging.
    *   MongoDB connection setup via `server/config/db.js` using Mongoose.
    *   Express-rate-limit middleware configured in `server/index.js` limiting requests globally.
    *   Password hashing via `bcrypt` (10 rounds) and verification checks in `User.model.js`.
    *   Email token validation middleware and standard registration/login workflows in `auth.controller.js` and `auth.service.js`.
    *   Mailing transporter service (`email.service.js`) and localized verification email html layout.
    *   Passport.js configuration and callback handlers for Google OAuth 2.0 (`server/config/passport.js`).
    *   Access token verification (`verifyJWT` in `auth.middleware.js`) and token rotation (`refreshAccessToken` in `auth.service.js`).
*   **[PARTIALLY IMPLEMENTED / NEEDS REFACTORING]**:
    *   **`verifyJWT` Middleware**: The check for `user.isDeleted` is bypassed because `isDeleted` has `select: false` in `User.model.js` and is not explicitly populated with `+isDeleted` in `verifyJWT`.
    *   **User Schema**: Currently contains all biographical/demographic attributes. Needs code extraction to `Profile.model.js`.
    *   **Request Validation**: Backend validation uses `Joi` in `validation.schema.js`, whereas the frontend and shared libraries use `Zod` (`Shared/validations/register.schema.js`). Joi schemas must be aligned/updated.
*   **[MISSING / TO BE BUILT]**:
    *   Global NoSQL query sanitization (`mongoSanitize`) is commented out in `index.js` due to Express 5 compatibility warnings. Needs replacement or custom middleware resolution.

---

### Sprint 2: Separated Profiles, Addresses & Relationships
*   **Status**: **40% Completed**
*   **[ALREADY IMPLEMENTED]**:
    *   Customer profile update controller (`updateProfile` in `user.controller.js` and `user.service.js`).
    *   Address Book nested sub-documents logic (`updateAddress` in `user.service.js` with default address flag reset logic).
    *   Coach request registration by customers (`requestCoach` in `user.service.js`).
    *   Coach client linkage email request handler (`linkCustomer` in `coach.service.js`).
    *   Coach client unlinking handler (`unlinkCustomer` in `coach.service.js`).
*   **[PARTIALLY IMPLEMENTED / NEEDS REFACTORING]**:
    *   **Authentication Service**: `AuthService.registerUser` writes `fullName` and `phoneNumber` directly to the `User` collection. Needs refactoring to atomically create the `Profile` document.
    *   **Passport Configurations**: `passport.js` creates OAuth accounts directly in the `User` model with `fullName` and `avatar`. Must create the secondary `Profile` document instead.
    *   **User Service**: Profile biometrics (weight, height, age, goals) are not updated in `UserService.updateProfile`. The service must write to the `Profile` model instead of `User`.
    *   **Coach Service Linkages**: `linkCustomer` and `unlinkCustomer` modify `coachId` directly on the `User` document. This must be migrated to updates on the `Profile` model.
*   **[MISSING / TO BE BUILT]**:
    *   **`Profile` Schema**: Creation of `Profile.model.js` to reference `User` (1:1 mapping via `userId`).
    *   **Coach List Endpoint**: Endpoint for clients to request/view available coaches.

---

### Sprint 3: Core Log Modules (Workouts & Nutrition)
*   **Status**: **75% Completed**
*   **[ALREADY IMPLEMENTED]**:
    *   `WorkoutLog` Mongoose schema with `exercises` sub-documents array.
    *   `NutritionLog` Mongoose schema with `meals` sub-documents array and daily calorie sum.
    *   Workout log controllers and service layer (`workout.controller.js` and `workout.service.js`) with status workflows (`pending`/`reviewed`).
    *   Nutrition log controllers and service layer (`nutrition.controller.js` and `nutrition.service.js`).
    *   Log paginations using `mongoose-paginate-v2`.
    *   Fine-grained ABAC check middleware (`checkOwnership` in `permission.middleware.js`).
*   **[PARTIALLY IMPLEMENTED / NEEDS REFACTORING]**:
    *   **ABAC Middleware**: `permission.middleware.js` queries `User.findById` to resolve client `coachId` links. This must query `Profile` instead.
    *   **Workout/Nutrition Creation Controllers**: In `workout.controller.js` (lines 24 and 31) and `nutrition.controller.js`, client names and coach IDs are read directly from the `User` document. These must query/populate `Profile` records instead.
*   **[MISSING / TO BE BUILT]**:
    *   None.

---

### Sprint 4: Scoring, AI Feedback & Storage
*   **Status**: **60% Completed**
*   **[ALREADY IMPLEMENTED]**:
    *   `AdherenceScore` model schema in `Score.model.js` tracking weekly compliance rates.
    *   Weekly check-in submission routes (`submitAdherenceScore` in `coach.controller.js` and `coach.service.js`).
    *   Supabase storage bucket connection client in `server/config/supabase.js`.
    *   PDF upload files management with clean naming regex in `knowledge.service.js`.
    *   Categorized resource library metadata retrieval (`GET /api/v1/knowledge`).
*   **[PARTIALLY IMPLEMENTED / NEEDS REFACTORING]**:
    *   **Weekly Scores Controller**: `submitAdherenceScore` verifies coach-client relations using `User.findOne({ _id: userId, coachId })`. Needs to verify using the client's `Profile` instead.
*   **[MISSING / TO BE BUILT]**:
    *   **AI Integration**: OpenAI/AI prompt helper service integration to generate weekly compliance summaries is missing. Currently, `aiFeedback` only records manual coach text inputs.

---

### Sprint 5: Payments, Admin Dashboard & Governance
*   **Status**: **70% Completed**
*   **[ALREADY IMPLEMENTED]**:
    *   Stripe SDK integrations in `stripe.service.js`.
    *   Checkout session redirects (`POST /api/v1/payments/create-checkout-session`).
    *   Webhook events signature validation (`StripeService.handleWebhook`).
    *   Transaction histories mapping status updates in `Payment.model.js`.
    *   Admin summaries, user growth metrics, and revenue stats in `admin.service.js`.
    *   Admin user suspension toggles (`updateUserStatus` in `admin.service.js`).
    *   Dynamic notifications triggering for payments and logs updates (`Notification.model.js` and `notification.service.js`).
*   **[PARTIALLY IMPLEMENTED / NEEDS REFACTORING]**:
    *   **Stripe Webhook**: `stripe.service.js` notifies the coach on payments by fetching the customer's name from `User.findById`. Needs refactoring to query `Profile`.
    *   **Admin User Directory**: `admin.service.js` paginates user accounts, searching `fullName` inside the `User` collection. Needs refactoring to join/lookup the `Profile` collection for full names.
    *   **Admin Coaches Directory**: `admin.service.js` counts coach clients using `User.aggregate` on the `User.coachId` field. This must aggregate on `Profile.coachId` instead.
*   **[MISSING / TO BE BUILT]**:
    *   None.

---

## 3. File-Level Alignment Checklist

### 3.1 Fully Aligned Files (No modifications required)
The following files adhere to system architecture, security standards, and require zero changes:
*   [WorkoutLog.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/WorkoutLog.model.js)
*   [NutritionLog.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/NutritionLog.model.js)
*   [Score.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Score.model.js)
*   [Payment.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Payment.model.js)
*   [Notification.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Notification.model.js)
*   [RAG.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/RAG.model.js)
*   [knowledge.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/knowledge.service.js)
*   [notification.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/notification.service.js)
*   [supabase.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/config/supabase.js)

---

### 3.2 Files Requiring Extraction or Refactoring

#### Database Models
*   [User.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/User.model.js): **Needs Code Extraction**. Strip out demographic fields (`fullName`, `phoneNumber`, `avatar`, `coachId`, `addresses`, `age`, `weight`, `height`, `gender`, `medicalConditions`, `goals`) and address schema.
*   [Profile.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Profile.model.js) **[NEW]**: Create to hold all stripped profile fields, linking back to `User` via 1:1 relation (`userId`).

#### Middlewares
*   [auth.middleware.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/middleware/auth.middleware.js): **Needs Refactoring**. Modify `verifyJWT` to explicitly select `+isDeleted` to ensure soft-deleted users are properly intercepted.
*   [permission.middleware.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/middleware/permission.middleware.js): **Needs Refactoring**. Modify `checkOwnership` (Option B) to search `coachId` in the `Profile` model instead of `User`.

#### Services
*   [auth.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/auth.service.js): **Needs Refactoring**. Update `registerUser` to atomically write biography parameters to `Profile`.
*   [user.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/user.service.js): **Needs Refactoring**. Redirect `updateProfile`, `updateAddress`, and `requestCoach` modifications to the `Profile` model.
*   [coach.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/coach.service.js): **Needs Refactoring**. Redirect `updateCustomerProfile`, `unlinkCustomer`, `linkCustomer`, and client directories to join/query the `Profile` model.
*   [admin.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/admin.service.js): **Needs Refactoring**. Modify search indices, user lists, and roster calculations to query or join on `Profile`.
*   [stripe.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/stripe.service.js): **Needs Refactoring**. Update webhook receiver to read customer name from `Profile` instead of `User`.

#### Controllers
*   [workout.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/workout.controller.js): **Needs Refactoring**. Modify log creation context to lookup `coachId` and customer name from `Profile`.
*   [nutrition.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/nutrition.controller.js): **Needs Refactoring**. Modify log creation context to lookup `coachId` and customer name from `Profile`.

#### Config & General
*   [passport.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/config/passport.js): **Needs Refactoring**. Update Google OAuth registration callbacks to atomically create/link both `User` and `Profile` records.
*   [index.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/index.js): **Needs Refactoring**. Address missing NoSQL request sanitization due to commented out `mongoSanitize`.
