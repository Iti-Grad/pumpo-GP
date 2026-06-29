import mongoose from "mongoose";
import { ContextBuilderService } from "./contextBuilder.service.js";
import { buildAnalysisPrompt } from "./analysis.prompt.js";
import { LangflowService } from "./langflow.service.js";
import { validateAnalysisResponse } from "./analysis.validator.js";
import { CheckIn } from "../../models/CheckIn.model.js";
import { AIAnalysis } from "../../models/AIAnalysis.model.js";
import { ApiError } from "../../utils/ApiError.js";

class AnalysisService {
    /**
     * @description Orchestrates the Client Analysis Workflow for a specific check-in
     * @param {string} checkInId - The target check-in ID
     * @returns {Promise<Object>} The saved AIAnalysis document
     */
    static async generateCheckinAnalysis(checkInId) {
        // 1. Fetch check-in details
        const checkin = await CheckIn.findById(checkInId).lean();
        if (!checkin) {
            throw new ApiError(404, "Check-in not found");
        }

        const { userId, weekStartDate } = checkin;
        const startDate = new Date(weekStartDate);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 7);

        // 2. Build Context
        const context = await ContextBuilderService.generateMonthlyAnalysisContext(
            userId,
            startDate,
            endDate
        );

        // 3. Build Workflow Prompts
        const analysisPrompt = buildAnalysisPrompt(context);

        // 4. Dispatch to Langflow
        const rawAnalysisResponse = await LangflowService.sendToLangflow(analysisPrompt);

        // 5. Validate AI Responses
        const validatedAnalysis = validateAnalysisResponse(rawAnalysisResponse);

        // 6. Calculate static metrics (Adherence is still derived statically based on context metrics)
        const workoutAdherence = context.workoutMetrics?.plannedSessions && context.workoutMetrics.plannedSessions > 0 
            ? Math.min(100, Math.round((context.workoutMetrics.completedSessions / context.workoutMetrics.plannedSessions) * 100))
            : 100;
        
        const nutritionAdherence = context.nutritionMetrics?.targetCalories && context.nutritionMetrics.targetCalories > 0
            ? Math.min(100, Math.round((context.nutritionMetrics.avgDailyCalories / context.nutritionMetrics.targetCalories) * 100))
            : 100;
        
        const adherenceScore = Math.round((workoutAdherence + nutritionAdherence) / 2);

        // 7. Save and Return
        const analysis = await AIAnalysis.findOneAndUpdate(
            { checkInId },
            {
                $set: {
                    userId,
                    workoutAdherence,
                    nutritionAdherence,
                    adherenceScore,
                    summary: validatedAnalysis.summary,
                    strengths: validatedAnalysis.strengths,
                    weaknesses: validatedAnalysis.weaknesses,
                    riskLevel: validatedAnalysis.riskLevel,
                    recommendations: [],
                    workoutAdjustment: "Keep current training volume",
                    nutritionAdjustment: "Keep current calorie targets",
                    generatedAt: new Date()
                }
            },
            { upsert: true, new: true }
        );

        return analysis;
    }

    /**
     * @description Orchestrates the Monthly Client Analysis Workflow for a specific customer
     * @param {string} customerId - The target customer ID
     * @param {Date} [startDate] - Optional start date
     * @param {Date} [endDate] - Optional end date
     * @returns {Promise<Object>} The saved AIAnalysis document
     */
    static async generateMonthlyAnalysis(customerId, startDate, endDate) {
        const end = endDate ? new Date(endDate) : new Date();
        const start = startDate ? new Date(startDate) : new Date(new Date().setDate(end.getDate() - 30));

        // 1. Generate Context
        const context = await ContextBuilderService.generateMonthlyAnalysisContext(
            customerId,
            start,
            end
        );

        // 2. Build Workflow Prompt
        const prompt = buildAnalysisPrompt(context);

        // 3. Dispatch to Langflow
        const rawAnalysisResponse = await LangflowService.sendToLangflow(prompt);

        // 4. Validate AI Response
        const validatedAnalysis = validateAnalysisResponse(rawAnalysisResponse);

        // 5. Calculate static adherence metrics from context
        const workoutAdherence = context.workoutMetrics?.plannedSessions && context.workoutMetrics.plannedSessions > 0
            ? Math.min(100, Math.round((context.workoutMetrics.completedSessions / context.workoutMetrics.plannedSessions) * 100))
            : 100;

        const nutritionAdherence = context.nutritionMetrics?.targetCalories && context.nutritionMetrics.targetCalories > 0
            ? Math.min(100, Math.round((context.nutritionMetrics.avgDailyCalories / context.nutritionMetrics.targetCalories) * 100))
            : 100;

        // 6. Map AI output into the AIAnalysis model and store to database
        // Find latest check-in for the customer, or generate a dummy ObjectId to satisfy schema constraints
        const latestCheckIn = await CheckIn.findOne({ userId: customerId }).sort({ createdAt: -1 });
        const checkInId = latestCheckIn ? latestCheckIn._id : new mongoose.Types.ObjectId();

        const analysis = await AIAnalysis.findOneAndUpdate(
            { checkInId },
            {
                $set: {
                    userId: customerId,
                    workoutAdherence,
                    nutritionAdherence,
                    adherenceScore: validatedAnalysis.overallScore,
                    summary: validatedAnalysis.summary,
                    strengths: validatedAnalysis.strengths,
                    weaknesses: validatedAnalysis.weaknesses,
                    riskLevel: validatedAnalysis.riskLevel,
                    recommendations: [],
                    workoutAdjustment: "Keep current training volume",
                    nutritionAdjustment: "Keep current calorie targets",
                    generatedAt: new Date()
                }
            },
            { upsert: true, new: true }
        );

        return analysis;
    }

    /**
     * @description Fetch AI analysis for a specific check-in ID
     * @param {string} checkInId 
     * @returns {Promise<Object>}
     */
    static async getAnalysisByCheckinId(checkInId) {
        const analysis = await AIAnalysis.findOne({ checkInId }).lean();
        if (!analysis) throw new ApiError(404, "AI Analysis not found for this check-in");
        return analysis;
    }

    /**
     * @description Updates recommendations for a specific AI Analysis ID
     * @param {string} analysisId 
     * @param {Array} recommendations 
     * @returns {Promise<Object>} The updated AIAnalysis document
     */
    static async updateRecommendations(analysisId, recommendations) {
        const updatedAnalysis = await AIAnalysis.findByIdAndUpdate(
            analysisId,
            { $set: { recommendations } },
            { new: true }
        );
        if (!updatedAnalysis) {
            throw new ApiError(404, "AI Analysis document not found");
        }
        return updatedAnalysis;
    }
}

export { AnalysisService };
