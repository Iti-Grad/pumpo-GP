import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ScoreService } from "../services/score.service.js";
import { AIService } from "../services/ai.service.js";
import { ClientService } from "../services/client.service.js";

/**
 * @description Get adherence scores
 * @route GET /api/v1/scores
 * @access Private
 */
const getScores = asyncHandler(async (req, res) => {
    let filter = {};
    if (req.user.role === "Customer") {
        filter = { userId: req.user._id };
    } else if (req.query.userId) {
        filter = { userId: req.query.userId };
    }

    const scores = await ScoreService.getScores(filter);
    return res.status(200).json(
        new ApiResponse(200, scores, "Adherence scores retrieved successfully")
    );
});

/**
 * @description Generate AI compliance feedback summary for a customer (Coach only)
 * @route POST /api/v1/scores/generate-feedback
 * @access Private (Coach)
 */
const generateAIFeedback = asyncHandler(async (req, res) => {
    const { userId, weekStartDate } = req.body;

    await ClientService.assertActiveClient(userId);

    const feedback = await AIService.generateFeedback(userId, weekStartDate);

    return res.status(200).json(
        new ApiResponse(200, { feedback }, "AI feedback generated successfully")
    );
});

export {
    getScores,
    generateAIFeedback
};
