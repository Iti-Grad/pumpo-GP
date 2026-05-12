import express from "express";
import {
    createWorkoutLog,
    getWorkoutLogs,
    getWorkoutLogById,
    updateWorkoutLog,
    deleteWorkoutLog
} from "../../controllers/workout.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { checkOwnership } from "../../middleware/permission.middleware.js";

const router = express.Router();

// All workout routes require authentication
router.use(verifyJWT);

/**
 * Shared Routes
 * Logic for "Who sees what" is handled inside the controllers
 */
router.post("/logs", createWorkoutLog);
router.get("/logs", getWorkoutLogs);

/**
 * Resource-Specific Routes
 * Protected by Fine-Grained Ownership Middleware (ABAC)
 */
router.get("/logs/:id", checkOwnership("WorkoutLog"), getWorkoutLogById);
router.patch("/logs/:id", checkOwnership("WorkoutLog"), updateWorkoutLog);
router.delete("/logs/:id", checkOwnership("WorkoutLog"), deleteWorkoutLog);

// Query-param variations for better API dog support
router.patch("/logs", checkOwnership("WorkoutLog"), updateWorkoutLog);
router.delete("/logs", checkOwnership("WorkoutLog"), deleteWorkoutLog);

export default router;
