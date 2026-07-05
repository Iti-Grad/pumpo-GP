import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { WorkoutService } from "../services/workout.service.js";
import { WorkoutPlanService } from "../services/workoutPlan.service.js";
import { NotificationService } from "../services/notification.service.js";
import { Profile } from "../models/Profile.model.js";
import { Subscription } from "../models/Subscription.model.js";

/**
 * @description Create a workout log
 * @route POST /api/v1/workout/logs
 * @access Private (All Roles)
 */
const createWorkoutLog = asyncHandler(async (req, res) => {
    const { date, exercises, overallNotes, userId: targetUserId } = req.body;

    let finalUserId = req.user._id;

    if (req.user.role !== "Customer" && targetUserId) {
        if (req.user.role === "Coach") {
            // SEC-01: Require an active subscription — Profile.coachId alone does not guarantee
            // the relationship is still active and allows expired-sub coaches to log for clients.
            const activeSub = await Subscription.findOne({
                customerId: targetUserId,
                coachId: req.user._id,
                status: "active",
                endDate: { $gte: new Date() }
            });
            if (!activeSub) throw new ApiError(403, "You do not have an active coaching subscription with this customer");
        }
        finalUserId = targetUserId;
    }

    const ownerProfile = await Profile.findOne({ userId: finalUserId });
    const coachId = ownerProfile?.coachId || null;

    const log = await WorkoutService.createWorkoutLog({
        userId: finalUserId,
        coachId,
        date,
        exercises,
        overallNotes
    });

    if (req.user.role === "Customer") {
        if (coachId) {
            const displayName = ownerProfile?.fullName || req.user.username || "Client";
            await NotificationService.sendNotification(
                coachId,
                finalUserId,
                'WORKOUT_LOG_SUBMITTED',
                'Workout Log Submitted',
                `${displayName} submitted today's workout log.`,
                { workoutLogId: log._id }
            );
        }
    }

    return res.status(201).json(
        new ApiResponse(201, log, "Workout log created successfully")
    );
});

/**
 * @description Get all workout logs with role-based filtering
 * @route GET /api/v1/workout/logs
 * @access Private (All Roles)
 */
const getWorkoutLogs = asyncHandler(async (req, res) => {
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

    const logs = await WorkoutService.getWorkoutLogs(filter, { page, limit });

    return res.status(200).json(
        new ApiResponse(200, logs, "Workout logs retrieved successfully")
    );
});

const getWorkoutLogById = asyncHandler(async (req, res) => {
    const id = req.params.id || req.query.id;
    const log = await WorkoutService.getWorkoutLogById(id);
    return res.status(200).json(new ApiResponse(200, log, "Success"));
});

const updateWorkoutLog = asyncHandler(async (req, res) => {
    const id = req.params.id || req.query.id;
    const updatedLog = await WorkoutService.updateWorkoutLog(id, req.body);

    if (req.user.role === "Customer" && updatedLog.coachId) {
        const customerProfile = await Profile.findOne({ userId: req.user._id });
        const displayName = customerProfile?.fullName || req.user.username || "Client";
        await NotificationService.sendNotification(
            updatedLog.coachId,
            req.user._id,
            'LOG_UPDATED_BY_CLIENT',
            'Workout Log Updated',
            `${displayName} updated their workout log.`,
            { workoutLogId: id }
        ).catch(err => console.error("Client workout log update notification failed:", err.message));
    }

    return res.status(200).json(new ApiResponse(200, updatedLog, "Updated"));
});

const deleteWorkoutLog = asyncHandler(async (req, res) => {
    const id = req.params.id || req.query.id;
    await WorkoutService.deleteWorkoutLog(id);
    return res.status(200).json(new ApiResponse(200, {}, "Deleted"));
});

// ─── Workout Plans Handlers ───

/**
 * @description Create a workout plan (Coach/Admin only)
 * @route POST /api/v1/workout/plans
 */
const createWorkoutPlan = asyncHandler(async (req, res) => {
    const { customerId, title, description, exercises, startDate, endDate, status } = req.body;

    if (req.user.role === "Coach") {
        // SEC-01: Require an active subscription — same guard applied to plan creation.
        const activeSub = await Subscription.findOne({
            customerId,
            coachId: req.user._id,
            status: "active",
            endDate: { $gte: new Date() }
        });
        if (!activeSub) throw new ApiError(403, "You do not have an active coaching subscription with this customer");
    }

    const plan = await WorkoutPlanService.createPlan({
        coachId: req.user._id,
        customerId,
        title,
        description,
        exercises,
        startDate,
        endDate,
        status
    });

    const coachProfile = await Profile.findOne({ userId: req.user._id });
    const coachName = coachProfile?.fullName || req.user.username || "Coach";

    await NotificationService.sendNotification(
        customerId,
        req.user._id,
        'WORKOUT_PLAN_ASSIGNED',
        'Workout Plan Assigned',
        `Coach ${coachName} assigned a new workout plan.`,
        { workoutPlanId: plan._id, coachId: req.user._id, customerId }
    );

    return res.status(201).json(new ApiResponse(201, plan, "Workout plan created successfully"));
});

/**
 * @description Get all workout plans with RBAC filtering
 * @route GET /api/v1/workout/plans
 */
const getWorkoutPlans = asyncHandler(async (req, res) => {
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

    const plans = await WorkoutPlanService.getPlans(filter, { page, limit });
    return res.status(200).json(new ApiResponse(200, plans, "Workout plans retrieved successfully"));
});

const getWorkoutPlanById = asyncHandler(async (req, res) => {
    const plan = await WorkoutPlanService.getPlanById(req.params.id);
    return res.status(200).json(new ApiResponse(200, plan, "Success"));
});

const updateWorkoutPlan = asyncHandler(async (req, res) => {
    const plan = await WorkoutPlanService.updatePlan(req.params.id, req.body);

    await NotificationService.sendNotification(
        plan.customerId,
        req.user._id,
        'PLAN_UPDATED',
        'Workout Plan Updated',
        'Your assigned workout plan has been updated.',
        { planId: plan._id, planType: 'workout' }
    );

    return res.status(200).json(new ApiResponse(200, plan, "Workout plan updated successfully"));
});

const deleteWorkoutPlan = asyncHandler(async (req, res) => {
    const plan = await WorkoutPlanService.deletePlan(req.params.id);

    await NotificationService.sendNotification(
        plan.customerId,
        req.user._id,
        'PLAN_DELETED',
        'Workout Plan Deleted',
        'Your assigned workout plan has been deleted by your coach.',
        { planId: plan._id, planType: 'workout' }
    );

    return res.status(200).json(new ApiResponse(200, {}, "Workout plan deleted successfully"));
});

export {
    createWorkoutLog,
    getWorkoutLogs,
    getWorkoutLogById,
    updateWorkoutLog,
    deleteWorkoutLog,
    createWorkoutPlan,
    getWorkoutPlans,
    getWorkoutPlanById,
    updateWorkoutPlan,
    deleteWorkoutPlan
};
