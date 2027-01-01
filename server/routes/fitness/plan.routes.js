import express from "express";
import {
    createPlan,
    getPlans,
    getPlanById,
    updatePlan,
    deletePlan
} from "../../controllers/plan.controller.js";
import { verifyJWT as authenticate } from "../../middleware/auth.middleware.js";
import { checkOwnership } from "../../middleware/permission.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { schemas } from "../../validations/validation.schema.js";

const router = express.Router();

router.use(authenticate);

router.post("/", authorizeRoles("Coach", "Admin"), validate(schemas.fitness.plan), createPlan);
router.get("/", getPlans);
router.get("/:id", checkOwnership("Plan"), getPlanById);
router.put("/:id", authorizeRoles("Coach", "Admin"), checkOwnership("Plan"), validate(schemas.fitness.plan), updatePlan);
router.delete("/:id", authorizeRoles("Coach", "Admin"), checkOwnership("Plan"), deletePlan);

export default router;
