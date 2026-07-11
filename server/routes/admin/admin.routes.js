import express from "express";
import {
    getAdminSummary,
    getAllUsers,
    getUserById,
    updateUserStatus,
    hardDeleteUser,
    getAllPayments,
    getPaymentById,
    getAllCoaches,
    getCoachById,
    updateCoachStatus,
    getRevenueStats,
    getUserGrowthStats,
    manualAssignSubscription,
    transferSubscription,
    cancelSubscription,
    getAnalysisStats,
    getAllAnalyses,
    getAnalysisById,
    adminGetAllPosts,
    adminGetPostById,
    adminDeletePost,
    adminGetPostComments,
    adminDeleteComment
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
router.patch("/users/:id/status", validate(schemas.admin.updateStatus), updateUserStatus);
router.delete("/users/:id", validate(schemas.admin.hardDelete), hardDeleteUser);

// Coaches
router.get("/coaches", getAllCoaches);
router.get("/coaches/:id", getCoachById);
router.patch("/coaches/:id/status", validate(schemas.admin.updateStatus), updateCoachStatus);

// Subscription Overrides
router.post("/subscriptions/assign", validate(schemas.admin.assignSubscription), manualAssignSubscription);
router.post("/subscriptions/transfer", validate(schemas.admin.transferSubscription), transferSubscription);
router.post("/subscriptions/cancel", validate(schemas.admin.cancelSubscription), cancelSubscription);

// AI Analysis
router.get("/analyses/stats", getAnalysisStats);
router.get("/analyses", getAllAnalyses);
router.get("/analyses/:id", getAnalysisById);

// Payments
router.get("/payments", getAllPayments);
router.get("/payments/:id", getPaymentById);

// Community — posts & comments
router.get("/posts", adminGetAllPosts);
router.get("/posts/:id", adminGetPostById);
router.delete("/posts/:id", adminDeletePost);
router.get("/posts/:id/comments", adminGetPostComments);
router.delete("/comments/:id", adminDeleteComment);

export default router;
