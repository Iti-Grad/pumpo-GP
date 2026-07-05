# Fitness & Plan Collections

Documents the schemas for fitness plans, exercise blueprints, and daily nutrition targets.

---

## 1. `Plan` Collection

### 1.1 Purpose
The master mapping document that pairs a client with a coach and references active workout and nutrition templates.

### 1.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique plan identifier. |
| `coachId` | `ObjectId` | Yes | Reference to User (Coach). |
| `customerId` | `ObjectId` | Yes | Reference to User (Customer). |
| `workoutPlanId` | `ObjectId` | Yes | Reference to WorkoutPlan. |
| `nutritionPlanId`| `ObjectId` | Yes | Reference to NutritionPlan. |
| `title` | `String` | Yes | Display title. |
| `goal` | `String` | Yes | Plaintext description of plan goals. |
| `plannedSessions`| `Number` | Yes | Number of target workout sessions. |
| `startDate` | `Date` | Yes | Plan activation date. |
| `endDate` | `Date` | Yes | Plan target completion date. |
| `status` | `String` | Yes | Enum: `["active", "completed", "cancelled"]`. Default: `active`. |
| `isActive` | `Boolean` | Yes | Flag indicating active status. Default: `true`. |
| `currentVersion` | `Number` | Yes | Version counter. Default: `1`. |

### 1.3 Relationships
* **Coach (1:1)**: Linked via `coachId`.
* **Customer (1:1)**: Linked via `customerId`.
* **Workout Blueprint**: Linked via `workoutPlanId`.
* **Nutrition Blueprint**: Linked via `nutritionPlanId`.

### 1.4 Indexes
* **Unique Partial Index**: `{ customerId: 1 }` with `{ partialFilterExpression: { isActive: true } }`. Enforces that each client has **at most one** active plan.
* **Compound Index**: `{ coachId: 1, customerId: 1 }` for faster coach-client roster filters.

---

## 2. `WorkoutPlan` Collection

### 2.1 Purpose
Stores customized training schedules containing days, exercises, sets, reps, and targets.

### 2.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique identifier. |
| `coachId` | `ObjectId` | Yes | Reference to User (Coach). |
| `customerId` | `ObjectId` | Yes | Reference to User (Customer). |
| `title` | `String` | Yes | Routine title (e.g. Upper A). |
| `description` | `String` | No | Description of routine goals. |
| `startDate` | `Date` | Yes | Start date. |
| `endDate` | `Date` | Yes | End date. |
| `status` | `String` | Yes | Enum: `["active", "completed", "cancelled"]`. Default: `active`. |
| `exercises` | `[Object]` | Yes | Embedded list of PlanExercise sub-documents. |

### 2.3 embedded Schema: `PlanExercise`
* **`exerciseName`** (`String` - Required): Target exercise name.
* **`day`** (`String`): Suggested execution day (e.g. Monday).
* **`sets`** (`Number`): Target set count.
* **`reps`** (`String`): Target rep range (e.g. "8-10").
* **`targetWeight`** (`Number`): Target weight load (kg).
* **`notes`** (`String`): Form cues or execution tips.

### 2.4 Indexes
* **Compound Indexes**:
  * `{ customerId: 1, status: 1 }` (optimizes active customer plan lookups).
  * `{ coachId: 1, customerId: 1 }` (optimizes coach routine assignments).

---

## 3. `NutritionPlan` Collection

### 3.1 Purpose
Stores macronutrient daily goals, calorie ceilings, water limits, and meal templates.

### 3.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique identifier. |
| `coachId` | `ObjectId` | Yes | Reference to User (Coach). |
| `customerId` | `ObjectId` | Yes | Reference to User (Customer). |
| `title` | `String` | Yes | Plan title. |
| `description` | `String` | No | Description. |
| `targetCalories` | `Number` | Yes | Total daily calorie ceiling (kcal). |
| `targetProtein` | `Number` | No | Target protein intake (grams). |
| `targetCarbs` | `Number` | No | Target carbohydrates intake (grams). |
| `targetFats` | `Number` | No | Target fats intake (grams). |
| `targetWater` | `Number` | No | Target daily hydration (milliliters). |
| `startDate` | `Date` | Yes | Start date. |
| `endDate` | `Date` | Yes | End date. |
| `status` | `String` | Yes | Enum: `["active", "completed", "cancelled"]`. Default: `active`. |
| `meals` | `[Object]` | Yes | Embedded list of PlanMeal sub-documents. |

### 3.3 embedded Schema: `PlanMeal`
* **`mealName`** (`String` - Required): Meal title (e.g. Breakfast).
* **`time`** (`String`): Target consumption time (e.g. "08:00").
* **`foods`** (`[String]`): List of suggested food items.
* **`calories`** (`Number`): Calculated calorie estimate.
* **`protein`** (`Number`): Protein estimate (grams).
* **`carbs`** (`Number`): Carbohydrates estimate (grams).
* **`fat`** (`Number`): Fat estimate (grams).

### 3.4 Indexes
* **Compound Indexes**:
  * `{ customerId: 1, status: 1 }`.
  * `{ coachId: 1, customerId: 1 }`.
