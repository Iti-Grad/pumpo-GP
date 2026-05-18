import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { AIService } from "../services/ai.service.js";

const askCoachAssistant = asyncHandler(async (req, res) => {
    const { query, coachId, history } = req.body;

    if (!query) {
        throw new ApiError(400, "Query is required");
    }

    // If client is logged in, we use their coachId
    const effectiveCoachId = coachId || req.user?.coachId;

    if (!effectiveCoachId) {
        throw new ApiError(400, "Coach ID is required to provide context");
    }

    const answer = await AIService.askCoachAssistant(effectiveCoachId, query, history || []);

    return res.status(200).json(
        new ApiResponse(200, { answer }, "AI Assistant response retrieved")
    );
});

export { askCoachAssistant };
