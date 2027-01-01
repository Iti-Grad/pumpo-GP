import express from "express";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { checkOwnership } from "../../middleware/permission.middleware.js";
import { validate, schemas } from "../../middleware/validation.middleware.js";

/** The plan routes inside /workout and /nutrition, which already require a login. */
export const createPlanRouter = (handlers, modelName, draftSchema) => {
    const router = express.Router();
    const coachOnly = authorizeRoles("Coach");
    const onePlan = [validate(schemas.params.objectId, "params"), checkOwnership(modelName)];

    router.get("/", validate(schemas.query.plans, "query"), handlers.getPlans);
    router.put("/draft", coachOnly, validate(draftSchema), handlers.saveDraft);
    router.get("/:id", onePlan, handlers.getPlanById);
    router.post("/:id/publish", coachOnly, onePlan, validate(schemas.fitness.publishPlan), handlers.publishPlan);
    router.post("/:id/withdraw", coachOnly, onePlan, handlers.withdrawPlan);
    router.delete("/:id", coachOnly, onePlan, handlers.deleteDraft);
    return router;
};
