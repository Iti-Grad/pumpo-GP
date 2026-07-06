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
import { checkOwnership } from "../../middleware/permission.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validate, schemas } from "../../middleware/validation.middleware.js";

const router = express.Router();

router.use(verifyJWT);

/**
 * Nutrition Logs Routes
 */
router.post("/logs", validate(schemas.fitness.nutritionLog), createNutritionLog);
router.get("/logs", getNutritionLogs);
router.get("/logs/:id", validate(schemas.params.objectId, "params"), checkOwnership("NutritionLog"), getNutritionLogById);
router.patch("/logs/:id", validate(schemas.params.objectId, "params"), checkOwnership("NutritionLog"), updateNutritionLog);
router.delete("/logs/:id", validate(schemas.params.objectId, "params"), checkOwnership("NutritionLog"), deleteNutritionLog);

/**
 * Nutrition Plans Routes
 */
router.post("/plans", authorizeRoles("Coach", "Admin"), validate(schemas.fitness.nutritionPlan), createNutritionPlan);
router.get("/plans", getNutritionPlans);
router.get("/plans/:id", validate(schemas.params.objectId, "params"), checkOwnership("NutritionPlan"), getNutritionPlanById);
router.patch("/plans/:id", authorizeRoles("Coach", "Admin"), validate(schemas.params.objectId, "params"), checkOwnership("NutritionPlan"), validate(schemas.fitness.updateNutritionPlan), updateNutritionPlan);
router.delete("/plans/:id", authorizeRoles("Coach", "Admin"), validate(schemas.params.objectId, "params"), checkOwnership("NutritionPlan"), deleteNutritionPlan);

export default router;
