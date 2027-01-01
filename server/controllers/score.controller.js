import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ScoreService } from "../services/score.service.js";
import { AIService } from "../services/ai.service.js";
import { ApiError } from "../utils/ApiError.js";
import { verifyCoachOrClientAccess } from "../middleware/permission.middleware.js";

/**
 * @description Create or Update adherence score (Coach only)
 * @route POST /api/v1/scores
 * @access Private (Coach/Admin)
 */
const createScore = asyncHandler(async (req, res) => {
    const { userId, checkInId, weekStartDate, workoutAdherence, nutritionAdherence, feedback } = req.body;
    await verifyCoachOrClientAccess(req, userId);

    const adherenceScore = Math.round((workoutAdherence + nutritionAdherence) / 2);

    const score = await ScoreService.createScore({
        userId,
        coachId: req.user._id,
        checkInId,
        weekStartDate,
        workoutAdherence,
        nutritionAdherence,
        adherenceScore,
        feedback
    });

    return res.status(201).json(
        new ApiResponse(201, score, "Adherence score recorded successfully")
    );
});

/**
 * @description Get adherence scores
 * @route GET /api/v1/scores
 * @access Private
 */
const getScores = asyncHandler(async (req, res) => {
    let filter = {};
    if (req.user.role === "Customer") {
        filter = { userId: req.user._id };
    } else if (req.user.role === "Coach") {
        filter = { coachId: req.user._id };
        if (req.query.userId) filter.userId = req.query.userId;
    }

    const scores = await ScoreService.getScores(filter);
    return res.status(200).json(
        new ApiResponse(200, scores, "Adherence scores retrieved successfully")
    );
});

/**
 * @description Update an adherence score (Coach only)
 * @route PATCH /api/v1/scores/:id
 * @access Private (Coach/Admin)
 */
const updateScore = asyncHandler(async (req, res) => {
    const score = await ScoreService.getScoreById(req.params.id);

    if (score.coachId.toString() !== req.user._id.toString() && req.user.role !== "Admin") {
        throw new ApiError(403, "Only the assigned coach can update this score");
    }

    const { workoutAdherence, nutritionAdherence } = req.body;
    let finalUpdate = { ...req.body };
    if (workoutAdherence !== undefined || nutritionAdherence !== undefined) {
        const wAd = workoutAdherence !== undefined ? workoutAdherence : score.workoutAdherence;
        const nAd = nutritionAdherence !== undefined ? nutritionAdherence : score.nutritionAdherence;
        finalUpdate.adherenceScore = Math.round((wAd + nAd) / 2);
    }

    const updatedScore = await ScoreService.updateScore(req.params.id, finalUpdate);
    return res.status(200).json(
        new ApiResponse(200, updatedScore, "Adherence score updated successfully")
    );
});

/**
 * @description Generate AI compliance feedback summary for a customer (Coach only)
 * @route POST /api/v1/scores/generate-feedback
 * @access Private (Coach/Admin)
 */
const generateAIFeedback = asyncHandler(async (req, res) => {
    const { userId, weekStartDate } = req.body;

    await verifyCoachOrClientAccess(req, userId);

    const feedback = await AIService.generateFeedback(userId, weekStartDate);

    return res.status(200).json(
        new ApiResponse(200, { feedback }, "AI feedback generated successfully")
    );
});

export {
    createScore,
    getScores,
    updateScore,
    generateAIFeedback
};
