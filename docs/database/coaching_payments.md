# Billing, Packages & Scoring Collections

Documents the schemas storing subscription packages details, client active subscriptions, Stripe transactions payments, and coach-submitted client weekly adherence scores.

---

## 1. `SubscriptionPackage` Collection

### 1.1 Purpose
Stores subscription packages created by coaches for client purchase.

### 1.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique package identifier. |
| `coachId` | `ObjectId` | Yes | Reference to User (Coach). |
| `title` | `String` | Yes | Package title (e.g. Premium Coach Plan). |
| `description` | `String` | No | Description. |
| `price` | `Number` | Yes | Price (USD). Minimum: 0. |
| `durationDays` | `Number` | Yes | Validity period. Default: 30. Minimum: 1. |
| `isActive` | `Boolean` | Yes | Active package flag. Default: `true`. |

### 1.3 Indexes
* **Index**: `{ coachId: 1 }`.
* **Index**: `{ isActive: 1 }` (allows fast filtering of purchasable packages).

---

## 2. `Subscription` Collection

### 2.1 Purpose
Maps a customer to their purchased coach package, tracking active start/end validity dates.

### 2.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique subscription identifier. |
| `customerId` | `ObjectId` | Yes | Reference to User (Customer). |
| `coachId` | `ObjectId` | Yes | Reference to User (Coach). |
| `packageId` | `ObjectId` | Yes | Reference to SubscriptionPackage. |
| `paymentId` | `ObjectId` | No | Reference to Payment transaction. |
| `startDate` | `Date` | Yes | Date started. Default: `Date.now`. |
| `endDate` | `Date` | Yes | Expiration date. |
| `status` | `String` | Yes | Enum: `["active", "expired", "cancelled", "refunded"]`. Default: `active`. |
| `autoRenew` | `Boolean` | Yes | Default: `false`. |

### 2.3 Relationships
* **Customer**: Linked via `customerId`.
* **Coach**: Linked via `coachId`.
* **Package Blueprint**: Linked via `packageId`.
* **Payment Link**: Linked via `paymentId`.

### 2.4 Indexes
* **Single Field Indexes**: `{ customerId: 1 }`, `{ coachId: 1 }`, `{ status: 1 }`, `{ paymentId: 1 }`.

---

## 3. `Payment` Collection

### 3.1 Purpose
Stores payment transactions completed via Stripe Checkout.

### 3.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique identifier. |
| `userId` | `ObjectId` | No | Reference to User (Customer). |
| `coachId` | `ObjectId` | No | Reference to User (Coach). |
| `subscriptionId`| `ObjectId` | No | Reference to Subscription. |
| `amount` | `Number` | Yes | Total transaction amount (USD). |
| `paymentMethod` | `String` | No | Payment method type (e.g. "card"). |
| `status` | `String` | Yes | Status of transaction. Default: `pending`. |
| `transactionId` | `String` | No | Stripe transaction ID (`payment_intent` / session). |

### 3.3 Indexes
* **Single Field Indexes**: `{ userId: 1 }`, `{ coachId: 1 }`, `{ subscriptionId: 1 }`.

---

## 4. `AdherenceScore` Collection

### 4.1 Purpose
Stores client compliance scores submitted by coaches for specific training weeks.

### 4.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique identifier. |
| `userId` | `ObjectId` | Yes | Reference to User (Customer). |
| `coachId` | `ObjectId` | Yes | Reference to User (Coach). |
| `checkInId` | `ObjectId` | No | Reference to CheckIn document. |
| `weekStartDate` | `Date` | Yes | Training week start date. |
| `workoutAdherence`| `Number` | Yes | 0 to 100 workouts compliance. Default: 0. |
| `nutritionAdherence`|`Number` | Yes | 0 to 100 nutrition compliance. Default: 0. |
| `adherenceScore`| `Number` | Yes | Overall score between 0 and 100. |
| `feedback` | `String` | No | Coach's feedback. |

### 4.3 Indexes
* **Single Field/Compound Indexes**: `{ userId: 1 }`, `{ coachId: 1 }`, `{ checkInId: 1 }`, `{ weekStartDate: 1 }`.
