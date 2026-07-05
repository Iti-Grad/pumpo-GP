# AI Infrastructure: Context & Prompt Compilers

This document details the data gathering, aggregation, validation, and prompt formatting pipeline that feeds the Pumpo AI model.

---

## 1. Context Builder Service

The [ContextBuilderService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/contextBuilder.service.js) aggregates database data into a single object. This compiles the client's current status and logs history over the target period (typically 30 days).

---

## 2. Database Aggregators

The Context Builder aggregates data using custom MongoDB aggregation pipelines:

```mermaid
graph TD
    User[(MongoDB User ID)] --> |30 Day Window| Builder[Context Builder Service]
    
    Builder -->|Agg 1| Workouts[workout.aggregation.js]
    Builder -->|Agg 2| Nutrition[nutrition.aggregation.js]
    Builder -->|Agg 3| Biometrics[biometrics.aggregation.js]
    Builder -->|Agg 4| Checkins[checkin.aggregation.js]
    Builder -->|Agg 5| Consistency[consistency.aggregation.js]

    Workouts -->|Calculates| W_Metrics[Completed vs Planned Sessions<br/>Total Volume kg<br/>Avg Volume per session]
    Nutrition -->|Calculates| N_Metrics[Avg calories consumed<br/>Avg Macros protein, carbs, fat]
    Biometrics -->|Calculates| B_Metrics[Starting Weight<br/>Ending Weight<br/>Weight Delta]
    Checkins -->|Calculates| C_Metrics[Weekly scale weights list<br/>Energy & mood trends]
    Consistency -->|Calculates| L_Metrics[Logging compliance days]

    W_Metrics & N_Metrics & B_Metrics & C_Metrics & L_Metrics --> ContextObj[Compiled Context JSON]
```

### 2.1 Workout Aggregator
* **Pipeline**: Sums the total workout logs completed in the date range.
* **Volume Calculation**: Calculates `sets * reps * weight` for every logged exercise set to yield `totalVolumeKg` and `averageVolumePerSession`.

### 2.2 Nutrition Aggregator
* **Pipeline**: Averages calorie and macronutrient counts from daily food logs.
* **Metrics**: Compiles `avgDailyCalories`, `avgDailyProtein`, `avgDailyCarbs`, and `avgDailyFat`.

### 2.3 Biometrics Aggregator
* **Pipeline**: Identifies the earliest and latest weight values logged during the period.
* **Calculations**: Computes the net change as `weightDelta = endingWeight - startingWeight`.

### 2.4 Logging Consistency Aggregator
* **Pipeline**: Calculates the number of days the client logged workouts or nutrition out of the total days in the period (e.g. `12 days logged out of 30`).

---

## 3. Context Validator Service

Before dispatching prompts to the LLM, the [ContextValidatorService](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/contextValidator.service.js) verifies that the generated context meets structure and data type rules. This prevents bad or corrupted data from causing downstream JSON parsing errors:
* **Planned Sessions Check**: plannedSessions must be an object with source metadata (`plan` or `missing`).
* **Macro Targets Check**: Checks that target protein, carbs, and fat are either valid numbers or null.
* **Consistency Check**: Verifies that logged days do not exceed the total days in the period.

---

## 4. Prompt Builders & Constraints

Prompt compilers are located in:
* [analysis.prompt.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/analysis.prompt.js)
* [recommendation.prompt.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/recommendation.prompt.js)
* [planAdjustment.prompt.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/analysis/planAdjustment.prompt.js)

### 4.1 Core Rule Constraints
To ensure the LLM output is reliable and structured, the prompt compilers enforce strict instructions:
1. **Zero Hallucination**: Instructs the model to evaluate *only* the provided context JSON. If information is missing, it must explicitly state so and remain neutral.
2. **Formatting Restrictions**: Restricts output to **raw JSON** only. Explicitly warns the model *not* to wrap output in markdown code blocks (e.g., ` ```json ` fences), preambles, or postambles.
3. **Task Isolation**: Instructs the model to perform only its specific task (e.g., the Analysis prompt is forbidden from writing recommendations, and the Recommendations prompt is forbidden from editing plan values).
