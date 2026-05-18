import { Router } from "express";
import { askCoachAssistant } from "../../controllers/ai.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";

const router = Router();

// Secure route - clients must be logged in to ask their coach's assistant
router.route("/ask").post(verifyJWT, askCoachAssistant);

export default router;
