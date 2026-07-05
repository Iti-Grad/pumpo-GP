# 8. Stripe Payment Integration

This section explains the Stripe checkout flow and the asynchronous webhook fulfillment architecture.

---

## 8.1 Checkout Session Flow

Coaches specify packages via `SubscriptionPackage`. When a customer buys a subscription:
1. **Client** calls `POST /api/v1/payments/create-checkout-session` passing `coachId` and `packageId`.
2. **Server** queries the package price and constructs a Stripe Checkout Session:
   * Sets line items with the package title, description, and price (converted to cents).
   * Appends metadata: `coachId`, `userId`, and `packageId`.
   * Sets callback redirects (`success_url` and `cancel_url`).
3. **Server** returns the session URL to the Client.
4. **Client** redirects the user's browser to Stripe's hosted checkout page.

---

## 8.2 Webhook Fulfillment Architecture

Because users can close their browser before being redirected back to the success URL, subscription activation and database synchronization are handled asynchronously via **Stripe Webhooks** listening to the `checkout.session.completed` event.

The diagram below details the webhook verification and database fulfillment lifecycle:

```mermaid
sequenceDiagram
    autonumber
    actor User as Customer / Stripe Browser
    participant Stripe as Stripe Gateway
    participant Server as Express Server
    participant Router as Payments Webhook Router
    participant DB as MongoDB
    participant Socket as Socket.IO Hub
    
    User->>Stripe: Complete Card payment successfully
    Stripe->>Server: HTTP POST /api/v1/payments/webhook<br/>Header: stripe-signature, Body: Raw payload
    activate Server
    
    Server->>Router: Route Request
    activate Router
    Note over Router: Express rawBody parser captures raw request buffer
    
    Router->>Router: stripeClient.webhooks.constructEvent(rawBody, signature, secret)
    
    alt Signature Verification Failed
        Router-->>Stripe: HTTP 400 Bad Webhook Request
    else Verified
        Router->>DB: Query existing Payment by transactionId (payment_intent)
        activate DB
        alt Payment Already Processed (Idempotency Guard)
            DB-->>Router: Existing Payment Found
            Router-->>Stripe: HTTP 200 OK (Skip duplicate fulfillment)
        else Fresh Payment
            Router->>DB: Update existing active Subscriptions to status="expired"
            Router->>DB: Create Subscription (active, with package durations)
            Router->>DB: Create/Update Payment record (status="completed")
            Router->>DB: Update Profile (set coachId, subscriptionStatus="active")
            DB-->>Router: Writes complete
            deactivate DB
            
            Router->>Socket: Emit notifications (PAYMENT_SUCCESS to Coach, COACH_ASSIGNED to Client)
            Router-->>Stripe: HTTP 200 OK
        end
    end
    deactivate Router
    deactivate Server
```

---

## 8.3 Key Integration Safeguards

### 8.3.1 Idempotency Guard
To prevent duplicate execution if Stripe retries a webhook request due to network delays, the system logs the transaction ID:
* Before running writes, it checks: `Payment.findOne({ transactionId: session.payment_intent })`.
* If a completed payment with that ID exists, it skips execution and returns a `200 OK` status immediately.

### 8.3.2 Express rawBody Middleware
Stripe signatures are calculated against the exact raw payload string. Any JSON parsing (e.g. `express.json()`) alters whitespaces and breaks signature checks. To solve this, the server intercepts raw request chunks:
```javascript
app.use(express.json({
  limit: '16kb',
  verify: (req, res, buf) => {
    const url = req.originalUrl || req.url || "";
    if (url.includes('webhook')) {
      req.rawBody = buf; // Preserves raw buffer
    }
  }
}));
```

### 8.3.3 Cascade Subscription Expirations
When a new payment is verified, the server expires older subscriptions:
```javascript
await Subscription.updateMany(
    { customerId: userId, status: "active" },
    { $set: { status: "expired" } }
);
```
This guarantees that clients never have conflicting active coaches or plans concurrently.
