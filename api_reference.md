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

### 2. Login User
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

### 3. Logout
**Route:** `POST /logout` (Requires JWT)
**Body:** `{}`
**Response Data:** `{}`

### 4. Refresh Token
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

---

## 👤 User Routes (`/api/v1/users`)

### 1. Get Profile
**Route:** `GET /profile` (Requires JWT)
**Response Data:**
```json
{
  "_id": "645a...",
  "fullName": "John Doe",
  "email": "john@example.com",
  "username": "johndoe",
  "role": "Customer",
  "addresses": []
}
```

### 2. Update Profile
**Route:** `PATCH /update-profile` (Requires JWT)
**Body:**
```json
{
  "fullName": "John Updated",
  "phoneNumber": "+0987654321"
}
```
**Response Data:** (Updated User Object)

### 3. Update Address
**Route:** `POST /address` (Requires JWT)
**Body:**
```json
{
  "addressLine1": "123 Main St",
  "city": "New York",
  "state": "NY",
  "postalCode": "10001",
  "country": "USA",
  "isDefault": true
}
```
**Response Data:** (Array of User's Addresses)

---

## 💳 Subscription Routes (`/api/v1/payments`)

### 1. Create Checkout Session
**Route:** `POST /create-checkout-session` (Requires JWT)
**Body:**
```json
{
  "coachId": "645b...",
  "amount": 50.00
}
```
**Response Data:**
```json
{
  "id": "cs_test...",
  "url": "https://checkout.stripe.com/pay/..."
}
```

### 2. Stripe Webhook
**Route:** `POST /webhook`
**Body:** Raw Stripe Event JSON
**Response Data:** Processing result

---

## 🛡 Admin Routes (`/api/v1/users/admin`)

### 1. Get All Users
**Route:** `GET /all-users` (Requires Admin JWT)
**Response Data:** Array of User objects.

### 2. Update User Status
**Route:** `PATCH /status/:userId` (Requires Admin JWT)
**Body:**
```json
{
  "isDeleted": false,
  "isRestricted": true,
  "restrictionReason": "Violation of terms"
}
```
**Response Data:** (Updated User Object)
