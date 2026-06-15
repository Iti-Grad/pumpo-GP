import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { NutritionService } from "../services/nutrition.service.js";
import { NotificationService } from "../services/notification.service.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";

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
            const customerProfile = await Profile.findOne({ userId: targetUserId, coachId: req.user._id });
            if (!customerProfile) throw new ApiError(403, "Cannot log for a customer not assigned to you");
        }
        finalUserId = targetUserId;
    }

    const ownerProfile = await Profile.findOne({ userId: finalUserId });
    const coachId = ownerProfile?.coachId || null;

    const log = await NutritionService.createNutritionLog({
        ...req.body,
        userId: finalUserId,
        coachId
    });

    // Notify based on who created the log
    if (req.user.role === "Customer") {
        if (coachId) {
            const displayName = ownerProfile?.fullName || req.user.username || "Client";
            await NotificationService.sendNotification(
                coachId,
                finalUserId,
                'NUTRITION_LOG_SUBMITTED',
                'Nutrition Log Submitted',
                `${displayName} submitted today's nutrition log.`,
                { nutritionLogId: log._id }
            );
        }
    } else {
        const coachProfile = await Profile.findOne({ userId: req.user._id });
        const coachName = coachProfile?.fullName || req.user.username || "Mohamed";
        await NotificationService.sendNotification(
            finalUserId,
            req.user._id,
            'NUTRITION_PLAN_ASSIGNED',
            'Nutrition Plan Assigned',
            `Coach ${coachName} assigned a new nutrition plan.`,
            { nutritionPlanId: log._id, coachId: req.user._id, customerId: finalUserId }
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

    // Notify Customer if Coach/Admin updates the nutrition plan
    if (req.user.role !== "Customer") {
        await NotificationService.sendNotification(
            updatedLog.userId,
            req.user._id,
            'PLAN_UPDATED',
            'Plan Updated',
            'Your plan has been updated.',
            { planId: req.params.id, planType: 'nutrition' }
        );
    } else if (req.user.role === "Customer" && updatedLog.coachId) {
        // Notify Coach if Customer updates their logged nutrition details
        const customerProfile = await Profile.findOne({ userId: req.user._id });
        const displayName = customerProfile?.fullName || req.user.username || "Client";
        await NotificationService.sendNotification(
            updatedLog.coachId,
            req.user._id,
            'LOG_UPDATED_BY_CLIENT',
            'Nutrition Log Updated',
            `${displayName} updated their nutrition log.`,
            { nutritionLogId: req.params.id }
        ).catch(err => console.error("Client nutrition log update notification failed:", err.message));
    }

    return res.status(200).json(
        new ApiResponse(200, updatedLog, "Nutrition log updated successfully")
    );
});

/**
 * @description Delete log (Permission handled by checkOwnership middleware)
 */
const deleteNutritionLog = asyncHandler(async (req, res) => {
    const deletedLog = await NutritionService.deleteNutritionLog(req.params.id);

    // Notify Customer if Coach/Admin deleted a plan
    if (req.user.role !== "Customer") {
        await NotificationService.sendNotification(
            deletedLog.userId,
            req.user._id,
            'PLAN_DELETED',
            'Plan Deleted',
            'Your assigned plan has been deleted by your coach.',
            { planId: req.params.id, planType: 'nutrition' }
        );
    }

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
