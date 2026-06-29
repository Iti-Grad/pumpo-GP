import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { PlanAdjustmentService } from "../services/analysis/planAdjustment.service.js";

/**
 * @description Triggers the plan adjustment proposal generation pipeline
 * @route POST /api/v1/analysis/:customerId/plan-adjustment
 * @access Private
 */
const generatePlanAdjustment = asyncHandler(async (req, res) => {
    const { customerId } = req.params;

    const proposal = await PlanAdjustmentService.generatePlanAdjustment(customerId);

    return res.status(201).json(
        new ApiResponse(201, proposal, "Plan adjustment proposal generated successfully")
    );
});

/**
 * @description Approves a plan adjustment proposal, versioning and cloning workout/nutrition plans
 * @route POST /api/v1/plan-adjustments/:adjustmentId/approve
 * @access Private
 */
const approvePlanAdjustment = asyncHandler(async (req, res) => {
    const { adjustmentId } = req.params;
    const { coachNotes } = req.body || {};
    const coachId = req.user._id;

    const updatedPlan = await PlanAdjustmentService.approvePlanAdjustment(adjustmentId, coachId, coachNotes);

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

    const proposal = await PlanAdjustmentService.rejectPlanAdjustment(adjustmentId, coachId, coachNotes);

    return res.status(200).json(
        new ApiResponse(200, proposal, "Plan adjustment proposal rejected successfully")
    );
});

export {
    generatePlanAdjustment,
    approvePlanAdjustment,
    rejectPlanAdjustment
};
