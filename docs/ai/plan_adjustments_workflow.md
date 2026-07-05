# Change Management: Plan Adjustments Workflow

This document details how the AI proposes updates to client training and nutrition plans, and how those changes are reviewed and approved.

---

## 1. Proposal & Approval Sequence

The diagram below details the lifecycle of a plan adjustment proposal, from initial generation to coach review and database execution:

```mermaid
sequenceDiagram
    autonumber
    actor Coach as Coach Dashboard
    participant Server as Express Server
    participant Langflow as Langflow Server
    participant DB as MongoDB
    
    Coach->>Server: POST /api/v1/analysis/:customerId/plan-adjustment
    activate Server
    Server->>DB: Query monthly context, latest AIAnalysis & active Plan
    activate DB
    DB-->>Server: Return active Plan details (Version V)
    deactivate DB
    
    Server->>Langflow: POST /api/v1/run/:flowId (Adjustment Prompt)
    activate Langflow
    Note over Langflow: AI evaluates recommendations & plan blueprints<br/>Proposes target edits to exercises or macros
    Langflow-->>Server: Return proposed changes JSON
    deactivate Langflow
    
    Server->>Server: validatePlanAdjustmentResponse()
    
    Server->>DB: Save pending PlanAdjustment proposal (planVersion=V)
    activate DB
    DB-->>Server: Proposal Document
    deactivate DB
    Server-->>Coach: Return pending proposal JSON (status: pending)
    deactivate Server
    
    Note over Coach: Coach reviews AI suggestions,<br/>adds notes, and approves/rejects
    
    Coach->>Server: POST /api/v1/plan-adjustments/:id/approve
    activate Server
    
    Server->>DB: Load proposal and active Plan (currentVersion)
    activate DB
    DB-->>Server: active Plan details (Version V_now)
    deactivate DB
    
    alt Concurrency Conflict (V_now != V)
        Server-->>Coach: Return HTTP 409 Conflict (Plan was modified elsewhere)
    else Version Matches (V_now == V)
        Note over Server: Start Session & Transaction
        Server->>DB: Clone active WorkoutPlan & apply exercise edits (save V_new)
        Server->>DB: Clone active NutritionPlan & apply macro edits (save V_new)
        Server->>DB: Update active Plan: workoutPlanId = V_new, currentVersion = V+1
        Server->>DB: Update proposal status = approved
        activate DB
        DB-->>Server: Transaction committed successfully
        deactivate DB
        Server-->>Coach: Return updated Plan JSON (currentVersion = V+1)
    end
    deactivate Server
```

---

## 2. Proposed Changes Format

The AI proposes modifications (patches) to the client's active plans. It does *not* regenerate plans from scratch:

### 2.1 Workout Changes
Target edits to training exercises:
* **`exercise`** (`String`): The name of the exercise in the plan (e.g. `Squat`).
* **`changeType`** (`String`): The field to modify (e.g. `sets`, `reps`, `Target Weight`).
* **`currentValue`** (`Mixed`): The active value (e.g. `90`).
* **`suggestedValue`** (`Mixed`): The proposed new value (e.g. `95`).
* **`reason`** (`String`): The AI's explanation for the change.

### 2.2 Nutrition Changes
Target edits to daily nutrition values:
* **`field`** (`String`): The nutrition plan field to update (e.g. `targetCalories`, `targetWater`, `targetProtein`).
* **`currentValue`** (`Number`): The active target (e.g. `2500`).
* **`suggestedValue`** (`Number`): The proposed new target (e.g. `2700`).
* **`reason`** (`String`): The AI's explanation for the change.

---

## 3. Plan Approval Workflow

When the coach approves a proposal, the server executes the changes inside a database transaction:
1. **Fetch and Verify**: Retrieves the pending proposal and active plan, and verifies that the coach is authorized to modify this client's plan.
2. **Version Lock Check**: Compares `proposal.planVersion` with `activePlan.currentVersion`. If they do not match, the approval is rejected with `HTTP 409 Conflict` to prevent overwriting changes made by another session.
3. **Clone and Patch Workout Plan**: Clones the active workout plan and updates sets, reps, or target weights for the specified exercises.
4. **Clone and Patch Nutrition Plan**: Clones the active nutrition plan and updates target calories, protein, carbs, fats, or water.
5. **Update Main Plan**: Updates the main `Plan` document to point to the new workout and nutrition plan versions, and increments the plan's version counter (`currentVersion++`).
6. **Finalize Proposal**: Sets the proposal status to `approved` and records the approval timestamp, coach ID, and coach notes.

---

## 4. Plan Revision Workflow

Coaches can also reject or revise proposals:
* **Rejection**: If a coach rejects a proposal, the server updates the proposal status to `rejected` and saves the coach's notes. No changes are applied to the active plan.
* **Revision**: Coaches can manually edit proposed values (e.g., changing a suggested squat weight from 95kg to 92.5kg) on the frontend dashboard before submitting the approval request.
