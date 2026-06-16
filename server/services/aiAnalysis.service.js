import { AIAnalysis } from "../models/AIAnalysis.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { NutritionPlan } from "../models/NutritionPlan.model.js";
import { CheckIn } from "../models/CheckIn.model.js";
import { ApiError } from "../utils/ApiError.js";

class AIAnalysisService {
    /**
     * @description Retrieve the AIAnalysis associated with a check-in
     */
    static async getAnalysisByCheckinId(checkInId) {
        const analysis = await AIAnalysis.findOne({ checkInId }).lean();
        if (!analysis) throw new ApiError(404, "AI Analysis not found for this check-in");
        return analysis;
    }

    /**
     * @description Analyze customer check-in and logs to generate a structured AIAnalysis document
     */
    static async generateAnalysis(checkInId) {
        const checkin = await CheckIn.findById(checkInId);
        if (!checkin) throw new ApiError(404, "Check-in not found");

        const { userId, weekStartDate } = checkin;
        const startDate = new Date(weekStartDate);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 7);

        // Fetch Logs and Plans for the check-in week
        const [workoutLogs, nutritionLogs, workoutPlan, nutritionPlan] = await Promise.all([
            WorkoutLog.find({ userId, date: { $gte: startDate, $lt: endDate } }),
            NutritionLog.find({ userId, date: { $gte: startDate, $lt: endDate } }),
            WorkoutPlan.findOne({ customerId: userId, status: "active", startDate: { $lte: endDate }, endDate: { $gte: startDate } }),
            NutritionPlan.findOne({ customerId: userId, status: "active", startDate: { $lte: endDate }, endDate: { $gte: startDate } })
        ]);

        // 1. Calculate training adherence (log count compared to plan/expected)
        let workoutAdherence = 100;
        let nutritionAdherence = 100;

        if (workoutPlan) {
            // Expected workouts based on plan or default target of 4 workouts
            const expectedCount = Math.max(3, workoutPlan.exercises.length > 0 ? 4 : 3);
            workoutAdherence = Math.min(100, Math.round((workoutLogs.length / expectedCount) * 100));
        } else {
            // Default target if no plan
            workoutAdherence = Math.min(100, Math.round((workoutLogs.length / 4) * 100));
        }

        if (nutritionPlan) {
            // Check logged days against targets (within +/- 15% range is compliant)
            let compliantDays = 0;
            nutritionLogs.forEach(log => {
                const diff = Math.abs((log.totalDailyCalories || 0) - nutritionPlan.targetCalories);
                const percentDiff = diff / nutritionPlan.targetCalories;
                if (percentDiff <= 0.15) {
                    compliantDays++;
                }
            });
            nutritionAdherence = Math.min(100, Math.round((compliantDays / 7) * 100));
        } else {
            // Default check logs count out of 7 days
            nutritionAdherence = Math.min(100, Math.round((nutritionLogs.length / 7) * 100));
        }

        const adherenceScore = Math.round((workoutAdherence + nutritionAdherence) / 2);

        // 2. Query Gemini for qualitative feedback or use template fallback
        let aiResult;
        if (process.env.GEMINI_API_KEY) {
            aiResult = await this.queryGeminiAPI({
                checkin,
                workoutPlan,
                nutritionPlan,
                workoutLogs,
                nutritionLogs,
                workoutAdherence,
                nutritionAdherence,
                adherenceScore
            });
        }

        if (!aiResult) {
            aiResult = this.generateFallbackAnalysis({
                workoutAdherence,
                nutritionAdherence,
                adherenceScore,
                energyLevel: checkin.energyLevel
            });
        }

        // 3. Save or update AIAnalysis
        const analysis = await AIAnalysis.findOneAndUpdate(
            { checkInId },
            {
                $set: {
                    userId,
                    workoutAdherence,
                    nutritionAdherence,
                    adherenceScore,
                    summary: aiResult.summary,
                    strengths: aiResult.strengths,
                    weaknesses: aiResult.weaknesses,
                    recommendations: aiResult.recommendations,
                    workoutAdjustment: aiResult.workoutAdjustment,
                    nutritionAdjustment: aiResult.nutritionAdjustment,
                    riskLevel: aiResult.riskLevel,
                    generatedAt: new Date()
                }
            },
            { upsert: true, new: true }
        );

        return analysis;
    }

    /**
     * @description Query Google Gemini API for structured fitness compliance analysis
     */
    static async queryGeminiAPI(context) {
        const {
            checkin,
            workoutAdherence,
            nutritionAdherence,
            adherenceScore
        } = context;

        const prompt = `You are an expert fitness coach and data analyst. Analyze a client's weekly progress:
- Energy level: ${checkin.energyLevel}/10
- Mood: ${checkin.mood || "Not reported"}
- Customer notes: ${checkin.notes || "None"}
- Workout adherence: ${workoutAdherence}%
- Nutrition adherence: ${nutritionAdherence}%
- Combined score: ${adherenceScore}%

Generate a JSON object with this exact structure:
{
  "summary": "Short 2-3 sentence overview of compliance",
  "strengths": ["Item 1", "Item 2"],
  "weaknesses": ["Item 1", "Item 2"],
  "recommendations": ["Action 1", "Action 2"],
  "workoutAdjustment": "Adjustment suggestion or 'Keep current training volume'",
  "nutritionAdjustment": "Dietary suggestion or 'Keep current calorie targets'",
  "riskLevel": "low" | "medium" | "high"
}
Output raw JSON only. Do not include markdown wraps or backticks.`;

        try {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
                        generationConfig: { responseMimeType: "application/json" }
                    })
                }
            );

            if (response.ok) {
                const data = await response.json();
                const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
                if (text) {
                    return JSON.parse(text);
                }
            }
        } catch (error) {
            console.error("[AIAnalysisService] Gemini API failed, falling back. Error:", error.message);
        }
        return null;
    }

    /**
     * @description Generate structured fallback template analysis
     */
    static generateFallbackAnalysis(metrics) {
        const { workoutAdherence, nutritionAdherence, adherenceScore, energyLevel } = metrics;
        const riskLevel = adherenceScore < 50 ? "high" : adherenceScore < 75 ? "medium" : "low";

        const strengths = [];
        const weaknesses = [];
        const recommendations = [];

        if (workoutAdherence >= 80) {
            strengths.push("Excellent training compliance");
        } else {
            weaknesses.push("Inconsistent training logs");
            recommendations.push("Schedule workouts in advance to avoid skipping sessions.");
        }

        if (nutritionAdherence >= 80) {
            strengths.push("Consistent dietary compliance");
        } else {
            weaknesses.push("Macronutrient targets are below average consistency");
            recommendations.push("Start meal preparing on weekends to reduce calorie complexity.");
        }

        if (energyLevel <= 4) {
            weaknesses.push("Low energy levels reported");
            recommendations.push("Verify you are getting 7-8 hours of quality sleep.");
        }

        if (strengths.length === 0) strengths.push("Basic check-in submission logged.");

        return {
            summary: `Weekly adherence score is ${adherenceScore}%. Workout consistency is at ${workoutAdherence}%, and diet compliance is at ${nutritionAdherence}%.`,
            strengths,
            weaknesses,
            recommendations: recommendations.length > 0 ? recommendations : ["Maintain consistency and keep logging daily macros."],
            workoutAdjustment: workoutAdherence < 70 ? "Keep volume steady but reduce intensity slightly." : "Keep current training volume",
            nutritionAdjustment: nutritionAdherence < 70 ? "Simplify meal templates to reduce overhead." : "Keep current calorie targets",
            riskLevel
        };
    }
}

export { AIAnalysisService };
