import express from "express";
import {
    getScores,
    generateAIFeedback
} from "../../controllers/score.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validate, schemas } from "../../middleware/validation.middleware.js";

const router = express.Router();

router.use(verifyJWT);

router.post("/generate-feedback", authorizeRoles("Coach"), validate(schemas.fitness.generateFeedback), generateAIFeedback);
router.get("/", getScores);

export default router;
