import { Router } from "express";
import {
    getProfile,
    updateProfile,
    updateAddress,
    requestCoach
} from "../../controllers/user.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { schemas } from "../../validations/validation.schema.js";

const router = Router();

router.use(verifyJWT);

router.get("/profile", getProfile);
router.patch("/update-profile", validate(schemas.user.updateProfile), updateProfile);
router.post("/address", validate(schemas.user.address), updateAddress);
router.post("/request-coach", requestCoach);

export default router;
