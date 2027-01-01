import express from "express";
import {
    createScore,
    getScores,
    updateScore,
    generateAIFeedback
} from "../../controllers/score.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validate, schemas } from "../../middleware/validation.middleware.js";

const router = express.Router();

router.use(verifyJWT);

router.post("/", authorizeRoles("Coach", "Admin"), validate(schemas.fitness.createScore), createScore);
router.post("/generate-feedback", authorizeRoles("Coach", "Admin"), validate(schemas.fitness.generateFeedback), generateAIFeedback);
router.get("/", getScores);

router.patch("/:id", authorizeRoles("Coach", "Admin"), validate(schemas.fitness.updateScore), updateScore);

export default router;
