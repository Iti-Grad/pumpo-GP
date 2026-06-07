import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { WorkoutService } from "../services/workout.service.js";
import { NotificationService } from "../services/notification.service.js";
import { User } from "../models/User.model.js";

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
            const customer = await User.findOne({ _id: targetUserId, coachId: req.user._id });
            if (!customer) throw new ApiError(403, "Cannot log for a customer not assigned to you");
        }
        finalUserId = targetUserId;
    }

    // Get coachId (from the target user's profile)
    const owner = await User.findById(finalUserId);
    const coachId = owner?.coachId || null;

    const log = await WorkoutService.createWorkoutLog({
        userId: finalUserId,
        coachId,
        date,
        exercises,
        overallNotes
    });

    // Notify Coach
    if (coachId) {
        const workoutName = exercises?.[0]?.exerciseName || "Session";
        const content = exercises?.length > 1 
            ? `${owner.fullName || owner.username} completed a workout: ${workoutName} and ${exercises.length - 1} more.`
            : `${owner.fullName || owner.username} completed a workout: ${workoutName}.`;

        await NotificationService.notifyCoach(
            coachId,
            finalUserId,
            'WORKOUT_LOG_SUBMITTED',
            content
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
    return res.status(200).json(new ApiResponse(200, updatedLog, "Updated"));
});

/**
 * @description Delete log (Permission handled by checkOwnership middleware)
 */
const deleteWorkoutLog = asyncHandler(async (req, res) => {
    const id = req.params.id || req.query.id;
    await WorkoutService.deleteWorkoutLog(id);
    return res.status(200).json(new ApiResponse(200, {}, "Deleted"));
});

export {
    createWorkoutLog,
    getWorkoutLogs,
    getWorkoutLogById,
    updateWorkoutLog,
    deleteWorkoutLog
};
