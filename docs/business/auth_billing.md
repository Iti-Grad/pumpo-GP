# Security & Billing: Auth, Payments & Subscriptions

This document details the workflows governing user access controls, financial transactions, and client billing subscriptions.

---

## 1. Authentication Flow

Pumpo secure entry is managed via JWT-based Local Auth and Google OAuth:

```mermaid
flowchart TD
    Start([User opens Login]) --> Method{Select Login Method}
    
    %% Local Login
    Method -->|Local Credentials| InputCredentials[Input Email/Username & Password]
    InputCredentials --> CheckRateLimit{Auth Rate Limiter}
    CheckRateLimit -->|Exceeded| ErrorLimiter[Return 429 Too Many Requests]
    CheckRateLimit -->|Under Limit| QueryDB[Verify email & bcrypt password]
    
    QueryDB -->|Success| SignJWT[Sign Access & Refresh JWTs]
    QueryDB -->|Fail| ReturnError[Return 401 Unauthorized]
    
    SignJWT --> SetCookies[Set cookies & Bearer tokens]
    SetCookies --> Dashboard[Redirect to Dashboard]

    %% Google Auth
    Method -->|Google Social Login| DirectGoogle[Redirect to Google Auth Server]
    DirectGoogle --> Consent{User Authenticates & Grants Access}
    Consent -->|Yes| Callback[Redirect to callbackURL /google/callback]
    Consent -->|No| LoginError[Redirect to login page with error]
    
    Callback --> SyncAccount{Link Google ID or Create New User & Profile}
    SyncAccount --> SignJWT
```

---

## 2. Payment Flow

The Stripe checkout lifecycle, showing both client interaction and server webhook verification:

```mermaid
flowchart TD
    Start([Client requests package checkout]) --> SessionReq[Express Server creates Stripe Session]
    SessionReq --> SessionRes[Return Stripe URL]
    SessionRes --> RedirectStripe[User redirected to Stripe checkout page]
    
    RedirectStripe --> PaymentInput{User inputs card & submits}
    PaymentInput -->|Fail / Cancel| ReturnCancel[Redirect to cancel_url]
    PaymentInput -->|Success| StripeProcessing[Stripe logs payment success]
    
    StripeProcessing --> Webhook[Stripe dispatches checkout.session.completed webhook]
    Webhook --> WebhookVerify{Server verifies signature & rawBody}
    
    WebhookVerify -->|Invalid| Return400[Return 400 Bad Request]
    WebhookVerify -->|Valid| Idempotence{Is payment intent already processed?}
    
    Idempotence -- Yes --> Return200[Return 200 OK - Skip duplicate]
    Idempotence -- No --> Fulfillment[Activate subscription & Link Coach]
    
    Fulfillment --> Notify[Emit Socket.IO alerts & return 200 OK]
    Notify --> Finish([Completed Payment])
```

---

## 3. Subscription State Lifecycle

Subscriptions transition through several billing states:

```mermaid
stateDiagram-v2
    [*] --> Inactive : Profile default state
    
    Inactive --> Active : Successful Stripe Payment<br/>(Subscription created, Coach assigned)
    
    Active --> Active : Subscription renewal<br/>(Manual override or new package)
    
    Active --> Expired : Subscription end date reached<br/>(Coach unlinked, plan status completed)
    
    Active --> Cancelled : Coach unlinks client or manual admin action
    
    Active --> Refunded : Admin processes payment refund
    
    Expired --> Active : Purchase new subscription package
    Cancelled --> Active : Purchase new subscription package
    Refunded --> Active : Purchase new subscription package
```
