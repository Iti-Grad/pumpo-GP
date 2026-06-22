import express from "express";
import {
    getWorkoutLogsAnalytics,
    getNutritionLogsAnalytics,
    getMonthlyContext
} from "../../controllers/analytics.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";

const router = express.Router();

// All analytics routes require authentication
router.use(verifyJWT);

router.get("/workouts", getWorkoutLogsAnalytics);
router.get("/nutrition", getNutritionLogsAnalytics);
router.get("/context/:userId", getMonthlyContext);

export default router;
