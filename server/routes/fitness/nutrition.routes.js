import express from "express";
import {
    createNutritionLog,
    getNutritionLogs,
    getNutritionLogById,
    updateNutritionLog,
    deleteNutritionLog
} from "../../controllers/nutrition.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { checkOwnership, requireActiveSubscription } from "../../middleware/permission.middleware.js";
import { nutritionPlans } from "../../controllers/plan.controller.js";
import { createPlanRouter } from "./plan.routes.js";
import { validate, schemas } from "../../middleware/validation.middleware.js";

const router = express.Router();

router.use(verifyJWT);

/**
 * Nutrition Logs Routes
 */
router.post("/logs", requireActiveSubscription, validate(schemas.fitness.createNutritionLog), createNutritionLog);
router.get("/logs", validate(schemas.query.records, "query"), getNutritionLogs);
router.get("/logs/:id", checkOwnership("NutritionLog"), getNutritionLogById);
router.patch("/logs/:id", requireActiveSubscription, checkOwnership("NutritionLog"), validate(schemas.fitness.updateNutritionLog), updateNutritionLog);
router.delete("/logs/:id", requireActiveSubscription, checkOwnership("NutritionLog"), deleteNutritionLog);

router.use("/plans", createPlanRouter(nutritionPlans, "NutritionPlan", schemas.fitness.nutritionDraft));

export default router;
