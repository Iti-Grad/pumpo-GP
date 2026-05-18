import { User } from "../models/User.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import Payment from "../models/Payment.model.js";
import { Notification } from "../models/Notification.model.js";
import mongoose from "mongoose";
import { formatDate } from "../utils/SchemaHelper.js";

export class AnalyticsService {
    /**
     * @description Return comprehensive stats for the coach dashboard
     */
    static async getCoachDashboardStats(coachId) {
        const coachObjectId = new mongoose.Types.ObjectId(coachId);

        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
        const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);

        // 1. Client Status Distribution
        const clientStats = await User.aggregate([
            { $match: { coachId: coachObjectId, role: "Customer" } },
            {
                $facet: {
                    activeCount: [{ $match: { status: "ACTIVE" } }, { $count: "count" }],
                    inactiveCount: [{ $match: { status: "INACTIVE" } }, { $count: "count" }],
                    archivedCount: [{ $match: { status: "ARCHIVED" } }, { $count: "count" }],
                    growth: [
                        {
                            $group: {
                                _id: null,
                                currentMonth: { $sum: { $cond: [{ $gte: ["$createdAt", thirtyDaysAgo] }, 1, 0] } },
                                previousMonth: { $sum: { $cond: [{ $and: [{ $gte: ["$createdAt", sixtyDaysAgo] }, { $lt: ["$createdAt", thirtyDaysAgo] }] }, 1, 0] } }
                            }
                        }
                    ]
                }
            }
        ]);

        const activeCount = clientStats[0].activeCount[0]?.count || 0;
        const inactiveCount = clientStats[0].inactiveCount[0]?.count || 0;
        const growthData = clientStats[0].growth[0] || { currentMonth: 0, previousMonth: 0 };

        let growthPercentage = 0;
        if (growthData.previousMonth > 0) {
            growthPercentage = ((growthData.currentMonth - growthData.previousMonth) / growthData.previousMonth) * 100;
        } else if (growthData.currentMonth > 0) {
            growthPercentage = 100;
        }

        // 2. Pending Check-ins (Urgency Logic: Unreviewed logs from active users)
        const activeUsers = await User.find({ coachId, status: "ACTIVE" }).select("_id");
        const activeUserIds = activeUsers.map(u => u._id);

        const pendingCheckins = await WorkoutLog.countDocuments({
            userId: { $in: activeUserIds },
            status: "pending",
            createdAt: { $gte: thirtyDaysAgo } // Only relevant recent pending
        });

        // 3. Average Performance (Using Adherence Score)
        const adherenceStats = await AdherenceScore.aggregate([
            { $match: { coachId: coachObjectId } },
            {
                $group: {
                    _id: null,
                    avgWorkout: { $avg: "$workoutAdherence" },
                    avgNutrition: { $avg: "$nutritionAdherence" }
                }
            }
        ]);

        const averageAdherence = adherenceStats.length > 0
            ? ((adherenceStats[0].avgWorkout + adherenceStats[0].avgNutrition) / 2)
            : 0;

        // 4. Revenue Growth
        const paymentStats = await Payment.aggregate([
            { $match: { coachId: coachObjectId, status: "completed" } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$amount" },
                    currentMonthRevenue: { $sum: { $cond: [{ $gte: ["$createdAt", thirtyDaysAgo] }, "$amount", 0] } },
                    previousMonthRevenue: { $sum: { $cond: [{ $and: [{ $gte: ["$createdAt", sixtyDaysAgo] }, { $lt: ["$createdAt", thirtyDaysAgo] }] }, "$amount", 0] } }
                }
            }
        ]);

        const revData = paymentStats[0] || { totalRevenue: 0, currentMonthRevenue: 0, previousMonthRevenue: 0 };
        let revenueGrowthPercentage = 0;
        if (revData.previousMonthRevenue > 0) {
            revenueGrowthPercentage = ((revData.currentMonthRevenue - revData.previousMonthRevenue) / revData.previousMonthRevenue) * 100;
        }

        return {
            clients: {
                active: activeCount,
                inactive: inactiveCount,
                growthPercentage: parseFloat(growthPercentage.toFixed(1))
            },
            pendingCheckins,
            performance: parseFloat(averageAdherence.toFixed(1)),
            revenue: {
                total: revData.totalRevenue,
                growthPercentage: parseFloat(revenueGrowthPercentage.toFixed(1))
            },
            unreadNotifications: await Notification.countDocuments({ recipientId: coachObjectId, isRead: false })
        };
    }

    /**
     * @description Get detailed progress analytics for a specific customer
     */
    static async getCustomerProgress(customerId, period = "weekly") {
        const customerObjectId = new mongoose.Types.ObjectId(customerId);

        let groupFormat;
        switch (period) {
            case "daily": groupFormat = "%Y-%m-%d"; break;
            case "monthly": groupFormat = "%Y-%m"; break;
            default: groupFormat = "%Y-W%U"; break;
        }

        const [nutrition, workouts] = await Promise.all([
            NutritionLog.aggregate([
                { $match: { userId: customerObjectId } },
                {
                    $group: {
                        _id: { $dateToString: { format: groupFormat, date: "$date" } },
                        avgCalories: { $avg: "$totalDailyCalories" },
                        avgProtein: { $avg: { $sum: "$meals.protein" } }
                    }
                },
                { $sort: { "_id": 1 } }
            ]),
            WorkoutLog.aggregate([
                { $match: { userId: customerObjectId } },
                {
                    $group: {
                        _id: { $dateToString: { format: groupFormat, date: "$date" } },
                        avgWeight: { $avg: { $avg: "$exercises.weight" } }
                    }
                },
                { $sort: { "_id": 1 } }
            ])
        ]);

        return { nutrition, workouts };
    }

    /**
     * @description Fetch a unified feed of recent actions (Workouts, Nutrition, Payments, Notifications)
     */
    static async getRecentActivity(coachId) {
        const limit = 20;
        const coachObjectId = new mongoose.Types.ObjectId(coachId);

        const [workouts, nutrition, payments, notifications] = await Promise.all([
            WorkoutLog.find({ coachId }).sort("-createdAt").limit(limit).populate("userId", "fullName username").lean(),
            NutritionLog.find({ coachId }).sort("-createdAt").limit(limit).populate("userId", "fullName username").lean(),
            Payment.find({ coachId, status: "completed" }).sort("-createdAt").limit(limit).populate("userId", "fullName username").lean(),
            Notification.find({ recipientId: coachObjectId }).sort("-createdAt").limit(limit).populate("senderId", "fullName username").lean()
        ]);

        const activities = [
            ...workouts.map(w => ({
                id: w._id,
                userName: w.userId?.fullName || w.userId?.username || "Client",
                type: "workout",
                content: `Completed ${w.exercises?.[0]?.exerciseName || 'session'} workout.`,
                timestamp: w.createdAt,
                timestampReadable: formatDate(w.createdAt),
                status: w.status
            })),
            ...nutrition.map(n => ({
                id: n._id,
                userName: n.userId?.fullName || n.userId?.username || "Client",
                type: "nutrition",
                content: `Logged macros: ${n.totalDailyCalories || 0} kcal.`,
                timestamp: n.createdAt,
                timestampReadable: formatDate(n.createdAt),
                status: n.status
            })),
            ...payments.map(p => ({
                id: p._id,
                userName: p.userId?.fullName || p.userId?.username || "Client",
                type: "payment",
                content: `Subscription payment of $${p.amount} received.`,
                timestamp: p.createdAt,
                timestampReadable: formatDate(p.createdAt),
                status: p.status
            })),
            ...notifications.map(n => ({
                id: n._id,
                userName: n.senderId?.fullName || n.senderId?.username || "System",
                type: "notification",
                content: n.message,
                timestamp: n.createdAt,
                timestampReadable: formatDate(n.createdAt),
                status: n.isRead ? "read" : "unread"
            }))
        ];

        return activities
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, limit);
    }
}
