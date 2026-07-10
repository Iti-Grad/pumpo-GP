import express from "express";
import { generateMonthlyAnalysis, getLatestAnalysis } from "../controllers/analysis.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { checkCoachCustomerAccess } from "../middleware/permission.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import { schemas } from "../validations/validation.schema.js";

const router = express.Router();

// Require authentication for all analysis routes
router.use(verifyJWT);

/**
 * @route   POST /api/v1/analysis/:customerId
 * @desc    Trigger monthly AI analysis for a customer
 * @access  Coach (with active subscription), Admin
 */
router.post(
    "/:customerId",
    validate(schemas.params.customerId, "params"),
    checkCoachCustomerAccess("customerId"),
    generateMonthlyAnalysis
);

/**
 * @route   GET /api/v1/analysis/:customerId/latest
 * @desc    Fetch the most recently generated AI analysis for a customer
 * @access  Coach (with active subscription), Admin
 */
router.get(
    "/:customerId/latest",
    validate(schemas.params.customerId, "params"),
    checkCoachCustomerAccess("customerId"),
    getLatestAnalysis
);

export default router;
