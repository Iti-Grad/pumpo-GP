import express from "express";
import {
    getAdminSummary,
    getAllPayments
} from "../../controllers/admin.controller.js";
import { 
    getAllUsersAdmin, 
    updateUserStatusAdmin 
} from "../../controllers/user.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

// All routes here require Admin role
router.use(verifyJWT);
router.use(authorizeRoles("Admin"));

router.get("/summary", getAdminSummary);
router.get("/payments", getAllPayments);
router.get("/users", getAllUsersAdmin);
router.patch("/user-status/:userId", updateUserStatusAdmin);

export default router;
