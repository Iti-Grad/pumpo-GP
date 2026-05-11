import express from "express";
import {
    createNutritionLog,
    getNutritionLogs,
    getNutritionLogById,
    updateNutritionLog,
    deleteNutritionLog
} from "../../controllers/nutrition.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

router.use(verifyJWT);

router.post("/logs", authorizeRoles("Customer"), createNutritionLog);
router.get("/logs", getNutritionLogs);

router.get("/logs/:id", getNutritionLogById);
router.patch("/logs/:id", updateNutritionLog);
router.delete("/logs/:id", deleteNutritionLog);

export default router;
