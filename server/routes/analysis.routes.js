import express from "express";
import { generateMonthlyAnalysis } from "../controllers/analysis.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = express.Router();

// Require authentication for all analysis routes
router.use(verifyJWT);

router.post("/:customerId", generateMonthlyAnalysis);

export default router;
