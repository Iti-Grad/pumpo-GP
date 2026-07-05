# Payments API (`/api/v1/payments`)

Handles Stripe checkout session configurations, transactional logs, and asynchronous billing webhook fulfillments.

---

## 1. Create Checkout Session

* **Endpoint**: `/create-checkout-session`
* **HTTP Method**: `POST`
* **Description**: Compiles line items and yields a secure redirects URL to Stripe's payment page.
* **Authentication**: Optional (`optionalAuth` - processes both guest checkouts and logged-in customers).
* **Request Body**:
  ```json
  {
      "coachId": "603d2e2f1f1f1a1a1a1a1b1b",
      "packageId": "603d2e2f1f1f1a1a1a1a3333"
  }
  ```
* **Validation**:
  * `coachId`: Required valid User ObjectId.
  * `packageId`: Required valid SubscriptionPackage ObjectId.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Checkout session created successfully.",
      "data": {
          "id": "cs_test_a1b2c3d4...",
          "url": "https://checkout.stripe.com/c/pay/cs_test_..."
      }
  }
  ```

---

## 2. Stripe Webhook

* **Endpoint**: `/webhook`
* **HTTP Method**: `POST`
* **Description**: Listens to Stripe events to finalize subscription activations.
* **Authentication**: Stripe Signature Check (`stripe-signature` header required).
* **Request Body**: Raw JSON payload buffer.
* **Response**: `200 OK`
  ```json
  {
      "received": true
  }
  ```
* **Business Rules**:
  * Intercepts raw buffer to run signature verification against `process.env.STRIPE_WEBHOOK_SECRET`.
  * Processes **`checkout.session.completed`**:
    * Asserts payment idempotency.
    * Sets existing active customer subscriptions to `expired`.
    * Creates a new `Subscription` record matching package durations.
    * Creates a completed `Payment` transaction record.
    * Configures target client `Profile` settings: updates `coachId` to link them, sets `subscriptionStatus: "active"`, and configures their `subscriptionPlan` name.
    * Dispatches confirmation alerts via Socket.IO: `PAYMENT_SUCCESS` to the coach, and `COACH_ASSIGNED` to the client.

---

## 3. Verify Session

* **Endpoint**: `/verify-session/:id`
* **HTTP Method**: `GET`
* **Description**: Queries Stripe to verify status of a completed checkout session.
* **Authentication**: Required (`verifyJWT`).
* **Request Parameters**:
  * `id`: Stripe checkout session ID.
* **Response**: `200 OK`
  ```json
  {
      "success": true,
      "message": "Payment session verified successfully.",
      "data": {
          "status": "complete",
          "payment_status": "paid",
          "customer_email": "jane@example.com"
      }
  }
  ```

---

## 4. Get My Payments

* **Endpoint**: `/my-payments`
* **HTTP Method**: `GET`
* **Description**: Lists historical transaction payments for the logged-in client or coach.
* **Authentication**: Required (`verifyJWT`).
* **Response**: `200 OK`
