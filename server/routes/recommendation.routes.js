import express from "express";
import { generateRecommendations } from "../controllers/recommendation.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { checkCoachCustomerAccess } from "../middleware/permission.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import { schemas } from "../validations/validation.schema.js";

const router = express.Router();

// Require authentication for all recommendation routes
router.use(verifyJWT);

/**
 * @route   POST /api/v1/analysis/:customerId/recommendations
 * @desc    Generate AI recommendations for a customer
 * @access  Coach (with active subscription), Admin
 */
router.post(
    "/:customerId/recommendations",
    validate(schemas.params.customerId, "params"),
    checkCoachCustomerAccess("customerId"),
    generateRecommendations
);

export default router;
