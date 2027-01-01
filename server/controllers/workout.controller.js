import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { between } from "../utils/days.js";
import { WorkoutService } from "../services/workout.service.js";
import { NotificationService } from "../services/notification.service.js";
import { ClientService } from "../services/client.service.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { Profile } from "../models/Profile.model.js";

/**
 * @description Create a workout log
 * @route POST /api/v1/workout/logs
 * @access Private (All Roles)
 */
const createWorkoutLog = asyncHandler(async (req, res) => {
    const { date, exercises, overallNotes, planId, userId: targetUserId } = req.body;

    let finalUserId = req.user._id;

    if (req.user.role !== "Customer") {
        if (!targetUserId) throw new ApiError(400, "Choose the client this log is for");
        await ClientService.assertActiveClient(targetUserId);
        finalUserId = targetUserId;
    }

    if (planId && !await WorkoutPlan.exists({ _id: planId, customerId: finalUserId, status: { $ne: "draft" } })) {
        throw new ApiError(400, "This plan does not belong to the client");
    }

    const ownerProfile = await Profile.findOne({ userId: finalUserId });

    const log = await WorkoutService.createWorkoutLog({
        userId: finalUserId,
        planId,
        date,
        exercises,
        overallNotes
    });

    if (req.user.role === "Customer") {
        const coachId = await ClientService.getCoachId();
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
    const { userId, page, limit, from, to } = req.query;
    let filter = {};

    if (req.user.role === "Customer") {
        filter = { userId: req.user._id };
    } else if (userId) {
        filter = { userId: userId };
    }

    const logs = await WorkoutService.getWorkoutLogs({ ...filter, ...between("date", { from, to }) }, { page, limit });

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

    const coachId = req.user.role === "Customer" ? await ClientService.getCoachId() : null;
    if (coachId) {
        const customerProfile = await Profile.findOne({ userId: req.user._id });
        const displayName = customerProfile?.fullName || req.user.username || "Client";
        await NotificationService.sendNotification(
            coachId,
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

export {
    createWorkoutLog,
    getWorkoutLogs,
    getWorkoutLogById,
    updateWorkoutLog,
    deleteWorkoutLog
};
