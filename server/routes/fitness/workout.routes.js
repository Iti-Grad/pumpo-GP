import express from "express";
import {
    createWorkoutLog,
    getWorkoutLogs,
    getWorkoutLogById,
    updateWorkoutLog,
    deleteWorkoutLog
} from "../../controllers/workout.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { checkOwnership, requireActiveSubscription } from "../../middleware/permission.middleware.js";
import { workoutPlans } from "../../controllers/plan.controller.js";
import { createPlanRouter } from "./plan.routes.js";
import { validate, schemas } from "../../middleware/validation.middleware.js";

const router = express.Router();

// All workout routes require authentication
router.use(verifyJWT);

/**
 * Workout Logs Routes
 */
router.post("/logs", requireActiveSubscription, validate(schemas.fitness.createWorkoutLog), createWorkoutLog);
router.get("/logs", validate(schemas.query.records, "query"), getWorkoutLogs);
router.get("/logs/:id", checkOwnership("WorkoutLog"), getWorkoutLogById);
router.patch("/logs/:id", requireActiveSubscription, checkOwnership("WorkoutLog"), validate(schemas.fitness.updateWorkoutLog), updateWorkoutLog);
router.delete("/logs/:id", requireActiveSubscription, checkOwnership("WorkoutLog"), deleteWorkoutLog);
router.patch("/logs", requireActiveSubscription, checkOwnership("WorkoutLog"), validate(schemas.fitness.updateWorkoutLog), updateWorkoutLog);
router.delete("/logs", requireActiveSubscription, checkOwnership("WorkoutLog"), deleteWorkoutLog);

router.use("/plans", createPlanRouter(workoutPlans, "WorkoutPlan", schemas.fitness.workoutDraft));

export default router;
