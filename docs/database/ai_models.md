# AI Analysis & Diagnostic Collections

Documents the database schemas storing Langflow-generated diagnostics reviews, plan adjustment proposals, and research files index.

---

## 1. `AIAnalysis` Collection

### 1.1 Purpose
Stores AI client check-in reviews, compliance metrics, strengths/weaknesses list, risk levels, and recommendations.

### 1.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique analysis identifier. |
| `checkInId` | `ObjectId` | Yes | Reference to CheckIn document. Unique. |
| `userId` | `ObjectId` | Yes | Reference to User (Customer). |
| `workoutAdherence`| `Number` | Yes | Statically computed workouts score (0 to 100). |
| `nutritionAdherence`|`Number` | Yes | Statically computed nutrition score (0 to 100). |
| `adherenceScore` | `Number` | Yes | Statically or AI-derived score (0 to 100). |
| `summary` | `String` | Yes | Plaintext evaluation review of client week. |
| `strengths` | `[String]` | Yes | List of client strengths. Default: `[]`. |
| `weaknesses` | `[String]` | Yes | List of client weaknesses. Default: `[]`. |
| `workoutAdjustment`| `String` | No | Suggested workout routine volume adjustments. |
| `nutritionAdjustment`|`String` | No | Suggested daily calorie target adjustments. |
| `riskLevel` | `String` | Yes | Enum: `["low", "medium", "high"]`. Default: `low`. |
| `recommendations` | `[Object]` | Yes | Array of structured Recommendations. Default: `[]`. |
| `generatedAt` | `Date` | Yes | Date generated. Default: `Date.now`. |

### 1.3 Nested Schema: `Recommendation`
* **`category`** (`String` - Required): Enum: `["workout", "nutrition", "recovery", "hydration", "lifestyle", "progress"]`.
* **`title`** (`String` - Required): Recommendation headline.
* **`reason`** (`String` - Required): Underlying data reason.
* **`action`** (`String` - Required): Client action item.
* **`priority`** (`String` - Required): Enum: `["high", "medium", "low"]`.

### 1.4 Indexes
* **Unique Index**: `{ checkInId: 1 }` (ensures single analysis per check-in).
* **Compound Index**: `{ userId: 1, generatedAt: -1 }` (for client historical trend grids).

---

## 2. `PlanAdjustment` Collection

### 2.1 Purpose
Stores pending data-driven routine updates proposed by the AI and waiting for coach verification.

### 2.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique proposal identifier. |
| `userId` | `ObjectId` | Yes | Reference to User (Customer). |
| `analysisId` | `ObjectId` | Yes | Reference to AIAnalysis. |
| `currentPlanId` | `ObjectId` | Yes | Reference to Plan. |
| `planVersion` | `Number` | Yes | Concurrency tracker (matches Plan currentVersion). |
| `status` | `String` | Yes | Enum: `["pending", "approved", "rejected"]`. Default: `pending`. |
| `summary` | `String` | Yes | Adjustments summary text. |
| `workoutChanges` | `[Object]` | Yes | Embedded list of PlanWorkoutChange details. |
| `nutritionChanges`| `[Object]` | Yes | Embedded list of PlanNutritionChange details. |
| `coachNotes` | `String` | No | Feedback from coach. |
| `approvedBy` | `ObjectId` | No | Coach User reference if approved. |
| `approvedAt` | `Date` | No | Date approved. |

### 2.3 embedded Schema: `PlanWorkoutChange`
* **`exercise`** (`String` - Required): Target exercise name.
* **`changeType`** (`String` - Required): Attribute changing (e.g. reps, sets, weight).
* **`currentValue`** (`Mixed`): Current target attribute value.
* **`suggestedValue`** (`Mixed`): Proposed new value.
* **`reason`** (`String` - Required): AI explanation cue.

### 2.4 embedded Schema: `PlanNutritionChange`
* **`field`** (`String` - Required): Target nutrition plan key (e.g. targetCalories).
* **`currentValue`** (`Mixed`): Active value.
* **`suggestedValue`** (`Mixed`): Suggested target value.
* **`reason`** (`String` - Required): AI explanation cue.

### 2.5 Indexes
* **Single Field Indexes**: `{ userId: 1 }`, `{ status: 1 }`.

---

## 3. `KnowledgeBase` (RAG) Collection

### 3.1 Purpose
Stores files index for PDFs uploaded by coaches to act as external knowledge bases.

### 3.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique index identifier. |
| `coachId` | `ObjectId` | Yes | Reference to User (Coach). |
| `title` | `String` | Yes | Display title of document. |
| `fileUrl` | `String` | Yes | Public Supabase CDN file URL. |
| `category` | `String` | No | Enum: `["Nutrition", "Training", "General"]`. |

### 3.3 Indexes
* **Index**: `{ coachId: 1 }` (allows retrieving coach's custom library).
