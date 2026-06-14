import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { WorkoutService } from "../services/workout.service.js";
import { NotificationService } from "../services/notification.service.js";
import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";

/**
 * @description Create a workout log
 * @route POST /api/v1/workout/logs
 * @access Private (All Roles)
 */
const createWorkoutLog = asyncHandler(async (req, res) => {
    const { date, exercises, overallNotes, userId: targetUserId } = req.body;

    // Determine whose log this is
    // 1. If Admin/Coach specifies a userId, verify they can manage them
    // 2. If Customer, force userId to their own ID
    let finalUserId = req.user._id;

    if (req.user.role !== "Customer" && targetUserId) {
        // Verify coach/admin can manage this user
        if (req.user.role === "Coach") {
            const customerProfile = await Profile.findOne({ userId: targetUserId, coachId: req.user._id });
            if (!customerProfile) throw new ApiError(403, "Cannot log for a customer not assigned to you");
        }
        finalUserId = targetUserId;
    }

    // Get coachId and name (from the target user's profile)
    const ownerProfile = await Profile.findOne({ userId: finalUserId });
    const coachId = ownerProfile?.coachId || null;

    const log = await WorkoutService.createWorkoutLog({
        userId: finalUserId,
        coachId,
        date,
        exercises,
        overallNotes
    });

    // Notify based on who created the log
    if (req.user.role === "Customer") {
        if (coachId) {
            const displayName = ownerProfile?.fullName || req.user.username || "Client";
            const workoutName = exercises?.[0]?.exerciseName || "Session";
            await NotificationService.sendNotification(
                coachId,
                finalUserId,
                'WORKOUT_LOG_SUBMITTED',
                'Workout Log Submitted',
                `${displayName} submitted today's workout log.`,
                { workoutLogId: log._id }
            );
        }
    } else {
        const coachProfile = await Profile.findOne({ userId: req.user._id });
        const coachName = coachProfile?.fullName || req.user.username || "Mohamed";
        await NotificationService.sendNotification(
            finalUserId,
            req.user._id,
            'WORKOUT_PLAN_ASSIGNED',
            'Workout Plan Assigned',
            `Coach ${coachName} assigned a new workout plan.`,
            { workoutPlanId: log._id, coachId: req.user._id, customerId: finalUserId }
        );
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

    // RBAC Filtering Logic
    if (req.user.role === "Customer") {
        filter = { userId: req.user._id };
    } else if (req.user.role === "Coach") {
        filter = { coachId: req.user._id };
        if (userId) filter.userId = userId; // Specific client
    } else if (req.user.role === "Admin" && userId) {
        filter = { userId };
    }

    const logs = await WorkoutService.getWorkoutLogs(filter, { page, limit });

    return res.status(200).json(
        new ApiResponse(200, logs, "Workout logs retrieved successfully")
    );
});

/**
 * @description Get log by ID (Permission handled by checkOwnership middleware)
 */
const getWorkoutLogById = asyncHandler(async (req, res) => {
    const id = req.params.id || req.query.id;
    const log = await WorkoutService.getWorkoutLogById(id);
    return res.status(200).json(new ApiResponse(200, log, "Success"));
});

/**
 * @description Update log (Permission handled by checkOwnership middleware)
 */
const updateWorkoutLog = asyncHandler(async (req, res) => {
    const id = req.params.id || req.query.id;
    const updatedLog = await WorkoutService.updateWorkoutLog(id, req.body);

    // Notify Customer if Coach/Admin updates the workout plan
    if (req.user.role !== "Customer") {
        await NotificationService.sendNotification(
            updatedLog.userId,
            req.user._id,
            'PLAN_UPDATED',
            'Plan Updated',
            'Your plan has been updated.',
            { planId: id, planType: 'workout' }
        );
    } else if (req.user.role === "Customer" && updatedLog.coachId) {
        // Notify Coach if Customer updates their logged workout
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

/**
 * @description Delete log (Permission handled by checkOwnership middleware)
 */
const deleteWorkoutLog = asyncHandler(async (req, res) => {
    const id = req.params.id || req.query.id;
    const deletedLog = await WorkoutService.deleteWorkoutLog(id);

    // Notify Customer if Coach/Admin deleted a plan
    if (req.user.role !== "Customer") {
        await NotificationService.sendNotification(
            deletedLog.userId,
            req.user._id,
            'PLAN_DELETED',
            'Plan Deleted',
            'Your assigned plan has been deleted by your coach.',
            { planId: id, planType: 'workout' }
        );
    }

    return res.status(200).json(new ApiResponse(200, {}, "Deleted"));
});

export {
    createWorkoutLog,
    getWorkoutLogs,
    getWorkoutLogById,
    updateWorkoutLog,
    deleteWorkoutLog
};
