# User & Profile Collections

Documents the schemas and access rules for user authentication and user profile metadata.

---

## 1. `User` Collection

### 1.1 Purpose
Stores identity credentials, credentials verification states, system roles, and moderation bans/restrictions.

### 1.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique system identifier. |
| `username` | `String` | Yes | Lowercase, unique alphanumeric string. |
| `email` | `String` | Yes | Lowercase, unique verified email. |
| `password` | `String` | No | Hashed using `bcrypt` (omitted for Google Auth users). |
| `googleId` | `String` | No | Social login identifier (unique & sparse). |
| `role` | `String` | Yes | Enum: `["Customer", "Coach", "Admin"]`. Default: `Customer`. |
| `refreshToken` | `String` | No | Stored token value to verify session renewals. |
| `isEmailVerified`| `Boolean` | Yes | Flag indicating registration email approval status. Default: `false`. |
| `emailVerificationToken` | `String` | No | Hashed verification token. |
| `emailVerificationExpiry` | `Date` | No | Expiry time of verification token. |
| `passwordResetToken` | `String` | No | Hashed password reset token. |
| `passwordResetExpiry` | `Date` | No | Expiry time of password reset token. |
| `isRestricted` | `Boolean` | Yes | Flag indicating whether the account is restricted. Default: `false`. |
| `restrictionReason` | `String` | No | Explanation text for account restriction. |
| `isDeleted` | `Boolean` | Yes | Soft-delete flag (hidden from default queries). Default: `false`. |

### 1.3 Relationships
* **Virtual Relationship**: `profile` -> Maps 1:1 to the `Profile` collection where `Profile.userId` matches `User._id`.

### 1.4 Indexes
* **Unique Indexes**: `{ username: 1 }`, `{ email: 1 }`
* **Sparse Unique Index**: `{ googleId: 1 }` (allows nulls for non-social users).

### 1.5 Validation Rules
* **Password Hashing**: Mongoose pre-save hook automatically hashes passwords using `bcrypt` with `10` rounds before saving.
* **Format Checks**: Enforced via Joi during authentication:
  * Username must be 3-30 characters.
  * Password must be a minimum of 6 characters.

---

## 2. `Profile` Collection

### 2.1 Purpose
Stores client physical details, coach business profiles, biometrics, addresses, and active coach-customer pairings.

### 2.2 Fields & Types
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Yes | Unique identifier. |
| `userId` | `ObjectId` | Yes | Reference to User. |
| `fullName` | `String` | Yes | The user's full name. |
| `phoneNumber` | `String` | No | Contact phone number. |
| `avatar` | `String` | No | Public Supabase URL of profile picture. |
| `coachId` | `ObjectId` | No | Reference to coach (User model). |
| `subscriptionPlan` | `String` | Yes | Name of purchased plan. Default: `Free Tier`. |
| `subscriptionStatus`| `String` | Yes | Enum: `["active", "inactive", "past_due"]`. Default: `inactive`. |
| `addresses` | `Array` | Yes | Embedded Address sub-documents list. |
| `age` | `Number` | No | Physical age. |
| `weight` | `Number` | No | Weight (kg). |
| `height` | `Number` | No | Height (cm). |
| `gender` | `String` | No | Enum: `["Male", "Female", "Other"]`. |
| `medicalConditions`| `String` | No | Medical notes. |
| `fitnessGoal` | `String` | No | User's training target. |
| `bio` | `String` | No | Professional bio (max 1000 characters). |
| `experience` | `Number` | No | Years of experience (coaches). |
| `certifications` | `[String]` | Yes | Certified documents list (coaches). |
| `specializations` | `[String]` | Yes | Focused fields list (coaches). |

### 2.3 Relationships
* **User (1:1)**: Referenced via `userId` -> Maps back to user account credentials.
* **Coach (1:1)**: Referenced via `coachId` -> Maps to their assigned coach user account.

### 2.4 Indexes
* **Unique Index**: `{ userId: 1 }` (ensures a user has exactly one profile).
* **Single Field Index**: `{ coachId: 1 }` (speeds up rosters checks).

### 2.5 Validation Rules
* **Address Embedded Schema**:
  * Fields: `addressLine1` (req), `city` (req), `state` (req), `postalCode` (req), `country` (req), `isDefault` (bool).
* **Physical Stats**: Checked via Joi validations to be positive integers.
