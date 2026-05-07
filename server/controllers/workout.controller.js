import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { WorkoutService } from "../services/workout.service.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * @description Create a new workout log
 * @route POST /api/v1/workout/logs
 * @access Private (Customer)
 */
const createWorkoutLog = asyncHandler(async (req, res) => {
    const { exercises, date, overallNotes } = req.body;

    const log = await WorkoutService.createWorkoutLog({
        userId: req.user._id,
        coachId: req.user.coachId,
        exercises,
        date,
        overallNotes
    });

    return res.status(201).json(
        new ApiResponse(201, log, "Workout log created successfully")
    );
});

/**
 * @description Get workout logs (Customer: own logs, Coach: logs of their customers)
 * @route GET /api/v1/workout/logs
 * @access Private
 */
const getWorkoutLogs = asyncHandler(async (req, res) => {
    let filter = {};
    
    if (req.user.role === "Customer") {
        filter = { userId: req.user._id };
    } else if (req.user.role === "Coach") {
        filter = { coachId: req.user._id };
        // If coach wants logs for a specific customer
        if (req.query.userId) {
            filter.userId = req.query.userId;
        }
    } else if (req.user.role === "Admin") {
        if (req.query.userId) filter.userId = req.query.userId;
        if (req.query.coachId) filter.coachId = req.query.coachId;
    }

    const logs = await WorkoutService.getWorkoutLogs(filter);
    return res.status(200).json(
        new ApiResponse(200, logs, "Workout logs retrieved successfully")
    );
});

/**
 * @description Get a specific workout log by ID
 * @route GET /api/v1/workout/logs/:id
 * @access Private
 */
const getWorkoutLogById = asyncHandler(async (req, res) => {
    const log = await WorkoutService.getWorkoutLogById(req.params.id);

    // Permission check
    if (req.user.role === "Customer" && log.userId.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Unauthorized to view this log");
    }
    if (req.user.role === "Coach" && log.coachId.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Unauthorized to view this customer's log");
    }

    return res.status(200).json(
        new ApiResponse(200, log, "Workout log retrieved successfully")
    );
});

/**
 * @description Update a workout log
 * @route PATCH /api/v1/workout/logs/:id
 * @access Private (Owner/Coach)
 */
const updateWorkoutLog = asyncHandler(async (req, res) => {
    const log = await WorkoutService.getWorkoutLogById(req.params.id);

    if (log.userId.toString() !== req.user._id.toString() && req.user.role !== "Admin") {
        throw new ApiError(403, "Only the owner can update this log");
    }

    const updatedLog = await WorkoutService.updateWorkoutLog(req.params.id, req.body);
    return res.status(200).json(
        new ApiResponse(200, updatedLog, "Workout log updated successfully")
    );
});

/**
 * @description Delete a workout log
 * @route DELETE /api/v1/workout/logs/:id
 * @access Private (Owner/Admin)
 */
const deleteWorkoutLog = asyncHandler(async (req, res) => {
    const log = await WorkoutService.getWorkoutLogById(req.params.id);

    if (log.userId.toString() !== req.user._id.toString() && req.user.role !== "Admin") {
        throw new ApiError(403, "Only the owner can delete this log");
    }

    await WorkoutService.deleteWorkoutLog(req.params.id);
    return res.status(200).json(
        new ApiResponse(200, {}, "Workout log deleted successfully")
    );
});

export {
    createWorkoutLog,
    getWorkoutLogs,
    getWorkoutLogById,
    updateWorkoutLog,
    deleteWorkoutLog
};
