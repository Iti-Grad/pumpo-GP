import express from "express";
import {
    createWorkoutLog,
    getWorkoutLogs,
    getWorkoutLogById,
    updateWorkoutLog,
    deleteWorkoutLog
} from "../../controllers/workout.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

// All workout routes require authentication
router.use(verifyJWT);

router.post("/logs", authorizeRoles("Customer"), createWorkoutLog);
router.get("/logs", getWorkoutLogs);

router.get("/logs/:id", getWorkoutLogById);
router.patch("/logs/:id", updateWorkoutLog);
router.delete("/logs/:id", deleteWorkoutLog);

export default router;
