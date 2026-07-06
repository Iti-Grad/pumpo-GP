import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { NutritionService } from "../services/nutrition.service.js";
import { NutritionPlanService } from "../services/nutritionPlan.service.js";
import { NotificationService } from "../services/notification.service.js";
import { Profile } from "../models/Profile.model.js";
import { Subscription } from "../models/Subscription.model.js";

/**
 * @description Create a new nutrition log
 * @route POST /api/v1/nutrition/logs
 * @access Private (Shared)
 */
const createNutritionLog = asyncHandler(async (req, res) => {
    const { userId: targetUserId } = req.body;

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

    const logs = await NutritionService.getNutritionLogs(filter, { page, limit, flatten: req.user.role === "Customer" });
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

    if (req.user.role === "Customer" && updatedLog.coachId) {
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

const deleteNutritionLog = asyncHandler(async (req, res) => {
    await NutritionService.deleteNutritionLog(req.params.id);
    return res.status(200).json(
        new ApiResponse(200, {}, "Nutrition log deleted successfully")
    );
});

// ─── Nutrition Plans Handlers ───

/**
 * @description Create a nutrition plan (Coach/Admin only)
 * @route POST /api/v1/nutrition/plans
 */
const createNutritionPlan = asyncHandler(async (req, res) => {
    const { customerId, title, description, targetCalories, targetProtein, targetCarbs, targetFats, targetWater, meals, startDate, endDate, status } = req.body;

    if (req.user.role === "Coach") {
        const customerProfile = await Profile.findOne({ userId: customerId, coachId: req.user._id });
        if (!customerProfile) throw new ApiError(403, "Cannot assign plan to a customer not linked to you");

        const activeSub = await Subscription.findOne({
            customerId,
            coachId: req.user._id,
            status: "active",
            endDate: { $gte: new Date() }
        });
        if (!activeSub) throw new ApiError(403, "You do not have an active coaching subscription with this customer");
    }

    const plan = await NutritionPlanService.createPlan({
        coachId: req.user._id,
        customerId,
        title,
        description,
        targetCalories,
        targetProtein,
        targetCarbs,
        targetFats,
        targetWater,
        meals,
        startDate,
        endDate,
        status
    });

    const coachProfile = await Profile.findOne({ userId: req.user._id });
    const coachName = coachProfile?.fullName || req.user.username || "Coach";

    await NotificationService.sendNotification(
        customerId,
        req.user._id,
        'NUTRITION_PLAN_ASSIGNED',
        'Nutrition Plan Assigned',
        `Coach ${coachName} assigned a new nutrition plan.`,
        { nutritionPlanId: plan._id, coachId: req.user._id, customerId }
    );

    return res.status(201).json(new ApiResponse(201, plan, "Nutrition plan created successfully"));
});

/**
 * @description Get all nutrition plans with RBAC filtering
 * @route GET /api/v1/nutrition/plans
 */
const getNutritionPlans = asyncHandler(async (req, res) => {
    const { userId, page, limit } = req.query;
    let filter = {};

    if (req.user.role === "Customer") {
        filter = { customerId: req.user._id };
    } else if (req.user.role === "Coach") {
        filter = { coachId: req.user._id };
        if (userId) filter.customerId = userId;
    } else if (req.user.role === "Admin" && userId) {
        filter = { customerId: userId };
    }

    const plans = await NutritionPlanService.getPlans(filter, { page, limit });
    return res.status(200).json(new ApiResponse(200, plans, "Nutrition plans retrieved successfully"));
});

const getNutritionPlanById = asyncHandler(async (req, res) => {
    const plan = await NutritionPlanService.getPlanById(req.params.id);
    return res.status(200).json(new ApiResponse(200, plan, "Success"));
});

const updateNutritionPlan = asyncHandler(async (req, res) => {
    const plan = await NutritionPlanService.updatePlan(req.params.id, req.body);

    await NotificationService.sendNotification(
        plan.customerId,
        req.user._id,
        'PLAN_UPDATED',
        'Nutrition Plan Updated',
        'Your assigned nutrition plan has been updated.',
        { planId: plan._id, planType: 'nutrition' }
    );

    return res.status(200).json(new ApiResponse(200, plan, "Nutrition plan updated successfully"));
});

const deleteNutritionPlan = asyncHandler(async (req, res) => {
    const plan = await NutritionPlanService.deletePlan(req.params.id);

    await NotificationService.sendNotification(
        plan.customerId,
        req.user._id,
        'PLAN_DELETED',
        'Nutrition Plan Deleted',
        'Your assigned nutrition plan has been deleted by your coach.',
        { planId: plan._id, planType: 'nutrition' }
    );

    return res.status(200).json(new ApiResponse(200, {}, "Nutrition plan deleted successfully"));
});

export {
    createNutritionLog,
    getNutritionLogs,
    getNutritionLogById,
    updateNutritionLog,
    deleteNutritionLog,
    createNutritionPlan,
    getNutritionPlans,
    getNutritionPlanById,
    updateNutritionPlan,
    deleteNutritionPlan
};
