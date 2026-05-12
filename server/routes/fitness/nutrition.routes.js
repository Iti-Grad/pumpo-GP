import express from "express";
import {
    createNutritionLog,
    getNutritionLogs,
    getNutritionLogById,
    updateNutritionLog,
    deleteNutritionLog
} from "../../controllers/nutrition.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { checkOwnership } from "../../middleware/permission.middleware.js";

const router = express.Router();

router.use(verifyJWT);

router.post("/logs", createNutritionLog);
router.get("/logs", getNutritionLogs);

router.get("/logs/:id", checkOwnership("NutritionLog"), getNutritionLogById);
router.patch("/logs/:id", checkOwnership("NutritionLog"), updateNutritionLog);
router.delete("/logs/:id", checkOwnership("NutritionLog"), deleteNutritionLog);

export default router;
