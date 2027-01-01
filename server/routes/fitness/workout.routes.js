import express from "express";
import {
    createWorkoutLog,
    getWorkoutLogs,
    getWorkoutLogById,
    updateWorkoutLog,
    deleteWorkoutLog,
    createWorkoutPlan,
    getWorkoutPlans,
    getWorkoutPlanById,
    updateWorkoutPlan,
    deleteWorkoutPlan
} from "../../controllers/workout.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { checkOwnership } from "../../middleware/permission.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validate, schemas } from "../../middleware/validation.middleware.js";

const router = express.Router();

// All workout routes require authentication
router.use(verifyJWT);

/**
 * Workout Logs Routes
 */
router.post("/logs", validate(schemas.fitness.createWorkoutLog), createWorkoutLog);
router.get("/logs", getWorkoutLogs);
router.get("/logs/:id", checkOwnership("WorkoutLog"), getWorkoutLogById);
router.patch("/logs/:id", checkOwnership("WorkoutLog"), validate(schemas.fitness.updateWorkoutLog), updateWorkoutLog);
router.delete("/logs/:id", checkOwnership("WorkoutLog"), deleteWorkoutLog);
router.patch("/logs", checkOwnership("WorkoutLog"), validate(schemas.fitness.updateWorkoutLog), updateWorkoutLog);
router.delete("/logs", checkOwnership("WorkoutLog"), deleteWorkoutLog);

/**
 * Workout Plans Routes
 */
router.post("/plans", authorizeRoles("Coach", "Admin"), validate(schemas.fitness.workoutPlan), createWorkoutPlan);
router.get("/plans", getWorkoutPlans);
router.get("/plans/:id", checkOwnership("WorkoutPlan"), getWorkoutPlanById);
router.patch("/plans/:id", authorizeRoles("Coach", "Admin"), checkOwnership("WorkoutPlan"), validate(schemas.fitness.updateWorkoutPlan), updateWorkoutPlan);
router.delete("/plans/:id", authorizeRoles("Coach", "Admin"), checkOwnership("WorkoutPlan"), deleteWorkoutPlan);

export default router;
