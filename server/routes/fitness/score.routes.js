import { Router } from "express";
import {
    createScore,
    getScores,
    updateScore
} from "../../controllers/score.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/")
    .post(authorizeRoles("Coach", "Admin"), createScore)
    .get(getScores);

router.route("/:id")
    .patch(authorizeRoles("Coach", "Admin"), updateScore);

export default router;
