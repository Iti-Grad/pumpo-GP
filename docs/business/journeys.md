# User Journeys: Clients & Coaches

Detailed workflows mapping the end-to-end lifecycle journeys of Customers and Coaches on the Pumpo platform.

---

## 1. The Client Journey

The customer's lifecycle from initial signup to achieving their physical targets is detailed below:

```mermaid
flowchart TD
    Start([1. Visitor Signup]) --> Auth{Register Account}
    Auth -->|Local Email| VerifyEmail[Verify Email Address]
    Auth -->|Google OAuth| ProfileSetup[Complete Profile Setup]
    VerifyEmail --> ProfileSetup
    
    ProfileSetup --> Browse[2. Browse Public Coaches & Packages]
    Browse --> Purchase[3. Buy Subscription Tier via Stripe]
    
    Purchase --> Onboard[4. Complete Biometrics Onboarding<br/>Age, weight, height, goal, medicals]
    Onboard --> RecvPlan[5. Receive Custom Workout & Nutrition Plan]
    
    RecvPlan --> Track[6. Daily Logging Loop<br/>Log exercises, sets, reps & meals calories]
    Track --> WeeklyCheckin[7. Submit Weekly Check-In<br/>Weight, mood, notes & progress photos]
    
    WeeklyCheckin --> AIReview[8. Receive AI Adherence Analysis]
    AIReview --> CoachReview[9. Coach Reviews Logs & Adjusts Plan]
    
    CoachReview --> PlanUpdate{Plan Adjusted?}
    PlanUpdate -- Yes --> Track
    PlanUpdate -- No --> Track
```

---

## 2. The Coach Journey

The coach's lifecycle from registration to building a training roster and managing plan versions is detailed below:

```mermaid
flowchart TD
    Start([1. Coach Registration]) --> ProfileSetup[2. Complete Profile Setup<br/>Bio, experience, certifications & specializations]
    ProfileSetup --> PackageSetup[3. Create Subscription Packages<br/>Define title, description, price & duration]
    
    PackageSetup --> Marketing[4. Publish Storefront Page]
    Marketing --> ClientAcquired[5. Client Purchases Package]
    
    ClientAcquired --> DesignPlan[6. Design Fitness Program<br/>Custom Workout & Nutrition blueprints]
    DesignPlan --> Assign[7. Assign active Plan to Client]
    
    Assign --> Monitor[8. Monitor Client Dashboard<br/>Audit daily exercise logs & calorie totals]
    Monitor --> ScoreAdherence[9. Submit Weekly Adherence Score & Feedback]
    
    ScoreAdherence --> Diagnostics[10. Review Monthly AI Diagnostics & recommendations]
    Diagnostics --> Adjustments[11. Review AI Plan Adjustment proposal]
    
    Adjustments --> Decision{Approve Adjustment?}
    Decision -- Yes --> Apply[12. Approve proposal: clones plans & increments version]
    Decision -- No --> Reject[13. Reject proposal & record coach notes]
    
    Apply --> Monitor
    Reject --> Monitor
```
