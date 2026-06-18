# Pumpo Dashboard Analysis & Solution Architecture

This document provides a comprehensive dashboard analysis, solutions architecture, and UI wireframe blueprints for the **Pumpo** platform. All plans and specifications are derived directly from the existing MongoDB schemas, API endpoints, role structures, and workflow logics in the codebase.

---

## 1. Dashboard Analysis & Available Data Sources

### Available Data Sources

The following Mongoose models represent the system's databases and serve as the source of truth for the dashboard widgets:

| Table/Collection | Primary Purpose | Key Fields for Analytics |
| :--- | :--- | :--- |
| **`User`** | Stores account login credentials, roles, and status flags. | `role`, `isEmailVerified`, `isRestricted`, `isDeleted`, `createdAt` |
| **`Profile`** | Stores physical dimensions, subscription plans, default addresses, and coach associations. | `userId`, `coachId`, `subscriptionPlan`, `subscriptionStatus`, `weight`, `height`, `age`, `gender`, `fitnessGoal` |
| **`WorkoutLog`** | Represents daily exercise tracking logged by clients. | `userId`, `coachId`, `date`, `exercises` (array of `exerciseName`, `sets`, `reps`, `weight`), `status` (`pending`, `reviewed`) |
| **`NutritionLog`** | Represents daily macronutrient intake logged by clients. | `userId`, `coachId`, `date`, `totalDailyCalories`, `meals` (array of calories, protein, carbs, fat), `status` (`pending`, `reviewed`) |
| **`CheckIn`** | Represents weekly self-reporting (weight, energy, mood, progress images) completed by clients. | `userId`, `coachId`, `weekStartDate`, `weight`, `energyLevel`, `mood`, `progressPhotoId` |
| **`AIAnalysis`** | Automated weekly compliance analysis and recommendations based on user check-ins. | `checkInId`, `userId`, `workoutAdherence`, `nutritionAdherence`, `adherenceScore`, `riskLevel` (`low`, `medium`, `high`) |
| **`AdherenceScore`** | Stores weekly adherence scores manually submitted/overridden by coaches with text feedback. | `userId`, `coachId`, `checkInId`, `weekStartDate`, `workoutAdherence`, `nutritionAdherence`, `adherenceScore`, `feedback` |
| **`Payment`** | Records payment transactions processed via Stripe or entered manually. | `userId`, `coachId`, `amount`, `status` (`pending`, `completed`), `createdAt` |
| **`WorkoutPlan`** | Contains active exercise regimens assigned to a client by their coach. | `coachId`, `customerId`, `exercises`, `startDate`, `endDate`, `status` (`active`, `completed`, `cancelled`) |
| **`NutritionPlan`** | Contains active dietary macros and meal plans assigned to a client by their coach. | `coachId`, `customerId`, `meals`, `targetCalories`, `startDate`, `endDate`, `status` (`active`, `completed`, `cancelled`) |
| **`Notification`** | Holds transactional triggers, updates, and messages sent between users. | `recipientId`, `senderId`, `type`, `title`, `message`, `isRead`, `createdAt` |
| **`Post`** | Contains community posts created by users. | `userId`, `content`, `likes` (array of user IDs), `visibility` (`public`, `private`) |
| **`Comment`** | Contains community responses to posts. | `postId`, `userId`, `content`, `createdAt` |
| **`Connection`** | Represents social/networking graphs between platform users. | `requesterId`, `receiverId`, `status` (`pending`, `accepted`, `rejected`) |
| **`KnowledgeBase`** | Holds public URLs of education articles/PDFs uploaded by coaches. | `coachId`, `title`, `category`, `fileUrl` |
| **`ProgressPhoto`** | References to visual body transformation images uploaded during check-ins. | `userId`, `coachId`, `frontImage`, `sideImage`, `backImage`, `date` |

### Dashboard Opportunities

By querying and aggregating the collections listed above, the system can expose several high-value business insights:
1. **Financial Velocity Tracking:** Summing `Payment.amount` grouped by daily/weekly/monthly buckets (`createdAt`) gives immediate insight into Monthly Recurring Revenue (MRR), coach earnings, and platform commission.
2. **Client Health & Risk Monitoring:** Evaluating the `riskLevel` from `AIAnalysis` and looking at consecutive missed `WorkoutLog` or `NutritionLog` entries allows coaches to proactively identify clients at risk of churn or injury.
3. **Coherence & Plan Adherence Insights:** Comparing the targets defined in a client's `NutritionPlan` (e.g., `targetCalories`) with their logged daily total `NutritionLog.totalDailyCalories` yields concrete adherence percentages.
4. **Platform Engagement & Retention Metrics:** Tracking the ratio of daily active users (DAUs) submitting logs vs. total registered clients provides administrators with clear product-market fit metrics.

---

## 2. KPI Cards (Metrics Engine)

### Admin Persona KPIs

```mermaid
graph TD
    P[Payments] -->|Sum completed amounts| K1[Gross Platform Revenue]
    U[Users] -->|Count where role = Coach| K2[Total Coaches Onboarded]
    Pr[Profiles] -->|Count active status| K3[Active Premium Subscriptions]
```

1. **Gross Platform Revenue**
   * **Formula:** $\sum(\text{Payment.amount})$ where $\text{status} = \text{"completed"}$
   * **Required Tables:** `Payment`
   * **Business Value:** Tracks system-wide monetization, Stripe billing efficiency, and financial health.

2. **Total Coaches Onboarded**
   * **Formula:** $\text{Count}(\text{User})$ where $\text{role} = \text{"Coach"}$ AND $\text{isDeleted} = \text{false}$
   * **Required Tables:** `User`
   * **Business Value:** Gauges platform growth and supply-side capacity.

3. **Active Premium Subscriptions**
   * **Formula:** $\text{Count}(\text{Profile})$ where $\text{subscriptionStatus} = \text{"active"}$
   * **Required Tables:** `Profile`
   * **Business Value:** Measures recurring business volume, subscription renewal health, and conversion rates.

4. **User Restrictive Actions (Bans/Restrictions)**
   * **Formula:** $\text{Count}(\text{User})$ where $\text{isRestricted} = \text{true}$
   * **Required Tables:** `User`
   * **Business Value:** Helps monitors system security, community health, and administrative moderation load.

---

### Coach Persona KPIs

1. **Client Roster Size**
   * **Formula:** $\text{Count}(\text{Profile})$ where $\text{coachId} = \text{CurrentCoachID}$ AND $\text{userId.isDeleted} \neq \text{true}$
   * **Required Tables:** `Profile`, `User` (for join checks)
   * **Business Value:** Monitors coach capacity and customer-to-coach distribution ratios.

2. **Pending Log Approvals Queue**
   * **Formula:** $\text{Count}(\text{WorkoutLog}) + \text{Count}(\text{NutritionLog})$ where $\text{coachId} = \text{CurrentCoachID}$ AND $\text{status} = \text{"pending"}$
   * **Required Tables:** `WorkoutLog`, `NutritionLog`
   * **Business Value:** Drives coach responsiveness, ensuring clients receive swift feedback on their logs.

3. **Average Weekly Adherence Rate**
   * **Formula:** $\text{Average}(\text{AdherenceScore.adherenceScore})$ where $\text{coachId} = \text{CurrentCoachID}$ in the current calendar week
   * **Required Tables:** `AdherenceScore`
   * **Business Value:** Shows the aggregate success rate of the coach's active clients.

4. **Monthly Coach Income**
   * **Formula:** $\sum(\text{Payment.amount})$ where $\text{coachId} = \text{CurrentCoachID}$ AND $\text{status} = \text{"completed"}$ AND $\text{createdAt} \ge \text{FirstDayOfCurrentMonth}$
   * **Required Tables:** `Payment`
   * **Business Value:** Directly shows the coach their month-to-date earnings from subscriptions.

---

### Client Persona KPIs

1. **Daily Calorie Target Deviation**
   * **Formula:** $\text{NutritionLog.totalDailyCalories} - \text{NutritionPlan.targetCalories}$
   * **Required Tables:** `NutritionLog`, `NutritionPlan`
   * **Business Value:** Provides immediate, actionable nutritional compliance data for the day.

2. **Weekly Workout Completion Rate**
   * **Formula:** $\left( \frac{\text{Count}(\text{WorkoutLog where status = 'completed'})}{\text{Count of days scheduled in WorkoutPlan}} \right) \times 100\%$
   * **Required Tables:** `WorkoutLog`, `WorkoutPlan`
   * **Business Value:** Quantifies exercise compliance, fostering self-accountability.

3. **Weight Deviation vs. Base Profile**
   * **Formula:** $\text{CurrentCheckIn.weight} - \text{Profile.weight}$
   * **Required Tables:** `CheckIn`, `Profile`
   * **Business Value:** Visualizes immediate body mass trends compared to initial sign-up status.

4. **Continuous Logging Streak**
   * **Formula:** Number of consecutive days prior to today with at least one `WorkoutLog` or `NutritionLog`
   * **Required Tables:** `WorkoutLog`, `NutritionLog`
   * **Business Value:** Drives habit-building through gamification.

---

## 3. Charts Specifications (Analytics Engine)

### 1. Revenue Trends Over Time (Admin)
* **Chart Type:** Area Chart (Smooth Gradient)
* **Data Source:** `Payment` (filtered by status: `"completed"`)
* **Aggregation Logic:** Group by date segment (daily/weekly/monthly). Calculate $Y = \sum(\text{amount})$ and $X = \text{Date}$.
* **Business Value:** Displays historical revenue trajectories and peak seasonal performance.

### 2. User Registration Ratios (Admin)
* **Chart Type:** Donut Chart
* **Data Source:** `User`
* **Aggregation Logic:** Group by `role` ("Customer", "Coach", "Admin"). Calculate counts and display percentages.
* **Business Value:** Visualizes supply/demand equilibrium on the dual-sided marketplace.

### 3. Client Body Weight Trajectory (Coach & Client)
* **Chart Type:** Line Chart (Dual-Axis with Target Weight Line)
* **Data Source:** `CheckIn` joined with `Profile`
* **Aggregation Logic:** Plot `weight` over `weekStartDate`. Overlay a horizontal reference line for target weight.
* **Business Value:** Visualizes the ultimate long-term progress indicator of fitness coaching.

### 4. Calorie vs. Weight Aggregation Chart (Coach & Client)
* **Chart Type:** Combo Chart (Bar + Overlay Line)
* **Data Source:** `NutritionLog` and `CheckIn`
* **Aggregation Logic:** Bars = Average daily calories grouped by week; Line = Check-in weight on that week's start date.
* **Business Value:** Correlates dietary input directly with biological outcome (weight change), exposing metabolic trends.

---

## 4. Activity Feed Architecture

The activity feed displays real-time updates of actions taken across the platform.

```
+--------------------------------------------------------+
| REAL-TIME ACTIVITY FEED                                |
+--------------------------------------------------------+
| [🏋️ Workout] Jordan Doe completed "Push A"             |
|   12 mins ago · 8 exercises · 85kg Max Weight          |
|                                                        |
| [💳 Payment] Received $50.00 from Marcus Chen          |
|   1 hour ago · Stripe Checkout                         |
|                                                        |
| [🍎 Nutrition] Sarah Miller logged 2,100 kcal          |
|   3 hours ago · Protein: 160g | Carbs: 240g | Fats: 65g|
+--------------------------------------------------------+
```

### Event Ingest mapping
Activities are derived dynamically from three core business events:
* **Workout Completion:** Triggered when a customer posts to `/api/v1/workout/logs`.
* **Macro Submission:** Triggered when a customer posts to `/api/v1/nutrition/logs`.
* **Payments Completed:** Triggered via Stripe Webhooks or manual creations on `/api/v1/payments`.

### Real-Time Pipeline (Websockets)
1. When a controller successfully persists a log, it triggers a call to `NotificationService.sendNotification`.
2. The `NotificationService` retrieves the `Socket.io` instance and broadcasts the payload to the respective channel rooms (e.g., `coach_${coachId}` for coaches, `admin_global` for admins).
3. The front-end clients, connected to these rooms, receive the message and prepend the activity card directly to the feed with a subtle slide animation.

---

## 5. Notification Center Design

The notification center lists personal actionable items based on the `Notification` collection.

### Event Mapping & Routing
When a notification is received, clicking it redirects the user to the relevant interface to take action:

| Notification Type | Sender | Recipient | Content / Actionable Link |
| :--- | :--- | :--- | :--- |
| `COACH_LINK_REQUEST` | Customer | Coach | "Customer requests a coach connection" $\rightarrow$ Redirect to **Clients Page** |
| `CHECKIN_SUBMITTED` | Customer | Coach | "Weekly check-in submitted" $\rightarrow$ Redirect to **Check-in Review Panel** |
| `ADHERENCE_SCORE_SUBMITTED` | Coach | Customer | "Your weekly score is ready" $\rightarrow$ Redirect to **Analytics View** |
| `PAYMENT_SUCCESS` | Customer | Admin & Coach | "Subscription payment completed" $\rightarrow$ Redirect to **Transactions List** |
| `USER_RESTRICTED` | Admin | Customer/Coach | "Account Restricted due to terms violation" $\rightarrow$ Block route, show details modal |

### Frontend UI Features
* **Unread Indicator Badge:** The dashboard navigation bar queries the `/api/v1/notifications` endpoint, filtering for `isRead: false` to display a glowing count badge next to the bell icon.
* **Mark as Read Interaction:** Sliding or clicking a notification card sends a `PATCH` request to `/api/v1/notifications/:id/read` to instantly dismiss the notification and update the badge count.

---

## 6. Dashboard Widget Blueprints

### Admin Dashboard (Angular Admin Portal)

* **Key Objective:** Centralized oversight, financial verification, and platform policing.

```
+-----------------------------------------------------------------------------------+
| ADMIN CONTROLS                                               [🔔 3] [User Profile] |
+-----------------------------------------------------------------------------------+
|  [Gross Revenue: $4,500.50]   [Total Coaches: 12]   [Total Customers: 138]        |
+-----------------------------------------------------------------------------------+
|  REVENUE AREA CHART                                                               |
|  (Interactive Date Range selector: Daily | Weekly | Monthly)                      |
|  [=========================== Area Graph ==========================]              |
+-----------------------------------------------------------------------------------+
|  COACH ROSTER TABLE                                | USER GROWTH / REGISTRATION   |
|  Name         Clients  Revenue  Status             | [Donut Chart Showing Ratios] |
|  ---------------------------------------             |                              |
|  Sara Ghali   25       $1,250   Active             | [ Customers: 138 (92%) ]     |
|  Mohamed Aly  18       $900     Restricted         | [ Coaches: 12 (8%)     ]     |
+-----------------------------------------------------------------------------------+
|  RECENT PAYMENTS                                   | ACCOUNT MODERATION LIST      |
|  - John Doe: $50.00 (Success)                      | Search: [..................] |
|  - Jane Smith: $50.00 (Failed)                     | - Mohamed Aly [Restrict/Ban] |
+-----------------------------------------------------------------------------------+
```

#### Widget Roster
1. **Financial Velocity Card:** Displays gross revenue with percentage growth markers.
2. **Platform Ratio Donut:** Visualizes user growth ratios.
3. **Interactive Revenue Area Chart:** Configurable to display daily, weekly, or monthly intervals.
4. **Coaches Performance Table:** Paginated dashboard lists coach name, active client count, and total generated revenue. Includes restriction toggles.
5. **System User Roster:** Comprehensive list of customers and coaches with options to restrict, deactivate, or soft-delete accounts.
6. **Recent Activity / Payment Audit Feed:** Timeline log of recent payments and registrations.

---

### Coach Dashboard (React App - Coach View)

* **Key Objective:** Client management, log sign-off, feedback, and billing.

```
+-----------------------------------------------------------------------------------+
| COACH CONSOLE                                                [🔔 2] [User Profile] |
+-----------------------------------------------------------------------------------+
|  [Active Clients: 25]   [Pending Log Approvals: 12]   [Average Adherence: 88%]    |
+-----------------------------------------------------------------------------------+
|  CLIENT ROSTER SEARCH & FILTERS                                                   |
|  Search: [......................]  Filter: [All | Inactive | Restricted]          |
|  -------------------------------------------------------------------------------  |
|  Client Name      Last Log Date      Nutrition Target    Weight Trend    Actions  |
|  John Doe         Today              2500 kcal           85kg -> 83kg    [Manage] |
|  Sarah Smith      3 Days Ago (Alert) 1800 kcal           60kg -> 61kg    [Manage] |
+-----------------------------------------------------------------------------------+
|  RECENT CLIENT ACTIVITY FEED                       | WEEKLY CHECK-INS QUEUE       |
|  - John Doe logged Push Workout (10m ago)          | - John Doe (Week 24) [Review]|
|  - Sarah Smith logged Breakfast (2h ago)           | - Jane Doe (Week 24) [Review]|
+-----------------------------------------------------------------------------------+
|  QUICK ACTIONS:                                                                   |
|  [+ Onboard New Client via Email]    [Create Workout Plan]    [Upload PDF to RAG] |
+-----------------------------------------------------------------------------------+
```

#### Widget Roster
1. **Coach Roster Metrics:** Cards showing active clients, pending logs, and average client adherence.
2. **Actionable Roster Grid:** Searchable table of clients, featuring color-coded status badges (e.g., Red if no log submitted in 3 days).
3. **Weekly Check-In Queue:** Review box of weekly client check-ins requiring coach evaluation, scores, and custom feedback.
4. **Real-time Client Activity Feed:** Pre-sorted list combining workout, nutrition, and payment logs of assigned clients.
5. **Document Library RAG Uploader:** Upload mechanism to save PDFs to Supabase Storage and categorizes them by Nutrition, Training, or General.

---

### Client Dashboard (React App - Customer View)

* **Key Objective:** Daily logging compliance, progress tracking, and educational lookup.

```
+-----------------------------------------------------------------------------------+
| COMMAND CENTER                                               [🔔 1] [User Profile] |
+-----------------------------------------------------------------------------------+
|  [Streak: 🔥 5 Days]   [Workout Status: Completed]   [Weight Deviation: -2.0 kg]  |
+-----------------------------------------------------------------------------------+
|  FUEL STATUS (DAILY DIETARY COMPLIANCE)                                           |
|  +-----------------------------------------------------------------------------+  |
|  |  [  1,850  ]   Daily Goal: 2,500 kcal                                       |  |
|  |  [  /2,500 ]   Protein: [===========   ] 145g / 180g                        |  |
|  |  [  kcal   ]   Carbs:   [================= ] 220g / 300g                    |  |
|  |  (Donut)       Fats:    [=======       ] 55g / 80g                          |  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
|  WEEKLY BIOLOGICAL CHART                           | RECENT WORKOUT LOGS          |
|  [Weight (Line) & Calories (Bar) Combo Chart]      | - Push Session (Yesterday)   |
|  |                                                 | - Pull Session (2 days ago)  |
|  |                                                 | - Leg Session  (4 days ago)  |
+-----------------------------------------------------------------------------------+
|  COACH MESSAGES & WEEKLY FEEDBACK                  | EDUCATIONAL KNOWLEDGE BASE   |
|  "Excellent consistency this week! Try to focus on | - Optimal Protein Intake     |
|  mind-muscle connection during compound lifts."    | - Hydration Rules            |
|  -- Coach Sara                                     | - Sleep Optimization         |
+-----------------------------------------------------------------------------------+
```

#### Widget Roster
1. **Daily Intake (Fuel Status) Progress:** Donut visualization of calorie consumption and linear macro bars (Protein, Carbs, Fats) compared to target plans.
2. **Adherence Streak Dashboard:** Shows login and activity consistency.
3. **Unified Progress Combo Chart:** Integrates historical calorie intake and body weight measurements.
4. **Coach's Corner Feedback Box:** Displays the latest feedback and score submitted by the coach.
5. **Knowledge Base Directory:** List of educational PDFs uploaded by the client's coach, categorized with download links.

---

## 7. Analysis of Missing Data

To implement highly advanced analytics, the following database schemas and tracking fields should be introduced to the project:

### 1. Unified Food & Ingredient Dictionary (`FoodItem`)
* **Current Issue:** The `meals.foods` field in `NutritionLog` is stored as an array of raw text strings (`[String]`). Without a database of ingredients, the system cannot verify food weight, calculate custom macronutrients, or auto-suggest dietary adjustments.
* **Proposed Schema:**
  ```javascript
  const foodItemSchema = new Schema({
      name: { type: String, required: true, index: true },
      caloriesPer100g: Number,
      proteinPer100g: Number,
      carbsPer100g: Number,
      fatPer100g: Number,
      servingUnit: String // grams, pieces, etc.
  });
  ```

### 2. Standardized Exercise Taxonomy (`ExerciseDefinition`)
* **Current Issue:** Workout logs save `exerciseName` as arbitrary text. Without a standardized taxonomy, aggregating performance metrics (e.g. 1-Rep Max or total training volume for "Squats") is impossible due to typographical discrepancies.
* **Proposed Schema:**
  ```javascript
  const exerciseDefinitionSchema = new Schema({
      name: { type: String, required: true, unique: true },
      primaryMuscleGroup: { type: String, enum: ["Chest", "Back", "Legs", "Shoulders", "Arms", "Core"] },
      equipmentRequired: String,
      mechanics: { type: String, enum: ["Compound", "Isolation"] }
  });
  ```

### 3. Subscription Plans Metadata (`SubscriptionTier`)
* **Current Issue:** Profiles store `subscriptionPlan` as a string (`"Free Tier"`) and `subscriptionStatus` as an enum, but prices, features, and coach restrictions are not defined in the database.
* **Proposed Schema:**
  ```javascript
  const subscriptionTierSchema = new Schema({
      name: { type: String, required: true },
      price: Number,
      currency: { type: String, default: "USD" },
      maxClientsAllowed: Number, // Applicable for coaches
      stripePriceId: String
  });
  ```

### 4. Interactive Chat Message Logs (`ChatMessage`)
* **Current Issue:** The system overview mentions messaging, but there is no database model mapping the messaging history. Real-time chat logs are needed to compute coach response times and client engagement rates.
* **Proposed Schema:**
  ```javascript
  const chatMessageSchema = new Schema({
      conversationId: { type: Schema.Types.ObjectId, index: true },
      senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      receiverId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      messageText: { type: String, required: true },
      isRead: { type: Boolean, default: false }
  }, { timestamps: true });
  ```

---

## 8. Dashboard Layout & Component Hierarchy

### Page Shell Architecture
All dashboards share a common structural wrapper:
* **Sidebar (Navigation Drawer):** Stays docked on desktop views, collapses on mobile devices. Houses brand logo, primary navigation links (Overview, Clients/Profile, Analytics, Files, Connection Feed), and theme switch.
* **Top Header Bar:** Contains context selectors (e.g., coach client selector), language toggles (supporting RTL layout adjustments), and the unread notification bell dropdown.
* **Content Canvas:** Houses the widgets organized in responsive grid layouts.

---

### Admin Dashboard Wireframe Grid

```
+------------------------------------------------------------------------+
|  Top Navigation Bar (Title, User Profile Button, Notifications Icon)   |
+========================================================================+
|                                                                        |
|  [Grid Item 1: Gross Revenue] [Grid Item 2: Coaches] [Grid Item 3: Subs] |
|                                                                        |
+------------------------------------------------------------------------+
|                                                                        |
|  Area Chart Widget (Span: 8 columns on desktop, 12 on tablet/mobile)   |
|  - Renders revenue trajectories                                        |
|                                                                        |
|  Donut Chart Widget (Span: 4 columns on desktop, 12 on tablet/mobile)  |
|  - Renders user signup ratios                                          |
|                                                                        |
+------------------------------------------------------------------------+
|                                                                        |
|  Coaches Table Widget (Span: 6 columns on desktop, 12 on mobile)       |
|  - Lists coach performance and client numbers                          |
|                                                                        |
|  Moderation Table Widget (Span: 6 columns on desktop, 12 on mobile)    |
|  - Manage active user accounts, restrict, or deactivate                |
|                                                                        |
+------------------------------------------------------------------------+
```

#### Hierarchy (Admin)
* `AdminLayout` (Wrapper)
  * `TopBar` (Header)
  * `ResponsiveGrid`
    * `GridItem (xs=12, md=4)` $\rightarrow$ `StatCard (Revenue)`
    * `GridItem (xs=12, md=4)` $\rightarrow$ `StatCard (Coaches)`
    * `GridItem (xs=12, md=4)` $\rightarrow$ `StatCard (Premium Subs)`
    * `GridItem (xs=12, md=8)` $\rightarrow$ `AreaChartCard (Revenue Trends)`
    * `GridItem (xs=12, md=4)` $\rightarrow$ `PieChartCard (User Signup Distribution)`
    * `GridItem (xs=12, md=6)` $\rightarrow$ `TableCard (Coaches List)`
    * `GridItem (xs=12, md=6)` $\rightarrow$ `TableCard (User Moderation Panel)`

---

### Coach Dashboard Wireframe Grid

```
+------------------------------------------------------------------------+
|  Top Navigation Bar (RTL Toggle, Roster Selection, Notifications)      |
+========================================================================+
|                                                                        |
|  [Grid: Active Clients]  [Grid: Pending Logs]  [Grid: Avg Adherence]   |
|                                                                        |
+------------------------------------------------------------------------+
|                                                                        |
|  Clients Table Card (Span: 12 columns)                                 |
|  - Search, status filters, last logged session status                   |
|                                                                        |
+------------------------------------------------------------------------+
|                                                                        |
|  Activity Feed Card (Span: 6 columns)  |  Check-In Queue (Span: 6 col) |
|  - Real-time client workout/nutrition  |  - Weekly client submissions  |
|                                        |    requiring manual reviews   |
|                                                                        |
+------------------------------------------------------------------------+
|                                                                        |
|  Quick Actions Widget (Span: 12 columns)                               |
|  - RAG PDF uploading, client invitation, plan builders                 |
|                                                                        |
+------------------------------------------------------------------------+
```

#### Hierarchy (Coach)
* `CoachLayout` (Wrapper)
  * `TopBar` (Header)
  * `ResponsiveGrid`
    * `GridItem (xs=12, md=4)` $\rightarrow$ `StatCard (Active Customers)`
    * `GridItem (xs=12, md=4)` $\rightarrow$ `StatCard (Pending Logs Queue)`
    * `GridItem (xs=12, md=4)` $\rightarrow$ `StatCard (Average Adherence Rate)`
    * `GridItem (xs=12)` $\rightarrow$ `TableCard (Client Search & Roster Control)`
    * `GridItem (xs=12, md=6)` $\rightarrow$ `ActivityList (Assigned Clients Feed)`
    * `GridItem (xs=12, md=6)` $\rightarrow$ `CheckInQueueCard (Check-ins to Grade)`
    * `GridItem (xs=12)` $\rightarrow$ `QuickActions (Onboard, Create Plan, Upload PDF)`

---

### Client Dashboard Wireframe Grid

```
+------------------------------------------------------------------------+
|  Top Navigation Bar (Streak Count, Streak Flame Icon, Notification Bell)|
+========================================================================+
|                                                                        |
|  [Grid 1: Workout Done/Pending] [Grid 2: Target Calorie Match]         |
|                                                                        |
+------------------------------------------------------------------------+
|                                                                        |
|  Nutrition Progress Box (Span: 12 columns)                             |
|  - Calories ring and macros progress bars (Protein, Carbs, Fats)        |
|                                                                        |
+------------------------------------------------------------------------+
|                                                                        |
|  Combo Progress Chart (Span: 7 columns) | Coach Feed (Span: 5 columns) |
|  - Renders Weight Line and average      | - Displays latest feedback    |
|    calories Bar Chart together          |   and message from coach      |
|                                         |                               |
+------------------------------------------------------------------------+
|                                                                        |
|  Recent Activities (Span: 6 columns)    | Knowledge Base (Span: 6 col)  |
|  - Detailed lists of past logs          | - Category filters and files  |
|                                         |                               |
+------------------------------------------------------------------------+
```

#### Hierarchy (Client)
* `ClientLayout` (Wrapper)
  * `TopBar` (Header with Streak counter)
  * `ResponsiveGrid`
    * `GridItem (xs=12, md=6)` $\rightarrow$ `WorkoutStatusCard (Today's Exercise Target)`
    * `GridItem (xs=12, md=6)` $\rightarrow$ `NutritionStatusCard (Daily Macro Summary)`
    * `GridItem (xs=12)` $\rightarrow$ `DonutProgressCard (Calorie Ring + Macros)`
    * `GridItem (xs=12, md=7)` $\rightarrow$ `ComboChartCard (Weight vs. Calorie Trends)`
    * `GridItem (xs=12, md=5)` $\rightarrow$ `MessageCard (Coach Feedback & AI Advice)`
    * `GridItem (xs=12, md=6)` $\rightarrow$ `ActivityList (Personal History Logs)`
    * `GridItem (xs=12, md=6)` $\rightarrow$ `RAGCard (Shared Documents & PDF Library)`
