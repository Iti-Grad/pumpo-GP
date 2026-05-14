# Payment API Data Reference

## 💳 Payment Routes (`/api/v1/payments`)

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

### 2. Payment Success Redirect
**Route:** `GET /success` (Also available at `/payment/success`)
**Query Params:** `session_id={CHECKOUT_SESSION_ID}`

**Note :** must be login to redirect success page

**Description:** Handle Stripe success redirect. Verifies the session and returns a premium HTML success page.
**Response:** HTML Page (Aesthetic UI)

### 3. Verify Checkout Session
**Route:** `GET /verify-session/:id`
**Description:** Verify a Stripe session status by ID and update the database record.
**Response Data:**
```json
{
  "paymentId": "645a...",
  "transactionId": "pi_...",
  "status": "paid",
  "customer_email": "customer@example.com",
  "amount_total": 50.00,
  "currency": "usd",
  "createdAt": "11 May 2026, 12:22 PM",
  "updatedAt": "11 May 2026, 12:22 PM",
  "metadata": { ... }
}
```

### 4. Stripe Webhook
**Route:** `POST /webhook`
**Body:** Raw Stripe Event JSON
**Response Data:** Processing result
**required in new terminal :** install webhook and run in terminal

```bash
stripe login
stripe listen --forward-to http://localhost:8000/api/payment/webhook
```

### 5. Create Payment (Manual)
**Route:** `POST /create`
**Response Data:** (Created Payment Object)

### 6. Get All Payments
**Route:** `GET /all`
**Response Data:** Array of Payment objects.

### 7. Get Payment by ID
**Route:** `GET /:id`
**Response Data:** (Payment Object)



---
