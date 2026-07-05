import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { PlanService } from "../services/plan.service.js";
import { NotificationService } from "../services/notification.service.js";
import { Profile } from "../models/Profile.model.js";
import { Subscription } from "../models/Subscription.model.js";

/**
 * @description Create a plan (Coach/Admin only)
 * @route POST /api/v1/plans
 */
const createPlan = asyncHandler(async (req, res) => {
    const { customerId, workoutPlanId, nutritionPlanId, title, goal, plannedSessions, startDate, endDate, status, isActive } = req.body;

    let coachId;
    if (req.user.role === "Admin") {
        const customerProfile = await Profile.findOne({ userId: customerId });
        if (!customerProfile || !customerProfile.coachId) {
            throw new ApiError(400, "Customer must be assigned to a coach before creating a plan");
        }
        coachId = customerProfile.coachId;
    } else {
        coachId = req.user._id;
        const customerProfile = await Profile.findOne({ userId: customerId, coachId });
        if (!customerProfile) throw new ApiError(403, "Cannot assign plan to a customer not linked to you");

        // Verify active coaching subscription
        const activeSub = await Subscription.findOne({
            customerId,
            coachId,
            status: "active",
            endDate: { $gte: new Date() }
        });
        if (!activeSub) {
            throw new ApiError(403, "You do not have an active coaching subscription with this customer");
        }
    }

    const plan = await PlanService.createPlan({
        coachId,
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

    const coachProfile = await Profile.findOne({ userId: coachId });
    const coachName = coachProfile?.fullName || "Coach";

    await NotificationService.sendNotification(
        customerId,
        coachId,
        'PLAN_ASSIGNED',
        'Macro Plan Assigned',
        `Coach ${coachName} assigned a new overarching plan.`,
        { planId: plan._id, coachId, customerId }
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
    const plan = await PlanService.updatePlan(req.params.id, req.body);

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
