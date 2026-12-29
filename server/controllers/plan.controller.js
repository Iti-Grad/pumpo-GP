import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { PlanService } from "../services/plan.service.js";
import { NotificationService } from "../services/notification.service.js";
import { Profile } from "../models/Profile.model.js";

/**
 * @description Create a plan (Coach/Admin only)
 * @route POST /api/v1/plans
 */
const createPlan = asyncHandler(async (req, res) => {
    const { customerId, workoutPlanId, nutritionPlanId, title, goal, plannedSessions, startDate, endDate, status, isActive } = req.body;

    if (req.user.role === "Coach") {
        const customerProfile = await Profile.findOne({ userId: customerId, coachId: req.user._id });
        if (!customerProfile) throw new ApiError(403, "Cannot assign plan to a customer not linked to you");
    }

    const plan = await PlanService.createPlan({
        coachId: req.user._id,
        customerId,
        workoutPlanId,
        nutritionPlanId,
        title,
        goal,
        plannedSessions,
        startDate,
        endDate,
        status: status || "active",
        isActive: isActive !== undefined ? isActive : true
    });

    const coachProfile = await Profile.findOne({ userId: req.user._id });
    const coachName = coachProfile?.fullName || req.user.username || "Coach";

    await NotificationService.sendNotification(
        customerId,
        req.user._id,
        'PLAN_ASSIGNED',
        'Macro Plan Assigned',
        `Coach ${coachName} assigned a new overarching plan.`,
        { planId: plan._id, coachId: req.user._id, customerId }
    );

    return res.status(201).json(new ApiResponse(201, plan, "Plan created successfully"));
});

/**
 * @description Get all plans with RBAC filtering
 * @route GET /api/v1/plans
 */
const getPlans = asyncHandler(async (req, res) => {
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

    const plans = await PlanService.getPlans(filter, { page, limit });
    return res.status(200).json(new ApiResponse(200, plans, "Plans retrieved successfully"));
});

const getPlanById = asyncHandler(async (req, res) => {
    const plan = await PlanService.getPlanById(req.params.id);
    return res.status(200).json(new ApiResponse(200, plan, "Success"));
});

const updatePlan = asyncHandler(async (req, res) => {
    // A plan stays with its customer; otherwise a coach could move it to someone else's client
    const { customerId: _ignored, ...updates } = req.body;
    const plan = await PlanService.updatePlan(req.params.id, updates);

    await NotificationService.sendNotification(
        plan.customerId,
        req.user._id,
        'PLAN_UPDATED',
        'Plan Updated',
        'Your assigned overarching plan has been updated.',
        { planId: plan._id }
    );

    return res.status(200).json(new ApiResponse(200, plan, "Plan updated successfully"));
});

const deletePlan = asyncHandler(async (req, res) => {
    const plan = await PlanService.deletePlan(req.params.id);

    await NotificationService.sendNotification(
        plan.customerId,
        req.user._id,
        'PLAN_DELETED',
        'Plan Deleted',
        'Your assigned overarching plan has been deleted by your coach.',
        { planId: plan._id }
    );

    return res.status(200).json(new ApiResponse(200, {}, "Plan deleted successfully"));
});

export {
    createPlan,
    getPlans,
    getPlanById,
    updatePlan,
    deletePlan
};
