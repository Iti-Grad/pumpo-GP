import { User } from "../models/User.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import { Notification } from "../models/Notification.model.js";
import Payment from "../models/Payment.model.js";
import { ApiError } from "../utils/ApiError.js";
import mongoose from "mongoose";

class CoachService {
    /**
     * @description Fetch all customers linked to a coach with filters
     */
    static async getMyCustomers(coachId, { search, status, page = 1, limit = 10 }) {
        const query = { coachId, role: "Customer" };

        if (search) {
            query.$or = [
                { fullName: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { username: { $regex: search, $options: "i" } }
            ];
        }

        if (status === "active") {
            query.isRestricted = false;
        } else if (status === "restricted") {
            query.isRestricted = true;
        }

        return await User.paginate(query, {
            page,
            limit,
            select: "-password -refreshToken",
            sort: "fullName"
        });
    }

    /**
     * @description Get detailed profile of a customer
     */
    static async getCustomerDetails(customerId, coachId) {
        const customer = await User.findOne({ _id: customerId, coachId }).select("-password -refreshToken");
        if (!customer) throw new ApiError(404, "Customer not found or not assigned to you");
        return customer;
    }

    /**
     * @description Update a customer's fitness profile
     */
    static async updateCustomerProfile(customerId, coachId, updateData) {
        const customer = await User.findOneAndUpdate(
            { _id: customerId, coachId },
            {
                $set: {
                    age: updateData.age,
                    weight: updateData.weight,
                    height: updateData.height,
                    gender: updateData.gender,
                    medicalConditions: updateData.medicalConditions,
                    goals: updateData.goals
                }
            },
            { new: true, runValidators: true }
        ).select("-password -refreshToken");

        if (!customer) throw new ApiError(404, "Customer not found or not assigned to you");
        return customer;
    }

    /**
     * @description Unlink a customer from a coach
     */
    static async unlinkCustomer(customerId, coachId) {
        const customer = await User.findOneAndUpdate(
            { _id: customerId, coachId },
            { $unset: { coachId: 1 } },
            { new: true }
        );

        if (!customer) throw new ApiError(404, "Customer not found or not assigned to you");
        return customer;
    }

    /**
     * @description Fetch workout and nutrition logs for a specific customer
     */
    static async getCustomerLogs(customerId, coachId, { type, page = 1, limit = 10 }) {
        // Verify customer belongs to coach
        const customer = await User.findOne({ _id: customerId, coachId });
        if (!customer) throw new ApiError(403, "Access denied to this customer's logs");

        const logs = {};

        if (!type || type === "workout") {
            logs.workouts = await WorkoutLog.paginate({ userId: customerId }, { page, limit, sort: "-date" });
        }

        if (!type || type === "nutrition") {
            logs.nutrition = await NutritionLog.paginate({ userId: customerId }, { page, limit, sort: "-date" });
        }

        return logs;
    }

    /**
     * @description Submit or update a weekly adherence score
     */
    static async submitAdherenceScore(coachId, data) {
        const { userId, weekStartDate, workoutAdherence, nutritionAdherence, aiFeedback } = data;

        // Verify assignment
        const customer = await User.findOne({ _id: userId, coachId });
        if (!customer) throw new ApiError(403, "Cannot score a customer not assigned to you");

        return await AdherenceScore.findOneAndUpdate(
            { userId, coachId, weekStartDate },
            { $set: { workoutAdherence, nutritionAdherence, aiFeedback } },
            { upsert: true, new: true, runValidators: true }
        );
    }

    /**
     * @description Get quick stats for the coach dashboard
     * @route GET /api/v1/coach/dashboard-summary
     */
    static async getDashboardSummary(coachId) {
        const coachObjectId = new mongoose.Types.ObjectId(coachId);
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const threeDaysAgo = new Date();
        threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

        // 1. Total Customers
        const totalCustomers = await User.countDocuments({ coachId, role: "Customer" });

        // 2. New Customers (Last 7 Days)
        const newCustomersLast7Days = await User.countDocuments({
            coachId,
            role: "Customer",
            createdAt: { $gte: sevenDaysAgo }
        });

        // 3. Inactive Customers (No workout in last 3 days)
        const linkedCustomers = await User.find({ coachId, role: "Customer" }).select("_id");
        const linkedCustomerIds = linkedCustomers.map(c => c._id);

        const activeWorkoutUserIds = await WorkoutLog.distinct("userId", {
            userId: { $in: linkedCustomerIds },
            date: { $gte: threeDaysAgo }
        });

        const inactiveCustomers = linkedCustomerIds.length - activeWorkoutUserIds.length;

        const activeCustomers = totalCustomers - inactiveCustomers;
        // 4. Pending Logs (Internal Metric)
        const pendingWorkouts = await WorkoutLog.countDocuments({
            userId: { $in: linkedCustomerIds },
            status: "pending"
        });

        const pendingNutrition = await NutritionLog.countDocuments({
            userId: { $in: linkedCustomerIds },
            status: "pending"
        });

        // 5. Revenue & Plan Metrics
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const sixtyDaysAgo = new Date();
        sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

        const paymentStats = await Payment.aggregate([
            { $match: { coachId: coachObjectId, status: "completed" } },
            {
                $facet: {
                    totalRevenue: [
                        { $group: { _id: null, total: { $sum: "$amount" } } }
                    ],
                    growthMetrics: [
                        { $match: { createdAt: { $gte: sixtyDaysAgo } } },
                        {
                            $group: {
                                _id: null,
                                currentPeriodRevenue: {
                                    $sum: { $cond: [{ $gte: ["$createdAt", thirtyDaysAgo] }, "$amount", 0] }
                                },
                                previousPeriodRevenue: {
                                    $sum: { $cond: [{ $lt: ["$createdAt", thirtyDaysAgo] }, "$amount", 0] }
                                }
                            }
                        }
                    ],
                    activePlans: [
                        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
                        { $group: { _id: "$userId" } },
                        { $count: "count" }
                    ]
                }
            }
        ]);

        const totalRevenue = paymentStats[0].totalRevenue[0]?.total || 0;
        const currentPeriodRevenue = paymentStats[0].growthMetrics[0]?.currentPeriodRevenue || 0;
        const previousPeriodRevenue = paymentStats[0].growthMetrics[0]?.previousPeriodRevenue || 0;
        const activePlansCount = paymentStats[0].activePlans[0]?.count || 0;

        let revenueChangePercentage = 0;
        if (previousPeriodRevenue === 0) {
            revenueChangePercentage = currentPeriodRevenue > 0 ? 100 : 0;
        } else {
            revenueChangePercentage = parseFloat(
                ((currentPeriodRevenue - previousPeriodRevenue) / previousPeriodRevenue * 100).toFixed(2)
            );
        }

        // 6. Average Adherence Rate (Overall across all customers)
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
            ? parseFloat(((adherenceStats[0].avgWorkout + adherenceStats[0].avgNutrition) / 2).toFixed(2))
            : 0;

        // 7. Unread Notifications Count
        const unreadNotificationsCount = await Notification.countDocuments({
            recipientId: coachObjectId,
            isRead: false
        });

        return {
            totalCustomers,
            newCustomersLast7Days,
            inactiveCustomers: Math.max(0, inactiveCustomers),
            activeCustomers: activeCustomers,
            pendingLogs: pendingWorkouts + pendingNutrition,
            totalRevenue,
            revenueChangePercentage,
            activePlansCount,
            averageAdherence,
            unreadNotificationsCount
        };
    }

    /**
     * @description Link a customer to a coach via email
     * @route POST /api/v1/coach/link-customer
     */
    static async linkCustomer(coachId, customerEmail) {
        const customer = await User.findOne({ email: customerEmail, role: "Customer" });
        if (!customer) throw new ApiError(404, "Customer not found");

        // Securely update coachId
        customer.coachId = coachId;
        await customer.save({ validateBeforeSave: false });

        return customer;
    }

    /**
     * @description Specialized analytics route for Appsmith Charts
     * @route GET /api/v1/coach/customer-progress/:id
     */
    static async getCustomerProgress(customerId, coachId, period = "weekly") {
        // Ownership check already handled by middleware, but verifying for safety
        const customer = await User.findOne({ _id: customerId, coachId });
        if (!customer) throw new ApiError(403, "Access denied to this customer's analytics");

        const customerObjectId = new mongoose.Types.ObjectId(customerId);

        let groupFormat;
        switch (period) {
            case "daily":
                groupFormat = "%Y-%m-%d";
                break;
            case "monthly":
                groupFormat = "%Y-%m";
                break;
            case "weekly":
            default:
                groupFormat = "%Y-W%U"; // Year and Week number
                break;
        }

        const nutritionStats = await NutritionLog.aggregate([
            { $match: { userId: customerObjectId } },
            {
                $group: {
                    _id: { $dateToString: { format: groupFormat, date: "$date" } },
                    avgCalories: { $avg: "$totalDailyCalories" },
                    avgProtein: { $avg: "$meals.protein" }, // Nested average might need double unwind but let's try simple first
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        // If weight is in workout logs (e.g. as a special entry or per exercise)
        const workoutStats = await WorkoutLog.aggregate([
            { $match: { userId: customerObjectId } },
            {
                $group: {
                    _id: { $dateToString: { format: groupFormat, date: "$date" } },
                    avgWeight: { $avg: "$exercises.weight" }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        // Merge results for Appsmith friendly output
        const labels = Array.from(new Set([...nutritionStats.map(s => s._id), ...workoutStats.map(s => s._id)])).sort();

        const mergedData = labels.map(label => {
            const n = nutritionStats.find(s => s._id === label) || {};
            const w = workoutStats.find(s => s._id === label) || {};
            return {
                label,
                avgCalories: Math.round(n.avgCalories || 0),
                avgWeight: Math.round(w.avgWeight || 0)
            };
        });

        return mergedData;
    }

    /**
     * @description Fetch recent activity (workouts, nutrition, payments) for coach's clients
     * @route GET /api/v1/coach/recent-activity
     */
    static async getRecentActivity(coachId) {
        const limit = 15;

        // Fetch recent workouts
        const workouts = await WorkoutLog.find({ coachId })
            .sort("-createdAt")
            .limit(limit)
            .populate("userId", "fullName username")
            .lean();

        // Fetch recent nutrition logs
        const nutrition = await NutritionLog.find({ coachId })
            .sort("-createdAt")
            .limit(limit)
            .populate("userId", "fullName username")
            .lean();

        // Fetch recent payments
        const payments = await Payment.find({ coachId, status: "completed" })
            .sort("-createdAt")
            .limit(limit)
            .populate("userId", "fullName username")
            .lean();

        // Map and merge
        const activities = [
            ...workouts.map(w => ({
                userName: w.userId?.fullName || w.userId?.username || "Unknown Client",
                type: "workout",
                content: `Completed workout session with ${w.exercises?.length || 0} exercises.`,
                timestamp: w.createdAt,
                status: w.status
            })),
            ...nutrition.map(n => ({
                userName: n.userId?.fullName || n.userId?.username || "Unknown Client",
                type: "nutrition",
                content: `Logged daily macros: ${n.totalDailyCalories || 0} kcal.`,
                timestamp: n.createdAt,
                status: n.status
            })),
            ...payments.map(p => ({
                userName: p.userId?.fullName || p.userId?.username || "Unknown Client",
                type: "payment",
                content: `Received payment of $${p.amount}.`,
                timestamp: p.createdAt,
                status: p.status
            }))
        ];

        // Sort globally and slice
        return activities
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, limit);
    }
}

export { CoachService };
