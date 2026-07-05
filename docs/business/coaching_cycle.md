# Coaching Cycle: Planning, Logging & AI Reviews

This document details the day-to-day operations and coaching workflows of workout/nutrition program design, client tracking logs, and monthly AI checkups.

---

## 1. Daily Trackers & Weekly Check-In Cycle

The client's progress tracking loop runs daily and weekly:

```mermaid
flowchart TD
    Start([1. Active Plan starts]) --> DailyLoop[2. Daily Tracker Logging]
    
    DailyLoop --> LogWorkout[Log completed exercises, sets, reps & weights]
    DailyLoop --> LogNutrition[Log meals, ingredients & total daily calories]
    
    LogWorkout & LogNutrition --> DaysCheck{End of day?}
    DaysCheck -- Yes --> DailyLoop
    
    DailyLoop --> WeekCheck{End of week?}
    WeekCheck -- Yes --> SubmitCheckin[3. Submit Weekly Check-In]
    
    SubmitCheckin --> InputCheckin[Input scale weight, energy score, mood & notes]
    InputCheckin --> UploadPhotos[Upload progress photos to Supabase Storage]
    
    UploadPhotos --> PostCheckin[4. Submit Check-In details]
    PostCheckin --> AIReview[5. System generates AI feedback & updates dashboard]
    
    AIReview --> CoachReview[6. Coach evaluates check-in & submits weekly score]
    CoachReview --> NextWeek([Next week starts])
    NextWeek --> DailyLoop
```

---

## 2. Program Planning Workflow

Coaches design custom routines and nutrition programs using the following planning workflow:

```mermaid
flowchart TD
    Start([Create Client Program]) --> RoutineSetup[1. Design Workout Blueprint]
    RoutineSetup --> ExerciseInput[Specify exercises, target days, target sets, reps & weights]
    
    Start --> NutritionSetup[2. Design Nutrition Blueprint]
    NutritionSetup --> MacroInput[Calculate target calories, protein, carbs, fats & water]
    MacroInput --> MealInput[Draft suggested daily meal templates]
    
    ExerciseInput & MealInput --> CreateMasterPlan[3. Link blueprints in Master Plan]
    CreateMasterPlan --> SetPlanDates[Configure start, end dates & title]
    SetPlanDates --> ActivatePlan[4. Activate Plan for Client]
```

---

## 3. Client Monthly Analysis & Plan Revisions

The client monthly analysis and plan revision loop:

```mermaid
flowchart TD
    Start([Monthly Analysis triggered]) --> QueryData[1. Aggregate 30-day client logs & biometrics]
    QueryData --> ContextBuild[2. Compile plain-text monthly context]
    
    ContextBuild --> LangflowAnalysis[3. Send context to Langflow diagnostics flow]
    LangflowAnalysis --> SaveAnalysis[4. Save AIAnalysis: strengths, weaknesses & riskLevel]
    
    SaveAnalysis --> LangflowRecs[5. Send context to Langflow recommendations flow]
    LangflowRecs --> SaveRecs[6. Save recommendations list]
    
    SaveRecs --> ProposalGen[7. Generate AI Plan Adjustment proposal]
    ProposalGen --> CoachRoster[8. Proposal displays on Coach Dashboard]
    
    CoachRoster --> CoachDecision{Coach Action}
    CoachDecision -->|Approve| ExecuteApprove[9. Approve changes]
    CoachDecision -->|Reject| ExecuteReject[10. Reject changes & record feedback notes]
    
    ExecuteReject --> Finish([Workflow Complete])
    
    ExecuteApprove --> CheckPlanVersion{Is plan currentVersion unchanged?}
    CheckPlanVersion -->|No - Conflict| CancelApprove[Throw 409 Outdated Proposal error]
    CheckPlanVersion -->|Yes - Current| ApplyApprove[11. Clone active plans, apply modifications & increment version]
    ApplyApprove --> Finish
```
