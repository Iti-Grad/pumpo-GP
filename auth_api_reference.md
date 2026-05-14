# Pumpo API Data Reference

This document provides a clear mapping of each route to the data expected in the request body and the structure of the response.

## Standard Response Format
All API responses follow this consistent structure:
```json
{
  "statusCode": 200,
  "data": { ... },
  "message": "Success message",
  "success": true
}
```

---

## 🔐 Auth Routes (`/api/v1/auth`)

### 1. Register User
**Route:** `POST /register`
**Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "username": "johndoe",
  "password": "password123",
  "phoneNumber": "+1234567890",
  "role": "Customer" // Optional: "Customer", "Coach", "Admin"
}
```
**Response Data:**
```json
{
  "_id": "645a...",
  "fullName": "John Doe",
  "email": "john@example.com",
  "username": "johndoe",
  "role": "Customer",
  "isEmailVerified": false
}
```

### 2. Verify Email
**Route:** `GET /verify-email/:token`
**Response Data:** Verification result.

### 3. Login User
**Route:** `POST /login`
**Body:**
```json
{
  "email": "john@example.com", // Or username
  "password": "password123"
}
```
**Response Data:**
```json
{
  "user": {
    "_id": "645a...",
    "fullName": "John Doe",
    "email": "john@example.com",
    "username": "johndoe",
    "role": "Customer"
  },
  "accessToken": "ey...",
  "refreshToken": "ey..."
}
```

### 4. Logout
**Route:** `POST /logout` (Requires JWT)
**Body:** `{}`
**Response Data:** `{}`

### 5. Refresh Token
**Route:** `POST /refresh-token`
**Body:** 
```json
{
  "refreshToken": "ey..." // Also checked in cookies
}
```
**Response Data:**
```json
{
  "accessToken": "ey...",
  "refreshToken": "ey..."
}
```

### 6. Google OAuth
**Route:** `GET /google`
**Description:** Redirects to Google login page.

**Route:** `GET /google/callback`
**Description:** Handle Google callback. Redirects to `/auth-success?token=...` on success.

---
