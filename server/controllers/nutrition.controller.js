import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { NutritionService } from "../services/nutrition.service.js";
import { NotificationService } from "../services/notification.service.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/User.model.js";

/**
 * @description Create a new nutrition log
 * @route POST /api/v1/nutrition/logs
 * @access Private (Shared)
 */
const createNutritionLog = asyncHandler(async (req, res) => {
    const { userId: targetUserId } = req.body;
    
    // Ownership check for creation
    let finalUserId = req.user._id;
    if (req.user.role !== "Customer" && targetUserId) {
        if (req.user.role === "Coach") {
            const customer = await User.findOne({ _id: targetUserId, coachId: req.user._id });
            if (!customer) throw new ApiError(403, "Cannot log for a customer not assigned to you");
        }
        finalUserId = targetUserId;
    }

    const owner = await User.findById(finalUserId);
    const coachId = owner?.coachId || null;

    const log = await NutritionService.createNutritionLog({
        ...req.body,
        userId: finalUserId,
        coachId
    });

    // Notify Coach
    if (coachId) {
        await NotificationService.notifyCoach(
            coachId,
            finalUserId,
            'NUTRITION_LOG_SUBMITTED',
            `${owner.fullName || owner.username} has logged their nutrition for ${log.date || 'today'}.`
        );
    }

    return res.status(201).json(
        new ApiResponse(201, log, "Nutrition log created successfully")
    );
});

/**
 * @description Get nutrition logs with RBAC filtering
 * @route GET /api/v1/nutrition/logs
 */
const getNutritionLogs = asyncHandler(async (req, res) => {
    const { userId, page, limit } = req.query;
    let filter = {};

    if (req.user.role === "Customer") {
        filter = { userId: req.user._id };
    } else if (req.user.role === "Coach") {
        filter = { coachId: req.user._id };
        if (userId) filter.userId = userId;
    } else if (req.user.role === "Admin" && userId) {
        filter = { userId };
    }

    const logs = await NutritionService.getNutritionLogs(filter, { page, limit });
    return res.status(200).json(
        new ApiResponse(200, logs, "Nutrition logs retrieved successfully")
    );
});

/**
 * @description Get log by ID (Permission handled by checkOwnership middleware)
 */
const getNutritionLogById = asyncHandler(async (req, res) => {
    const log = await NutritionService.getNutritionLogById(req.params.id);
    return res.status(200).json(
        new ApiResponse(200, log, "Nutrition log retrieved successfully")
    );
});

/**
 * @description Update log (Permission handled by checkOwnership middleware)
 */
const updateNutritionLog = asyncHandler(async (req, res) => {
    const updatedLog = await NutritionService.updateNutritionLog(req.params.id, req.body);
    return res.status(200).json(
        new ApiResponse(200, updatedLog, "Nutrition log updated successfully")
    );
});

/**
 * @description Delete log (Permission handled by checkOwnership middleware)
 */
const deleteNutritionLog = asyncHandler(async (req, res) => {
    await NutritionService.deleteNutritionLog(req.params.id);
    return res.status(200).json(
        new ApiResponse(200, {}, "Nutrition log deleted successfully")
    );
});

export {
    createNutritionLog,
    getNutritionLogs,
    getNutritionLogById,
    updateNutritionLog,
    deleteNutritionLog
};
