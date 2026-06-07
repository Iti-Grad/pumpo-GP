# User Management API Data Reference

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
  "age": 28,
  "weight": 85,
  "height": 180,
  "gender": "Male",
  "medicalConditions": "None",
  "goals": "Muscle Gain",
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
**Response Data:**
```json
{
  "_id": "645a...",
  "fullName": "John Updated",
  "email": "john@example.com",
  "phoneNumber": "+0987654321",
  "updatedAt": "2024-05-11"
}
```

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
**Response Data:**
```json
[
  {
    "addressLine1": "123 Main St",
    "city": "New York",
    "isDefault": true
  }
]
```

### 4. Request/Link Coach
**Route:** `POST /request-coach` (Requires Customer JWT)
**Body:** `{"coachId": "645b..."}`
**Response Data:**
```json
{
  "_id": "645a...",
  "fullName": "John Doe",
  "coachId": "645b...",
  "role": "Customer"
}
```

---
