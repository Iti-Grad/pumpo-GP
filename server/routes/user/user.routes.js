import { Router } from "express";
import {
    getProfile,
    updateProfile,
    updateAddress,
    requestCoach,

    getAllUsersAdmin,
    updateUserStatusAdmin
} from "../../controllers/user.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validate, schemas } from "../../middleware/validation.middleware.js";

const router = Router();

router.use(verifyJWT); // Secure all user routes

router.route("/profile").get(getProfile);
router.route("/update-profile").patch(validate(schemas.user.updateProfile), updateProfile);
router.route("/address").post(validate(schemas.user.address), updateAddress);
router.route("/request-coach").post(requestCoach);

// Admin Routes
router.route("/admin/all-users").get(authorizeRoles("Admin"), getAllUsersAdmin);
router.route("/admin/status/:userId").patch(authorizeRoles("Admin"), updateUserStatusAdmin);

export default router;
