import { User } from "../models/User.model.js";
import { ClientService } from "../services/client.service.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { Notification } from "../models/Notification.model.js";
import { SubscriptionService } from "../services/subscription.service.js";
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

            // 1. Remind active clients only: waiting and expired clients cannot add logs
            const clientIds = await ClientService.getActiveClientIds();
            const today = { userId: { $in: clientIds }, date: { $gte: todayStart, $lte: todayEnd } };
            const [coachId, clients, workoutDone, nutritionDone] = await Promise.all([
                ClientService.getCoachId(),
                User.find({ _id: { $in: clientIds }, isRestricted: false, isDeleted: { $ne: true } }).select("_id").lean(),
                WorkoutLog.distinct("userId", today),
                NutritionLog.distinct("userId", today),
            ]);
            const didWorkout = new Set(workoutDone.map(String));
            const didNutrition = new Set(nutritionDone.map(String));

            for (const { _id: userId } of clients) {
                if (didWorkout.has(userId.toString()) && didNutrition.has(userId.toString())) continue;
                await NotificationService.sendNotification(
                    userId,
                    coachId, // sender is the coach
                    'PLAN_REMINDER',
                    'Daily Log Reminder',
                    "You haven't completed all your logs today. Remember to track your workouts and nutrition!"
                ).catch(err => console.error(`Failed to send reminder to ${userId}:`, err.message));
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

    // Every hour, so nobody waits a day to hear that a subscription ended
    const remindAboutSubscriptions = () => SubscriptionService.sendReminders()
        .catch((error) => console.error("❌ Subscription reminders failed:", error.message));
    setTimeout(remindAboutSubscriptions, 5000);
    setInterval(remindAboutSubscriptions, 60 * 60 * 1000);

    // Run once on server startup
    setTimeout(runDailyTasks, 5000); // delay 5 seconds to let server spin up completely

    // Run every 24 hours
    setInterval(runDailyTasks, DAILY_INTERVAL);
    console.log("⏰ Notification scheduler registered (Runs every 24 hours)");
};
