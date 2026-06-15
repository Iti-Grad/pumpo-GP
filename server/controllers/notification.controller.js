import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { NotificationService } from "../services/notification.service.js";

/**
 * @description Fetch paginated notifications for the logged-in user
 * @route GET /api/v1/notifications
 * @access Private
 */
const getNotifications = asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await NotificationService.getNotifications(req.user._id, { page, limit });

    return res.status(200).json(
        new ApiResponse(200, result, "Notifications fetched successfully")
    );
});

/**
 * @description Mark a specific notification as read
 * @route PATCH /api/v1/notifications/:id/read
 * @access Private
 */
const markNotificationAsRead = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const notification = await NotificationService.markAsRead(id, req.user._id);

    return res.status(200).json(
        new ApiResponse(200, notification, "Notification marked as read")
    );
});

/**
 * @description Mark all notifications as read for the logged-in user
 * @route PATCH /api/v1/notifications/read-all
 * @access Private
 */
const markAllNotificationsAsRead = asyncHandler(async (req, res) => {
    const result = await NotificationService.markAllAsRead(req.user._id);

    return res.status(200).json(
        new ApiResponse(200, result, "All notifications marked as read")
    );
});
const test_notify_diff_addmins = asyncHandler(async (req, res) => {
    const result = await NotificationService.sendNotification(
        req.user._id, // recipientId (Admin A)
        req.user._id, // senderId (must be a valid User ObjectId)
        "USER_REGISTERED", // type
        "Private Admin Test", // title
        "Only Admin A should receive this", // message
        {} // metadata
    );

    return res.status(200).json(
        new ApiResponse(200, result, "Notification sent successfully")
    );
});


export {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    test_notify_diff_addmins
};
