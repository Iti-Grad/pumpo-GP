# Pumpo Backend API Documentation

Welcome to the API reference for the **Pumpo** platform. This directory contains detailed descriptions, schemas, request/response payloads, validation rules, and examples for all backend HTTP REST endpoints.

---

## Base Configuration

* **Development Server**: `http://localhost:8000/api/v1`
* **Content Type**: `application/json` (except image/file uploads, which use `multipart/form-data`)

---

## Global Headers

* **`Authorization`**: Required for secured endpoints.
  * Format: `Bearer <JWT_ACCESS_TOKEN>`
* **Cookies**: The server optionally sets cookies (`accessToken` and `refreshToken`) for browser-based session continuity.

---

## Standard Error Response Format

All endpoint failures return a consistent JSON payload with an HTTP status code matching the nature of the error:

```json
{
    "success": false,
    "message": "Specific error description message",
    "errors": [
        "Detail 1 regarding the error",
        "Detail 2 regarding the error"
    ]
}
```

### Common HTTP Error Statuses

| Status Code | Code Name | Description |
|---|---|---|
| **`400`** | Bad Request | Missing query parameters, invalid request body, or Joi validation failures. |
| **`401`** | Unauthorized | Bearer token is missing, expired, signature checks failed, or cookies are invalid. |
| **`403`** | Forbidden | User role (RBAC) does not have access, or resource ownership checks failed. |
| **`404`** | Not Found | Target resource ID, database document, or URL path could not be located. |
| **`409`** | Conflict | Duplicate resource creation (e.g. email exists) or optimistic lock checks failed. |
| **`500`** | Internal Error | Database crashes, runtime errors, or internal service failures. |
| **`502`** | Bad Gateway | Third-party services (Stripe, Gemini, Langflow) returned bad data or timed out. |

---

## Table of Contents

1. [Authentication API (`/api/v1/auth`)](./auth.md)
2. [User & Profile API (`/api/v1/users`)](./user.md)
3. [Coach API (`/api/v1/coach`)](./coach.md)
4. [Fitness & Planning API (`/api/v1/plans`, `/api/v1/workout`, `/api/v1/nutrition`, `/api/v1/knowledge`)](./fitness.md)
5. [Progress & Check-In API (`/api/v1/progress`, `/api/v1/checkin`)](./progress_checkin.md)
6. [AI Diagnostics & Adjustments API (`/api/v1/analytics`, `/api/v1/analysis`, `/api/v1/plan-adjustments`)](./ai_analysis.md)
7. [Social & Connections API (`/api/v1/connections`, `/api/v1/community`)](./social_messaging.md)
8. [Stripe Payment API (`/api/v1/payments`)](./payments.md)
9. [Notification API (`/api/v1/notifications`)](./notifications.md)
10. [Admin Control API (`/api/v1/admin`)](./admin.md)
