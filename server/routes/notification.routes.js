import express from "express";
import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    adminDeleteAllForUser,
    adminDeleteOneForUser,
    test_notify_diff_addmins
} from "../controllers/notification.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();

// All notification routes require authentication
router.use(verifyJWT);

// Admin routes
router.delete("/admin/users/:userId", authorizeRoles("Admin"), adminDeleteAllForUser);
router.delete("/admin/users/:userId/:notificationId", authorizeRoles("Admin"), adminDeleteOneForUser);

// User routes
router.get("/", getNotifications);
router.patch("/read-all", markAllNotificationsAsRead);
router.patch("/:id/read", markNotificationAsRead);
router.get("/test_notify_diff_addmins", test_notify_diff_addmins);
export default router;
