import express from "express";
import {
    generatePlanAdjustment,
    approvePlanAdjustment,
    rejectPlanAdjustment
} from "../controllers/planAdjustment.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const generationRouter = express.Router();
generationRouter.use(verifyJWT);
generationRouter.post("/:customerId/plan-adjustment", generatePlanAdjustment);

const approvalRouter = express.Router();
approvalRouter.use(verifyJWT);
approvalRouter.post("/:adjustmentId/approve", approvePlanAdjustment);
approvalRouter.post("/:adjustmentId/reject", rejectPlanAdjustment);

export {
    generationRouter,
    approvalRouter
};
