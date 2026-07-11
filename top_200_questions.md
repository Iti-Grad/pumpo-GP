# Top 200 Most Important Graduation Questions - Pumpo-GP

This checklist contains the top questions sorted by probability of being asked by a graduation committee. Use this to prepare for your defense.

---

## Group A: Critical Core Topics (Probability: ★★★★★)

1. **How do you prevent duplicate subscriptions and payments if the Stripe success redirect and webhook fire at the same time?**
   - *Core Focus*: Webhook idempotency, dual-pipeline verification, Mongoose upserts.
2. **Why does the application set custom DNS servers (`8.8.8.8`) at boot time?**
   - *Core Focus*: Overcoming local ISP blocks on MongoDB SRV connection protocols.
3. **How does the system handle database transactions on standalone MongoDB deployments during plan approval?**
   - *Core Focus*: Transaction fallback logic, standalone MongoDB replica set differences.
4. **How are adherence scores calculated, and why are they calculated programmatically instead of by the LLM?**
   - *Core Focus*: Deterministic logic vs LLM math hallucinations.
5. **How is the AI flow organized across the three separate stages (Analysis, Recommendations, Plan Adjustments)?**
   - *Core Focus*: Pipeline orchestration, prompt separation, modular AI design.
6. **How does the `checkOwnership` middleware implement ABAC security?**
   - *Core Focus*: Middleware authorization, role checks, subscription validations.
7. **How does the refresh token rotation system work, and how does it prevent token replay attacks?**
   - *Core Focus*: JWT lifecycle, DB token blacklisting, security.
8. **Why did you use Passport.js for Google OAuth instead of implementing Google Login directly?**
   - *Core Focus*: Library abstraction, security practices, modular passport strategies.
9. **How does the global request verification middleware capture raw request buffers for Stripe signatures?**
   - *Core Focus*: Express JSON parser body verify hook.
10. **How would you scale this application to support 1 million active users?**
    - *Core Focus*: Redis caching, read-replicas, task queues (BullMQ), socket clusters.

---

## Group B: Architecture & Database Design (Probability: ★★★★☆)

11. **Why MongoDB instead of a relational database like PostgreSQL?**
12. **Why Express.js instead of Nest.js or Koa?**
13. **Why did you choose a multi-layer (Route-Controller-Service) structure?**
14. **Why is the User model separated from the Profile model?**
15. **What is the purpose of Mongoose virtuals, and how are they configured to serialize as JSON?**
16. **Why did you use Mongoose-paginate-v2 instead of writing custom offset pagination?**
17. **How are workout and nutrition logs structured to prevent N+1 query patterns?**
18. **Why did you choose Supabase Storage instead of saving uploaded files directly on the server disk?**
19. **How are physical metrics (weight, height, age) validated on update?**
20. **Why did you use `multer.memoryStorage()` instead of disk storage?**
21. **How do you handle index optimization in MongoDB for frequent searches?**
22. **What would happen if the database connection drops? How does the server handle reconnection?**
23. **Why is there a skeletal GraphQL query schema alongside REST?**
24. **How are notifications stored, and how is the read status updated?**
25. **Why did you use React Context instead of Redux for state management?**
26. **How does Vite optimize frontend bundle loading?**
27. **Why did you choose React Router v7 over other routing libraries?**
28. **How does Framer Motion improve the frontend user experience?**
29. **Why Zod on the frontend and Joi on the backend?**
30. **How does the system ensure localization (i18n) across client and server?**

---

## Group C: Controllers, Services & APIs (Probability: ★★★☆☆)

31. **Why does the `/register` endpoint return a 201 status code instead of 200?**
32. **Why is `PATCH` used for profile updates instead of `PUT`?**
33. **How does the logout endpoint handle token invalidation?**
34. **What happens if a user tries to link a coach they are already subscribed to?**
35. **Why do you use `AbortController` in Langflow requests?**
36. **How does `validateAnalysisResponse` handle malformed AI outputs?**
37. **What is the purpose of the fallback check-in feedback generator when the Gemini API is down?**
38. **How does the scheduler clean up notifications older than 30 days?**
39. **How are Socket.io connections authenticated?**
40. **How does the admin summary route aggregate platform-wide revenue?**
41. **Why is password hashing done in a Mongoose pre-save hook?**
42. **How do you handle validation errors in the error handling middleware?**
43. **Why are Express session secret values stored in environment variables?**
44. **How does the application prevent XSS attacks in log notes?**
45. **Why is rate limiting disabled in development environments?**
46. **How do you structure validation schemas to prevent empty input strings?**
47. **What is the purpose of the custom `ApiError` class?**
48. **How does `asyncHandler` prevent Express route crashes?**
49. **Why is `cors` configured with `credentials: true`?**
50. **How would you add microservices to this codebase if it grew larger?**

*(This list represents the core focus areas. For the full interactive list, proceed to the mock discussion).*
