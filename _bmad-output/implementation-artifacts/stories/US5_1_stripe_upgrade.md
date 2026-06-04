# Story Card: US5.1 Stripe Upgrade Premium & Webhook Sync

## 1. Description
* **As an** Authenticated Customer,
* **I want to** initiate a Stripe Upgrade checkout flow,
* **So that** I secure access to premium coaching.

---

## 2. Acceptance Criteria
1. **Given** a customer is logged in on a FREE plan,
2. **When** they click "Upgrade to Premium" and submit coach details,
3. **Then** the app sends `POST /api/v1/payments/create-checkout-session` and redirects the user to Stripe.
4. **And** on payment success, Stripe webhook triggers `POST /api/v1/payments/webhook`, changing customer status to PREMIUM.
5. **And** a real-time `paymentReceived` event is dispatched via Socket.io to the coach's active layout view.

---

## 3. Dependencies
* **Upstream**: `US1.3`, `US2.1`
* **Downstream**: `US5.3`

---

## 4. Risks & Mitigations
* **Risk**: Stripe payload signature check fails due to standard express JSON body parser consuming the raw buffer.
* **Mitigation**: Verify that `server/index.js` preserves raw buffer as `req.rawBody` for routes matching `/webhook`.

---

## 5. Technical Notes
* Backend Hook Route: `/api/v1/payments/webhook`
* Frontend Redirect Route: `/payments/success?session_id=...`

---

## 6. Verification & Validation Checklist
- [ ] Session is created with correct currency and upgrade amounts.
- [ ] Plan transitions immediately to PREMIUM after webhook fires.
- [ ] Coach receives notification popup on socket event.
