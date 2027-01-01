import express from "express";
import {
    createNutritionLog,
    getNutritionLogs,
    getNutritionLogById,
    updateNutritionLog,
    deleteNutritionLog,
    createNutritionPlan,
    getNutritionPlans,
    getNutritionPlanById,
    updateNutritionPlan,
    deleteNutritionPlan
} from "../../controllers/nutrition.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { checkOwnership, requireActiveSubscription } from "../../middleware/permission.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validate, schemas } from "../../middleware/validation.middleware.js";

const router = express.Router();

router.use(verifyJWT);

/**
 * Nutrition Logs Routes
 */
router.post("/logs", requireActiveSubscription, validate(schemas.fitness.createNutritionLog), createNutritionLog);
router.get("/logs", getNutritionLogs);
router.get("/logs/:id", checkOwnership("NutritionLog"), getNutritionLogById);
router.patch("/logs/:id", requireActiveSubscription, checkOwnership("NutritionLog"), validate(schemas.fitness.updateNutritionLog), updateNutritionLog);
router.delete("/logs/:id", requireActiveSubscription, checkOwnership("NutritionLog"), deleteNutritionLog);

/**
 * Nutrition Plans Routes
 */
router.post("/plans", authorizeRoles("Coach", "Admin"), validate(schemas.fitness.nutritionPlan), createNutritionPlan);
router.get("/plans", getNutritionPlans);
router.get("/plans/:id", checkOwnership("NutritionPlan"), getNutritionPlanById);
router.patch("/plans/:id", authorizeRoles("Coach", "Admin"), checkOwnership("NutritionPlan"), validate(schemas.fitness.updateNutritionPlan), updateNutritionPlan);
router.delete("/plans/:id", authorizeRoles("Coach", "Admin"), checkOwnership("NutritionPlan"), deleteNutritionPlan);

export default router;
