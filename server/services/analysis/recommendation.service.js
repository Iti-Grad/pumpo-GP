import { ContextBuilderService } from "./contextBuilder.service.js";
import { buildRecommendationPrompt } from "./recommendation.prompt.js";
import { answerLanguage, askForData, assertAiAllowed } from "./ai.js";
import { checkRecommendations } from "./recommendation.validator.js";
import { AIAnalysis } from "../../models/AIAnalysis.model.js";
import { AnalysisService } from "./analysis.service.js";
import { ApiError } from "../../utils/ApiError.js";

class RecommendationService {
    /**
     * @description Orchestrates the Recommendation Workflow for a specific customer.
     * @param {string} customerId - The target customer ID.
     * @returns {Promise<Object>} Object containing the analysis ID and the generated recommendations.
     */
    static async generateRecommendations(customerId, language) {
        await assertAiAllowed(customerId);

        // 1. Generate Context for the last 30 days
        const end = new Date();
        const start = new Date(new Date().setDate(end.getDate() - 30));

        const context = await ContextBuilderService.generateMonthlyAnalysisContext(
            customerId,
            start,
            end
        );

        // 2. Load the latest AIAnalysis document for the customer
        const analysis = await AIAnalysis.findOne({ userId: customerId }).sort({ generatedAt: -1 });

        // 3. Ensure an analysis already exists. If not, throw ApiError.
        if (!analysis) {
            throw new ApiError(400, "Client analysis must be generated before requesting recommendations.");
        }

        // 4. Construct a simplified analysis object
        const simplifiedAnalysis = {
            summary: analysis.summary,
            adherenceScore: analysis.adherenceScore,
            riskLevel: analysis.riskLevel,
            strengths: analysis.strengths,
            weaknesses: analysis.weaknesses
        };

        // 5. Build the recommendation prompt
        const prompt = buildRecommendationPrompt(context, simplifiedAnalysis, start, end);

        // 6. Ask the AI and check its answer
        const recommendations = await askForData(customerId, prompt + answerLanguage(language), checkRecommendations);

        // 7. Update recommendations using the dedicated service method
        await AnalysisService.updateRecommendations(analysis._id, recommendations);

        // 8. Return the lightweight response format
        return {
            analysisId: analysis._id,
            recommendations
        };
    }
}

export { RecommendationService };
