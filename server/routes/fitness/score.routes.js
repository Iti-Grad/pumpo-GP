import express from "express";
import {
    createScore,
    getScores,
    updateScore,
    generateAIFeedback
} from "../../controllers/score.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

router.use(verifyJWT);

router.post("/", authorizeRoles("Coach", "Admin"), createScore);
router.post("/generate-feedback", authorizeRoles("Coach", "Admin"), generateAIFeedback);
router.get("/", getScores);

router.patch("/:id", authorizeRoles("Coach", "Admin"), updateScore);

export default router;
