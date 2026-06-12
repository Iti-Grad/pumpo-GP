import { Notification } from "../models/Notification.model.js";
import { ApiError } from "../utils/ApiError.js";
import { getIO } from "../config/socket.js";

class NotificationService {
    /**
     * @description Send a notification to a coach
     * @param {string} coachId - The recipient coach ID
     * @param {string} senderId - The client ID who performed the action
     * @param {string} type - The type of notification
     * @param {string} content - The notification message
     */
    static async notifyCoach(coachId, senderId, type, content) {
        if (!coachId) return null;
        
        const notification = await Notification.create({
            recipientId: coachId,
            senderId,
            type,
            content
        });

        try {
            const io = getIO();
            const roomName = `coach_${coachId}`;
            io.of("/coach").to(roomName).emit("notification_received", {
                _id: notification._id,
                type,
                content,
                senderId,
                createdAt: notification.createdAt
            });
            console.log(`📡 Broadcasted notification to socket room: ${roomName}`);
        } catch (err) {
            console.warn("⚠️ Socket broadcast failed:", err.message);
        }

        return notification;
    }

    /**
     * @description Fetch all notifications for a recipient
     */
    static async getNotifications(recipientId, { page = 1, limit = 20 } = {}) {
        const skip = (page - 1) * limit;
        const items = await Notification.find({ recipientId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit))
            .populate("senderId", "fullName username avatar");
            
        const total = await Notification.countDocuments({ recipientId });
        
        return {
            docs: items,
            totalDocs: total,
            limit: Number(limit),
            page: Number(page),
            totalPages: Math.ceil(total / limit)
        };
    }

    /**
     * @description Mark a specific notification as read
     */
    static async markAsRead(notificationId, recipientId) {
        const notification = await Notification.findOneAndUpdate(
            { _id: notificationId, recipientId },
            { $set: { isRead: true } },
            { new: true }
        );
        if (!notification) {
            throw new ApiError(404, "Notification not found or access denied");
        }
        return notification;
    }

    /**
     * @description Mark all unread notifications as read for a recipient
     */
    static async markAllAsRead(recipientId) {
        await Notification.updateMany(
            { recipientId, isRead: false },
            { $set: { isRead: true } }
        );
        return { success: true };
    }
}

export { NotificationService };
