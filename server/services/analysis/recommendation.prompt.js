/**
 * @description Constructs the Langflow prompt specifically for Recommendation Workflow.
 * @param {Object} context - The monthly context object.
 * @param {Object} analysis - The simplified AIAnalysis object.
 * @param {Date|string} startDate - Start date of the period.
 * @param {Date|string} endDate - End date of the period.
 * @returns {string} The formatted prompt string.
 */
export const buildRecommendationPrompt = (context, analysis, startDate, endDate) => {
    const formatDate = (date) => {
        if (!date) return "";
        const d = new Date(date);
        return d.toISOString().split("T")[0];
    };

    const todayStr = formatDate(new Date());
    const startStr = formatDate(startDate);
    const endStr = formatDate(endDate);

    return `Current Date:
${todayStr}

Analysis Period:
${startStr} -> ${endStr}

You are a senior fitness coach and data analyst.
Generate actionable coaching recommendations based on the provided monthly client context and their existing AI analysis.

Rule Constraints:
- Generate between 3 and 6 recommendations.
- Base every recommendation ONLY on the supplied Monthly Context and Existing Analysis. Do not invent missing information or assume values not present.
- Do NOT generate a new analysis.
- Do NOT calculate or recalculate scores.
- Do NOT generate strengths, weaknesses, or risk level.
- Do NOT contradict the supplied analysis.
- Recommendations must be consistent with the analysis (e.g., if workout adherence is low, recommend improving workout consistency). Do not generate unrelated recommendations unless supported by the context.
- Produce ONLY raw, valid JSON matching the exact schema below.
- Do not wrap the JSON output in markdown formatting, code block backticks (such as \`\`\`json ... \`\`\`), or any other code fences.
- Do not include any explanations, preambles, postambles, or text other than the raw JSON.

Required JSON schema:
{
  "recommendations": [
    {
      "category": "workout",
      "title": "Increase Workout Consistency",
      "reason": "Workout adherence is only 31%.",
      "action": "Complete at least four workout sessions each week.",
      "priority": "high"
    }
  ]
}

Allowed categories:
- workout
- nutrition
- recovery
- hydration
- lifestyle
- progress

Allowed priorities:
- high
- medium
- low

Client Monthly Context:
${JSON.stringify(context, null, 2)}

Existing AI Analysis:
${JSON.stringify(analysis, null, 2)}
`;
};
