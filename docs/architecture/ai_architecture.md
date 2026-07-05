# 7. AI Workflows & Orchestration

The core value of the Pumpo platform is its automated AI-driven coaching loop. It runs two main pipelines: a weekly feedback loops and a monthly analytics-adjustment pipeline.

---

## 7.1 Weekly Check-In Feedback Loop

The weekly loop generates encouraging text reviews based on logged customer actions:

```mermaid
flowchart TD
    A[Start: Generate Weekly Feedback] --> B{Gemini API Key Set?}
    B -- No --> C[Use Template Fallback]
    B -- Yes --> D[Query database for WorkoutLogs & NutritionLogs for week]
    
    D --> E[Compile plaintext summaries of exercises, sets, reps, and calories]
    E --> F[Inject intoPersonal Trainer prompt template]
    F --> G[Dispatch HTTPS POST request to Gemini 2.5 Flash API]
    
    G --> H{Gemini Call Successful?}
    H -- No --> C
    H -- Yes --> I[Extract response text & trim whitespace]
    
    C --> J[Save feedback to Check-In / Notify customer]
    I --> J
```

* **Integration Strategy**: Direct HTTPS POST fetch to `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=...`.
* **Prompt Engineering**: Instructs the model to act as a supportive personal trainer, review exercise counts/weights/calories, and write a 3-5 sentence plain-text summary (avoiding placeholders).

---

## 7.2 Langflow Monthly Analysis & Plan Adjustment

For deeper diagnostic reports and structured changes, Pumpo dispatches prompts to a dedicated **Langflow** orchestration engine. Langflow wraps language models to yield consistent JSON outputs:

```mermaid
flowchart TD
    A[Start: Analysis Workflow] --> B[Retrieve customer bio, biometrics, weight trends, and 30-day log history]
    B --> C[Construct monthly analysis context]
    C --> D[Compile structured prompt template]
    D --> E[Post payload input_value to Langflow API /api/v1/run/:flowId]
    
    E --> F[Receive raw response payload]
    F --> G[Extract text block from nested Langflow structure]
    G --> H[Strip markdown codeblock tags ```json]
    H --> I[Parse JSON string into Object]
    
    I --> J[Run Schema Validator Joi/Zod]
    J --> K{Validation Passed?}
    K -- No --> L[Throw HTTP 502/500 Bad Response Gateway Error]
    K -- Yes --> M[Calculate static compliance metrics]
    
    M --> N[Save AIAnalysis document: strengths, weaknesses, summary, riskLevel]
    N --> O[Generate recommendations]
    O --> P[Compile PlanAdjustment prompt: Context + Recommendations + Active Plan details]
    
    P --> Q[Post to Langflow API]
    Q --> R[Validate and save pending PlanAdjustment proposal]
```

### 7.2.1 Context Builder Service
Located in `server/services/analysis/contextBuilder.service.js`, this service aggregates metrics into a plain text summary:
* **Client Bio**: Full name, gender, age, height, weight, goals.
* **Workout Compliance**: Sessions completed vs. scheduled, weight ranges.
* **Nutrition Compliance**: Average daily calories vs. target, macro splits.
* **Weight Trend**: Initial weight, final weight, net weight change.

### 7.2.2 Response Validation
AI outputs are prone to syntax errors or missing keys. To prevent database corruption, the server runs strict validators before writing:
* **`analysis.validator.js`**: Checks that the response contains `summary`, `riskLevel` (restricted to `"Low"`, `"Medium"`, or `"High"`), `strengths`, `weaknesses`, and `overallScore`.
* **`planAdjustment.validator.js`**: Checks that the response contains `workoutChanges` (array of objects with `exercise`, `changeType`, and `suggestedValue`) and `nutritionChanges` (array of objects with `field` and `suggestedValue`).

### 7.2.3 Flow Execution Timeout
Requests to Langflow are wrapped with an `AbortController` set to abort after 30 seconds to prevent resource locks and infinite pending requests:
```javascript
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 30000);
```
If aborted, it throws a `504 Gateway Timeout` error.
