import express from "express";
import { generateRecommendations } from "../controllers/recommendation.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = express.Router();

// Require authentication for all recommendation routes
router.use(verifyJWT);

router.post("/:customerId/recommendations", generateRecommendations);

export default router;
