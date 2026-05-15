import { User } from "../models/User.model.js";

/**
 * @description Centralized utility for updating user activity timestamps.
 * This should be called whenever a user performs a meaningful action 
 * (logging workouts, nutrition, completing payments, etc.)
 */
export class ActivityTracker {
    /**
     * @param {string} userId - The ID of the user to update
     */
    static async trackActivity(userId) {
        if (!userId) return;

        try {
            await User.findByIdAndUpdate(userId, {
                $set: { lastActivityAt: new Date() }
            }, { 
                validateBeforeSave: false,
                timestamps: false // Prevent updating 'updatedAt' for just activity track
            });
        } catch (error) {
            console.error(`[ActivityTracker] Error updating activity for user ${userId}:`, error.message);
            // We don't throw here to avoid failing the main operation if tracking fails
        }
    }

    /**
     * @description Bulk update activity for multiple users (e.g. coach actions)
     */
    static async trackBulkActivity(userIds) {
        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) return;

        try {
            await User.updateMany(
                { _id: { $in: userIds } },
                { $set: { lastActivityAt: new Date() } },
                { validateBeforeSave: false, timestamps: false }
            );
        } catch (error) {
            console.error(`[ActivityTracker] Error bulk updating activity:`, error.message);
        }
    }
}
