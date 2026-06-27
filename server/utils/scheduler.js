import { Profile } from "../models/Profile.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { Notification } from "../models/Notification.model.js";
import { NotificationService } from "../services/notification.service.js";

/**
 * @description Start a lightweight daily scheduler for plan reminders and read notification purges
 */
export const startScheduler = () => {
    // Run the check every 24 hours (86,400,000 milliseconds)
    const DAILY_INTERVAL = 24 * 60 * 60 * 1000;

    const runDailyTasks = async () => {
        try {
            console.log("⏰ Running daily plan reminder and cleanup tasks...");
            const todayStart = new Date();
            todayStart.setHours(0, 0, 0, 0);

            const todayEnd = new Date();
            todayEnd.setHours(23, 59, 59, 999);

            // 1. Dispatch Plan Reminders
            const profiles = await Profile.find({ coachId: { $ne: null } });
            
            for (const profile of profiles) {
                const userId = profile.userId;

                // Check if they submitted workout log today
                const workoutLogged = await WorkoutLog.findOne({
                    userId,
                    date: { $gte: todayStart, $lte: todayEnd }
                });

                // Check if they submitted nutrition log today
                const nutritionLogged = await NutritionLog.findOne({
                    userId,
                    date: { $gte: todayStart, $lte: todayEnd }
                });

                if (!workoutLogged || !nutritionLogged) {
                    await NotificationService.sendNotification(
                        userId,
                        profile.coachId, // sender is the coach
                        'PLAN_REMINDER',
                        'Daily Log Reminder',
                        "You haven't completed all your logs today. Remember to track your workouts and nutrition!"
                    ).catch(err => console.error(`Failed to send reminder to ${userId}:`, err.message));
                    console.log(`📡 Dispatched plan reminder to customer: ${userId}`);
                }
            }

            // 2. Purge Read Notifications Older than 30 Days
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            
            const deleteResult = await Notification.deleteMany({
                isRead: true,
                createdAt: { $lt: thirtyDaysAgo }
            });
            console.log(`🧹 Purged ${deleteResult.deletedCount} old read notifications.`);

        } catch (error) {
            console.error("❌ Scheduler error:", error.message);
        }
    };

    // Run once on server startup
    setTimeout(runDailyTasks, 5000); // delay 5 seconds to let server spin up completely

    // Run every 24 hours
    setInterval(runDailyTasks, DAILY_INTERVAL);
    console.log("⏰ Notification scheduler registered (Runs every 24 hours)");
};
