import { Router } from "express";
import {
    createNutritionLog,
    getNutritionLogs,
    getNutritionLogById,
    updateNutritionLog,
    deleteNutritionLog
} from "../../controllers/nutrition.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/logs")
    .post(authorizeRoles("Customer"), createNutritionLog)
    .get(getNutritionLogs);

router.route("/logs/:id")
    .get(getNutritionLogById)
    .patch(updateNutritionLog)
    .delete(deleteNutritionLog);

export default router;
