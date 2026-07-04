import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { AnalyticsService } from "../services/analysis/analytics.service.js";
import { ContextBuilderService } from "../services/analysis/contextBuilder.service.js";
import { verifyCoachOrClientAccess } from "../middleware/permission.middleware.js";

/**
 * @description Retrieve workout analytics for user
 * @route GET /api/v1/analytics/workouts
 * @access Customer (own), Coach (active subscribers), Admin
 */
const getWorkoutLogsAnalytics = asyncHandler(async (req, res) => {
    const { userId, startDate, endDate } = req.query;
    const targetUserId = userId || req.user._id;

    // Authorization: verify caller is allowed to access this user's analytics
    await verifyCoachOrClientAccess(req, targetUserId);

    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date(new Date().setDate(end.getDate() - 30));

    const metrics = await AnalyticsService.getWorkoutAnalytics(targetUserId, start, end);
    return res.status(200).json(new ApiResponse(200, metrics, "Workout analytics retrieved successfully"));
});

/**
 * @description Retrieve nutrition analytics for user
 * @route GET /api/v1/analytics/nutrition
 * @access Customer (own), Coach (active subscribers), Admin
 */
const getNutritionLogsAnalytics = asyncHandler(async (req, res) => {
    const { userId, startDate, endDate } = req.query;
    const targetUserId = userId || req.user._id;

    // Authorization: verify caller is allowed to access this user's analytics
    await verifyCoachOrClientAccess(req, targetUserId);

    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date(new Date().setDate(end.getDate() - 30));

    const metrics = await AnalyticsService.getNutritionAnalytics(targetUserId, start, end);
    return res.status(200).json(new ApiResponse(200, metrics, "Nutrition analytics retrieved successfully"));
});

/**
 * @description Compiles monthly context for AI coaching analysis
 * @route GET /api/v1/analytics/context/:userId
 * @access Customer (own), Coach (active subscribers), Admin
 */
const getMonthlyContext = asyncHandler(async (req, res) => {
    const targetUserId = req.params.userId || req.user._id;
    const { startDate, endDate } = req.query;

    // Authorization: verify caller is allowed to access this user's context
    await verifyCoachOrClientAccess(req, targetUserId);

    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date(new Date().setDate(end.getDate() - 30));

    const context = await ContextBuilderService.generateMonthlyAnalysisContext(targetUserId, start, end);
    return res.status(200).json(new ApiResponse(200, context, "Monthly analysis context compiled successfully"));
});

export {
    getWorkoutLogsAnalytics,
    getNutritionLogsAnalytics,
    getMonthlyContext
};
