import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";

class AIService {
    /**
     * @description Generate weekly adherence feedback using Google Gemini API based on customer logs
     * @param {string} userId - Target customer ID
     * @param {string|Date} weekStartDate - Start date of the weekly review period
     * @returns {Promise<string>} Encouraging feedback string
     */
    static async generateFeedback(userId, weekStartDate) {
        const startDate = new Date(weekStartDate);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 7);

        // Fetch logs for the target week
        const [workouts, nutritions] = await Promise.all([
            WorkoutLog.find({
                userId,
                date: { $gte: startDate, $lt: endDate }
            }),
            NutritionLog.find({
                userId,
                date: { $gte: startDate, $lt: endDate }
            })
        ]);

        // If no Gemini API key is configured, fall back to a structured template
        if (!process.env.GEMINI_API_KEY) {
            console.log("[AIService] GEMINI_API_KEY is not set. Using template fallback.");
            return this.generateFallbackFeedback(workouts, nutritions);
        }

        // 1. Build Workout Summary for the prompt
        let workoutSummary = "";
        if (workouts.length === 0) {
            workoutSummary = "- No workouts logged this week.\n";
        } else {
            workouts.forEach((w) => {
                const dateStr = new Date(w.date).toLocaleDateString('en-GB');
                workoutSummary += `- Workout on ${dateStr} (Status: ${w.status}): ${w.overallNotes || "No notes"}\n`;
                w.exercises.forEach(e => {
                    workoutSummary += `  * ${e.exerciseName}: ${e.sets} sets x ${e.reps} reps @ ${e.weight || 0} kg (${e.notes || "no exercise notes"})\n`;
                });
            });
        }

        // 2. Build Nutrition Summary for the prompt
        let nutritionSummary = "";
        if (nutritions.length === 0) {
            nutritionSummary = "- No nutrition logs logged this week.\n";
        } else {
            nutritions.forEach((n) => {
                const dateStr = new Date(n.date).toLocaleDateString('en-GB');
                nutritionSummary += `- Nutrition on ${dateStr}: ${n.totalDailyCalories || 0} kcal total\n`;
                n.meals.forEach(m => {
                    nutritionSummary += `  * ${m.mealName}: ${m.calories} kcal (P: ${m.protein || 0}g, C: ${m.carbs || 0}g, F: ${m.fat || 0}g)\n`;
                });
            });
        }

        // 3. Build Prompt
        const prompt = `You are an expert personal trainer and fitness coach. Provide a professional, encouraging, and highly specific weekly check-in feedback for a client based on their training and nutrition logs for the week.

Here is the client's training logs for the week:
${workoutSummary}

Here is the client's nutrition logs for the week:
${nutritionSummary}

Write a concise weekly check-in message (3-5 sentences) summarizing their consistency, highlighting any progress or key exercises, suggesting minor dietary/training adjustments if needed, and motivating them for the next week. Do not use placeholders. Write the response in plain text.`;

        try {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{ text: prompt }]
                        }]
                    })
                }
            );

            if (!response.ok) {
                throw new Error(`HTTP Error ${response.status}`);
            }

            const resData = await response.json();
            const aiFeedback = resData?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!aiFeedback) {
                throw new Error("Empty response parts from Gemini");
            }

            return aiFeedback.trim();
        } catch (error) {
            console.error("[AIService] Gemini API call failed, using fallback. Error:", error.message);
            return this.generateFallbackFeedback(workouts, nutritions);
        }
    }

    /**
     * @description Fallback template generation when API is unavailable
     */
    static generateFallbackFeedback(workouts, nutritions) {
        const workoutCount = workouts.length;
        const nutritionCount = nutritions.length;

        if (workoutCount === 0 && nutritionCount === 0) {
            return "We missed you this week! Let's get back on track next week by logging your workouts and nutrition logs so we can monitor your progression.";
        }

        let feedback = `Great consistency this week! You logged ${workoutCount} workout sessions and kept track of your nutrition for ${nutritionCount} days. `;
        
        if (workoutCount > 3) {
            feedback += "Your training frequency was excellent. ";
        } else {
            feedback += "Let's aim for at least 3-4 logged workouts next week. ";
        }

        if (nutritionCount > 4) {
            feedback += "Your meal tracking is detailed and helps maintain accountability. Keep up the high standard!";
        } else {
            feedback += "Ensure you log your daily meals consistently to hit your macronutrient targets.";
        }

        return feedback;
    }
}

export { AIService };
