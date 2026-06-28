import { Notification } from "../models/Notification.model.js";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { getIO } from "../config/socket.js";

class NotificationService {
    /**
     * @description Unified method to send notification (Persist in DB and emit via Socket.IO)
     */
    static async sendNotification(recipientId, senderId, type, title, message, metadata = {}) {
        const io = getIO();

        // Populate sender details for real-time payloads
        let populatedSender = null;
        if (senderId) {
            try {
                const sender = await User.findById(senderId).populate("profile");
                if (sender) {
                    populatedSender = {
                        _id: sender._id,
                        username: sender.username,
                        fullName: sender.profile?.fullName || sender.username,
                        avatar: sender.profile?.avatar || null
                    };
                }
            } catch (err) {
                console.warn("⚠️ Failed to populate sender details for socket emit:", err.message);
            }
        }

        // 1. Admin notifications create one database record per admin, and use admin_global room
        if (recipientId === 'admins') {
            const admins = await User.find({ role: "Admin" });
            if (admins.length === 0) return null;

            const records = await Notification.insertMany(admins.map(admin => ({
                recipientId: admin._id,
                senderId,
                type,
                title,
                message,
                metadata
            })));

            try {
                io.to("admin_global").emit("notification_received", {
                    _id: records[0]?._id,
                    type,
                    title,
                    message,
                    senderId: populatedSender || senderId,
                    metadata,
                    createdAt: new Date()
                });
                console.log("📡 Broadcasted notification to admin_global");
            } catch (err) {
                console.warn("⚠️ Socket broadcast failed:", err.message);
            }

            return records[0];
        }

        // 2. Singular User Notification
        if (!recipientId) return null;

        const notification = await Notification.create({
            recipientId,
            senderId,
            type,
            title,
            message,
            metadata
        });

        // Determine recipient room based on user role
        try {
            const recipientUser = await User.findById(recipientId);
            let roomName = "";

            if (recipientUser) {
                const normalizedRole = recipientUser.role ? recipientUser.role.toLowerCase() : "";
                if (normalizedRole === "coach") {
                    roomName = `coach_${recipientId}`;
                } else if (normalizedRole === "customer" || normalizedRole === "coustomer") {
                    roomName = `customer_${recipientId}`;
                } else if (normalizedRole === "admin") {
                    roomName = `admin_${recipientId}`;
                }
            }

            if (roomName) {
                io.to(roomName).emit("notification_received", {
                    _id: notification._id,
                    recipientId: recipientId.toString(),
                    type,
                    title,
                    message,
                    senderId: populatedSender || senderId,
                    metadata,
                    createdAt: notification.createdAt
                });
                console.log(`📡 Broadcasted notification to room: ${roomName}`);
            }
        } catch (err) {
            console.warn("⚠️ Socket broadcast failed:", err.message);
        }

        // 3. For PAYMENT_SUCCESS, also notify all Admins
        if (type === 'PAYMENT_SUCCESS' && recipientId !== 'admins') {
            this.sendNotification(
                'admins',
                senderId,
                'PAYMENT_SUCCESS',
                title,
                message,
                metadata
            ).catch(err => console.error("Admin payment notification failed:", err));
        }

        return notification;
    }

    /**
     * @description Send a notification to a coach (Legacy compatibility wrapper)
     */
    static async notifyCoach(coachId, senderId, type, content) {
        return this.sendNotification(
            coachId,
            senderId,
            type,
            "Client Activity Alert",
            content
        );
    }

    /**
     * @description Fetch all notifications for a recipient
     */
    static async getNotifications(recipientId, { page = 1, limit = 20 } = {}) {
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            Notification.find({ recipientId })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit))
                .populate({
                    path: "senderId",
                    select: "username",
                    populate: { path: "profile", select: "fullName avatar" }
                })
                .lean(),
            Notification.countDocuments({ recipientId })
        ]);

        items.forEach(item => {
            if (item.senderId) {
                item.senderId.fullName = item.senderId.profile?.fullName || item.senderId.username;
                item.senderId.avatar  = item.senderId.profile?.avatar  || null;
                delete item.senderId.profile;
            }
        });
        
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

    /**
     * @description Delete a notification matching a query and emit removal event to the recipient's socket room
     */
    static async deleteAndNotify(recipientId, senderId, type) {
        const notification = await Notification.findOneAndDelete(
            { recipientId, senderId, type },
            { sort: { createdAt: 1 } }
        );
        if (!notification) return null;

        try {
            const recipientUser = await User.findById(recipientId).select("role").lean();
            let roomName = "";
            if (recipientUser?.role === "Coach") roomName = `coach_${recipientId}`;
            else if (recipientUser?.role === "Customer") roomName = `customer_${recipientId}`;
            else if (recipientUser?.role === "Admin") roomName = `admin_${recipientId}`;

            if (roomName) {
                const io = getIO();
                io.to(roomName).emit("notification_removed", { _id: notification._id.toString() });
            }
        } catch (err) {
            console.warn("⚠️ Socket notification_removed failed:", err.message);
        }

        return notification;
    }

    /**
     * @description Admin: delete all notifications belonging to a user
     */
    static async adminDeleteAllForUser(userId) {
        const result = await Notification.deleteMany({ recipientId: userId });
        return { deletedCount: result.deletedCount };
    }

    /**
     * @description Admin: delete a specific notification belonging to a user
     */
    static async adminDeleteOneForUser(userId, notificationId) {
        const notification = await Notification.findOneAndDelete({ _id: notificationId, recipientId: userId });
        if (!notification) throw new ApiError(404, "Notification not found for this user");
        return { deletedCount: 1 };
    }
}

export { NotificationService };
