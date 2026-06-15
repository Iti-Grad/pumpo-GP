import express from "express";
import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    test_notify_diff_addmins
} from "../controllers/notification.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = express.Router();

// All notification routes require authentication
router.use(verifyJWT);

router.get("/", getNotifications);
router.patch("/read-all", markAllNotificationsAsRead);
router.patch("/:id/read", markNotificationAsRead);
router.get("/test_notify_diff_addmins", test_notify_diff_addmins);
export default router;
