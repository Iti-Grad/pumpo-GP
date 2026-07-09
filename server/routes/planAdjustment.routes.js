import express from "express";
import {
    generatePlanAdjustment,
    getLatestPlanAdjustment,
    approvePlanAdjustment,
    rejectPlanAdjustment
} from "../controllers/planAdjustment.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import {
    checkCoachCustomerAccess,
    checkCoachAdjustmentAccess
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

/**
 * @route   GET /api/v1/analysis/:customerId/plan-adjustment
 * @desc    Fetch the most recent plan adjustment proposal for a customer
 * @access  Coach (with active subscription), Admin
 */
generationRouter.get(
    "/:customerId/plan-adjustment",
    validate(schemas.params.customerId, "params"),
    checkCoachCustomerAccess("customerId"),
    getLatestPlanAdjustment
);

// --- Approval Router (POST /api/v1/plan-adjustments/:adjustmentId/approve|reject) ---
const approvalRouter = express.Router();
approvalRouter.use(verifyJWT);

/**
 * @route   POST /api/v1/plan-adjustments/:adjustmentId/approve
 * @desc    Approve a plan adjustment proposal
 * @access  Coach (owner of the customer's active subscription), Admin
 */
approvalRouter.post(
    "/:adjustmentId/approve",
    validate(schemas.params.adjustmentId, "params"),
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
    checkCoachAdjustmentAccess("adjustmentId"),
    rejectPlanAdjustment
);

export {
    generationRouter,
    approvalRouter
};
