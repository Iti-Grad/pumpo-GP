import { Notification } from "../models/Notification.model.js";
import { emitToCoach } from "../utils/Socket.js";

class NotificationService {
    /**
     * @description Send a notification to a coach and emit via Socket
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

        // Emit real-time notification
        emitToCoach(coachId, notification);

        return notification;
    }
}

export { NotificationService };
