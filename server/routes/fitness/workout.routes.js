import { Router } from "express";
import {
    createWorkoutLog,
    getWorkoutLogs,
    getWorkoutLogById,
    updateWorkoutLog,
    deleteWorkoutLog
} from "../../controllers/workout.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = Router();

router.use(verifyJWT); // All workout routes require authentication

router.route("/logs")
    .post(authorizeRoles("Customer"), createWorkoutLog)
    .get(getWorkoutLogs);

router.route("/logs/:id")
    .get(getWorkoutLogById)
    .patch(updateWorkoutLog)
    .delete(deleteWorkoutLog);

export default router;
