import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { PlanAdjustmentService } from "../services/analysis/planAdjustment.service.js";
import mongoose from "mongoose";

/**
 * @description Triggers the plan adjustment proposal generation pipeline
 * @route POST /api/v1/analysis/:customerId/plan-adjustment
 * @access Private
 */
const generatePlanAdjustment = asyncHandler(async (req, res) => {
    const { customerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
        throw new ApiError(404, "Customer not found");
    }

    const proposal = await PlanAdjustmentService.generatePlanAdjustment(customerId, req.language);

    return res.status(201).json(
        new ApiResponse(201, proposal, "Plan adjustment proposal generated successfully")
    );
});

/**
 * @description Fetches the most recent plan adjustment proposal for a customer
 * @route GET /api/v1/analysis/:customerId/plan-adjustment
 * @access Private
 */
const getLatestPlanAdjustment = asyncHandler(async (req, res) => {
    const { customerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
        throw new ApiError(404, "Customer not found");
    }

    const proposal = await PlanAdjustmentService.getLatestPlanAdjustment(customerId);

    return res.status(200).json(
        new ApiResponse(200, proposal, proposal ? "Latest plan adjustment proposal retrieved successfully" : "No plan adjustment proposal found for this customer yet")
    );
});

/**
 * @description Approves a plan adjustment proposal, versioning and cloning workout/nutrition plans
 * @route POST /api/v1/plan-adjustments/:adjustmentId/approve
 * @access Private
 */
const approvePlanAdjustment = asyncHandler(async (req, res) => {
    const { adjustmentId } = req.params;
    const { coachNotes, workoutChanges, nutritionChanges } = req.body || {};
    const coachId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(adjustmentId)) {
        throw new ApiError(404, "Plan adjustment proposal not found");
    }

    const overrides = (workoutChanges || nutritionChanges) ? { workoutChanges, nutritionChanges } : undefined;
    const updatedPlan = await PlanAdjustmentService.approvePlanAdjustment(adjustmentId, coachId, coachNotes, overrides);

    return res.status(200).json(
        new ApiResponse(200, updatedPlan, "Plan adjustment proposal approved and applied successfully")
    );
});

/**
 * @description Rejects a plan adjustment proposal
 * @route POST /api/v1/plan-adjustments/:adjustmentId/reject
 * @access Private
 */
const rejectPlanAdjustment = asyncHandler(async (req, res) => {
    const { adjustmentId } = req.params;
    const { coachNotes } = req.body || {};
    const coachId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(adjustmentId)) {
        throw new ApiError(404, "Plan adjustment proposal not found");
    }

    const proposal = await PlanAdjustmentService.rejectPlanAdjustment(adjustmentId, coachId, coachNotes);

    return res.status(200).json(
        new ApiResponse(200, proposal, "Plan adjustment proposal rejected successfully")
    );
});

export {
    generatePlanAdjustment,
    getLatestPlanAdjustment,
    approvePlanAdjustment,
    rejectPlanAdjustment
};
