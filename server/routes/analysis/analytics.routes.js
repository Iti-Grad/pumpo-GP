import express from "express";
import {
    getWorkoutLogsAnalytics,
    getNutritionLogsAnalytics,
    getMonthlyContext
} from "../../controllers/analytics.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { schemas } from "../../validations/validation.schema.js";

const router = express.Router();

// All analytics routes require authentication
router.use(verifyJWT);

/**
 * @route   GET /api/v1/analytics/workouts
 * @desc    Retrieve workout log analytics (authorization checked inline in controller)
 * @access  Customer (own), Coach (active subscribers), Admin
 */
router.get("/workouts", getWorkoutLogsAnalytics);

/**
 * @route   GET /api/v1/analytics/nutrition
 * @desc    Retrieve nutrition log analytics (authorization checked inline in controller)
 * @access  Customer (own), Coach (active subscribers), Admin
 */
router.get("/nutrition", getNutritionLogsAnalytics);

/**
 * @route   GET /api/v1/analytics/context/:userId
 * @desc    Retrieve monthly context for AI analysis (authorization checked inline in controller)
 * @access  Customer (own), Coach (active subscribers), Admin
 */
router.get(
    "/context/:userId",
    validate(schemas.params.userId, "params"),
    getMonthlyContext
);

export default router;
