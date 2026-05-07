import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { NutritionService } from "../services/nutrition.service.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * @description Create a new nutrition log
 * @route POST /api/v1/nutrition/logs
 * @access Private (Customer)
 */
const createNutritionLog = asyncHandler(async (req, res) => {
    const log = await NutritionService.createNutritionLog({
        ...req.body,
        userId: req.user._id
    });

    return res.status(201).json(
        new ApiResponse(201, log, "Nutrition log created successfully")
    );
});

/**
 * @description Get nutrition logs
 * @route GET /api/v1/nutrition/logs
 * @access Private
 */
const getNutritionLogs = asyncHandler(async (req, res) => {
    let filter = {};
    if (req.user.role === "Customer") {
        filter = { userId: req.user._id };
    } else if (req.query.userId) {
        // Coach/Admin can filter by userId
        filter = { userId: req.query.userId };
    }

    const logs = await NutritionService.getNutritionLogs(filter);
    return res.status(200).json(
        new ApiResponse(200, logs, "Nutrition logs retrieved successfully")
    );
});

/**
 * @description Get a specific nutrition log by ID
 * @route GET /api/v1/nutrition/logs/:id
 * @access Private
 */
const getNutritionLogById = asyncHandler(async (req, res) => {
    const log = await NutritionService.getNutritionLogById(req.params.id);

    if (req.user.role === "Customer" && log.userId.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Unauthorized to view this log");
    }

    return res.status(200).json(
        new ApiResponse(200, log, "Nutrition log retrieved successfully")
    );
});

/**
 * @description Update a nutrition log
 * @route PATCH /api/v1/nutrition/logs/:id
 * @access Private (Owner)
 */
const updateNutritionLog = asyncHandler(async (req, res) => {
    const log = await NutritionService.getNutritionLogById(req.params.id);

    if (log.userId.toString() !== req.user._id.toString() && req.user.role !== "Admin") {
        throw new ApiError(403, "Only the owner can update this log");
    }

    const updatedLog = await NutritionService.updateNutritionLog(req.params.id, req.body);
    return res.status(200).json(
        new ApiResponse(200, updatedLog, "Nutrition log updated successfully")
    );
});

/**
 * @description Delete a nutrition log
 * @route DELETE /api/v1/nutrition/logs/:id
 * @access Private (Owner/Admin)
 */
const deleteNutritionLog = asyncHandler(async (req, res) => {
    const log = await NutritionService.getNutritionLogById(req.params.id);

    if (log.userId.toString() !== req.user._id.toString() && req.user.role !== "Admin") {
        throw new ApiError(403, "Only the owner can delete this log");
    }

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
