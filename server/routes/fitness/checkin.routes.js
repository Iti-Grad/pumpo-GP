import express from "express";
import {
    submitCheckin,
    getCheckins,
    getCheckinById,
    updateCheckin,
    deleteCheckin
} from "../../controllers/checkin.controller.js";
import { getAnalysisByCheckinId } from "../../controllers/aiAnalysis.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { checkOwnership } from "../../middleware/permission.middleware.js";
import { validate, schemas } from "../../middleware/validation.middleware.js";

const router = express.Router();

router.use(verifyJWT);

router.post("/", validate(schemas.fitness.checkIn), submitCheckin);
router.get("/", getCheckins);
router.get("/:id", checkOwnership("CheckIn"), getCheckinById);
router.patch("/:id", checkOwnership("CheckIn"), validate(schemas.fitness.updateCheckIn), updateCheckin);
router.delete("/:id", checkOwnership("CheckIn"), deleteCheckin);

// Nested route to fetch AI analysis associated with the check-in
router.get("/:id/analysis", checkOwnership("CheckIn"), getAnalysisByCheckinId);

export default router;
