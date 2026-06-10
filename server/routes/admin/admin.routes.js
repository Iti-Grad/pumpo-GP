import express from "express";
import {
    getAdminSummary,
    getAllUsers,
    getUserById,
    deleteUser,
    updateUserStatus,
    getAllPayments,
    getAllCoaches,
    getCoachById,
    updateCoachStatus,
    getRevenueStats,
    getUserGrowthStats
} from "../../controllers/admin.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { schemas } from "../../validations/validation.schema.js";

const router = express.Router();

// All admin routes require authentication + Admin role
router.use(verifyJWT);
router.use(authorizeRoles("Admin"));

// Dashboard
router.get("/summary", getAdminSummary);

// Analytics
router.get("/revenue-stats", getRevenueStats);
router.get("/user-growth", getUserGrowthStats);

// Users
router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.delete("/users/:id", deleteUser);
router.patch("/users/:id/status", validate(schemas.admin.updateStatus), updateUserStatus);

// Coaches
router.get("/coaches", getAllCoaches);
router.get("/coaches/:id", getCoachById);
router.patch("/coaches/:id/status", validate(schemas.admin.updateStatus), updateCoachStatus);

// Payments
router.get("/payments", getAllPayments);

export default router;
