# Graduation Project Q&A Bank - Pumpo-GP

This document contains a structured list of graduation questions covering all core modules, architecture, controllers, services, database design, authentication, AI orchestration, Stripe, security, performance, code details, refactoring, and high-load production scaling.

---

## 1. Module Overview Questions

### Question 1: Why was the AI Analysis & RAG Orchestration module separated into three distinct services (Analysis, Recommendation, Plan Adjustment)?
- **Difficulty**: Hard
- **Probability**: ★★★★★
- **Ideal Answer**: 
  Separating AI orchestration into three services ([AnalysisService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/analysis.service.js), [RecommendationService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/recommendation.service.js), and [PlanAdjustmentService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/planAdjustment.service.js)) divides the AI reasoning chain into clear, modular steps. This separation helps isolate different tasks: 
  1. The Analysis step focuses on evaluating past performance.
  2. The Recommendation step generates high-level lifestyle and recovery suggestions.
  3. The Plan Adjustment step translates these findings into target plan updates.
  By separating these tasks, we can use smaller, highly constrained prompts for each step, which reduces hallucinations and keeps API tokens organized. It also allows us to run separate validations on each JSON schema and makes it easier to update individual steps without affecting the rest of the workflow.
- **Common Wrong Answer**: 
  We separated them just to organize our files. Running everything in one service would work exactly the same way.
- **Follow-up Questions**:
  - How do you pass context from the analysis service to the recommendation service?
  - What happens if the output validation fails on the second step? Do you roll back the first step?

---

## 2. Architecture Questions

### Question 2: Why did you mount Apollo Server (GraphQL) alongside Express REST endpoints instead of using GraphQL for the entire application?
- **Difficulty**: Medium
- **Probability**: ★★★★☆
- **Ideal Answer**: 
  We used a hybrid approach: REST handles file uploads, Stripe webhooks, and Google OAuth callback redirects (which require specific HTTP headers, raw buffers, and traditional redirects), while GraphQL was added for flexible, client-defined dashboard queries. This allows us to use REST for standard middleware tasks like file processing and third-party integrations, while leaving the door open to GraphQL for complex, nested data retrieval on the dashboard.
- **Common Wrong Answer**: 
  Express can't handle files or Stripe, so we had to use REST for those and GraphQL for everything else.
- **Follow-up Questions**:
  - How does your Express routing handle the GraphQL endpoint path?
  - What authentication middleware is applied to the Apollo Server route?

### Question 3: Why did you use `dns.setServers(['8.8.8.8', '8.8.4.4'])` in the main server entry point?
- **Difficulty**: Medium
- **Probability**: ★★★★★
- **Ideal Answer**: 
  In certain regions (like Egypt), local ISP DNS filters block MongoDB SRV connection records (`+srv` protocol). This prevents Node.js from resolving the replica set hostnames. By explicitly setting the DNS servers to Google's public DNS (`8.8.8.8` and `8.8.4.4`) at server boot, we bypass local ISP filters and ensure reliable database connections across different network environments.
- **Common Wrong Answer**: 
  It makes the Node.js server run faster by resolving web addresses more quickly.
- **Follow-up Questions**:
  - Can setting global DNS servers affect other third-party HTTP requests in Node.js?
  - How would you handle this setting differently in production environments?

---

## 3. Controller Questions

### Question 4: How does the `checkOwnership` middleware handle access control differently for Customers and Coaches?
- **Difficulty**: Hard
- **Probability**: ★★★★★
- **Ideal Answer**: 
  The [checkOwnership](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/middleware/permission.middleware.js) middleware implements Attribute-Based Access Control (ABAC):
  - **Admin**: Grants access to all resources.
  - **Customer**: Compares the user ID from the JWT token with the owner field of the resource (e.g. `userId` or `customerId`). Access is only granted if they match.
  - **Coach**: Verifies that the coach has an active subscription with the customer who owns the resource. The middleware queries the `Subscription` collection for an active, unexpired record matching both IDs before granting access.
- **Common Wrong Answer**: 
  It just checks if the user is logged in, and then lets any coach view any customer's logs.
- **Follow-up Questions**:
  - What is the database query overhead of running `checkOwnership` on every request?
  - How does it handle public resources like posts?

---

## 4. Service Questions

### Question 5: Why is payment fulfillment logic placed inside `StripeService` instead of directly inside the webhook controller endpoint?
- **Difficulty**: Medium
- **Probability**: ★★★★☆
- **Ideal Answer**: 
  Keeping this logic in [StripeService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/stripe.service.js) follows the Service-Controller-Route design pattern. It separates business logic from the HTTP request-response cycle. This makes the code easier to test, allows the fulfillment logic to be reused across different entry points (such as webhooks and redirect verification), and keeps the controller focused on routing and response delivery.
- **Common Wrong Answer**: 
  Controllers can't query the database in Express, so we have to use services for all database operations.
- **Follow-up Questions**:
  - How do you handle database transaction failures inside the service?
  - How would you unit test this service without calling the actual Stripe API?

---

## 5. Database Questions

### Question 6: Why did you choose Mongoose and MongoDB instead of a relational database like PostgreSQL for this project?
- **Difficulty**: Medium
- **Probability**: ★★★★☆
- **Ideal Answer**: 
  MongoDB's document model fits our fitness logging structures. Daily workout logs contain dynamic, variable-length exercise arrays, and nutrition logs store nested meals and macro breakdowns. Storing these as nested arrays inside a single document avoids the complex joins needed in a relational database, making document retrieval faster. For structured references like coach-customer associations, Mongoose virtuals and object references provide the necessary relationships while keeping the database flexible.
- **Common Wrong Answer**: 
  Relational databases cannot store arrays or JSON structures, so we had to use MongoDB.
- **Follow-up Questions**:
  - How do you prevent data inconsistency without foreign key constraints?
  - When would a relational database be a better choice for this system?

### Question 7: How does the system handle plan adjustments inside a standalone MongoDB deployment that lacks transaction support?
- **Difficulty**: Hard
- **Probability**: ★★★★★
- **Ideal Answer**: 
  In [PlanAdjustmentService.approvePlanAdjustment](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/planAdjustment.service.js#L120-L223), the system tries to run the operation inside a MongoDB session transaction. If the deployment is a standalone database (which doesn't support transactions and throws a "Transaction numbers are only allowed on a replica set" error), the catch block logs a warning, falls back to standalone execution, and runs the updates sequentially outside a transaction.
- **Common Wrong Answer**: 
  The system will crash and fail to save the new plan if it is deployed on a standalone database.
- **Follow-up Questions**:
  - What are the risks of running these updates outside of a transaction?
  - How would you configure a local replica set to test transactions during development?

---

## 6. AI Questions

### Question 8: How do you reduce LLM math hallucinations when generating client adherence scores?
- **Difficulty**: Hard
- **Probability**: ★★★★★
- **Ideal Answer**: 
  We calculate compliance metrics (workout completed vs planned, average calories vs target) programmatically in [ContextBuilderService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/contextBuilder.service.js) using database aggregations. These calculated scores are then passed to the LLM prompt. The prompt strictly limits the LLM's role to generating descriptive text summaries and qualitative evaluations. This ensures the compliance math is accurate while still providing personalized feedback.
- **Common Wrong Answer**: 
  We use a specialized math prompt to teach Gemini how to calculate averages and percentages accurately.
- **Follow-up Questions**:
  - How do the prompts enforce this separation of concerns?
  - How does the output validator verify that the LLM didn't alter the programmatically calculated scores?

---

## 7. Stripe Questions

### Question 9: Why does the system verify Stripe checkout sessions through both a success redirect route and a webhook listener?
- **Difficulty**: Hard
- **Probability**: ★★★★★
- **Ideal Answer**: 
  This dual-pipeline approach ensures both speed and reliability:
  1. The success redirect route (`GET /verify-session/:id`) runs as soon as the client is redirected back to the app, updating the database immediately and providing fast UI feedback.
  2. The webhook listener (`POST /webhook`) runs in the background. If the user closes their browser or loses connection before the redirect completes, the webhook still processes the payment and activates the subscription.
  We use MongoDB upsert queries (`findOneAndUpdate`) with the transaction ID to prevent duplicate payments or subscription records if both pipelines execute.
- **Common Wrong Answer**: 
  It processes the payment twice to make sure the money is received by the coach.
- **Follow-up Questions**:
  - How does the server verify that the webhook payload is actually from Stripe?
  - What happens if the webhook fails due to a temporary database outage?

---

## 8. Security Questions

### Question 10: How does the application protect against SQL Injection and NoSQL Injection?
- **Difficulty**: Medium
- **Probability**: ★★★★☆
- **Ideal Answer**: 
  - **NoSQL Injection**: We use the `express-mongo-sanitize` middleware in [index.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/index.js), which strips out keys starting with `$` or `.` from request parameters, queries, and bodies. We also define strict Mongoose schemas and query properties using structured objects instead of raw string concatenation.
  - **SQL Injection**: Since we are using MongoDB instead of a relational database, SQL injection is not a direct threat. However, Mongoose schemas still sanitize input queries and enforce strict type casting.
- **Common Wrong Answer**: 
  Using HTTPS and CORS automatically blocks database injection attacks.
- **Follow-up Questions**:
  - Can NoSQL injection still occur if you use Mongoose schemas?
  - How does the sanitization middleware handle nested arrays and objects?

---

## 9. Performance Questions

### Question 11: How does the application avoid N+1 query problems when listing customers with their log counts and active subscriptions?
- **Difficulty**: Hard
- **Probability**: ★★★★★
- **Ideal Answer**: 
  We use Mongoose pre-population and MongoDB aggregation pipelines instead of querying associated data in a loop. For example, in [CoachService.getMyCustomers](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/coach.service.js), we run a single query using `$lookup` and `$group` aggregations. This retrieves the customers, their active subscriptions, and their latest log dates in a single database round-trip.
- **Common Wrong Answer**: 
  Mongoose handles this automatically, so we don't have to worry about N+1 query problems.
- **Follow-up Questions**:
  - What is the difference between Mongoose `.populate()` and MongoDB `$lookup`?
  - How does indexing help speed up `$lookup` operations?

---

## 10. High-Load Production Questions (1M+ Users)

### Question 12: If the system scaled to 1 million active users, what would break first, and how would you scale it?
- **Difficulty**: Hard
- **Probability**: ★★★★★
- **Ideal Answer**: 
  1. **Database Connections & Read Queries**: With 1 million users logging workouts daily, the primary database instance would experience high disk write I/O. We would resolve this by:
     - Setting up MongoDB read replicas to distribute query load.
     - Adding a caching layer (like Redis) for static content, active plans, and user sessions.
  2. **Background Scheduler**: Running daily log reminders sequentially in Node.js would consume too much memory and block the main thread. We would move these background tasks to a dedicated worker service (using a task queue like BullMQ) to run them asynchronously.
  3. **Real-time WebSockets**: A single Node.js server cannot maintain 1 million concurrent WebSocket connections. We would use an adapter (like Redis Adapter) to sync Socket.io events across multiple auto-scaled server instances behind a load balancer.
- **Common Wrong Answer**: 
  We would just upgrade the server to a larger CPU and memory size (vertical scaling) to handle the 1 million users.
- **Follow-up Questions**:
  - How would you handle session storage across multiple autoscaled server instances?
  - What indexing strategy would you use on log collections to handle millions of records?
