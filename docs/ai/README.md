# Pumpo AI Architecture Reference

This directory documents the artificial intelligence pipelines, prompt compilation engines, database aggregators, and plan adjustment workflows that power **Pumpo**.

---

## 1. The Coaching loop Concept

Pumpo implements a closed-loop AI coaching system. The system aggregates client logs, evaluates compliance, diagnoses problem areas, recommends actions, drafts changes to training/diet programs, and executes updates upon coach approval.

```mermaid
graph LR
    Log[Client logs workouts/meals] --> Aggregate[Context Builder aggregates 30-day stats]
    Aggregate --> Analysis[Langflow analyzes compliance & risk]
    Analysis --> Recommend[AI generates prioritized recommendations]
    Recommend --> Propose[AI drafts specific plan adjustments]
    Propose --> Review[Coach reviews, edits, and approves]
    Review --> Execute[System clones and updates active program]
    Execute --> Log
```

---

## 2. AI Providers & APIs

The platform leverages two separate AI layers depending on the nature of the task:

### 2.1 Google Gemini 2.5 Flash (Weekly Check-in Feedback)
* **Usage**: Generates a natural-language check-in message at the end of each training week.
* **Mechanism**: Direct HTTPS REST payload dispatch to Gemini's API.
* **Input**: Plaintext summary list of all workout logged notes and daily calories consumed.
* **Output**: A 3-5 sentence plain-text review (e.g. *"Great consistency this week! Your bench press is improving, but let's make sure to hit your target calories on Wednesday."*).
* **Fallback**: Returns a statically compiled template based on basic log counts if the API key is not configured.

### 2.2 Langflow Server (Diagnostic & Structural Adjustments)
* **Usage**: Performs complex analysis, lists recommendations, and generates plan modification drafts.
* **Mechanism**: Dispatches compiled prompts to a Langflow runtime endpoint (`/api/v1/run/:flowId`).
* **Input**: Structured plaintext prompt containing context JSON strings.
* **Output**: Pure JSON strings cleaned of markdown formatting and parsed into JavaScript objects.

---

## 3. Table of Contents

1. [AI Infrastructure: Context & Prompt Compilers](./context_aggregators.md)
2. [Diagnostic Engine: Analysis, Scoring & Risk Levels](./diagnostics_scoring.md)
3. [Change Management: Generation, Approval & Cloning Workflows](./plan_adjustments_workflow.md)
