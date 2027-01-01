import { Notification } from "../models/Notification.model.js";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { getIO, roomOf } from "../config/socket.js";

/** The sender as the notification list shows them */
const describeSender = (sender) => sender && {
    _id: sender._id,
    username: sender.username,
    fullName: sender.profile?.fullName || sender.username,
    avatar: sender.profile?.avatar || null
};

const SENDER = { select: "username", populate: { path: "profile", select: "fullName avatar" } };

class NotificationService {
    /**
     * @description Save a notification, and show it at once when the person has the website open
     */
    static async sendNotification(recipientId, senderId, type, title, message, metadata = {}) {
        if (!recipientId) return null;
        const notification = await Notification.create({ recipientId, senderId, type, title, message, metadata });

        try {
            const sender = await User.findById(senderId).select(SENDER.select).populate(SENDER.populate);
            getIO().to(roomOf(recipientId)).emit("notification_received", {
                _id: notification._id,
                recipientId: recipientId.toString(),
                type,
                title,
                message,
                senderId: describeSender(sender) ?? senderId,
                metadata,
                createdAt: notification.createdAt
            });
        } catch (err) {
            console.warn("⚠️ Live notification failed:", err.message); // it is saved, so the list still shows it
        }

        return notification;
    }

    static async notifyCoach(coachId, senderId, type, content) {
        return this.sendNotification(coachId, senderId, type, "Client Activity Alert", content);
    }

    static async getNotifications(recipientId, { page = 1, limit = 20 } = {}) {
        const [items, totalDocs] = await Promise.all([
            Notification.find({ recipientId })
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(Number(limit))
                .populate({ path: "senderId", ...SENDER })
                .lean(),
            Notification.countDocuments({ recipientId })
        ]);

        return {
            docs: items.map((item) => ({ ...item, senderId: describeSender(item.senderId) })),
            totalDocs,
            limit: Number(limit),
            page: Number(page),
            totalPages: Math.ceil(totalDocs / limit)
        };
    }

    static async markAsRead(notificationId, recipientId) {
        const notification = await Notification.findOneAndUpdate(
            { _id: notificationId, recipientId },
            { $set: { isRead: true } },
            { new: true }
        );
        if (!notification) throw new ApiError(404, "Notification not found or access denied");
        return notification;
    }

    static async markAllAsRead(recipientId) {
        await Notification.updateMany({ recipientId, isRead: false }, { $set: { isRead: true } });
        return { success: true };
    }
}

export { NotificationService };
