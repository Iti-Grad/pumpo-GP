# Tracker & Assessment Collections

Documents the database schemas storing client daily training logs, nutrition logs, weekly check-in parameters, and progress photos.

---

## 1. `WorkoutLog` Collection

### 1.1 Purpose
Stores client-submitted training logs tracking completed exercises, set weights, and reps.

### 1.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique identifier. |
| `userId` | `ObjectId` | Yes | Reference to User (Customer). |
| `coachId` | `ObjectId` | No | Reference to User (Coach). |
| `date` | `Date` | Yes | Date the session occurred. Default: `Date.now`. |
| `overallNotes` | `String` | No | General workout feedback notes. |
| `status` | `String` | Yes | Enum: `["pending", "reviewed"]`. Default: `pending`. |
| `exercises` | `[Object]` | Yes | Embedded list of executed exercise details. |

### 1.3 Nested Object Structure: `exercises`
* **`exerciseName`** (`String` - Required): The exercise name.
* **`sets`** (`Number`): Total sets completed.
* **`reps`** (`Number`): Completed repetitions.
* **`weight`** (`Number`): Loaded weight (kg).
* **`notes`** (`String`): Set specific feedback.

### 1.4 Indexes
* **Single Field / Compound Index**: `{ userId: 1, date: -1 }` (optimizes timeline retrieval by pulling logs in reverse-chronological order).

---

## 2. `NutritionLog` Collection

### 2.1 Purpose
Stores daily meals logged by clients, tracking caloric metrics and digestive feedback.

### 2.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique identifier. |
| `userId` | `ObjectId` | Yes | Reference to User (Customer). |
| `coachId` | `ObjectId` | No | Reference to User (Coach). |
| `date` | `Date` | Yes | Log date. Default: `Date.now`. |
| `totalDailyCalories`| `Number` | No | Calculated daily intake (kcal). |
| `metabolicStrategy` | `String` | No | Coach strategies notes. |
| `digestionNotes` | `String` | No | Feedback on bloating/digestion. |
| `status` | `String` | Yes | Enum: `["pending", "reviewed"]`. Default: `pending`. |
| `meals` | `[Object]` | Yes | Array of meals logged. |

### 2.3 Nested Object Structure: `meals`
* **`mealName`** (`String`): Name of the meal.
* **`foods`** (`[String]`): Ingredients/foods list.
* **`calories`** (`Number`): Kcal count.
* **`protein`** (`Number`): Protein grams.
* **`carbs`** (`Number`): Carbohydrates grams.
* **`fat`** (`Number`): Fat grams.

### 2.4 Indexes
* **Compound Index**: `{ userId: 1, date: -1 }` (for reverse-chronological intake history).

---

## 3. `CheckIn` Collection

### 3.1 Purpose
Stores weekly check-in forms containing scale weight, bio-feedback scores, notes, and progress photo references.

### 3.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique identifier. |
| `userId` | `ObjectId` | Yes | Reference to User (Customer). |
| `coachId` | `ObjectId` | No | Reference to User (Coach). |
| `weekStartDate` | `Date` | Yes | Start date of check-in week. |
| `weight` | `Number` | Yes | Customer scale weight (kg). |
| `energyLevel` | `Number` | Yes | Bio-score scale 1 to 10. |
| `mood` | `String` | No | Plaintext description of mental state. |
| `notes` | `String` | No | Additional weekly notes. |
| `progressPhotoId` | `ObjectId` | No | Reference to ProgressPhoto document. |

### 3.3 Relationships
* **Customer**: Linked via `userId`.
* **Coach**: Linked via `coachId`.
* **Progress Media**: Linked via `progressPhotoId` to the `ProgressPhoto` collection.

### 3.4 Indexes
* **Compound Unique Index**: `{ userId: 1, weekStartDate: 1 }` (enforces a business rule: **a client can submit at most one check-in per week**).
* **Compound Indices**:
  * `{ userId: 1, createdAt: -1 }`.
  * `{ coachId: 1, createdAt: -1 }`.

---

## 4. `ProgressPhoto` Collection

### 4.1 Purpose
Stores public Supabase image URLs for body progress assessments.

### 4.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique identifier. |
| `userId` | `ObjectId` | Yes | Reference to User (Customer). |
| `coachId` | `ObjectId` | No | Reference to User (Coach). |
| `frontImage` | `String` | Yes | Public Supabase URL of front-facing image. |
| `sideImage` | `String` | Yes | Public Supabase URL of side-facing image. |
| `backImage` | `String` | Yes | Public Supabase URL of back-facing image. |
| `date` | `Date` | Yes | Date captured. Default: `Date.now`. |

### 4.3 Indexes
* **Compound Index**: `{ userId: 1, date: -1 }` (for displaying historical photo grids).
