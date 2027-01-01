import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { RecommendationService } from "../services/analysis/recommendation.service.js";

/**
 * @description Triggers the recommendation generation pipeline for a customer
 * @route POST /api/v1/analysis/:customerId/recommendations
 * @access Private
 */
const generateRecommendations = asyncHandler(async (req, res) => {
    const { customerId } = req.params;

    // Trigger the orchestration pipeline
    const recommendationsData = await RecommendationService.generateRecommendations(customerId, req.language);

    return res.status(200).json(
        new ApiResponse(200, recommendationsData, "Recommendations generated successfully")
    );
});

export {
    generateRecommendations
};
