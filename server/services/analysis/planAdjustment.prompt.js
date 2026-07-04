/**
 * @description Constructs the Langflow prompt specifically for Plan Adjustment Workflow.
 * @param {Object} context - The monthly context object.
 * @param {Object} analysis - The client analysis object.
 * @param {Array} recommendations - The list of recommendations.
 * @param {Object} workoutPlan - The current WorkoutPlan object.
 * @param {Object} nutritionPlan - The current NutritionPlan object.
 * @returns {string} The formatted prompt string.
 */
export const buildPlanAdjustmentPrompt = (context, analysis, recommendations, workoutPlan, nutritionPlan) => {
    return `You are a Senior Fitness Coach.
Based on the client's current monthly context, their latest AI analysis, their generated coaching recommendations, and their current workout/nutrition plans, propose target modifications (a PATCH) to their plans.

Rule Constraints:
- Propose modifications ONLY. Never overwrite plans or generate a complete workout or nutrition plan.
- Generate ONLY the required modifications. Never modify unchanged fields.
- If no changes are required, return empty arrays for workoutChanges and/or nutritionChanges.
- Never invent exercises or nutrition targets unrelated to the current workout.
- Never generate a new analysis.
- Never regenerate recommendations.
- Base every decision only on the supplied context, analysis, and recommendations. Do not invent client information or make assumptions.
- Produce ONLY raw, valid JSON matching the exact schema below.
- Do not wrap the JSON output in markdown formatting, code block backticks (such as \`\`\`json ... \`\`\`), or any other code fences.
- Do not include any explanations, preambles, postambles, or text other than the raw JSON.

Required JSON schema:
{
  "status": "pending",
  "summary": "Proposed adjustments summary here.",
  "workoutChanges": [
    {
      "exercise": "Bench Press",
      "changeType": "increase_weight",
      "currentValue": 80,
      "suggestedValue": 85,
      "reason": "Workout adherence improved."
    }
  ],
  "nutritionChanges": [
    {
      "field": "targetCalories",
      "currentValue": 1950,
      "suggestedValue": 2100,
      "reason": "Weight loss exceeded expectations."
    }
  ]
}

Allowed nutrition fields to adjust:
- targetCalories
- targetProtein
- targetCarbs
- targetFats
- targetWater

Client Context:
${JSON.stringify(context, null, 2)}

Existing AI Analysis:
${JSON.stringify(analysis, null, 2)}

Coaching Recommendations:
${JSON.stringify(recommendations, null, 2)}

Current Workout Plan (to adjust):
${JSON.stringify(workoutPlan, null, 2)}

Current Nutrition Plan (to adjust):
${JSON.stringify(nutritionPlan, null, 2)}
`;
};
