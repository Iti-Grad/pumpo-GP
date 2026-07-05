import express from "express";
import {
    generatePlanAdjustment,
    approvePlanAdjustment,
    rejectPlanAdjustment,
    getPlanAdjustments
} from "../controllers/planAdjustment.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import {
    checkCoachCustomerAccess,
    checkCoachAdjustmentAccess,
    checkAdjustmentsListAccess
} from "../middleware/permission.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import { schemas } from "../validations/validation.schema.js";

// --- Generation Router (POST /api/v1/analysis/:customerId/plan-adjustment) ---
const generationRouter = express.Router();
generationRouter.use(verifyJWT);

/**
 * @route   POST /api/v1/analysis/:customerId/plan-adjustment
 * @desc    Generate AI plan adjustment proposal for a customer
 * @access  Coach (with active subscription), Admin
 */
generationRouter.post(
    "/:customerId/plan-adjustment",
    validate(schemas.params.customerId, "params"),
    checkCoachCustomerAccess("customerId"),
    generatePlanAdjustment
);

// --- Approval Router (POST /api/v1/plan-adjustments/:adjustmentId/approve|reject) ---
const approvalRouter = express.Router();
approvalRouter.use(verifyJWT);

/**
 * @route   GET /api/v1/plan-adjustments
 * @desc    Get plan adjustments list
 * @access  Private (Coach/Admin/Customer)
 */
approvalRouter.get(
    "/",
    checkAdjustmentsListAccess,
    getPlanAdjustments
);

/**
 * @route   POST /api/v1/plan-adjustments/:adjustmentId/approve
 * @desc    Approve a plan adjustment proposal
 * @access  Coach (owner of the customer's active subscription), Admin
 */
approvalRouter.post(
    "/:adjustmentId/approve",
    validate(schemas.params.adjustmentId, "params"),
    validate(schemas.coach.approveRejectAdjustment, "body"),
    checkCoachAdjustmentAccess("adjustmentId"),
    approvePlanAdjustment
);

/**
 * @route   POST /api/v1/plan-adjustments/:adjustmentId/reject
 * @desc    Reject a plan adjustment proposal
 * @access  Coach (owner of the customer's active subscription), Admin
 */
approvalRouter.post(
    "/:adjustmentId/reject",
    validate(schemas.params.adjustmentId, "params"),
    validate(schemas.coach.approveRejectAdjustment, "body"),
    checkCoachAdjustmentAccess("adjustmentId"),
    rejectPlanAdjustment
);

export {
    generationRouter,
    approvalRouter
};
