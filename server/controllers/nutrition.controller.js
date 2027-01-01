import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { between } from "../utils/days.js";
import { NutritionService } from "../services/nutrition.service.js";
import { NotificationService } from "../services/notification.service.js";
import { ClientService } from "../services/client.service.js";
import { Profile } from "../models/Profile.model.js";

/**
 * @description Create a new nutrition log
 * @route POST /api/v1/nutrition/logs
 * @access Private (Shared)
 */
const createNutritionLog = asyncHandler(async (req, res) => {
    const { userId: targetUserId } = req.body;

    let finalUserId = req.user._id;
    if (req.user.role !== "Customer") {
        if (!targetUserId) throw new ApiError(400, "Choose the client this log is for");
        await ClientService.assertActiveClient(targetUserId);
        finalUserId = targetUserId;
    }

    const ownerProfile = await Profile.findOne({ userId: finalUserId });

    const log = await NutritionService.createNutritionLog({
        ...req.body,
        userId: finalUserId
    });

    if (req.user.role === "Customer") {
        const coachId = await ClientService.getCoachId();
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
    const { userId, page, limit, from, to } = req.query;
    let filter = {};

    if (req.user.role === "Customer") {
        filter = { userId: req.user._id };
    } else if (userId) {
        filter = { userId: userId };
    }

    const logs = await NutritionService.getNutritionLogs({ ...filter, ...between("date", { from, to }) }, { page, limit });
    return res.status(200).json(
        new ApiResponse(200, logs, "Nutrition logs retrieved successfully")
    );
});

const getNutritionLogById = asyncHandler(async (req, res) => {
    const log = await NutritionService.getNutritionLogById(req.params.id);
    return res.status(200).json(
        new ApiResponse(200, log, "Nutrition log retrieved successfully")
    );
});

const updateNutritionLog = asyncHandler(async (req, res) => {
    const updatedLog = await NutritionService.updateNutritionLog(req.params.id, req.body);

    const coachId = req.user.role === "Customer" ? await ClientService.getCoachId() : null;
    if (coachId) {
        const customerProfile = await Profile.findOne({ userId: req.user._id });
        const displayName = customerProfile?.fullName || req.user.username || "Client";
        await NotificationService.sendNotification(
            coachId,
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
